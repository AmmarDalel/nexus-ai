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

pnpm infra:up                                  # PostgreSQL 17 + pgvector, Redis, Mailpit
pnpm --filter @nexus/api exec prisma migrate deploy   # applies the migrations
pnpm db:seed                                   # first admin console account (see below)

pnpm dev                                       # API :3000 · web :5173 · admin :5174
```

Generate the two JWT secrets of `.env.development` (the example values are refused in production):

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

The admin console has no sign-up: its first account comes from the database seed (`apps/api/prisma/seed.ts`), with `PLATFORM_ADMIN_EMAIL`, `PLATFORM_ADMIN_NAME` and `PLATFORM_ADMIN_PASSWORD` from `.env.development`. The seed is idempotent: it creates the account once and never overwrites it (nor its password). Without these variables it skips the account. In production, set them only for the first run, from the secret manager.

| Service            | URL                                                    |
| ------------------ | ------------------------------------------------------ |
| Customer dashboard | http://localhost:5173                                  |
| Admin console      | http://localhost:5174                                  |
| API · Swagger      | http://localhost:3000/api · http://localhost:3000/docs |
| Emails (Mailpit)   | http://localhost:8025                                  |

If your local database contains tables from a previous version, start from an empty volume with `docker compose down -v`, then `pnpm infra:up`.

Files (workspace logos) are stored on Cloudinary: fill `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` in `.env.development` (Cloudinary console → API Keys). `CLOUDINARY_FOLDER` keeps each environment in its own root folder (`nexus/dev`, `nexus/prod`…). The end-to-end tests replace the storage with an in-memory fake and never call Cloudinary.

Locally, Vite proxies `/api` and `/socket.io` to the API: front end and API share the same origin, with no CORS configuration.

## Commands

| Command                                          | Effect                                                 |
| ------------------------------------------------ | ------------------------------------------------------ |
| `pnpm dev` · `dev:api` · `dev:web` · `dev:admin` | Runs everything, or a single app with its dependencies |
| `pnpm build`                                     | Production build of every package                      |
| `pnpm typecheck` · `pnpm lint` · `pnpm test`     | Checks (Jest for the API, Vitest for `shared`)         |
| `pnpm test:e2e`                                  | API end-to-end tests (see below)                       |
| `pnpm format`                                    | Prettier on the whole repository                       |
| `pnpm db:migrate` · `db:seed` · `db:studio`      | Database (Prisma): migrations, seed, data browser      |
| `pnpm infra:up` · `infra:down`                   | Docker services                                        |

## API (`apps/api`)

```
src/
├── main.ts · app.module.ts · app.setup.ts (HTTP pipeline, shared with the e2e tests)
├── common/        decorators, guards, exception filter, response interceptor, pagination DTOs
├── utils/         constants (errors, messages, routes, queues, events), helpers, validators, interfaces
└── modules/       auth · members                                                   (domains)
                   config · database · redis · queue · crypto · mail · storage · audit · realtime · health
```

What is in place:

- Configuration validated with zod at startup: the API refuses to start if a variable is missing, including `NODE_ENV` (no silent fallback to development). In production it also requires `TRUST_PROXY` (the reverse proxies allowed to set `X-Forwarded-For`; `true` is refused, so clients can never choose their own IP) and refuses the example secrets: `change-me…` JWT secrets and a non-random `ENCRYPTION_KEY` (generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`).
- Prisma 7 (pg adapter): each module adds its models to `prisma/schema.prisma`, then runs `pnpm db:migrate`.
- Global guards, in order: rate limiting (counters in Redis, shared by every instance), authentication (every route is private unless `@Public()`), permissions (`@RequirePermissions(...)`).
- Response envelopes (success and error), `ERRORS` catalog shared with the apps (`@nexus/shared`).
- BullMQ `mail` queue with localized templates (fr, en, ar); jobs are deleted once sent, so links and codes do not stay in Redis.
- Socket.IO `/inbox` gateway, authenticated (see below).
- `AuditLog` of sensitive actions, Cloudinary storage behind a provider-agnostic `ObjectStorageService`, AES-256-GCM encryption, `GET /health`, Swagger at `/docs`.

### Authentication and roles

Two separate realms: workspace members (`apps/web`, `/api/auth`) and the Nexus AI team (`apps/admin`, `/api/platform/auth`). Each has its own JWT secret and audience, its own refresh cookie and its own sessions table: a token from one is refused by the other.

