# DELALA-AKU — Complete Project Documentation

**Version:** 1.0
**Platform:** Web-based Labor Brokerage and Job Matching System
**Region:** Axum, Tigray, Ethiopia

---

# TABLE OF CONTENTS

1. System Overview
2. User Roles and Access
3. Feature Documentation by Module
4. User Guides (per role)
5. Technical Architecture
6. Database Documentation
7. API Reference
8. Security Documentation
9. Deployment Guide
10. Environment Configuration
11. Maintenance and Administration
12. Troubleshooting
13. FAQ

---

# 1. SYSTEM OVERVIEW

DELALA-AKU is a web-based platform that formalizes labor brokerage in the Axum region. It connects workers seeking employment with employers posting jobs, while brokers earn transparent commissions for referrals and government officers oversee verification and reporting.

## Core Workflow

```
Worker registers → uploads ID + CV → profile verified by officer
                                    ↓
Employer registers → posts job → job appears on public board
                                    ↓
Broker refers worker → commission recorded
                                    ↓
Worker applies → employer reviews → shortlist → interview → hire
                                    ↓
Digital contract generated → both parties sign → worker starts
                                    ↓
Employer pays commission (Chapa) → broker requests payout → officer approves
```

## Key Statistics

| Metric | Value |
|---|---|
| Application routes | 87 |
| Database tables | 24 |
| User roles | 5 |
| Supported languages | 3 (English, Tigrinya, Amharic) |
| Payment gateway | Chapa |
| Video calls | Jitsi Meet |
| Deployment | Vercel (serverless) |
| Database | PostgreSQL (Prisma Postgres) |

---

# 2. USER ROLES AND ACCESS

| Role | Access Level | Dashboard |
|---|---|---|
| **WORKER** | Own profile, jobs, applications, contracts | `/worker` |
| **EMPLOYER** | Own company, jobs, applicants, contracts, payments | `/employer` |
| **BROKER** | Own referrals, earnings, payouts, matching | `/broker` |
| **OFFICER** | Verification, admin, labor, system, commissions | `/verification` |
| **SUPPORT_STAFF** | Support tickets, complaints | `/support` |

Access is enforced server-side on every route and server action. Users cannot access pages outside their role.

---

# 3. FEATURE DOCUMENTATION BY MODULE

## 3.1 Authentication Module

### Registration
- Three registration forms: Worker, Employer, Broker
- Required fields vary by role (see Section 4)
- Optional email for email-based login
- Document upload during registration (ID, photo, CV)

### Login
- Accepts **phone number OR email** + password
- Account lockout after 5 failed attempts (15 minutes)
- Session-based authentication with HTTP-only cookies

### Password Reset
- Self-service via `/forgot-password`
- Phone number → OTP code → new password
- OTP expires in 10 minutes
- Demo mode: code displayed on screen when SMS not configured

### Phone Verification
- OTP verification in Settings
- Six-digit code, 10-minute expiry
- Marks `phoneVerified` flag on user profile

## 3.2 Worker Module

### Profile Management (`/worker/profile`)
- Personal information: name, phone, email, DOB, gender, alt phone
- Identity: ID type, ID number, address, kebele
- Professional: occupation, skills, education, experience, work history
- Preferences: expected salary, job type, availability, location
- Documents: photo upload, CV upload
- **Profile completeness meter** — percentage indicator encouraging complete profiles

### Job Alerts
- Set keyword + location preferences
- Automatic notification when matching jobs are posted
- Multiple alerts supported

### Job Search (`/worker/jobs`)
- Browse all open jobs with filters
- **Saved jobs tab** — view favorited jobs
- Heart icon to favorite/unfavorite
- Click job → detail page → Apply

### Applications (`/worker/applications`)
- Visual status timeline: Applied → Shortlisted → Interview → Hired
- Real-time status updates from employer actions

### Contracts (`/worker/contracts`)
- View signed digital contracts
- Download/print contracts
- Sign contracts digitally
- Upload signed scan
- Review employer after contract completion (star rating + comment)

