# Frontend

React 19 + Vite + TypeScript with **Mantine**, **TanStack Router** and **TanStack Query**.

```bash
cp .env.example .env   # optional; defaults to /api/v1 proxied to http://localhost:8000
npm install
npm run dev            # http://localhost:5173
npm run lint && npm run build
```

## Structure

```
src/
├── app/        # providers, route tree (TanStack Router), layout
├── sdk/        # generated TypeScript/Axios SDK (generated/) + shared axios client
├── shared/
│   ├── constants.ts  # all user-facing text
│   ├── icons.ts      # the only file importing lucide-react
│   ├── components/   # Mantine wrappers: inputs, button, pagination, data table (+ mobile cards)
│   └── theme/        # runtime primary colour, persisted in localStorage
└── features/<feature>/
    ├── api/          # TanStack Query queries/mutations (call the SDK)
    ├── containers/   # state + event handlers (one container per create/get/edit/delete)
    └── components/   # UI only, one component per file
```

Conventions (≤ 300 lines per file, container/component split, theme colour rules) are in
`../.claude/skills/frontend-feature/SKILL.md`.

## API SDK (generated from the backend's OpenAPI spec)

Requires Java 11+ and `uv` (the backend must be installable: `cd ../backend && uv sync`).

```bash
npm run sdk              # export -> lint -> bundle -> generate (everything)

npm run openapi:export   # FastAPI app.openapi() -> openapi/openapi.json
npm run openapi:lint     # Redocly validation (redocly.yaml); fails on errors
npm run openapi:bundle   # -> openapi/openapi.bundled.json
npm run sdk:clean        # delete src/sdk/generated
npm run sdk:generate     # openapi-generator-cli generate -i ... -g typescript-axios -o src/sdk/generated
```

`src/sdk/generated` is **git-ignored**, so run `npm run sdk` once after cloning (before `dev`/`build`).
`openapitools.json` only pins the generator version.

Re-run `npm run sdk` whenever the backend API contract changes (routes, params, Pydantic schemas,
`operation_id`s), then `npm run build`. Never edit `src/sdk/generated` or `openapi/*.json` by hand.

Usage — method names are the backend `operation_id`s:

```ts
import { healthApi } from '@/sdk'

const { data } = await healthApi.getHealth()   // data: HealthResponse
```

Axios settings (base URL from `VITE_API_BASE_URL`, timeout, interceptors, error mapping to `ApiError`)
live in one place: `src/sdk/axios-client.ts`.
