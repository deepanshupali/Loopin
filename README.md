# Loopin

Loopin makes blocked work visible, owned, and closeable. See [loopin-mvp-prd.md](loopin-mvp-prd.md)
for the product definition.

This repository currently contains **infrastructure only** — no domain logic yet. The
`/health` endpoint exists to prove the frontend → backend → Postgres chain works.

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) (for Postgres)
- [nvm](https://github.com/nvm-sh/nvm) (Node version is pinned in `.nvmrc`)

## Running locally

Postgres runs in Docker. Both apps run natively on the host.

**1. Start Postgres**

```bash
docker compose up -d
```

**2. Start the API** (http://localhost:3000)

```bash
cd Backend
nvm use
cp .env.example .env
npm install
npm run start:dev
```

**3. Start the web app** (http://localhost:5173)

```bash
cd Frontend
nvm use
cp .env.example .env
npm install
npm run dev
```

**Confirming it works:** open http://localhost:5173. The page should render:

```json
{
  "status": "ok",
  "db": true
}
```

`db: true` means the API reached Postgres. If you see `db: false`, Postgres isn't running
or `DATABASE_URL` is wrong. If you see "API unreachable", the backend isn't running.

## Postgres port

The container is published on host port **5433**, not the default 5432, so it can coexist
with a natively installed Postgres. Connect with:

```bash
psql postgresql://loopin:loopin_dev_password@localhost:5433/loopin
```

Credentials are development-only defaults and are committed deliberately.

> If you have another Postgres on this machine, double-check which one you're connected to
> before debugging a "missing table".

## Database workflow

Migrations are hand-written SQL in `Backend/migrations/`, applied in filename order:

```
0001_create_organizations.up.sql
0001_create_organizations.down.sql   # optional; without it the migration is forward-only
```

The name recorded in the `kysely_migration` table is the part before the suffix
(`0001_create_organizations`). Renaming a file that has already run will make Kysely treat
it as a new, unapplied migration — don't rename applied migrations.

```bash
cd Backend
npm run migrate:up     # apply all pending migrations
npm run migrate:down   # revert the most recent migration
npm run codegen        # regenerate src/db/types.ts from the live database
```

**Always run `codegen` after `migrate:up`.** `src/db/types.ts` is generated, not
hand-written; it is what makes Kysely queries type-safe.

## Layout

```
.nvmrc                 Node version
docker-compose.yml     Postgres only — the apps run on the host
Backend/               NestJS API
  migrations/          Hand-written SQL migrations
  src/db/              Kysely instance, migration runner, generated types
  src/health/          GET /health
Frontend/              React + Vite SPA
  src/lib/             API client
  src/features/        Feature-first modules
  src/routes/          Route components
```
