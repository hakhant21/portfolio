# Portfolio Studio

A TypeScript-first Next.js portfolio with an interactive Three.js skill network, Prisma ORM, and PostgreSQL.

## Release commands

Use the release helper from the project root:

```bash
# Deploy a preview
./scripts/release.sh preview

# Merge the committed current branch into main and push main
./scripts/release.sh merge

# Promote a specific or the latest READY preview to production
./scripts/release.sh promote
./scripts/release.sh promote dpl_abc123

# Commit all changes and push the current branch
./scripts/release.sh push "feat: update project archive"

# Checks + commit/push + merge into main + preview deploy + production promotion
./scripts/release.sh ship "feat: update project archive"
```

NPM shortcuts are also available: `npm run release -- preview`, `npm run release:merge`, `npm run release:promote -- dpl_abc123`, and `npm run release:ship -- "feat: update site"`. Set `SKIP_CHECKS=1` to skip lint/type checks during `ship`.

The script requires `git`, Node.js, `origin` remote access, and a logged-in Vercel CLI (`npx vercel login`). `merge` requires a clean working tree, fast-forwards local `main` to `origin/main`, merges the current branch into `main` without rewriting history, and pushes `main`. `ship` commits and pushes the current branch, merges it into `main`, deploys a preview from `main`, promotes that deployment to production, and then switches back to your original branch. Merge conflicts stop the release before deployment. Production promotion aliases the linked project’s production domain (`https://www.hakhant.com` by default; override with `PRODUCTION_URL`).

## Link and deploy with Vercel

First, sign in and link this directory to the Vercel project that has a PostgreSQL database configured:

```bash
npx vercel login
npx vercel link
npx vercel env pull .env.development.local
```

Configure `DATABASE_URL` in the Vercel project’s Preview and Production environments to point to PostgreSQL (not the archived SQLite database). Vercel may redact Secret values when pulling them locally; never replace `[SENSITIVE]` placeholders with real secrets in committed files.

Deploy a preview with:

```bash
npx vercel deploy
```

The Vercel `vercel-build` script generates Prisma Client, applies pending migrations, seeds missing starter content, and builds the site. Seeding is idempotent and does not overwrite edited records. If you also want local database access, copy the PostgreSQL URL securely from the database provider into `.env.development.local`; then run `npx prisma migrate dev --name init` and `npx prisma db seed` locally. Keep that file private.

For local development with a locally available `DATABASE_URL`, run `npm run dev`. The Prisma config loads `.env.development.local` ahead of `.env`. If the Postgres integration uses `POSTGRES_PRISMA_URL` instead, map it to `DATABASE_URL` in Vercel’s project environment settings.

## Managing content

There is no admin panel. Use Prisma Studio to add or edit projects, skills, experience, and messages:

```bash
npm run db:studio
```

Experience entries connect matching skill names in the 3D network. Add the exact skill names to an experience entry’s `skills` list to create those connections. Contact form messages are stored in PostgreSQL and are never exposed by the public API.

The API supports protected project, skill, experience, and message management. Send `Authorization: Bearer $PORTFOLIO_API_TOKEN` from a private script. Keep the token secret; never place it in browser code. Public GET endpoints only return published portfolio content.

- `GET /api/projects` — published projects; accepts `q`, `category`, and `technology` filters.
- `GET /api/projects/:id-or-slug` — one published project.
- `POST /api/projects`, `PATCH /api/projects/:id`, `DELETE /api/projects/:id` — protected project management.
- `GET /api/skills` and `GET /api/experiences` — published portfolio data.
- `POST /api/skills`, `PATCH /api/skills/:id`, `DELETE /api/skills/:id` — protected skill management.
- `POST /api/experiences`, `PATCH /api/experiences/:id`, `DELETE /api/experiences/:id` — protected experience management.
- `GET /api/portfolio` — skills and experience used by the interactive graph.
- `POST /api/contact` — save a message and send a Mailtrap notification when configured.
- `GET /api/messages` — protected contact inbox.

## Mailtrap

Set `MAILTRAP_API_TOKEN` in `.env`. The starter sender and recipient are `hello@hakhant.com` and `hakhant21@gmail.com`; override them with `MAILTRAP_SENDER_EMAIL` and `CONTACT_RECEIVER` if needed. The sender domain must be verified in Mailtrap. For safe testing, set `MAILTRAP_USE_SANDBOX=true` and provide `MAILTRAP_SANDBOX_ID`.

## Database migration note

The former SQLite migration files are preserved under `prisma/migrations-sqlite-archive/`; the active schema now targets PostgreSQL. Generate PostgreSQL migrations with `prisma migrate dev` after linking and pulling the Postgres `DATABASE_URL`. Do not point the PostgreSQL schema at the old SQLite file.