### Communication
- Messages (`/messages`) — text, attachments, read receipts
- Video calls — Jitsi integration with ringing notification popup

## 3.3 Employer Module

### Dashboard (`/employer`)
- Statistics: applicants, open jobs, hired count, hire rate
- Applications chart — 6-month bar chart

### Job Posting (`/employer/post-job`)
- Full job specification: title, profession, department, location
- Requirements: workers needed, experience, working hours
- Terms: employment type, duration, payment frequency
- Qualifications: required skills, education
- Compensation: salary min/max
- Description, deadline, publish/draft option

### Job Management (`/employer/jobs`)
- Edit job details
- Close/reopen jobs
- View job performance

### Applicant Management (`/employer/applicants`)
- Review all applications per job
- Update status: Applied → Shortlisted → Interview → Hired/Rejected
- Add rejection/advancement reasons
- Schedule interviews with date/time

### Shortlist (`/employer/shortlist`)
- Star/favorite top candidates
- Quick access to candidate profiles

### Contracts (`/employer/contracts`, `/agreements`)
- Generate digital contracts for hired workers
- Customize all clauses (salary, hours, benefits, duties, termination, disputes)
- Print contracts for physical signature
- Upload signed documents
- Add amendments

### Payments (`/employer/payments`)
- Commission payment via Chapa checkout
- Payment history and status
- Test mode: simulated payments (live mode requires business registration)

### Reports (`/employer/reports`)
- Hiring statistics
- Application trends
- Export capabilities

### Profile (`/employer/profile`)
- Company details: name, business type, TIN, employee count
- Contact: address, contact person, email

## 3.4 Broker Module

### Dashboard (`/broker`)
- Referrals count, commission earned, placement status

### Find Workers (`/broker/workers`)
- Browse registered workers
- View worker profiles (skills, location, experience)

### Find Jobs (`/broker/jobs`)
- Browse open jobs for referral opportunities

### Matching (`/matching`)
- Multi-criteria worker-job matching
- Filters: name, profession, skills, location, experience, availability, employment type, verified only
- Select job → see suitable workers

### Referrals (`/broker/referrals`)
- Refer worker to job with commission amount
- Track referral status (pending → placed → paid)
- Unique broker code (DLB-XXX) for tracking

### Earnings (`/broker/earnings`)
- 6 stat cards: Total / This Month / Pending / Received / Paid Out / Balance
- **Payout details** — configure method (Telebirr/Bank/Cash), phone, bank, account
- **Request payout** — amount + note
- **Payout history** — status of all requests
- **Leaderboard** — ranked broker performance

### Contracts (`/broker/contracts`)
- View contracts for referred workers

### Payments (`/broker/payments`)
- Payment records and history

## 3.5 Officer Module

### Verification Dashboard (`/verification`)
- Overview of pending verifications
- Quick links to all verification queues
- Matching tool access

### Pending Reviews (`/verification/pending`)
- List of submitted documents awaiting review
- **Bulk actions** — select multiple → approve/reject all at once
- Individual approve/reject per item

### Verify Employers (`/verification/employers`)
- Review company documents (TIN, business license)
- Approve/reject with reasons

### Verify Brokers (`/verification/brokers`)
- Review broker identity documents
- Approve/reject with reasons

### Rejected Records (`/verification/rejected`)
- View rejected submissions with reasons
- Resubmission tracking

### Commissions (`/commissions`)
- Full commission ledger
- Filters: broker, date range
- **Mark paid out** — record manual payouts (Telebirr/Cash/Bank)
- **Payout requests** — approve/reject broker withdrawal requests
- **Adjustments** — manual commission adjustments with evidence
- **Evidence upload** — attach payment receipts
- Export CSV

### Labor Office (`/labor`)
- Regional labor statistics
- Date range filters
- Export CSV

### Admin (`/admin`)
- User management: all registered users
- Change user roles
- Reset user passwords
- Suspend/reactivate accounts
- Unlock locked accounts
- Create staff users

### System (`/system`)
- Platform settings: name, tagline
- Database backups: create, download, restore
- System health monitoring

### Reports (`/reports`)
- Platform-wide reports
- Print-optimized views
- Export capabilities

