export type StoreNiche = "moda" | "acessorios";

export interface PhysicalStoreConfig {
  active: boolean;
  title: string;
  address: string;
  cityState: string;
  hours?: string;
  mapsQuery: string;
}

export interface StoreThemeConfig {
  primary: string;
  primaryHover: string;
  secondary: string;
  background: string;
  surface: string;
  foreground: string;
  mutedForeground: string;
}

export interface StoreHeroConfig {
  badge: string;
  title: string;
  subtitle: string;
}

export interface StoreConfig {
  name: string;
  niche: StoreNiche;
  whatsapp: string;
  whatsappDisplay: string;
  instagramHandle: string;
  instagramUrl: string;
  physicalStore?: PhysicalStoreConfig | undefined;
  theme: StoreThemeConfig;
  hero: StoreHeroConfig;
  defaultAnnouncement: string;
  tagline?: string;
  aboutTitle?: string;
  aboutText?: string;
}

/**
 * Configuração central White-Label da loja.
 * Altere apenas este arquivo para adaptar nome, nicho ("moda" ou "acessorios"),
 * contatos, loja física, paleta de cores e textos principais.
 */
export const STORE_CONFIG: StoreConfig = {
  name: "Maria’s Moda Feminina",
  niche: "moda", // "moda" | "acessorios"
  whatsapp: "5531985059116",
  whatsappDisplay: "(31) 98505-9116",
  instagramHandle: "@mariassroupaseacessorios",
  instagramUrl: "https://www.instagram.com/mariassroupaseacessorios/",
  physicalStore: {
    active: true,
    title: "Loja física em Timóteo",
    address: "Av. Acesita, 264 — Olaria, Timóteo - MG",
    cityState: "Olaria, Timóteo - MG",
    hours: "Seg a Sex: 09h às 19h • Sábado: 09h às 13h",
    mapsQuery: "Av. Acesita, 264 - Olaria, Timóteo - MG",
  },
  theme: {
    primary: "#141414",
    primaryHover: "#2E2E2E",
    secondary: "#E5DFD7",
    background: "#FAFAFA",
    surface: "#F2EFEA",
    foreground: "#141414",
    mutedForeground: "#5C5852",
  },
  hero: {
    badge: "14 ANOS REALÇANDO A BELEZA FEMININA • TIMÓTEO - MG",
    title: "Vista-se com elegância e atitude.",
    subtitle:
      "Moda feminina e acessórios selecionados. Retire na loja no bairro Olaria ou aproveite frete grátis para Timóteo e região.",
  },
  defaultAnnouncement:
    "Frete grátis para Timóteo e região • Retire na Av. Acesita, 264 (Olaria) ou peça pelo WhatsApp!",
  tagline: "Seu estilo merece esse destaque.",
  aboutTitle: "Mais que peças, um pouco de você.",
  aboutText:
    "Acreditamos que os detalhes revelam quem você é. Nossa curadoria reúne estilo, qualidade e personalidade para acompanhar o seu cotidiano e os seus momentos mais especiais, com atendimento próximo e envio para todo o Brasil.",
};

export const QUICK_SIZES = [
  "PP",
  "P",
  "M",
  "G",
  "GG",
  "G1",
  "Tamanho Único",
  "36",
  "38",
  "40",
  "42",
  "44",
] as const;

export const NICHE_DEFAULT_CATEGORIES: Record<StoreNiche, readonly string[]> = {
  acessorios: ["Anéis", "Colares", "Brincos", "Pulseiras", "Tornozeleiras", "Conjuntos"],
  moda: [
    "Vestidos",
    "Conjuntos",
    "Blusas & Croppeds",
    "Calças",
    "Shorts & Saias",
    "Macaquinhos & Macacões",
    "Tricot & Inverno",
    "Moda Praia",
  ],
};

export const NICHE_DEFAULT_MATERIALS: Record<StoreNiche, readonly string[]> = {
  acessorios: ["Prata 925", "Semijoia"],
  moda: [
    "Alfaiataria",
    "Linho",
    "Viscolinho",
    "Algodão",
    "Crepe",
    "Canelado",
    "Tricot",
    "Jeans",
    "Poliamida",
  ],
};

export function isFashionNiche(niche: StoreNiche = STORE_CONFIG.niche): boolean {
  return niche === "moda";
}

export function getMaterialLabel(niche: StoreNiche = STORE_CONFIG.niche): "Tecido" | "Material" {
  return niche === "moda" ? "Tecido" : "Material";
}

export function getMaterialLabelPlural(
  niche: StoreNiche = STORE_CONFIG.niche,
): "Tecidos" | "Materiais" {
  return niche === "moda" ? "Tecidos" : "Materiais";
}

export function getWhatsappUrl(
  message?: string,
  whatsappNumber: string = STORE_CONFIG.whatsapp,
): string {
  const digits = whatsappNumber.replace(/\D/g, "");
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function hasActivePhysicalStore(config: StoreConfig = STORE_CONFIG): boolean {
  return Boolean(config.physicalStore?.active);
}

export function getPhysicalStoreMapsUrl(store: PhysicalStoreConfig): string {
  const query = store.mapsQuery.trim() || `${store.address}, ${store.cityState}`;
  const params = new URLSearchParams({ api: "1", query });
  return `https://www.google.com/maps/search/?${params.toString()}`;
}

export function getDefaultBannerAlt(storeName: string = STORE_CONFIG.name): string {
  return `Banner ${storeName}`;
}

export function getStoreThemeVariables(theme: StoreThemeConfig): Record<string, string> {
  return {
    "--primary": theme.primary,
    "--primary-hover": theme.primaryHover,
    "--secondary": theme.secondary,
    "--accent": theme.secondary,
    "--background": theme.background,
    "--card": theme.background,
    "--popover": theme.background,
    "--surface": theme.surface,
    "--muted": theme.surface,
    "--foreground": theme.foreground,
    "--card-foreground": theme.foreground,
    "--popover-foreground": theme.foreground,
    "--secondary-foreground": theme.foreground,
    "--accent-foreground": theme.foreground,
    "--muted-foreground": theme.mutedForeground,
    "--ring": theme.primary,
  };
}

export function buildRootThemeCss(theme: StoreThemeConfig = STORE_CONFIG.theme): string {
  const entries = Object.entries(getStoreThemeVariables(theme))
    .map(([key, value]) => `${key}:${value};`)
    .join("");
  return `:root{${entries}}`;
}

export function applyStoreTheme(
  theme: StoreThemeConfig = STORE_CONFIG.theme,
  storeName: string = STORE_CONFIG.name,
): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  for (const [variable, value] of Object.entries(getStoreThemeVariables(theme))) {
    root.style.setProperty(variable, value);
  }
  if (!document.title.trim()) {
    document.title = storeName;
  }
}

export function toggleQuickSize(currentSizes: string[], size: string): string[] {
  const exists = currentSizes.includes(size);
  const next = exists ? currentSizes.filter((item) => item !== size) : [...currentSizes, size];
  const orderIndex = new Map<string, number>(QUICK_SIZES.map((label, index) => [label, index]));
  return [...next].sort((a, b) => {
    const idxA = orderIndex.get(a);
    const idxB = orderIndex.get(b);
    if (idxA !== undefined && idxB !== undefined) return idxA - idxB;
    if (idxA !== undefined) return -1;
    if (idxB !== undefined) return 1;
    return a.localeCompare(b, "pt-BR");
  });
}
