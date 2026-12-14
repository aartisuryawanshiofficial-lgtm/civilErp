# Database setup

Step-by-step instructions for creating the database and getting its schema
fully up to date — written so this can be followed mechanically (by Claude
or a human) without needing the rest of the codebase for context. For
deploying the API itself to Hostinger, see `README.md`'s "Deploying to
Hostinger" section instead — this file only covers the database.

## 1. Get a MySQL server running

Any MySQL 8.x or MariaDB server works. Two ways to get one locally:

**Option A — Docker (recommended for local dev):** a `docker-compose.yml`
already exists at the repo root.

```
docker compose up -d
```

This starts MySQL 8 in a container named `civil-erp-mysql`, creates an empty
`civil_erp` database, and persists data in a named volume
(`civil_erp_mysql_data`) across restarts. Defaults: root password `rootpass`,
port `3306` — override by setting `DB_PASSWORD` / `DB_NAME` / `DB_PORT` in a
`.env` file at the repo root before running `up` (docker-compose reads it
automatically), or inline: `DB_PORT=3307 docker compose up -d`.

**Option B — an existing MySQL/MariaDB instance:** just create an empty
database and a user with full privileges on it; note the host/port/name/
user/password.

## 2. Point the backend at it

```
cd backend
cp .env.example .env
```

Edit `.env` and fill in `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`,
`DB_PASSWORD` to match whatever you created in step 1. Leave everything
else at its default for local use.

## 3. Install dependencies and run migrations

```
npm install
npm run migrate
```

`npm run migrate` (backed by `umzug`, see `src/migrate.ts`) applies every
file in `src/migrations/`, in filename order, inside a tracking table
(`SequelizeMeta`) so it's safe to run repeatedly — already-applied
migrations are skipped. This is also run automatically on every server
boot (`src/server.ts`), which is why a fresh Hostinger deploy needs no
manual migration step at all.

As of this writing, `src/migrations/` contains 37 files (`001` through
`037`), covering every table the API uses:

| Range | Sets up |
|---|---|
| `001`–`003` | Firms, users, staff permissions |
| `004`–`006` | Customers, customer types, work-basis tags |
| `007`–`009` | Documents, payments, site visits |
| `010`–`011` | Gallery items, saved AI prompts |
| `012`–`015` | Public website CMS content |
| `016`–`017` | Per-firm custom domain + public-site API key |
| `018` | Site/project expenses |
| `019`–`021` | Customer material-supply flag, agreement line items |
| `022`–`024` | Artists + their ratings + service areas |
| `025`–`029` | Material vendors + their materials, ratings, categories |
| `030`–`031` | Customer location URL, site-visit photos |
| `032`–`033` | Packages (feature bundles) + linking firms to one |
| `034` | Per-staff nav/module permission flags |
| `035`–`037` | Office (non-project) running-cost expenses + their feature/permission flags |

If this table and the actual file list in `src/migrations/` ever disagree,
trust the directory listing — this is a snapshot, not generated from it.

## 4. Default super admin

Every `npm run migrate` run (and therefore every server boot too) also
calls `ensureDefaultSuperAdmin()` (`src/seed.ts`) immediately after
migrations apply. It checks whether **any** `super_admin` user already
exists; if not, it creates exactly one so a brand-new database always has
a way to log in, without needing the much heavier demo dataset below.

Default credentials (used when the corresponding env var is unset):

| | |
|---|---|
| Email / username | `superadmin@civilerp.com` |
| Password | `SuperAdmin@123` |

Override the one-time creation by setting `SUPER_ADMIN_NAME`,
`SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD` in `.env` **before** the first
`npm run migrate` on a given database. These do nothing once a super_admin
row already exists — they are not a way to reset the password later;
**change the password through the app itself after first login** on any
real deployment instead of relying on the default.

## 5. Optional: full demo dataset

Set `SEED_DEMO=true` in `.env` and start the server once (or run
`npm run seed` directly) to additionally insert the same fixture data as
`frontend/src/lib/seedDemoData.ts` — one demo firm with sample customers,
payments, documents, etc. Skipped entirely if any firm already exists, so
it's a no-op on a database that's already in real use. Never leave
`SEED_DEMO=true` set on a production deployment.

## Troubleshooting

- **`ECONNREFUSED` on `npm run migrate`/`npm run dev`** — the MySQL server
  isn't reachable at `DB_HOST:DB_PORT`. If using Docker, confirm the
  container is healthy: `docker compose ps`.
- **`ER_ACCESS_DENIED_ERROR`** — `DB_USER`/`DB_PASSWORD` in `.env` don't
  match what the database actually has.
- **Migration added later than one already applied here** — `umzug` applies
  strictly in filename order and skips anything already recorded in
  `SequelizeMeta`, so a new migration file just needs a number higher than
  the last one; no manual intervention needed.