## 3.6 Support Staff Module

### Support Tickets (`/support`)
- View all tickets (filterable)
- Respond to tickets with messages
- Assign tickets to staff members
- Update status: Open → In Progress → Resolved
- View ticket history

### Complaints (`/complaints`)
- View all complaints
- Investigate with notes
- Resolve with resolution text
- Assign to staff
- Upload evidence

---

# 4. USER GUIDES

## 4.1 Worker Guide — Step by Step

### Step 1: Register
1. Go to `/register` → click "I'm a Worker"
2. Fill all fields (see DEMO-DATA.md for examples)
3. Upload photo and CV
4. Submit → account created

### Step 2: Complete Profile
1. Login → go to Profile (`/worker/profile`)
2. Fill all fields — watch the profile meter reach 100%
3. Set job alert: keywords + location

### Step 3: Find and Apply
1. Go to Find Jobs (`/worker/jobs`)
2. Browse or search jobs
3. Click ❤️ to save favorites → check Saved tab
4. Click a job → review details → Apply
5. Track in Applications — watch status timeline update

### Step 4: Contract and Work
1. When hired → Contracts page shows agreement
2. Review terms → sign digitally
3. Message employer for interview details
4. After completion → review employer with stars

## 4.2 Employer Guide — Step by Step

### Step 1: Register
1. `/register` → "I'm an Employer"
2. Fill company details + contact person
3. Submit → account created (pending verification)

### Step 2: Post a Job
1. Dashboard → Post Job
2. Fill all fields (title, profession, salary, skills, deadline)
3. Select "Publish" → job goes live immediately

### Step 3: Manage Applicants
1. Applicants page → see all applications
2. Update status: Shortlisted → Interview → Hired
3. Schedule interviews with date/time

### Step 4: Contract and Pay
1. For hired workers → generate contract with all clauses
2. Print for signature → upload signed copy
3. Pay broker commission via Chapa checkout

## 4.3 Broker Guide — Step by Step

### Step 1: Register
1. `/register` → "I'm a Broker"
2. Fill personal + ID details + bio
3. Submit → pending verification by officer

### Step 2: Refer Workers
1. Find Jobs → pick a job
2. Referrals → select job + worker + commission amount
3. Track referral status

### Step 3: Earn and Withdraw
1. Earnings page → see accumulated commissions
2. Set payout details (Telebirr number or bank account)
3. Request payout → wait for officer approval
4. Check leaderboard for ranking

## 4.4 Officer Guide — Step by Step

### Step 1: Verify Users
1. Verification → Pending Reviews
2. Review documents → bulk approve or reject
3. Check Verify Employers / Verify Brokers queues

### Step 2: Manage Platform
1. Admin → view all users → reset passwords, change roles, suspend
2. Create support staff accounts
3. Commissions → approve payouts, mark paid out, adjust
4. Labor → export statistics CSV
5. System → backup database, update settings

### Step 3: Handle Issues
1. Complaints → investigate → resolve with notes
2. Audit logs → review all sensitive actions

## 4.5 Support Staff Guide

1. Login → Support page shows all tickets
2. Open ticket → read details → type response → submit
3. Assign to colleague if needed
4. Update status as work progresses
5. Complaints page → investigate and resolve formally

---

# 5. TECHNICAL ARCHITECTURE

## 5.1 Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENT BROWSER                            │
│  React 19 + TypeScript + Tailwind CSS v4                     │
│  Server Components · Client Components · PWA                 │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTPS
┌──────────────────────────▼──────────────────────────────────┐
│              NEXT.JS 16 APPLICATION LAYER                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │ Server Actions│  │ API Routes   │  │ Middleware/Auth  │   │
│  │ (60+ actions) │  │ (6 endpoints)│  │ (session, RBAC)  │   │
│  └──────────────┘  └──────────────┘  └──────────────────┘   │
│  Business Logic · Validation · Audit Logging · i18n          │
└──────────────────────────┬──────────────────────────────────┘
                           │ Prisma ORM (parameterized queries)
