# Civil ERP — Backend API

Node.js + Express + TypeScript + MySQL (via Sequelize) backend for the
Civil ERP frontend. Implements every data entity the frontend's
`frontend/src/lib/*.ts` files already model (auth, firms, customers,
documents, payments, visits, gallery, saved AI prompts, staff permissions,
website content) as a real REST API over MySQL.

The frontend still runs on its `localStorage` prototype for now — wiring it
to this API is a separate follow-up, not part of this backend.

## Stack

- **Express 4** — HTTP framework
- **Sequelize 6** + **mysql2** — ORM/DB driver (pure JS, no native binaries —
  deliberately chosen over Prisma for compatibility with constrained shared
  hosting)
- **JWT** (`jsonwebtoken`) + **bcryptjs** — stateless auth
- **multer** — file uploads to local disk
- **umzug** — migrations, runnable both via CLI and automatically on boot

## Local development

See **`DATABASE_SETUP.md`** for full step-by-step database setup (including
a Docker option). Short version:

1. Have a MySQL (or MariaDB) server running locally.
2. `cp .env.example .env` and fill in your local DB credentials.
3. `npm install`
4. `npm run migrate` — creates all tables, and also ensures a default
   super admin login exists (`superadmin@civilerp.com` / `SuperAdmin@123`
   unless overridden — see `DATABASE_SETUP.md` § 4) even if you skip step 5.
5. `npm run seed` — inserts the full demo dataset (one firm with sample
   customers, payments, etc. — same fixtures as
   `frontend/src/lib/seedDemoData.ts`; idempotent, skips if a firm already
   exists). Adds two more demo logins on top of the super admin from step 4:
   - `admin@civilerp.com` / `Admin@123`
   - `staff@civilerp.com` / `Staff@123`
6. `npm run dev` — starts the API on `http://localhost:3001` with hot reload.

`npm run build && npm run start` runs the compiled production build the
same way Hostinger will.

## API shape

Everything is under `/api/v1`. Two sub-paths skip auth entirely:
`/api/v1/public/gallery` (public portfolio items) and
`/api/v1/public/firms/:firmId/content` (public website CMS content) — these
back a no-login marketing page, same as the frontend's `Portfolio.tsx`.

Every other route requires `Authorization: Bearer <token>` from
`POST /api/v1/auth/login`. Admin/staff requests are automatically scoped to
the signed-in user's own firm; staff additionally need the matching
permission flag in `staff_permissions` (mirrors
`frontend/src/lib/staffPermissions.ts` exactly) for write operations.

## Deploying to Hostinger

This targets Hostinger's shared-hosting **Node.js App** feature (runs under
Phusion Passenger) plus a Hostinger **MySQL Database**. No SSH/VPS access is
assumed — basic shared plans often don't include it.

1. **Create the database** — hPanel → *Databases → MySQL Databases*. Create
   a database and a user, and note the credentials. The host is normally
   `localhost`, since the Node app and MySQL run on the same account —
   shared plans generally don't support (or need) remote MySQL here.
2. **Create the Node.js App** — hPanel → *Advanced → Setup Node.js App*.
   - Node.js version: an LTS Hostinger offers (18.x or 20.x). Keep this in
     sync with the `engines.node` field in `package.json`.
   - Application root: the `backend` folder.
   - Application startup file: `dist/server.js`.
   - Environment variables: set everything from `.env.example` **except**
     `PORT` — Passenger assigns that itself, and `server.ts` already reads
     `process.env.PORT`, so hardcoding it would break the app.
3. **Build before deploying.** Run `npm run build` (locally, or via hPanel's
   "Run NPM Install" step plus a `postinstall` hook) so `dist/` exists —
   Hostinger's Node runner executes compiled JS, not the TypeScript source.
   Upload `dist/`, `package.json`, `package-lock.json`, and `node_modules`
   (or let hPanel run `npm install` itself after upload).
4. **First boot runs migrations automatically.** `server.ts` calls
   `runMigrations()` on every startup; it's idempotent (checks Sequelize's
   `SequelizeMeta` table), so no manual CLI/SSH step is required. This also
   creates a default super admin login if none exists yet — see
   `DATABASE_SETUP.md` § 4 for the credentials and how to override them
   before first boot. Set `SEED_DEMO=true` as an env var for exactly one
   boot if you additionally want the full demo fixtures inserted (it's a
   no-op once a firm already exists) — then set it back to `false`.
5. **Uploads** go to `backend/uploads/<firmId>/...` on Hostinger's own disk,
   served at `/uploads/...`. This is fine at the current scale; if file
   volume grows large, swap `middleware/upload.ts`'s disk storage for an
   S3-compatible bucket later — the `file_url`/`image_url` columns are
   already just plain URL strings either way, so no schema change is needed.
6. Nothing in this API uses WebSockets or long-lived connections, so it
   fits Passenger's standard request/response model with no special
   configuration.

## Known accepted issue

`npm audit` reports a moderate advisory for `uuid` (used internally by
Sequelize, not by this project's own code) affecting its v3/v5/v6 functions
with a manually-supplied buffer — a code path Sequelize doesn't use. Fixing
it would require downgrading Sequelize to an unusably old version, so it's
left as-is.
