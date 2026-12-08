# Nexus AI

AI-assisted omnichannel customer support SaaS: Instagram, Messenger, WhatsApp and web chat in a single Inbox, with an AI assistant that answers from the company's knowledge base and hands over to the team when needed.

This branch (`main`) contains **the architecture foundation only**, without business modules. The full version (24 API modules, web and admin screens) is kept on the `archive/version-complete` branch.

**pnpm + Turborepo** monorepo:

| Folder            | Role                                                               | Stack                                                         |
| ----------------- | ------------------------------------------------------------------ | ------------------------------------------------------------- |
| `apps/api`        | REST + real-time API (modular monolith)                            | NestJS 11, Prisma 7, PostgreSQL + pgvector, BullMQ, Socket.IO |
| `apps/web`        | Dashboard for customer companies                                   | React 18, Vite, TanStack Router + Query, Zustand, i18next     |
| `apps/admin`      | Platform Admin console (Nexus AI team)                             | same stack as `apps/web`                                      |
| `packages/shared` | Shared API ↔ apps contract: error codes, response types, real time | TypeScript (tsup, ESM + CJS)                                  |
| `packages/ui`     | Design system: shadcn/ui components and Nexus theme (light / dark) | Tailwind CSS 4, Radix                                         |
| `packages/config` | Shared TypeScript configurations                                   |                                                               |

## Getting started

Prerequisites: Node 22, pnpm 10, Docker Desktop.

```bash
pnpm install                                   # installs everything and generates the Prisma client
cp apps/api/.env.example apps/api/.env.development
cp apps/web/.env.example apps/web/.env.local
cp apps/admin/.env.example apps/admin/.env.local

pnpm infra:up                                  # PostgreSQL 17 + pgvector, Redis, RustFS (S3), Mailpit

pnpm dev                                       # API :3000 · web :5173 · admin :5174
```

| Service            | URL                                                    |
| ------------------ | ------------------------------------------------------ |
| Customer dashboard | http://localhost:5173                                  |
| Admin console      | http://localhost:5174                                  |
| API · Swagger      | http://localhost:3000/api · http://localhost:3000/docs |
| Emails (Mailpit)   | http://localhost:8025                                  |
| Storage (RustFS)   | http://localhost:9001                                  |

The Prisma schema has no model yet: no migration or seed for now. If your local database contains tables from a previous version, start from an empty volume with `docker compose down -v`, then `pnpm infra:up`.

The storage bucket is created automatically when the API starts (outside production).

Locally, Vite proxies `/api` and `/socket.io` to the API: front end and API share the same origin, with no CORS configuration.

## Commands

| Command                                          | Effect                                                 |
| ------------------------------------------------ | ------------------------------------------------------ |
| `pnpm dev` · `dev:api` · `dev:web` · `dev:admin` | Runs everything, or a single app with its dependencies |
| `pnpm build`                                     | Production build of every package                      |
| `pnpm typecheck` · `pnpm lint` · `pnpm test`     | Checks (Jest for the API, Vitest for `shared`)         |
| `pnpm format`                                    | Prettier on the whole repository                       |
| `pnpm db:migrate` · `db:generate` · `db:studio`  | Database (Prisma)                                      |
| `pnpm infra:up` · `infra:down`                   | Docker services                                        |

## API (`apps/api`)

```
src/
├── main.ts · app.module.ts
├── common/        decorators, exception filter, response interceptor, pagination DTOs
├── utils/         constants (errors, messages, queues, events), helpers, interfaces
└── modules/       config · database · redis · queue · crypto · mail · storage · realtime · health   (infrastructure)
```

What is in place:

- Configuration validated with zod at startup: the API refuses to start if a variable is missing.
- Prisma 7 (pg adapter) without models: each module adds its own to `prisma/schema.prisma`, then runs `pnpm db:migrate`.
- A single global guard: rate limiting. No authentication: every route is public.
- Response envelopes (success and error), `ERRORS` catalog limited to the generic domains (`nest`, `storage`).
- BullMQ `mail` queue (service, processor, HTML layout) without templates: the `MAIL_TEMPLATES` registry is empty.
- Bare Socket.IO `/inbox` gateway: it accepts connections, with no rooms or events.
- S3 storage (bucket created automatically outside production), AES-256-GCM encryption, `GET /health`, Swagger at `/docs`.

Conventions for adding a module:

- One folder per domain: `src/modules/<domain>/` with `controllers/`, `services/`, `dto/requests/` and `dto/responses/`, then import the module in `app.module.ts`.
- Each route documents its response and possible errors with `@SwaggerResponse(...)`, and its success message with `@ResponseMessage(SUCCESS_MESSAGES.<domain>.<ACTION>)`.
- Responses: `{ success, statusCode, message, data, timestamp }`. Errors: `{ success: false, error: { status, code, message, errors? } }`. New codes go in `packages/shared/src/errors.ts`, one range of 1000 per domain.
- Long-running work goes in BullMQ queues (`utils/constants/queues.constant.ts`). Modules communicate through events (`DOMAIN_EVENTS`), never by importing each other's services.

## Dashboards (`apps/web`, `apps/admin`)

```
src/
├── assets/             static assets (brand logos)
├── configs/env.ts      environment variables validated with zod
├── lib/                axios client, React Query, Socket.IO (web)
├── i18n/               fr / en (+ ar on web): common keys, navigation and generic error messages
├── routes/             TanStack file-based routes: _dashboard (dashboard layout), pages in .lazy
├── features/<domain>/  api/ · components/ · hooks/ · pages/   (only `home` exists: temporary home page)
└── shared/             components (layouts, forms, ui), constants, helpers, hooks, provider, store
```

- Each app renders the full layout (collapsible sidebar, light/dark theme, language picker) and a temporary home page. The navigation has a single entry, "Home".
- **Languages: French (reference) and English on both dashboards, plus Arabic on web.** Arabic switches the whole interface to right-to-left (`dir="rtl"` on `<html>`, logical Tailwind classes, Radix direction). Adding a language = one entry in `LANGUAGES` (`i18n/index.ts`) + its translation file; a missing key fails the type check.
- **No authentication**: no session, no sign-in screen, no protected route.

## Design decisions

- **Socket.IO rather than SSE** for the Inbox, as required by the specifications.
- **Single error catalog** in `@nexus/shared`: the API, the translations and the apps' `GLOBAL_ERRORS` derive from it.
- **Zod only for environment variables** on the API side. Request bodies use class-validator.
- **Same error format in the API and the apps**: `error.errors: string[]`.
