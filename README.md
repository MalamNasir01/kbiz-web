# Kwargana Biz Enterprise — Public Storefront (`kbiz-web`)

Server-rendered React Router v7 + TypeScript + CSS Modules public storefront for Kwargana Biz Enterprise.

## Quick Start (Local)

```bash
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`. Ensure `kbiz-Backend` is running at `http://localhost:8000` (or configure `API_INTERNAL_URL`).

## OpenAPI Client Sync

API types in `app/api/schema.d.ts` are generated from `openapi/schema.yaml` and must never be edited by hand.

```bash
# Pull latest schema from sibling ../kbiz-Backend and regenerate client
npm run api:sync

# Verify generated client matches committed schema (also run in CI)
npm run api:check
```

## Checks & Build

```bash
npm run lint
npm run typecheck
npm test
npm run build
```