┌──────────────────────────▼──────────────────────────────────┐
│                  POSTGRESQL DATABASE                         │
│  Prisma Postgres · 24 tables · ACID transactions             │
│  Automated backups · Point-in-time recovery                  │
└─────────────────────────────────────────────────────────────┘
```

## 5.2 Technology Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| Framework | Next.js | 16.5.2 | Full-stack React framework |
| UI Library | React | 19 | Component-based UI |
| Language | TypeScript | 5.x | Type-safe development |
| Styling | Tailwind CSS | v4 | Utility-first CSS |
| ORM | Prisma | 7.10 | Database access and migrations |
| Database | PostgreSQL | — | Relational data store |
| Auth | Custom sessions | — | Cookie-based auth + bcrypt |
| Payments | Chapa API | — | Ethiopian payment gateway |
| Video | Jitsi Meet | — | Open-source video conferencing |
| SMS | AfroSMS/Twilio | — | OTP delivery |
| Hosting | Vercel | — | Serverless deployment |
| Icons | Lucide React | — | Icon library |

## 5.3 Request Flow

1. User request → Next.js middleware checks session cookie
2. Valid session → route handler or server component loads
3. Server component fetches data via Prisma queries
4. Page renders with data → sent to client
5. User interaction → server action called → business logic executes
6. Database updated → `revalidatePath` refreshes affected pages
7. Response returned → UI updates

## 5.4 Directory Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (public)/           # Landing, jobs, about, legal
│   ├── login/              # Authentication
│   ├── register/           # Registration forms
│   ├── forgot-password/    # Password reset
│   ├── worker/             # Worker dashboard pages
│   ├── employer/           # Employer dashboard pages
│   ├── broker/             # Broker dashboard pages
│   ├── verification/       # Officer verification pages
│   ├── recruitment/        # Recruitment officer pages
│   ├── support/            # Support staff pages
│   ├── admin/              # Admin panel
│   ├── labor/              # Labor office statistics
│   ├── system/             # System settings
│   ├── commissions/        # Commission management
│   ├── matching/           # Worker-job matching
│   ├── messages/           # Messaging
│   ├── notifications/      # Notifications
│   ├── agreements/         # Contract registry
│   ├── complaints/         # Complaint handling
│   ├── reports/            # Reports
│   ├── settings/           # Account settings
│   ├── jobs/[id]/          # Job detail pages
│   ├── workers/[id]/       # Worker profile pages
│   ├── video/[room]/       # Video call rooms
│   └── api/                # API routes
├── components/             # React components
│   ├── app/                # AppShell, shared UI
│   ├── register/           # Registration forms
│   ├── worker/             # Worker-specific components
│   ├── employer/           # Employer-specific components
│   ├── broker/             # Broker-specific components
│   ├── verification/       # Verification components
│   ├── support/            # Support components
│   ├── complaints/         # Complaint components
│   ├── agreements/         # Contract components
│   ├── messaging/          # Messaging components
│   ├── payments/           # Payment components
│   ├── reviews/            # Review components
│   ├── admin/              # Admin components
│   ├── system/             # System components
│   ├── tools/              # Utility components
│   ├── jobs/               # Job components
│   ├── landing/            # Landing page components
│   └── legal/              # Legal page components
├── lib/                    # Utilities and services
│   ├── auth.ts             # Session management
│   ├── db.ts               # Prisma client
│   ├── queries.ts          # Database queries (2000+ lines)
│   ├── actions.ts          # Server actions (2300+ lines)
│   ├── i18n.ts             # Translations (3 languages)
│   ├── chapa.ts            # Chapa payment integration
│   ├── sms.ts              # SMS gateway integration
│   ├── uploads.ts          # File upload handling
│   ├── video.ts            # Video room management
│   └── *-shell.ts          # Role navigation shells
└── generated/prisma/       # Prisma client (auto-generated)
```

---

# 6. DATABASE DOCUMENTATION

## 6.1 Schema Overview

The database uses PostgreSQL with 24 tables organized around the central `User` entity:

### Core Entities

