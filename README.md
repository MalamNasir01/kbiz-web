# Kwargana Biz Enterprise — Public Storefront (`kbiz-web`)

Mobile-first, server-rendered (SSR) React storefront for Kwargana Biz Enterprise. Sells for the Paint Shop only (`app/lib/store.ts`); the backend and admin still run every business unit. Supports browsing by colour and size, guest checkout with Nigerian phone normalization, WhatsApp click-to-chat confirmation (without leaking delivery addresses), and order status tracking.

- **Backend repository:** https://github.com/MalamNasir01/kbiz-Backend
- **Admin + POS repository:** https://github.com/MalamNasir01/kbiz-admin

## Stack

- React 19, TypeScript, React Router v7 (Framework Mode SSR + Express 5)
- Plain CSS with CSS Modules & shared design tokens (no Tailwind)
- Generated OpenAPI TypeScript client (`openapi-typescript` + `openapi-fetch`) — never hand-write API types
- Vitest & Playwright

## Quick Start (Local Development)

1. Start `kbiz-Backend` on `http://localhost:8000` (see `kbiz-Backend/README.md`).
2. Install and run the storefront:
   ```bash
   cp .env.example .env
   npm install
   npm run dev
   ```
   Open http://localhost:5173

### Production SSR Preview Locally
```bash
npm run build
PORT=5173 API_INTERNAL_URL=http://127.0.0.1:8000 npm start
```

## OpenAPI Client Sync

Whenever `kbiz-Backend/openapi/schema.yaml` changes (cloned side-by-side in `../kbiz-Backend`):
```bash
npm run api:sync    # Copies schema & regenerates app/api/schema.d.ts
npm run api:check   # Verifies generated client matches schema (enforced in CI)
```

## Quality Checks & Tests

```bash
npm run lint
npm run typecheck
npm run test        # Vitest unit tests
npm run api:check   # OpenAPI drift check
npm run build       # Production SSR client + server bundle
npm run test:e2e    # Playwright E2E (requires running backend + storefront)
```
