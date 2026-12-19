# DELALA–Axum — Local Labor & Job Brokerage Management System

A bilingual (English / ትግርኛ) job brokerage platform for Axum, Ethiopia. Connects workers, employers, brokers (Delala), and verification officers in one system — 15 functional interfaces, all backed by a real database.

## Stack

- **Next.js 16** (App Router, Turbopack) + React 19 + TypeScript + Tailwind CSS v4
- **Prisma 7** + `@prisma/adapter-pg` — database: PostgreSQL (Prisma Postgres)
- Auth: phone + bcrypt password, HMAC-signed session cookies (`delala_session`, 30 days)
- i18n via `lang` cookie (EN / ትግርኛ)

## The 15 interfaces

| # | Interface | Route |
|---|---|---|
| 1 | Worker Dashboard | `/worker` |
| 2 | Employer Dashboard | `/employer` |
| 3 | Broker (Delala) Dashboard | `/broker` |
| 4 | Verification Management | `/verification` |
| 5 | Job Posting & Recruitment | `/recruitment` |
| 6 | Worker & Job Matching | `/matching` |
| 7 | Commission & Payment Management | `/commissions` |
| 8 | Landing / Job Board | `/` |
| 9 | Contract & Agreement Management | `/agreements` |
| 10 | Complaint & Dispute Resolution | `/complaints` |
| 11 | Messaging, Notifications & Support | `/messages`, `/notifications`, `/support` |
| 12 | Reports & Analytics | `/reports` |
| 13 | Administration (users, roles, audit logs) | `/admin` (officer) |
| 14 | System Management (settings, security, DB stats) | `/system` (officer) |
| 15 | Local Labor Management | `/labor` (officer) |

Shared: `/settings` (account + language), `/jobs`, `/employers`, `/workers/[id]`, `/post-job`.

## Demo accounts (password `demo1234`)

| Role | Phone |
|---|---|
| Worker | `+251944000333` (Mulugeta Ayele) |
| Employer | `+251911123456` (Axum Construction PLC) |
| Broker | `+251922000111` (Fitsum Tesfay) |
| Officer | `+251933000222` (Verification Officer) |

## Development

```bash
npm install
npm run dev        # http://localhost:3000
```

Seed/reset the demo data:

```bash
npm run seed
```

## Production

```bash
npm run build      # production build (verified: 69 routes)
npm run start      # next start (default port 3000)
```

Environment: `.env` is loaded automatically. See `.env.example` for all options.

### SMS OTP (phone verification)

Phone OTP codes are generated in-app; delivery needs an SMS provider. Set in `.env`:

```bash
SMS_PROVIDER=afrosms            # or "twilio"
AFROSMS_API_KEY="..."           # afrosms: https://afromessage.com
AFROSMS_SENDER_ID="DELALA"
# or Twilio:
# TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN / TWILIO_FROM_NUMBER
```

Without `SMS_PROVIDER`, OTP codes are shown on-screen in development (demo mode) and delivery is logged to the server console.

### Online payments (Chapa)

Commission payments can be collected online via Chapa (Ethiopia). Set:

```bash
CHAPA_SECRET_KEY="CHAPSAK-..."  # https://dashboard.chapa.co
NEXT_PUBLIC_APP_URL="https://your-domain.com"   # required for the callback
```

Officers and employers see a **Pay online** button on unpaid commissions → Chapa checkout → `/api/payments/chapa/callback` verifies the transaction server-side, marks the payment PAID, updates the referral, notifies the broker, and writes an audit log. Without `CHAPA_SECRET_KEY` the button reports "Payment unavailable" and manual confirmation still works.

### Database backup

Officers can export a full JSON snapshot from **System → Backup** (keeps last 30 in `backups/`). For production, also rely on your Postgres provider's managed backups (Prisma Postgres / Neon / Supabase all include them).

### File uploads

Complaint evidence and worker photos are stored in `public/uploads/` (gitignored, max 5 MB, png/jpg/webp/pdf). Back up this folder together with the database.

## Deploying to a real server (VPS)

1. Copy the project to the server (excluding `node_modules`, `.next`)
2. `npm install && npx prisma generate`
3. Set `DATABASE_URL` / `DATABASE_URL_POOLED` / `DIRECT_URL` in `.env`, then `npx prisma migrate deploy && npm run seed`
4. `npm run build && npm run start` behind a process manager (pm2) + Nginx/Caddy for HTTPS
5. Rely on provider-managed Postgres backups plus the in-app JSON export for `public/uploads/`

## Project layout

- `src/app/` — routes & server actions (`actions.ts`)
- `src/lib/` — auth, db, queries, i18n, role shells
- `src/components/` — forms & UI per feature area
- `prisma/` — schema + seed
