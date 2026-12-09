import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Check, PackageCheck, ShoppingBag } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ACTIVE_STORE_SLUG, STORE_CONFIG } from "@/config/store.config";
import { initialData, money, priceOf } from "@/data/catalog";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/pedido")({
  component: OrderSummaryPage,
});

interface ParsedOrderItem {
  id: string;
  quantity: number;
  size: string;
}

interface ProductDisplay {
  id: string;
  name: string;
  material: string;
  price: number;
  image: string;
}

interface SupabaseProductRow {
  id?: string | number | null;
  name?: string | null;
  material?: string | null;
  price?: number | string | null;
  sale_price?: number | string | null;
  is_on_sale?: boolean | null;
  image_url?: string | null;
  image?: string | null;
  images?: unknown[] | null;
}

function decodeSizeLabel(raw: string): string {
  const clean = raw.trim();
  if (!clean || clean === "U") return "Tamanho Único";
  return clean;
}

function OrderSummaryPage() {
  const searchParams = useMemo(() => {
    if (typeof window === "undefined") return new URLSearchParams();
    return new URLSearchParams(window.location.search);
  }, []);

  const compactItems = searchParams.get("i") || "";
  const legacyItems = searchParams.get("itens") || "";
  const customerName = searchParams.get("c") || "";
  const cityOrCep = searchParams.get("loc") || "";
  const totalParam = searchParams.get("t") || "";

  const parsedItems = useMemo<ParsedOrderItem[]>(() => {
    if (compactItems.trim()) {
      return compactItems
        .split("~")
        .map((entry) => {
          const [idPart, qtyPart, ...sizeParts] = entry.split(".");
          const id = (idPart || "").trim();
          const quantity = Math.max(1, Number(qtyPart) || 1);
          const size = decodeSizeLabel(sizeParts.join("."));
          return { id, quantity, size };
        })
        .filter((item) => item.id !== "");
    }

    if (legacyItems.trim()) {
      return legacyItems
        .split(",")
        .map((entry) => {
          const [idPart, qtyPart, ...sizeParts] = entry.split(":");
          const id = decodeURIComponent((idPart || "").trim());
          const quantity = Math.max(1, Number(qtyPart) || 1);
          const size = decodeSizeLabel(decodeURIComponent(sizeParts.join(":")));
          return { id, quantity, size };
        })
        .filter((item) => item.id !== "");
    }

    return [];
  }, [compactItems, legacyItems]);

  const [productsMap, setProductsMap] = useState<Record<string, ProductDisplay>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [checkedKeys, setCheckedKeys] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      if (parsedItems.length === 0) {
        setLoading(false);
        return;
      }

      const map: Record<string, ProductDisplay> = {};

      const registerProduct = (prod: ProductDisplay) => {
        map[prod.id] = prod;
        if (prod.id.length >= 8) {
          map[prod.id.slice(0, 8)] = prod;
        }
      };

      for (const fallback of initialData.products) {
        registerProduct({
          id: String(fallback.id),
          name: fallback.name,
          material: fallback.material || "",
          price: priceOf(fallback),
          image: fallback.image_url || "",
        });
      }

      try {
        if (supabase) {
          const { data, error } = await supabase
            .from("products")
            .select("*")
            .eq("store_slug", ACTIVE_STORE_SLUG);

          if (error) {
            console.error("Erro Supabase /pedido:", error);
          } else if (Array.isArray(data)) {
            for (const rawRow of data) {
              const row = rawRow as SupabaseProductRow;
              const rowId = String(row.id ?? "").trim();
              if (!rowId) continue;

              const salePrice = Number(row.sale_price ?? 0);
              const basePrice = Number(row.price ?? 0);
              const effectivePrice =
                Boolean(row.is_on_sale) && salePrice > 0 ? salePrice : basePrice;

              const imagesArr = Array.isArray(row.images) ? row.images : [];
              const image =
                String(row.image_url ?? row.image ?? "").trim() ||
                (imagesArr.length > 0 ? String(imagesArr[0]).trim() : "");

              registerProduct({
                id: rowId,
                name: String(row.name || `Produto #${rowId}`),
                material: String(row.material ?? "").trim(),
                price: effectivePrice,
                image,
              });
            }
          }
        }
      } catch (err) {
        console.error("Erro ao buscar produtos do pedido:", err);
      } finally {
        if (isMounted) {
          setProductsMap(map);
          setLoading(false);
        }
      }
    }

    loadProducts();
    return () => {
      isMounted = false;
    };
  }, [parsedItems]);

  const toggleCheck = (key: string) => {
    setCheckedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const totalCount = parsedItems.length;
  const checkedCount = parsedItems.filter(
    (item, idx) => checkedKeys[`${item.id}-${item.size}-${idx}`],
  ).length;

  return (
    <div className="min-h-screen bg-background pb-16 text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt={STORE_CONFIG.name}
              className="h-10 w-auto object-contain"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
            <div>
              <span className="block text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">
                Separação de Pedido
              </span>
              <h1 className="font-display text-lg font-semibold leading-tight text-foreground">
                {STORE_CONFIG.name}
              </h1>
            </div>
          </div>

          <a
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Abrir Vitrine
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-5 px-4 pt-6">
        <section className="space-y-2.5 rounded-xl border border-border bg-card p-4 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              Resumo do Pedido
            </span>
            {totalParam && (
              <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-0.5 text-xs font-semibold text-primary">
                Total: {money(Number(totalParam) || 0)}
              </span>
            )}
          </div>

          <div className="space-y-1 text-sm text-foreground">
            <p>
              <span className="text-muted-foreground">Cliente:</span>{" "}
              <strong>{customerName || "Não informado"}</strong>
            </p>
            {cityOrCep && (
              <p>
                <span className="text-muted-foreground">CEP/Cidade:</span>{" "}
                <strong>{cityOrCep}</strong>
              </p>
            )}
          </div>

          {totalCount > 0 && (
            <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <PackageCheck className="h-4 w-4 text-primary" />
                Peças separadas:
              </span>
              <span className="font-semibold text-foreground">
                {checkedCount} de {totalCount}
              </span>
            </div>
          )}
        </section>

        {loading ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            Carregando fotos das peças...
          </div>
        ) : parsedItems.length === 0 ? (
          <div className="space-y-3 rounded-xl border border-border bg-card p-8 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">
              Nenhum item encontrado neste link de pedido.
            </p>
            <a
              href="/"
              className="inline-block rounded-md bg-primary px-4 py-2 text-xs font-medium text-primary-foreground"
            >
              Voltar para a vitrine
            </a>
          </div>
        ) : (
          <section className="space-y-3">
            <p className="px-1 text-xs text-muted-foreground">
              Toque em cada item para marcar como separado na sacola:
            </p>

            {parsedItems.map((item, idx) => {
              const key = `${item.id}-${item.size}-${idx}`;
              const product = productsMap[item.id];
              const isChecked = Boolean(checkedKeys[key]);

              return (
                <div
                  key={key}
                  onClick={() => toggleCheck(key)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") toggleCheck(key);
                  }}
                  className={`flex cursor-pointer items-center gap-3.5 rounded-xl border p-3 transition select-none ${
                    isChecked
                      ? "border-emerald-500/40 bg-emerald-500/5 opacity-70"
                      : "border-border bg-card hover:border-primary/50"
                  }`}
                >
                  <div className="flex h-22 w-18 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted">
                    {product?.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ShoppingBag className="h-6 w-6 text-muted-foreground/40" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">
                        {item.quantity}x
                      </span>
                      <span className="rounded border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-foreground">
                        Tam: {item.size}
                      </span>
                      {product?.material && (
                        <span className="rounded bg-secondary px-2 py-0.5 text-[11px] text-muted-foreground">
                          {product.material}
                        </span>
                      )}
                    </div>

                    <h2
                      className={`line-clamp-2 text-sm font-medium leading-snug ${
                        isChecked ? "line-through text-muted-foreground" : "text-foreground"
                      }`}
                    >
                      {product?.name || `Produto #${item.id}`}
                    </h2>

                    {product && (
                      <p className="text-sm font-semibold text-foreground">
                        {money(product.price * item.quantity)}
                      </p>
                    )}
                  </div>

                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition ${
                      isChecked
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-border bg-background"
                    }`}
                  >
                    {isChecked && <Check className="h-4 w-4 stroke-3" />}
                  </div>
                </div>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}