**User** — Central entity for all platform users
- `id`, `fullName`, `phone` (unique), `email` (unique, optional)
- `passwordHash`, `role` (WORKER/EMPLOYER/BROKER/OFFICER/SUPPORT_STAFF)
- `isActive`, `phoneVerified`, `otpCode`, `otpExpires`
- `failedLoginAttempts`, `lockedUntil`
- `lastLoginAt`, `createdAt`, `updatedAt`

**WorkerProfile** — Worker-specific data (1:1 with User)
- `occupation`, `skills`, `experience`, `education`
- `location`, `address`, `kebele`, `dob`, `gender`
- `idType`, `idNumber`, `altPhone`
- `workHistory`, `expectedSalary`, `jobType`, `availability`
- `photoUrl`, `cvUrl`, `bio`

**EmployerProfile** — Company data (1:1 with User)
- `companyName`, `businessType`, `tin`, `employeeCount`
- `address`, `contactPerson`, `email`
- `logoUrl`, `description`

**BrokerProfile** — Broker data (1:1 with User)
- `brokerCode` (unique, e.g., DLB-001)
- `bio`, `idType`, `idNumber`, `address`
- `payoutMethod`, `payoutPhone`, `payoutBank`, `payoutAccount`

### Job and Application Entities

**Job** — Job postings
- `title`, `profession`, `department`, `location`
- `description`, `requiredSkills`, `educationReq`
- `requiredWorkers`, `experienceReq`, `workingHours`
- `employmentType`, `duration`, `paymentFrequency`
- `salaryMin`, `salaryMax`, `deadline`
- `employerId` → User, `status` (OPEN/CLOSED/DRAFT)
- `publishedAt`, `createdAt`

**Application** — Worker applications
- `jobId` → Job, `workerId` → User
- `status` (APPLIED/ACTIVE/INTERVIEW/HIRED/REJECTED)
- `coverLetter`, `appliedAt`, `updatedAt`

**Contract** — Digital employment contracts
- `applicationId` → Application
- `jobType`, `salaryType`, `salary`, `workingHours`
- `duration`, `startDate`, `endDate`, `probation`
- `benefits`, `leavePolicy`
- `employerDuties`, `employeeDuties`, `responsibilities`
- `terminationClause`, `disputeClause`, `brokerDuty`
- `status` (DRAFT/ACTIVE/COMPLETED/TERMINATED)
- `signedDocUrl`, `createdAt`

**ContractAmendment** — Contract modifications
- `contractId` → Contract, `note`, `createdAt`

### Financial Entities

**Referral** — Broker referrals
- `brokerId` → User, `workerId` → User, `jobId` → Job
- `commission`, `status` (PENDING/ACTIVE/PAID/REJECTED)
- `workerName` (for unregistered workers)

**Payment** — Commission payments
- `referralId` → Referral, `employerId` → User
- `amount`, `currency`, `status` (PENDING/PAID/FAILED)
- `txRef` (Chapa transaction reference)
- `payoutMethod`, `payoutNote`, `payoutAt`, `payoutById`
- `evidenceUrl`

**PayoutRequest** — Broker withdrawal requests
- `brokerId` → User, `amount`, `note`
- `method`, `status` (PENDING/APPROVED/REJECTED/PAID)
- `processedById`, `processedAt`, `rejectionReason`

### Communication Entities

**Message** — In-platform messages
- `senderId`, `recipientId` → User
- `body`, `attachmentUrl`
- `read`, `deliveredAt`, `createdAt`

**Notification** — User notifications
- `userId` → User, `title`, `body`, `link`
- `read`, `createdAt`

### Verification and Compliance

**Verification** — Document verification submissions
- `userId` → User, `documentType`, `documentUrl`
- `status` (PENDING/APPROVED/REJECTED)
- `reviewedById`, `reviewedAt`, `rejectionReason`

**SupportTicket** — Support requests
- `userId` → User, `subject`, `category`, `priority`
- `status` (OPEN/IN_PROGRESS/RESOLVED)
- `assignedToId`, `response`, `createdAt`, `resolvedAt`

