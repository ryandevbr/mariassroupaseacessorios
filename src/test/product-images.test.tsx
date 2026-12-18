import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Product } from "@/data/catalog";
import { getProductImages, mapProductRow, toProductPayload } from "@/lib/supabase";

const navigateMock = vi.fn();

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, ...props }: { children: React.ReactNode; to: string }) => (
    <a href={props.to}>{children}</a>
  ),
  useNavigate: () => navigateMock,
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

vi.mock("@/lib/normalize-image", () => ({
  normalizeImageFile: async (file: File) => file,
}));

const uploadStoreImageMock = vi.fn();
vi.mock("@/services/storageService", () => ({
  uploadStoreImage: (...args: unknown[]) => uploadStoreImageMock(...args),
  uploadOriginalBannerImage: vi.fn(),
  deleteStoreImage: vi.fn(),
  deleteStoreImages: vi.fn(),
}));

vi.mock("@/services/authService", () => ({
  WRONG_STORE_ACCOUNT_ERROR: "Esta conta administrativa pertence a outra loja.",
  getAuthState: async () => ({
    authenticated: true,
    email: "admin@loja.com",
    userId: "u1",
    mode: "demo",
  }),
  signOutAdmin: vi.fn(),
  subscribeAuthChanges: () => () => {},
}));

vi.mock("@/services/catalogOptionsService", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/services/catalogOptionsService")>();
  return {
    ...actual,
    useCatalogOptions: () => ({
      options: [],
      categories: [],
      materials: [],
      categoryNames: ["Vestidos"],
      materialNames: ["Linho"],
      loading: false,
      error: null,
      refresh: vi.fn(),
      addOption: vi.fn(),
      removeOption: vi.fn(),
      applyNicheDefaults: vi.fn(),
    }),
  };
});

const saveProductMock = vi.fn();

const multiPhotoProduct: Product = {
  id: "prod-multi-1",
  name: "Vestido Midi Seda",
  sku: "VMS01",
  category: "Vestidos",
  material: "Linho",
  price: 249.9,
  sale_price: 0,
  is_on_sale: false,
  sale_label: "",
  image_url: "https://example.com/foto1.webp",
  images: [
    "https://example.com/foto1.webp",
    "https://example.com/foto2.webp",
    "https://example.com/foto3.webp",
  ],
  description: "Vestido fluido para ocasiões especiais.",
  active: true,
  featured: true,
  in_stock: true,
  characteristics: [],
  sizes: ["P", "M"],
};

const mockStoreData = {
  products: [multiPhotoProduct],
  coupons: [],
  banners: [],
  announcement: { active: false, text: "", link: "#vitrine" },
  promotion: {
    promo_active: false,
    promo_badge: "",
    promo_title: "",
    promo_description: "",
    promo_highlight: "",
    promo_cta_label: "",
    promo_cta_type: "vitrine" as const,
  },
  profile: { name: "Admin", email: "admin@loja.com", avatar: "" },
};

const mockStoreReturn = {
  data: mockStoreData,
  loading: false,
  error: null,
  isRemote: false,
  refresh: vi.fn(),
  update: vi.fn(),
  saveProduct: saveProductMock,
  toggleProductField: vi.fn(),
  duplicateProduct: vi.fn(),
  deleteProduct: vi.fn(),
  bulkUpdateProducts: vi.fn(),
  bulkDeleteProducts: vi.fn(),
  saveBanner: vi.fn(),
  reorderBanners: vi.fn(),
  deleteBanner: vi.fn(),
  saveAnnouncement: vi.fn(),
  savePromotion: vi.fn(),
  saveCoupon: vi.fn(),
  deleteCoupon: vi.fn(),
  saveProfile: vi.fn(),
  saveRentalSetting: vi.fn(),
};

vi.mock("@/services/storeService", () => ({
  useStore: () => mockStoreReturn,
}));

import { AdminPanel } from "@/components/admin-panel";
import { Storefront } from "@/components/storefront";

