# Portfolio Studio

A TypeScript-first Next.js portfolio with an interactive Three.js skill network, Prisma + SQLite content storage, and a read-only public site.

## Run locally

```bash
npm install
cp .env.example .env
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). `DATABASE_URL="file:./portfolio.db"` stores SQLite data under `prisma/`. The seed script adds starter projects, skills, and experience entries without overwriting existing records.

## Managing content

There is no admin panel. Use Prisma Studio to add or edit projects, skills, experience, and messages:

```bash
npm run db:studio
```

Experience entries connect matching skill names in the 3D network. Add the exact skill names to an experience entry’s `skills` list to create those connections. Contact form messages are stored in SQLite and are never exposed by the public API. After saving a message, the contact API sends an email notification through Mailtrap when configured; a Mailtrap outage does not discard the saved message.

The API supports protected project, skill, experience, and message management. Send `Authorization: Bearer $PORTFOLIO_API_TOKEN` from a private script. Keep the token secret; never place it in browser code. Public GET endpoints only return published portfolio content.

For Mailtrap email notifications, set `MAILTRAP_API_TOKEN` in `.env`. The starter sender and recipient are `hello@hakhant.com` and `hakhant21@gmail.com`; override them with `MAILTRAP_SENDER_EMAIL` and `CONTACT_RECEIVER` if needed. The sender domain must be verified in Mailtrap. Optionally set `MAILTRAP_USE_SANDBOX=true` with a `MAILTRAP_SANDBOX_ID` to test without sending to a real recipient.

- `GET /api/projects` — published projects; accepts `q`, `category`, and `technology` filters.
- `GET /api/projects/:id-or-slug` — one published project.
- `POST /api/projects`, `PATCH /api/projects/:id`, `DELETE /api/projects/:id` — protected project management.
- `GET /api/skills` and `GET /api/experiences` — published portfolio data.
- `POST /api/skills`, `PATCH /api/skills/:id`, `DELETE /api/skills/:id` — protected skill management.
- `POST /api/experiences`, `PATCH /api/experiences/:id`, `DELETE /api/experiences/:id` — protected experience management.
- `GET /api/portfolio` — skills and experience used by the interactive graph.
- `POST /api/contact` — validate and save a contact message.
- `GET /api/messages` — protected contact inbox.

Use `npm run db:migrate -- --name describe_change` after changing the Prisma schema.

## Deployment note

SQLite needs a persistent writable filesystem. This setup is a good fit for local development or a server with a persistent disk. Many serverless platforms provide ephemeral filesystems; for those deployments, move Prisma to a managed database or attach a persistent volume. Do not deploy the local SQLite file as an ephemeral build artifact.
