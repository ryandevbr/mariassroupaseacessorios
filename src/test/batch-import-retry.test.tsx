import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Product } from "@/data/catalog";

const mockAnalyzeProductWithAi = vi.fn();
const mockUploadStoreImage = vi.fn();
const mockDeleteStoreImage = vi.fn();

vi.mock("@/lib/normalize-image", () => ({
  normalizeImageFile: vi.fn(async (file: File) => file),
}));

vi.mock("@/services/aiProductService", () => ({
  analyzeProductWithAi: (...args: unknown[]) => mockAnalyzeProductWithAi(...args),
}));

vi.mock("@/services/storageService", () => ({
  uploadStoreImage: (...args: unknown[]) => mockUploadStoreImage(...args),
  deleteStoreImage: (...args: unknown[]) => mockDeleteStoreImage(...args),
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

import { BatchImportDialog } from "@/components/batch-import-dialog";

async function flushMicrotasks(turns = 8) {
  for (let i = 0; i < turns; i++) {
    await Promise.resolve();
  }
}

async function setupAndStartBatch(files: File[], saveProduct: (p: Product) => Promise<void>) {
  const onOpenChange = vi.fn();
  render(
    <BatchImportDialog
      open={true}
      onOpenChange={onOpenChange}
      categoryNames={["Vestidos", "Conjuntos"]}
      materialNames={["Linho", "Algodão"]}
      saveProduct={saveProduct}
    />,
  );

  const priceInput = screen.getByPlaceholderText("Ex.: 79.90");
  fireEvent.change(priceInput, { target: { value: "149.90" } });
  fireEvent.click(screen.getByRole("button", { name: /Próximo: Selecionar fotos/i }));

  const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
  expect(fileInput).not.toBeNull();

  await act(async () => {
    fireEvent.change(fileInput, { target: { files } });
    await flushMicrotasks();
  });

  const startBtn = screen.getByRole("button", {
    name: new RegExp(`Iniciar importação \\(${files.length}\\)`, "i"),
  });

  await act(async () => {
    fireEvent.click(startBtn);
    await flushMicrotasks();
  });

  return { onOpenChange };
}

describe("BatchImportDialog automatic retry rounds", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockAnalyzeProductWithAi.mockReset();
    mockUploadStoreImage.mockReset();
    mockDeleteStoreImage.mockReset();
    mockDeleteStoreImage.mockResolvedValue(undefined);
    vi.stubGlobal("URL", {
      ...URL,
      createObjectURL: vi.fn((file: File) => `blob:preview-${file.name}`),
      revokeObjectURL: vi.fn(),
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("retries only failed items after 5s countdown without duplicating published products", async () => {
    const savedProducts: Product[] = [];
    const saveProduct = vi.fn(async (product: Product) => {
      savedProducts.push(product);
    });

    const file1 = new File(["img1"], "vestido-1.jpg", { type: "image/jpeg" });
    const file2 = new File(["img2"], "vestido-2.jpg", { type: "image/jpeg" });

    let file2Attempts = 0;
    mockAnalyzeProductWithAi.mockImplementation(async ({ file }: { file: File }) => {
      if (file.name === "vestido-2.jpg") {
        file2Attempts += 1;
        if (file2Attempts === 1) {
          throw new Error("A IA está sobrecarregada no momento.");
        }
      }
      return {
        name: file.name === "vestido-1.jpg" ? "Vestido Midi Linho" : "Vestido Longo Off",
        category: "Vestidos",
        material: "Linho",
        description: "Peça elegante.",
        characteristics: [{ label: "Tecido", value: "Linho" }],
      };
    });

    mockUploadStoreImage.mockImplementation(async (file: File) => ({
      url: `https://cdn.example/store-media/products/${file.name}`,
      original: 1000,
      compressed: 500,
      wasCompressed: true,
    }));

    await setupAndStartBatch([file1, file2], saveProduct);

    // Advance past 800ms delay between item 1 and item 2 in Pass 1
    await act(async () => {
      await vi.advanceTimersByTimeAsync(900);
      await flushMicrotasks();
    });

    // Item 1 published, item 2 waiting for auto-retry Round 1 (5s countdown)
    expect(
      screen.getByText(
        "A IA estava ocupada em 1 foto(s). Aguardando 5s para tentar novamente automaticamente...",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("Aguardando repescagem...")).toBeInTheDocument();

    const lockBtn = screen.getByRole("button", { name: /Processando lote\.\.\./i });
    expect(lockBtn).toBeDisabled();
    expect(screen.queryByRole("button", { name: /Reprocessar falhas/i })).not.toBeInTheDocument();

    // After 1s countdown decrements to 4s
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
      await flushMicrotasks();
    });
    expect(
      screen.getByText(
        "A IA estava ocupada em 1 foto(s). Aguardando 4s para tentar novamente automaticamente...",
      ),
    ).toBeInTheDocument();

    // Finish remaining 4s countdown -> Pass 2 executes ONLY vestido-2.jpg and succeeds
    await act(async () => {
      await vi.advanceTimersByTimeAsync(4100);
      await flushMicrotasks();
    });

    expect(mockAnalyzeProductWithAi).toHaveBeenCalledTimes(3);
    expect(saveProduct).toHaveBeenCalledTimes(2);
    expect(savedProducts.map((p) => p.name)).toEqual(["Vestido Midi Linho", "Vestido Longo Off"]);
    expect(screen.getByRole("button", { name: /^Concluir$/i })).toBeEnabled();
    expect(screen.queryByRole("button", { name: /Reprocessar falhas/i })).not.toBeInTheDocument();
  });

  it("runs Round 1 (5s) and Round 2 (8s) and unlocks manual retry only after 3 total attempts", async () => {
    const saveProduct = vi.fn(async () => {});
    const file = new File(["img"], "blusa-falha.jpg", { type: "image/jpeg" });

    mockAnalyzeProductWithAi.mockRejectedValue(new Error("Limite momentâneo da API"));

    await setupAndStartBatch([file], saveProduct);

    // After Pass 1 fails -> 5s countdown for Attempt 2/3
    expect(
      screen.getByText(
        "A IA estava ocupada em 1 foto(s). Aguardando 5s para tentar novamente automaticamente...",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Processando lote\.\.\./i })).toBeDisabled();
    expect(screen.queryByRole("button", { name: /Reprocessar falhas/i })).not.toBeInTheDocument();

    // Finish 5s countdown -> Pass 2 runs & fails -> 8s countdown for Attempt 3/3
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5100);
      await flushMicrotasks();
    });

    expect(mockAnalyzeProductWithAi).toHaveBeenCalledTimes(2);
    expect(
      screen.getByText("Aguardando 8s para última tentativa automática em 1 foto(s)..."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Processando lote\.\.\./i })).toBeDisabled();
    expect(screen.queryByRole("button", { name: /Reprocessar falhas/i })).not.toBeInTheDocument();

    // Finish 8s countdown -> Pass 3 runs & fails -> unlocks Concluir and Reprocessar falhas
    await act(async () => {
      await vi.advanceTimersByTimeAsync(8100);
      await flushMicrotasks();
    });

    expect(mockAnalyzeProductWithAi).toHaveBeenCalledTimes(3);
    expect(saveProduct).not.toHaveBeenCalled();
    expect(screen.getByText("Falhou")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Concluir$/i })).toBeEnabled();
    expect(screen.getByRole("button", { name: /Reprocessar falhas \(1\)/i })).toBeEnabled();
  });

  it("reuses already-uploaded store-media image on retry when saveProduct fails", async () => {
    let saveCalls = 0;
    const savedProducts: Product[] = [];
    const saveProduct = vi.fn(async (product: Product) => {
      saveCalls += 1;
      if (saveCalls === 1) {
        throw new Error("Erro momentâneo ao salvar no banco");
      }
      savedProducts.push(product);
    });

    const file = new File(["img"], "conjunto-linho.jpg", { type: "image/jpeg" });

    mockAnalyzeProductWithAi.mockResolvedValue({
      name: "Conjunto Linho Areia",
      category: "Conjuntos",
      material: "Linho",
      description: "Conjunto elegante em linho.",
      characteristics: [{ label: "Tecido", value: "Linho" }],
    });
    mockUploadStoreImage.mockResolvedValue({
      url: "https://cdn.example/store-media/products/reused-abc.webp",
      original: 1000,
      compressed: 400,
      wasCompressed: true,
    });

    await setupAndStartBatch([file], saveProduct);

    // Pass 1 analyzed, uploaded once, failed on saveProduct -> enters 5s countdown
    expect(mockUploadStoreImage).toHaveBeenCalledTimes(1);
    expect(mockDeleteStoreImage).not.toHaveBeenCalled();
    expect(
      screen.getByText(
        "A IA estava ocupada em 1 foto(s). Aguardando 5s para tentar novamente automaticamente...",
      ),
    ).toBeInTheDocument();

    // Finish 5s countdown -> Pass 2 calls AI again, reuses uploaded URL without re-uploading, saves once
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5100);
      await flushMicrotasks();
    });

    expect(mockAnalyzeProductWithAi).toHaveBeenCalledTimes(2);
    expect(mockUploadStoreImage).toHaveBeenCalledTimes(1);
    expect(saveProduct).toHaveBeenCalledTimes(2);
    expect(savedProducts).toHaveLength(1);
    expect(savedProducts[0]?.image_url).toBe(
      "https://cdn.example/store-media/products/reused-abc.webp",
    );
    expect(screen.getByText("Publicado ✓")).toBeInTheDocument();
  });
});
