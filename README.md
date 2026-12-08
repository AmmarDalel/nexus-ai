# Nexus AI

Plateforme SaaS de support client omnicanal assisté par IA : Instagram, Messenger, WhatsApp et chat web réunis dans une Inbox, un assistant IA qui répond à partir de la base de connaissances de l'entreprise et passe la main à l'équipe quand il le faut.

Monorepo **pnpm + Turborepo** :

| Dossier           | Rôle                                                                             | Stack                                                                    |
| ----------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `apps/api`        | API REST + temps réel (monolithe modulaire, conforme à `ARCHITECTURE.md`)        | NestJS 11, Prisma 7, PostgreSQL + pgvector, BullMQ, Socket.IO, LangGraph |
| `apps/web`        | Dashboard des entreprises clientes (Owner, Admin, Supervisor, Agent)             | React 18, Vite, TanStack Router + Query, Zustand, i18next                |
| `apps/admin`      | Console Platform Admin (équipe Nexus AI)                                         | même socle que `apps/web`                                                |
| `packages/shared` | Contrat commun API ↔ apps : rôles, permissions, codes d'erreur, types de réponse | TypeScript (tsup, ESM + CJS)                                             |
| `packages/ui`     | Design system : composants shadcn/ui et thème Nexus (clair / sombre)             | Tailwind CSS 4, Radix                                                    |
| `packages/config` | Configurations TypeScript partagées                                              |                                                                          |

