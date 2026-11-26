import { createFileRoute } from "@tanstack/react-router";
import { Storefront } from "@/components/storefront";
import { STORE_CONFIG } from "@/config/store.config";

const pageTitle = `${STORE_CONFIG.name} | Loja Online e Física em Timóteo - MG`;
const pageDescription =
  "14 anos realçando a beleza feminina. Vista-se com elegância e atitude! Frete grátis em Timóteo e região ou retirada na Av. Acesita, 264 - Olaria.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: pageTitle },
      { name: "description", content: pageDescription },
      { property: "og:title", content: pageTitle },
      { property: "og:description", content: pageDescription },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: pageTitle },
      { name: "twitter:description", content: pageDescription },
    ],
  }),
  component: Storefront,
});