- **Sign-up** only records a pending request and emails a confirmation link (24 hours); the account and its workspace (14-day trial) are created when the link is used, which signs in. Until then the address belongs to nobody: a stranger cannot claim it in advance or choose its password, and each sign-up stays independent (a later one never takes over an earlier one). Signing up with a registered address gives the same answer and warns the owner of the address by email: the API never reveals which addresses have an account (same for password reset, resending the link and invitations).
- **Tokens**: 15-minute access token (`Authorization: Bearer`, kept in memory by the app) and a refresh token in an `HttpOnly`, `SameSite=Strict` cookie scoped to the auth path. Refresh rotates the token; replaying an old one revokes the whole session (theft detection). `refresh` and `sign-out` require the `x-nexus-csrf: 1` header and an allowed `Origin`.
- **Access check on every request**: live session, active member, open workspace. The role is read from the database (cached 60 s), never from the token: suspending a member or changing a role applies immediately.
- **Brute force and abuse**: per-IP rate limits, an account lock after 5 failed passwords in 15 minutes (`429` with `Retry-After`), at most 5 unsolicited emails per address and hour (confirmation, reset, invitation; extra ones are dropped silently), and a daily invitation cap per workspace (20 in trial, 200 once active). Person and workspace names, repeated in our emails, cannot contain links, addresses or markup. Passwords: argon2id, 8+ characters with an uppercase letter, a digit and a symbol.
- **Roles** (`packages/shared/src/permissions.ts`): Owner (everything, the only one who manages billing), Admin (manages Supervisors and Agents, never another Admin or the Owner), Supervisor (team conversations, analytics), Agent (assigned conversations). Only one Owner per workspace, enforced by the database.
- **Members**: invitation by email (7 days; an address that already has an account is only reported to the invitee, never to the inviter), suspension (signs out every device), reactivation, removal.
- **Nexus AI team**: password, then a 6-digit code sent by email (10 minutes, 5 attempts); 12-hour sessions.
- **Realtime**: the client sends its access token in the handshake (`auth: { token }`); the connection joins the rooms of its workspace, membership and session. It is closed when the token expires (the client reconnects with a fresh one) and as soon as the session is revoked or the member's access changes.
- A nightly task deletes expired sessions and tokens, and expired sign-up requests.

### End-to-end tests

`pnpm test:e2e` runs the real HTTP pipeline against PostgreSQL and Redis (sign-up to member removal, refresh-token theft, account lock, invitations, permissions, tenant isolation, the Nexus AI team sign-in and realtime). They read `apps/api/.env.test`: a copy of `.env.development` with `DATABASE_URL` on a `nexus_test` database and `REDIS_URL` on another Redis database (`redis://localhost:6379/1`). The tests wipe that database and refuse to run on any other.

```bash
docker compose exec postgres createdb -U nexus nexus_test
(cd apps/api && npx cross-env NODE_ENV=test prisma migrate deploy)
pnpm test:e2e
```

Conventions for adding a module:

- One folder per domain: `src/modules/<domain>/` with `controllers/`, `services/`, `dto/requests/` and `dto/responses/`, then import the module in `app.module.ts`.
- DTO names: `<Name>RequestDto` for data received by the API (body, query), `<Name>ResponseDto` for data it returns. One DTO per file, named after it (`dto/responses/signed-in-workspace.dto.ts` → `SignedInWorkspaceResponseDto`), imported directly (no barrel `index.ts`).
- Each route documents its response and possible errors with `@SwaggerResponse(...)`, and its success message with `@ResponseMessage(SUCCESS_MESSAGES.<domain>.<ACTION>)`.
- Responses: `{ success, statusCode, message, data, timestamp }`. Errors: `{ success: false, error: { status, code, message, errors? } }`. New codes go in `packages/shared/src/errors.ts`, one range of 1000 per domain.
- Long-running work goes in BullMQ queues (`utils/constants/queues.constant.ts`). A module uses another one only through what that module exports (e.g. `AuthModule` exports the session and password services that `members` and `realtime` need), never its internals; reactions to what happens elsewhere go through events (`DOMAIN_EVENTS`), such as closing the sockets of a revoked session.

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
- **No authentication screens yet**: the API is ready (see above); the sign-in, sign-up and member screens come next.

## Design decisions

- **Socket.IO rather than SSE** for the Inbox, as required by the specifications.
- **Single error catalog** in `@nexus/shared`: the API, the translations and the apps' `GLOBAL_ERRORS` derive from it.
- **Zod only for environment variables** on the API side. Request bodies use class-validator.
- **Same error format in the API and the apps**: `error.errors: string[]`.
