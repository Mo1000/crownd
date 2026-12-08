# Crownd

Online voting and awards management platform (cultural events, beauty pageants, festivals, tech trophies, and competitions) built for West Africa.

---

## Context & Purpose

Organizing awards ceremonies, talent shows, and public competitions often relies on fragmented tools for registrations, voting, Mobile Money payments, and result verification. **Crownd** centralizes the entire lifecycle in one platform:

- **Public Voting Experience**: Dedicated public event pages (`/$eventSlug`) with category browsing, nominee profiles, and both **free** and **paid** voting (MTN Mobile Money & Moov Money).
- **Organizer Workspace (`/organizer`)**: Create and configure events, manage categories and nominees, customize event branding, purchase credit packs, monitor real-time votes and revenue, and optionally configure jury weights.
- **Admin Backoffice (`/admin`)**: Oversee organizers, events, commissions, credit packs, complaints, audit logs, reports, and platform settings, as well as invite additional admins.
- **Built-in Email Workflow**: Transactional emails (verification, password reset, admin credentials) captured locally with **MailDev** during development.

---

## Tech Stack

- **Framework**: [TanStack Start](https://tanstack.com/start) (React 19, TanStack Router, TanStack Query)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4, Radix UI, Lucide Icons
- **Database & ORM**: PostgreSQL + [Drizzle ORM](https://orm.drizzle.team/) (`postgres.js`)
- **Authentication**: [Better Auth](https://www.better-auth.com/) with `@better-auth/drizzle-adapter`
- **Email**: Nodemailer + MailDev (local SMTP dev server)
- **Tooling**: Vite, Biome (lint/format), Vitest

---

## Prerequisites

- **Node.js** `>= 20`
- **pnpm**
- **PostgreSQL** (local instance or Docker container)

---

## Getting Started

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Minimum required variables:

```env
# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/crownd

# Better Auth
BETTER_AUTH_SECRET=your-secret-key-here-min-32-chars
BETTER_AUTH_URL=http://localhost:3000
VITE_BETTER_AUTH_URL=http://localhost:3000

# Environment
NODE_ENV=development

# Admin Bootstrap Secret (used by POST /api/admin/seed)
ADMIN_SEED_SECRET=your-admin-seed-secret
```

> You can generate a Better Auth secret with `pnpm dlx @better-auth/cli secret`.

### 3. Run database migrations

Apply the Drizzle migrations to your PostgreSQL database:

```bash
pnpm db:migrate
```

*(Alternatively, during rapid local prototyping, you can push the schema directly with `pnpm db:push`.)*

### 4. Seed sample data (optional)

Populate the database with default platform settings, credit packs, an admin, sample organizers, active/draft/closed events, categories, nominees, and sample votes:

```bash
pnpm db:seed
```

Default seeded test credentials:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@crownd.io` | `Admin123!@#` |
| **Organizer** | `organizer@crownd.io` | `Password123!` |
| **Organizer** | `fatou.diop@crownd.io` | `Password123!` |
| **Organizer** | `kofi.mensah@crownd.io` | `Password123!` |

### 5. Bootstrap the first Admin via API (without seeding)

If you start from an empty database without running `pnpm db:seed`, you can create the first admin account via `POST /api/admin/seed` using your `ADMIN_SEED_SECRET`:

```bash
curl -X POST http://localhost:3000/api/admin/seed \
  -H "Content-Type: application/json" \
  -H "x-admin-seed-secret: <ADMIN_SEED_SECRET>" \
  -d '{
    "name": "Super Admin",
    "email": "admin@crownd.io",
    "password": "yourStrongPassword123"
  }'
```

### 6. Start the development server

```bash
pnpm dev
```

This starts both services concurrently:
- **App**: `http://localhost:3000`
- **MailDev Web UI** (local email inbox): `http://localhost:1080` (SMTP on port `1025`)

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Start MailDev SMTP server and Vite dev server on port `3000` |
| `pnpm build` | Build the application for production |
| `pnpm preview` | Preview the production build locally |
| `pnpm test` | Run tests with Vitest |
| `pnpm check` | Run Biome lint + format checks |
| `pnpm lint` | Run Biome linter |
| `pnpm format` | Run Biome formatter |
| `pnpm db:generate` | Generate Drizzle SQL migration files |
| `pnpm db:migrate` | Run Drizzle migrations (`scripts/migrate.mjs`) |
| `pnpm db:push` | Push Drizzle schema directly to PostgreSQL |
| `pnpm db:seed` | Seed database with sample data (`scripts/seed.ts`) |
| `pnpm db:studio` | Open Drizzle Studio to browse database tables |
| `pnpm db:auth:generate` | Regenerate Better Auth Drizzle schema |

---

## Project Structure

```text
├── drizzle/                # Generated SQL migrations
├── emails/                 # Email templates and local MailDev server
├── scripts/                # Database migration & seed scripts
├── src/
│   ├── components/         # UI & feature components
│   ├── constants/          # Default platform settings & constants
│   ├── enums/              # Domain enums (roles, event status, payments, etc.)
│   ├── lib/
│   │   ├── auth.ts         # Better Auth configuration
│   │   ├── db/             # Drizzle client, schema.ts, auth.schema.ts
│   │   ├── env.ts          # Typed environment configuration
│   │   └── mailer.ts       # Nodemailer wrapper
│   ├── routes/             # TanStack Router file-based routes & API endpoints
│   ├── services/           # Server functions & React Query hooks
│   └── types/              # Shared TypeScript types
├── drizzle.config.ts
└── vite.config.ts
```