**Complaint** — Formal complaints
- `userId` → User, `category`, `reason`, `respondent`
- `priority`, `details`, `evidenceUrl`
- `status`, `investigation`, `resolution`
- `assignedToId`, `jobId`, `contractId`

**Review** — Employer/worker reviews
- `contractId` → Contract, `reviewerId` → User
- `rating` (1-5), `comment`, `createdAt`

### System Entities

**JobAlert** — Worker job alert preferences
- `userId` → User, `keywords`, `location`, `active`

**FavoriteJob** — Saved jobs
- `userId` → User, `jobId` → Job

**AuditLog** — System audit trail
- `actorId` → User, `action`, `entity`, `entityId`, `detail`
- `createdAt`

**Feedback** — Platform feedback
- `userId` → User, `rating`, `comment`, `createdAt`

**SystemBackup** — Database backup records
- `name`, `sizeKb`, `createdAt`, `createdById`

**Setting** — System configuration
- `key`, `value`

**Upload** — File upload records
- `userId` → User, `filename`, `path`, `mimeType`, `size`

**UserBlock** — User blocking
- `blockerId` → User, `blockedId` → User, `createdAt`

## 6.2 Key Relationships

```
User (1) ─── (1) WorkerProfile
User (1) ─── (1) EmployerProfile
User (1) ─── (1) BrokerProfile
User (1) ─── (N) Job (as employer)
User (1) ─── (N) Application (as worker)
Job (1) ─── (N) Application
Application (1) ─── (1) Contract
Contract (1) ─── (N) ContractAmendment
Contract (1) ─── (N) Review
User (1) ─── (N) Referral (as broker)
Referral (1) ─── (N) Payment
User (1) ─── (N) PayoutRequest
User (1) ─── (N) Message (sent)
User (1) ─── (N) Message (received)
User (1) ─── (N) Notification
User (1) ─── (N) Verification
User (1) ─── (N) SupportTicket
User (1) ─── (N) Complaint
User (1) ─── (N) AuditLog
User (1) ─── (N) JobAlert
User (1) ─── (N) FavoriteJob
```

## 6.3 Enums

| Enum | Values |
|---|---|
| Role | WORKER, EMPLOYER, BROKER, OFFICER, SUPPORT_STAFF |
| ApplicationStatus | APPLIED, ACTIVE, INTERVIEW, HIRED, REJECTED |
| PaymentStatus | PENDING, PAID, FAILED |
| ContractStatus | DRAFT, ACTIVE, COMPLETED, TERMINATED |
| ReferralStatus | PENDING, ACTIVE, PAID, REJECTED |
| PayoutStatus | PENDING, APPROVED, REJECTED, PAID |
| VerificationStatus | PENDING, APPROVED, REJECTED |
| TicketStatus | OPEN, IN_PROGRESS, RESOLVED |
| ComplaintStatus | OPEN, INVESTIGATING, RESOLVED, APPEALED |
| JobStatus | DRAFT, OPEN, CLOSED |
| EmploymentType | FULL_TIME, PART_TIME, TEMPORARY, CONTRACT |
| PaymentFrequency | DAILY, WEEKLY, MONTHLY, PROJECT_BASED |
| PayoutMethod | TELEBIRR, BANK, CASH |

---

# 7. API REFERENCE

## 7.1 Payment Callback

**GET `/api/payments/chapa/capa/callback`**
- Chapa redirects here after payment
- Verifies transaction via Chapa API
- Updates Payment status to PAID
- Notifies broker and employer

## 7.2 File Download

**GET `/api/file/[id]`**
- Authenticated file download
- Checks user permissions
- Returns file with correct MIME type

## 7.3 Database Backup

**GET `/api/backup`**
- Officer-only endpoint
- Downloads latest database backup
- Supports `?file=` parameter for specific backup

## 7.4 CSV Exports

| Endpoint | Data | Format |
|---|---|---|
| `/commissions/export` | Commission records | CSV |
| `/labor/export` | Labor statistics | CSV |
| `/reports/export` | Platform reports | CSV |

---

# 8. SECURITY DOCUMENTATION

## 8.1 Authentication Security