Les deux dashboards suivent la structure du template [MeryemDH/frontend-react-template](https://github.com/MeryemDH/frontend-react-template).

## Démarrage

Prérequis : Node 22, pnpm 10, Docker Desktop.

```bash
pnpm install                                   # installe tout et génère le client Prisma
cp apps/api/.env.example apps/api/.env.development
cp apps/web/.env.example apps/web/.env.local
cp apps/admin/.env.example apps/admin/.env.local

pnpm infra:up                                  # PostgreSQL 17 + pgvector, Redis, RustFS (S3), Mailpit
pnpm db:migrate                                # schéma + index vectoriel HNSW (migrations versionnées)
pnpm db:seed                                   # admin plateforme, fournisseurs IA, espace de démo

pnpm dev                                       # API :3000 · web :5173 · admin :5174
```

| Service           | URL                                                    |
| ----------------- | ------------------------------------------------------ |
| Dashboard clients | http://localhost:5173                                  |
| Console admin     | http://localhost:5174                                  |
| API · Swagger     | http://localhost:3000/api · http://localhost:3000/docs |
| Emails (Mailpit)  | http://localhost:8025                                  |
| Stockage (RustFS) | http://localhost:9001                                  |

Comptes de démo créés par le seed (mot de passe : `ADMIN_PASSWORD` du `.env.development`) :

- dashboard : `owner@atlas-shop.ma`. Le premier accès depuis un navigateur envoie un lien de confirmation, à ouvrir dans Mailpit.
- console : `admin@nexus-ai.app`. Le code à 6 chiffres arrive aussi dans Mailpit.

Le bucket de stockage est créé automatiquement au démarrage de l'API (hors production).

En local, Vite redirige `/api` et `/socket.io` vers l'API : front et API partagent la même origine, le cookie de refresh fonctionne sans configuration CORS.

Pour activer les réponses IA, renseignez `ANTHROPIC_API_KEY` et/ou `OPENAI_API_KEY` dans `apps/api/.env.development` (les embeddings de la base de connaissances utilisent OpenAI), ou saisissez les clés dans la console admin, page « Fournisseurs IA ».

## Commandes

| Commande                                         | Effet                                                     |
| ------------------------------------------------ | --------------------------------------------------------- |
| `pnpm dev` · `dev:api` · `dev:web` · `dev:admin` | Lance tout, ou une seule application avec ses dépendances |
| `pnpm build`                                     | Build de production de tous les paquets                   |
| `pnpm typecheck` · `pnpm lint` · `pnpm test`     | Vérifications (Jest pour l'API, Vitest pour `shared`)     |
| `pnpm format`                                    | Prettier sur tout le dépôt                                |
| `pnpm db:migrate` · `db:seed` · `db:studio`      | Base de données (Prisma)                                  |
| `pnpm infra:up` · `infra:down`                   | Services Docker                                           |

## API (`apps/api`)

```
src/
├── main.ts · app.module.ts
├── common/        décorateurs, guards (JWT, permissions, plateforme), filtre d'exceptions, intercepteur de réponse, DTO de pagination
├── utils/         constantes (routes, erreurs, messages, sécurité, files, événements), helpers, interfaces, validateurs
└── modules/
    ├── auth            inscription, connexion en 2 étapes (appareil inconnu → lien par email), refresh token en rotation, mot de passe, invitations
    ├── tenants · users espaces clients, membres et rôles ; gestion des espaces côté console
    ├── channels        adaptateurs Instagram / Messenger / WhatsApp / chat web
    ├── integrations    OAuth Meta · webhooks : réception Meta (signature vérifiée)
    ├── contacts · conversations · messages   Inbox, affectations, fenêtre WhatsApp de 24 h
    ├── ai-engine       graphe LangGraph (recherche → génération → décision), Copilot, fournisseurs IA, coûts
    ├── knowledge-base  ingestion (pages, textes), embeddings, recherche pgvector isolée par entreprise
    ├── automation · analytics · notifications · audit
    └── database · redis · queue · crypto · mail · storage · realtime · health   (infrastructure)
```

Conventions (détaillées dans `ARCHITECTURE.md`) :

- Contrôleurs séparés par public : `workspace-*`, `platform-*`, `public-*`, `webhook-*`. Chaque route est décrite dans `utils/constants/routes/*.constant.ts` : chemin, statut, message, erreurs possibles. Swagger en est généré.
- Toutes les routes exigent un access token, sauf `@Public()`. Les routes de la console utilisent `@PlatformRoute()` et un jeton distinct. Les droits passent par `@Permissions(...)`, contrôlés par la matrice de `@nexus/shared`.
- Réponses : `{ success, statusCode, message, data, timestamp }`. Erreurs : `{ success: false, error: { status, code, message, errors? } }`, avec les codes du catalogue `ERRORS` de `@nexus/shared`.
- Traitements longs dans des files BullMQ : messages entrants et sortants, réponses IA, indexation, automatisations, emails.
- La table `document_chunks` (index HNSW pgvector, que Prisma ne sait pas décrire) est déclarée « externe » dans `prisma.config.ts` : `prisma migrate` ne tente pas de supprimer l'index. Toute modification de cette table se fait en SQL, dans une migration.
- Les jetons des canaux sont chiffrés en AES-256-GCM. Le refresh token est stocké haché, et sa réutilisation après révocation révoque toutes les sessions.

## Dashboards (`apps/web`, `apps/admin`)

```
src/
├── configs/env.ts      variables d'environnement validées (zod)
├── lib/                client axios (refresh automatique côté web), React Query, Socket.IO (web)
├── i18n/               fr / en (les messages d'erreur sont générés depuis le catalogue partagé)
├── routes/             routes fichiers TanStack : _public (auth) et _private (connecté), pages en .lazy
├── features/<domaine>/ api/ · components/ · hooks/ · pages/
└── shared/             components (layouts, formulaires, ui), constants, helpers, hooks, provider, store
```

- **web** : tableau de bord, Inbox temps réel (liste, fil, notes internes, suggestions et réécriture Copilot, statut, priorité, mode IA), contacts, statistiques, assistant IA, base de connaissances, automatisations, entreprise, équipe, canaux, notifications. La navigation et les routes s'adaptent aux permissions du rôle.
- **admin** : connexion mot de passe + code email, vue d'ensemble (entreprises, MRR, coûts IA), gestion des entreprises (création, abonnement, suspension, désactivation, accès exceptionnel), fournisseurs IA, consommation IA, journal d'audit.

## Écarts assumés

- **Socket.IO plutôt que SSE** pour l'Inbox, comme demandé dans les spécifications.
- **Matrice de permissions plutôt que `@Roles`** : les guards et l'interface lisent la même matrice, dans `@nexus/shared`.
- **Catalogue d'erreurs unique** dans `@nexus/shared` : l'API, les traductions et `GLOBAL_ERRORS` des apps en dérivent.
- **Zod uniquement pour les variables d'environnement** côté API. Les corps de requête utilisent class-validator, comme le prévoit `ARCHITECTURE.md`.
- **Format d'erreur du template aligné sur l'API** : `error.errors: string[]` au lieu de `issues[]`.
- **Session du navigateur chiffrée avec crypto-js**, repris du template. Ce n'est qu'une obfuscation : la vraie protection reste l'access token court (15 min) et le refresh token en cookie `httpOnly`.