describe("Multi-image support per product", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    saveProductMock.mockResolvedValue(undefined);
  });

  it("resolves getProductImages with fallback to image_url and legacy image", () => {
    expect(getProductImages(multiPhotoProduct)).toEqual([
      "https://example.com/foto1.webp",
      "https://example.com/foto2.webp",
      "https://example.com/foto3.webp",
    ]);

    expect(
      getProductImages({
        image_url: "https://example.com/legacy.webp",
        images: [],
      }),
    ).toEqual(["https://example.com/legacy.webp"]);

    expect(
      getProductImages({
        image_url: "",
        image: "https://example.com/old-prop.webp",
        images: ["  ", ""],
      }),
    ).toEqual(["https://example.com/old-prop.webp"]);
  });

  it("maps Supabase rows and builds payloads with synchronized cover image and legacy fallback", () => {
    const mappedLegacy = mapProductRow({
      id: "legacy-1",
      name: "Peça Antiga",
      sku: null,
      category: "Vestidos",
      material: "Linho",
      price: "129.90",
      sale_price: null,
      is_on_sale: false,
      sale_label: null,
      image_url: "https://example.com/unica.webp",
      description: null,
      active: true,
      featured: false,
      in_stock: true,
      characteristics: [],
      sizes: [],
    });

    expect(mappedLegacy.image_url).toBe("https://example.com/unica.webp");
    expect(mappedLegacy.images).toEqual(["https://example.com/unica.webp"]);

    const mappedJsonString = mapProductRow({
      id: "json-str-1",
      name: "Peça JSON String",
      sku: null,
      category: "Vestidos",
      material: "Linho",
      price: "149.90",
      sale_price: null,
      is_on_sale: false,
      sale_label: null,
      image_url: "https://example.com/1.webp",
      images: '["https://example.com/1.webp","https://example.com/2.webp"]',
      description: null,
      active: true,
      featured: false,
      in_stock: true,
      characteristics: [],
      sizes: [],
    });
    expect(mappedJsonString.images).toEqual([
      "https://example.com/1.webp",
      "https://example.com/2.webp",
    ]);

    const fullPayload = toProductPayload({
      ...multiPhotoProduct,
      image_url: "https://example.com/outdated.webp",
      images: ["https://example.com/nova-capa.webp", "https://example.com/angulo2.webp"],
    });
    expect(fullPayload.image_url).toBe("https://example.com/nova-capa.webp");
    expect((fullPayload as { images?: string[] }).images).toEqual([
      "https://example.com/nova-capa.webp",
      "https://example.com/angulo2.webp",
    ]);

    const legacyPayload = toProductPayload(multiPhotoProduct, false, false);
    expect("images" in legacyPayload).toBe(false);
    expect(legacyPayload.image_url).toBe("https://example.com/foto1.webp");
  });

  it("allows uploading multiple photos, setting cover image, and removing thumbnails in AdminPanel", async () => {
    uploadStoreImageMock.mockImplementation(async (file: File) => ({
      url: `https://example.com/${file.name}.webp`,
      original: 200000,
      compressed: 50000,
      wasCompressed: true,
    }));

    render(<AdminPanel />);

    await waitFor(() => {
      expect(screen.getByText("Vestido Midi Seda")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Novo produto/i }));

    const galleryInput = screen.getByLabelText("Escolher foto da galeria") as HTMLInputElement;
    expect(galleryInput.multiple).toBe(true);

    fireEvent.change(galleryInput, {
      target: {
        files: [
          new File(["1"], "frente.jpg", { type: "image/jpeg" }),
          new File(["2"], "costas.jpg", { type: "image/jpeg" }),
        ],
      },
    });

    await waitFor(() => {
      expect(screen.getByText("2 fotos")).toBeInTheDocument();
    });

    // Anexa mais 1 foto pela câmera sem sobrescrever as anteriores
    const cameraInput = screen.getByLabelText("Tirar foto com a câmera") as HTMLInputElement;
    fireEvent.change(cameraInput, {
      target: {
        files: [new File(["3"], "detalhe.jpg", { type: "image/jpeg" })],
      },
    });

    await waitFor(() => {
      expect(screen.getByText("3 fotos")).toBeInTheDocument();
    });

    // Remove a 3ª foto antes de salvar -> apenas 2 devem ir para upload
    fireEvent.click(screen.getByRole("button", { name: "Remover foto 3" }));
    await waitFor(() => {
      expect(screen.getByText("2 fotos")).toBeInTheDocument();
    });

    expect(screen.getByText("Capa")).toBeInTheDocument();
    const promoteButtons = screen.getAllByRole("button", { name: "Tornar Capa" });
    expect(promoteButtons).toHaveLength(1);

    // Promove a segunda foto a capa
    fireEvent.click(promoteButtons[0]!);

    // Preenche nome e preço para salvar -> Promise.all envia todas as fotos pendentes
    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Vestido Teste" } });
    fireEvent.change(screen.getByLabelText(/Preço original/i), { target: { value: "199.90" } });
    fireEvent.click(screen.getByRole("button", { name: /Salvar produto/i }));

    await waitFor(() => {
      expect(saveProductMock).toHaveBeenCalledTimes(1);
    });
    expect(uploadStoreImageMock).toHaveBeenCalledTimes(2);

    const saved = saveProductMock.mock.calls[0]?.[0] as Product;
    expect(saved.image_url).toBe("https://example.com/costas.jpg.webp");
    expect(saved.images).toEqual([
      "https://example.com/costas.jpg.webp",
      "https://example.com/frente.jpg.webp",
    ]);
  });

  it("renders secondary hover image / mobile dots on card and interactive gallery in Storefront modal", async () => {
    render(<Storefront />);

    await waitFor(() => {
      expect(screen.getByText("Vestido Midi Seda")).toBeInTheDocument();
    });

    expect(screen.getByLabelText("3 fotos disponíveis")).toBeInTheDocument();

    // Abre modal de detalhes
    fireEvent.click(screen.getByLabelText("Ver Vestido Midi Seda"));

    await waitFor(() => {
      expect(screen.getByLabelText("Miniaturas do produto")).toBeInTheDocument();
    });

    const nextBtn = screen.getByRole("button", { name: "Próxima foto" });
    fireEvent.click(nextBtn);

    const thumb3 = screen.getByRole("button", { name: "Ver foto 3 de Vestido Midi Seda" });
    fireEvent.click(thumb3);
    expect(thumb3).toHaveAttribute("aria-pressed", "true");
  });
});