| Measure | Implementation |
|---|---|
| Password storage | bcrypt hashing, cost factor 10 |
| Session management | HTTP-only secure cookies, server-side validation |
| Login protection | Account lockout after 5 failures (15 min) |
| OTP security | 6-digit code, 10-minute expiry, single-use |
| Password reset | OTP-verified, no email leakage |

## 8.2 Authorization Security

| Measure | Implementation |
|---|---|
| Role-based access | RBAC enforced on every server action |
| Route protection | Middleware checks session on protected routes |
| Data isolation | Users see only their own data (except officers) |
| File access | Authenticated download routes check permissions |

## 8.3 Data Security

| Measure | Implementation |
|---|---|
| SQL injection | Prisma ORM parameterized queries |
| XSS | React auto-escaping, CSP headers |
| CSRF | Server actions with origin validation |
| Audit trail | All sensitive actions logged to AuditLog |
| Data backup | Automated database backups via /system |

## 8.4 Payment Security

| Measure | Implementation |
|---|---|
| Transaction verification | Server calls Chapa verify API independently |
| No client trust | Callback parameters never trusted alone |
| Idempotency | Payment records prevent double-processing |
| Amount validation | Server validates amounts against referral records |

## 8.5 Compliance

- Passwords never stored in plain text
- Personal data (phone, ID) protected by authentication
- Audit logs provide accountability
- Document uploads restricted by file type and size
- Session cookies marked Secure and HttpOnly

---

# 9. DEPLOYMENT GUIDE

## 9.1 Prerequisites

- Node.js 20+
- PostgreSQL database (or Prisma Postgres account)
- Vercel account (or any Node.js hosting)
- Chapa account (for payments)
- AfroSMS/Twilio account (for SMS, optional)

## 9.2 Local Development

```bash
# Clone repository
git clone https://github.com/hlawe386-lang/delala-aku.git
cd delala-aku

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your credentials

# Generate Prisma client
npx prisma generate

# Push database schema
npx prisma db push

# Seed demo data (optional)
node prisma/seed.mjs

# Run development server
npm run dev
```

## 9.3 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `DIRECT_URL` | Yes | Direct connection for migrations |
| `CHAPA_SECRET_KEY` | Yes | Chapa API secret key |
| `CHAPA_AUTO_PAYOUTS` | No | Set to `true` for auto-transfers |
| `CHAPA_TELEBIRR_CODE` | No | Telebirr bank code |
| `CHAPA_BANK_CODE` | No | Default bank code |
| `SMS_PROVIDER` | No | `afrosms` or `twilio` |
| `AFROSMS_API_KEY` | No | AfroSMS API key |
| `AFROSMS_SENDER_ID` | No | SMS sender ID |
| `TWILIO_ACCOUNT_SID` | No | Twilio SID |
| `TWILIO_AUTH_TOKEN` | No | Twilio token |
| `TWILIO_FROM_NUMBER` | No | Twilio phone number |
| `NEXT_PUBLIC_APP_URL` | Yes | Application base URL |

## 9.4 Production Deployment (Vercel)

1. Connect GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy — Vercel auto-builds on every push to main
4. Custom domain (optional): add in Vercel settings

## 9.5 Database Setup

```bash
# Using Prisma Postgres (recommended)
npx prisma init --datasource-provider postgresql
npx prisma db push

# Or using local PostgreSQL
# Update DATABASE_URL in .env
npx prisma db push
```

---

# 10. ENVIRONMENT CONFIGURATION

## 10.1 Required Variables

```env
DATABASE_URL="postgres://user:pass@host:5432/db"
DIRECT_URL="postgres://user:pass@host:5432/db"
CHAPA_SECRET_KEY="CHAPSAK-..."
NEXT_PUBLIC_APP_URL="https://your-domain.com"
```

## 10.2 Optional Variables

