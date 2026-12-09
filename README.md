# Use Camile Acessórios

Vitrine online da **Use Camile Acessórios** (Prata 925 e Semijoias), com catálogo filtrável, detalhes compartilháveis de peças, sacola de compras, aplicação de cupons, finalização de pedido via WhatsApp e painel administrativo.

## Stack utilizada

- **Framework / SSR:** [TanStack Start](https://tanstack.com/start) + [TanStack Router](https://tanstack.com/router) + [TanStack Query](https://tanstack.com/query)
- **Interface:** React 19, TypeScript, Tailwind CSS v4, Radix UI / shadcn/ui, Lucide Icons, Sonner
- **Build e Servidor:** Vite 8, Nitro
- **Testes e Qualidade:** Vitest, Testing Library, ESLint, Prettier

## Rotas principais

- `/` — Vitrine pública com banners, filtros, busca, ordenação, detalhes do produto, sacola, cupons e envio de pedido pelo WhatsApp
- `/login` — Acesso ao painel administrativo
- `/admin` — Painel de gestão de produtos, banners, barra de avisos, cupons e perfil da administradora

## Pré-requisitos

- **Node.js** 20+ (recomendado v22 ou v24)
- **npm** 10+

## Instalação

```bash
npm install
```

## Configuração de variáveis de ambiente (`.env`)

Para integrar a aplicação ao **Supabase**, crie um arquivo `.env` na raiz do projeto com as credenciais do seu projeto:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon-publica
```

> **Observação:** Atualmente o catálogo, banners, avisos e cupons operam em modo demonstração local (`localStorage` / `sessionStorage`) até a ativação da integração externa com o Supabase.

## Banco de dados (`supabase/schema.sql`)

Ao configurar o banco de dados no Supabase:

1. Acesse o painel do seu projeto no [Supabase](https://supabase.com/dashboard).
2. Abra **SQL Editor** → **New query**.
3. Copie e execute o conteúdo do arquivo `supabase/schema.sql` (ou aplique via Supabase CLI com `supabase db push` / `psql`).
4. Confirme que as tabelas, políticas de RLS e buckets de storage foram criados corretamente e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no arquivo `.env`.

## Comandos disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento em `http://localhost:8080` |
| `npm run build` | Gera o build de produção (cliente + servidor) |
| `npm run preview` | Visualiza localmente o build de produção |
| `npm test` | Executa a suíte de testes com Vitest |
| `npm run test:watch` | Executa os testes em modo watch |
| `npm run lint` | Verifica problemas de lint com ESLint |
| `npm run format` | Formata o código com Prettier |
| `npx tsc --noEmit` | Executa a checagem de tipos do TypeScript |

```
templatemestre
├─ .prettierignore
├─ .prettierrc
├─ att_lojas.py
├─ components.json
├─ eslint.config.js
├─ package-lock.json
├─ package.json
├─ public
│  ├─ favicon.png
│  ├─ logo.png
│  ├─ og-image.jpg
│  ├─ og-image.png
│  └─ robots.txt
├─ README.md
├─ roadmap.md
├─ settings.json
├─ src
│  ├─ components
│  │  ├─ admin
│  │  │  ├─ BulkPromoPanel.tsx
│  │  │  ├─ CatalogPdfModal.tsx
│  │  │  └─ StoryCardModal.tsx
│  │  ├─ admin-panel.tsx
│  │  ├─ batch-import-dialog.tsx
│  │  ├─ SplashScreen.tsx
│  │  ├─ storefront.tsx
│  │  └─ ui
│  │     ├─ accordion.tsx
│  │     ├─ alert-dialog.tsx
│  │     ├─ alert.tsx
│  │     ├─ aspect-ratio.tsx
│  │     ├─ avatar.tsx
│  │     ├─ badge.tsx
│  │     ├─ breadcrumb.tsx
│  │     ├─ button.tsx
│  │     ├─ calendar.tsx
│  │     ├─ card.tsx
│  │     ├─ carousel.tsx
│  │     ├─ chart.tsx
│  │     ├─ checkbox.tsx
│  │     ├─ collapsible.tsx
│  │     ├─ command.tsx
│  │     ├─ context-menu.tsx
│  │     ├─ dialog.tsx
│  │     ├─ drawer.tsx
│  │     ├─ dropdown-menu.tsx
│  │     ├─ form.tsx
│  │     ├─ hover-card.tsx
│  │     ├─ input-otp.tsx
│  │     ├─ input.tsx
│  │     ├─ label.tsx
│  │     ├─ menubar.tsx
│  │     ├─ navigation-menu.tsx
│  │     ├─ pagination.tsx
│  │     ├─ popover.tsx
│  │     ├─ progress.tsx
│  │     ├─ radio-group.tsx
│  │     ├─ resizable.tsx
│  │     ├─ scroll-area.tsx
│  │     ├─ select.tsx
│  │     ├─ separator.tsx
│  │     ├─ sheet.tsx
│  │     ├─ sidebar.tsx
│  │     ├─ skeleton.tsx
│  │     ├─ slider.tsx
│  │     ├─ sonner.tsx
│  │     ├─ switch.tsx
│  │     ├─ table.tsx
│  │     ├─ tabs.tsx
│  │     ├─ textarea.tsx
│  │     ├─ toggle-group.tsx
│  │     ├─ toggle.tsx
│  │     └─ tooltip.tsx
│  ├─ config
│  │  └─ store.config.ts
│  ├─ data
│  │  ├─ catalog.ts
│  │  └─ storeContent.ts
│  ├─ hooks
│  │  └─ use-mobile.tsx
│  ├─ lib
│  │  ├─ batch-retry.ts
│  │  ├─ color-contrast.ts
│  │  ├─ error-capture.ts
│  │  ├─ error-page.ts
│  │  ├─ normalize-image.ts
│  │  ├─ supabase.ts
│  │  ├─ tenant-auth.ts
│  │  └─ utils.ts
│  ├─ router.tsx
│  ├─ routes
│  │  ├─ admin.tsx
│  │  ├─ api
│  │  │  └─ analyze-product.ts
│  │  ├─ index.tsx
│  │  ├─ login.tsx
│  │  ├─ README.md
│  │  └─ __root.tsx
│  ├─ routeTree.gen.ts
│  ├─ server
│  │  └─ analyze-product.server.ts
│  ├─ server.ts
│  ├─ services
│  │  ├─ aiProductService.ts
│  │  ├─ authService.ts
│  │  ├─ catalogOptionsService.ts
│  │  ├─ couponService.ts
│  │  ├─ storageService.ts
│  │  └─ storeService.ts
│  ├─ start.ts
│  ├─ styles.css
│  ├─ test
│  │  ├─ admin-bulk-actions.test.tsx
│  │  ├─ analyze-product-api.test.ts
│  │  ├─ app-routing.test.tsx
│  │  ├─ batch-import-retry.test.tsx
│  │  ├─ bulk-promo-panel.test.tsx
│  │  ├─ catalog-options.test.ts
│  │  ├─ color-contrast.test.ts
│  │  ├─ coupons.test.ts
│  │  ├─ multi-tenant.test.ts
│  │  ├─ normalize-image.test.ts
│  │  ├─ og-meta-tags.test.ts
│  │  ├─ product-photo-inputs.test.tsx
│  │  ├─ rental-support.test.ts
│  │  ├─ setup.ts
│  │  ├─ sold-out-and-catalog-pdf.test.tsx
│  │  ├─ storefront-filters.test.tsx
│  │  ├─ story-card.test.tsx
│  │  └─ white-label-sizes.test.ts
│  ├─ types
│  │  └─ index.ts
│  ├─ utils
│  │  ├─ generateCatalogPdf.ts
│  │  ├─ generateStoryCard.ts
│  │  ├─ imageCompressor.ts
│  │  └─ productStatus.ts
│  └─ vite-env.d.ts
├─ supabase
│  ├─ migrations
│  │  ├─ 002_dynamic_categories_materials.sql
│  │  ├─ 003_hero_banner_mobile_image.sql
│  │  ├─ 004_store_promotions.sql
│  │  ├─ 005_product_sizes.sql
│  │  └─ 006_multi_tenant_store_slug.sql
│  └─ schema.sql
├─ supabase_rental_migration.sql
├─ tsconfig.json
├─ vite.config.ts
├─ vitest.config.ts
└─ vitrine-studio
   ├─ .lovable
   │  └─ project.json
   ├─ .prettierignore
   ├─ .prettierrc
   ├─ AGENTS.md
   ├─ bun.lock
   ├─ bunfig.toml
   ├─ components.json
   ├─ eslint.config.js
   ├─ package.json
   ├─ public
   │  └─ robots.txt
   ├─ README.md
   ├─ roadmap.md
   ├─ src
   │  ├─ components
   │  │  ├─ panel
   │  │  │  ├─ builder.tsx
   │  │  │  ├─ exports.ts
   │  │  │  ├─ panel-context.tsx
   │  │  │  ├─ panel-shell.tsx
   │  │  │  ├─ settings.tsx
   │  │  │  ├─ shared.tsx
   │  │  │  ├─ store-kit.tsx
   │  │  │  └─ store-management.tsx
   │  │  └─ ui
   │  │     ├─ accordion.tsx
   │  │     ├─ alert-dialog.tsx
   │  │     ├─ alert.tsx
   │  │     ├─ aspect-ratio.tsx
   │  │     ├─ avatar.tsx
   │  │     ├─ badge.tsx
   │  │     ├─ breadcrumb.tsx
   │  │     ├─ button.tsx
   │  │     ├─ calendar.tsx
   │  │     ├─ card.tsx
   │  │     ├─ carousel.tsx
   │  │     ├─ chart.tsx
   │  │     ├─ checkbox.tsx
   │  │     ├─ collapsible.tsx
   │  │     ├─ command.tsx
   │  │     ├─ context-menu.tsx
   │  │     ├─ dialog.tsx
   │  │     ├─ drawer.tsx
   │  │     ├─ dropdown-menu.tsx
   │  │     ├─ form.tsx
   │  │     ├─ hover-card.tsx
   │  │     ├─ input-otp.tsx
   │  │     ├─ input.tsx
   │  │     ├─ label.tsx
   │  │     ├─ menubar.tsx
   │  │     ├─ navigation-menu.tsx
   │  │     ├─ pagination.tsx
   │  │     ├─ popover.tsx
   │  │     ├─ progress.tsx
   │  │     ├─ radio-group.tsx
   │  │     ├─ resizable.tsx
   │  │     ├─ scroll-area.tsx
   │  │     ├─ select.tsx
   │  │     ├─ separator.tsx
   │  │     ├─ sheet.tsx
   │  │     ├─ sidebar.tsx
   │  │     ├─ skeleton.tsx
   │  │     ├─ slider.tsx
   │  │     ├─ sonner.tsx
   │  │     ├─ switch.tsx
   │  │     ├─ table.tsx
   │  │     ├─ tabs.tsx
   │  │     ├─ textarea.tsx
   │  │     ├─ toggle-group.tsx
   │  │     ├─ toggle.tsx
   │  │     └─ tooltip.tsx
   │  ├─ hooks
   │  │  └─ use-mobile.tsx
   │  ├─ lib
   │  │  ├─ error-capture.ts
   │  │  ├─ error-page.ts
   │  │  ├─ lovable-error-reporting.ts
   │  │  └─ utils.ts
   │  ├─ router.tsx
   │  ├─ routes
   │  │  ├─ configuracoes.tsx
   │  │  ├─ index.tsx
   │  │  ├─ lojas.tsx
   │  │  ├─ README.md
   │  │  └─ __root.tsx
   │  ├─ routeTree.gen.ts
   │  ├─ server.ts
   │  ├─ services
   │  │  └─ panelApi.ts
   │  ├─ start.ts
   │  ├─ styles.css
   │  └─ test
   │     ├─ app-routing.test.tsx
   │     ├─ panelApi.test.ts
   │     └─ setup.ts
   ├─ tsconfig.json
   ├─ vite.config.ts
   └─ vitest.config.ts

```