```env
# Auto-payouts (dormant until live Chapa)
CHAPA_AUTO_PAYOUTS="false"
CHAPA_TELEBIRR_CODE="telebirr"
CHAPA_BANK_CODE="0112"

# SMS gateway
SMS_PROVIDER="afrosms"
AFROSMS_API_KEY="your-key"
AFROSMS_SENDER_ID="DELALA"

# Twilio alternative
TWILIO_ACCOUNT_SID="AC..."
TWILIO_AUTH_TOKEN="..."
TWILIO_FROM_NUMBER="+251..."
```

---

# 11. MAINTENANCE AND ADMINISTRATION

## 11.1 Regular Maintenance

| Task | Frequency | How |
|---|---|---|
| Database backup | Daily | `/system` → Backup now |
| Review audit logs | Weekly | `/admin` → audit log section |
| Check failed logins | Weekly | `/admin` → user management |
| Review pending verifications | Daily | `/verification/pending` |
| Update dependencies | Monthly | `npm update` + test + deploy |

## 11.2 Officer Admin Tasks

### User Management
- Suspend abusive accounts
- Reset forgotten passwords
- Unlock locked accounts
- Change user roles if needed
- Create staff accounts

### Verification
- Review pending document submissions daily
- Use bulk actions for efficiency
- Reject with clear reasons

### Commissions
- Approve payout requests promptly
- Mark manual payouts as sent
- Record adjustments with evidence
- Export monthly commission reports

### System
- Create database backups regularly
- Monitor backup history
- Update platform name/tagline if needed
- Restore from backup if needed

## 11.3 Monitoring

- Check Vercel deployment logs for errors
- Monitor database connection pool
- Review audit logs for suspicious activity
- Check notification delivery rates
- Monitor Chapa payment success rates

---

# 12. TROUBLESHOOTING

## 12.1 Common Issues

| Issue | Cause | Solution |
|---|---|---|
| Can't login | Wrong credentials or locked account | Check phone/email, try password reset, wait 15 min if locked |
| OTP not received | SMS not configured | Check demo code on screen, configure SMS_PROVIDER |
| Payment fails | Chapa test mode or invalid key | Verify CHAPA_SECRET_KEY, check Chapa dashboard |
| Job not visible | Draft status or expired | Check publish status, deadline date |
| Contract not generated | Application not HIRED | Update application status to HIRED first |
| Payout not received | Officer hasn't approved | Check payout request status, contact officer |
| Video call fails | Browser permissions | Allow camera/mic, check internet |
| Page not loading | Deployment in progress | Wait 2-3 min, hard refresh |

## 12.2 Debug Mode

```bash
# Enable debug logging
DEBUG=* npm run dev

# Check database
npx prisma studio

# Check server actions
# Look for errors in terminal/console
```

## 12.3 Database Issues

```bash
# Reset database (WARNING: deletes all data)
npx prisma db push --force-reset

# Seed demo data
node prisma/seed.mjs
node prisma/seed-extra.mjs

# Check migration status
npx prisma migrate status
```

---

# 13. FAQ

**Q: How do I log in with email instead of phone?**
A: Enter your email address in the login field — the system detects "@" and looks up by email.

**Q: What happens if I forget my password?**
A: Click "Forgot password?" on the login page, enter your phone number, get an OTP code, and set a new password.

**Q: How do I verify my phone number?**
A: Go to Settings → Phone Verification → request OTP → enter the code (demo code shows on screen if SMS not configured).

**Q: How do brokers get paid?**
A: Brokers request payouts in Earnings → officer approves → money sent via selected method (Telebirr/bank/cash) → marked as paid in system.

**Q: Is the payment real?**
A: Currently in Chapa test mode. Live payments require business registration and live API keys — just change the env var.

**Q: Can I use the app on my phone?**
A: Yes — it's a PWA. Open in browser → "Add to Home Screen" → works like an app.

**Q: How do I change the language?**
A: Click the language toggle in the topbar — English, Tigrinya, or Amharic.

**Q: How do I enable dark mode?**
A: Click the moon icon in the topbar — preference is saved automatically.

**Q: What if a job posting doesn't appear?**
A: Check that it's published (not draft) and the deadline hasn't passed.

**Q: How do I contact support?**
A: Use the Support page to submit a ticket, or the Complaints page for formal complaints.

---

*End of Documentation*
