# DELALA-AKU — Demo Data Guide

Complete field-by-field fill-in examples for every interface.
Follow top to bottom like a checklist.

---

## Demo accounts (all passwords)

| Role | Phone | Password |
|---|---|---|
| Worker | `+251944000333` | `demo1234` |
| Employer | `+251911123456` | `demo1234` |
| Broker | `+251922000111` | `demo1234` |
| Officer | `+251933000222` | `demo1234` |

Tip: open 4 browser tabs/profiles — one per account — to show live notifications.

---

## 0. Public pages (no login)

| Page | What to do |
|---|---|
| `/` landing | Scroll, hover buttons, click dark-mode toggle, switch language |
| `/jobs` | Search `mason`, heart 2 jobs, share link, open a job detail |
| `/employers` | Browse verified companies |
| `/register` | Click each role card |
| `/forgot-password` | Phone `+251944000333` → Send Code → use the on-screen demo code → new password `demo1234` → Reset |

---

## 1. Register forms (`/register/worker`, `/register/employer`, `/register/broker`)

### Worker form

| Field | Value |
|---|---|
| Full name * | `Abrehet Haile` |
| Phone * | `+251977112233` |
| Password * | `Worker@123` |
| Email | `abrehet.haile@gmail.com` |
| Date of birth | `1996-07-22` |
| Gender | `Female` |
| Alt phone | `+251988445566` |
| ID type | `National ID` |
| ID number | `ETH-2210-8845` |
| Address | `Ayder Kebele 04, Axum` |
| Kebele | `Ayder` |
| Occupation * | `Mason` |
| Skills | `Masonry, Concrete work, Tiling, Plastering` |
| Education | `Secondary` |
| Experience * | `5` |
| Work history | `Mason at Axum General Hospital construction 2019-2023` |
| Expected salary | `9000` |
| Job type | `Full-time` |
| Availability | `Immediately` |
| Available from | next Monday |
| Location * | `Axum` |
| Photo | any face photo |
| CV | any PDF/image |

### Employer form

| Field | Value |
|---|---|
| Company name * | `Axum General Hospital Construction` |
| Business type * | `Construction` |
| TIN | `TIN-0099887` |
| Phone * | `+251911556677` |
| Password * | `Employer@123` |
| Email | `hr@axumhospital.et` |
| Address | `Axum, Tigray, Ethiopia` |
| Contact person * | `Fitsum Tesfay` |

### Broker form

| Field | Value |
|---|---|
| Full name * | `Mulugeta Abraha` |
| Phone * | `+251966778899` |
| Password * | `Broker@123` |
| Email | `mulugeta.abraha@gmail.com` |
| ID type | `National ID` |
| ID number | `ETH-5534-9012` |
| Address | `Megale Kebele, Axum` |
| Bio | `5 years connecting workers with employers across Tigray. Specialize in construction and hospitality placements.` |

---

## 2. Login (`/login`)

| Field | Value |
|---|---|
| Phone or Email | `+251944000333` — or `abrehet.haile@gmail.com` to demo email login |
| Password | `demo1234` |

---

## 3. Worker dashboard

Sidebar (real): Dashboard · Find Jobs · My Profile · My Applications · My Contracts · Notifications · Messages · Support · Agreements · Complaints · Reports
- `/worker/jobs` = Find Jobs · `/worker/profile` = My Profile · `/worker/applications` = My Applications · `/worker/contracts` = My Contracts
- Messages and Notifications open the shared `/messages` and `/notifications` pages

### `/worker` — dashboard stats + profile meter (nothing to fill)

### `/worker/profile` — same fields as worker register (pre-filled)

### Job Alert form:
| Field | Value |
|---|---|
| Keywords | `mason construction` |
| Location | `Axum` |

### `/worker/jobs`
- Heart jobs → **Saved jobs** tab → click job → **Apply**

### `/worker/applications` — timeline: Applied → Shortlisted → Interview → Hired

### `/worker/contracts`
- View/print contracts → status buttons (sign/approve) are one-click, no typing
- Upload signed scan if asked → choose file → Upload
- **Review employer** (ReviewForm, after contract):
| Field | Value |
|---|---|
| Rating | click ★★★★★ (5 stars) |
| Comment | `Great employer, paid on time, good site conditions.` |

### `/worker/messages`
| Field | Value |
|---|---|
| Recipient | any user |
| Message | `Hello, is the mason position still open?` |
| Video Call | starts Jitsi room → other side gets ringing popup |

### `/settings`
- Phone verify: Request OTP → enter on-screen demo code → Verified
- Language toggle EN / ትጵርኛ / አማርኛ

### `/support` — new ticket (only 3 fields, no message box):
| Field | Value |
|---|---|
| Subject | `Question about my contract` |
| Category | `GENERAL` (or `ACCOUNT` / `PAYMENT` / `TECHNICAL`) |
| Priority | `NORMAL` (LOW / NORMAL / HIGH / URGENT) |

### Platform feedback (FeedbackForm, same page):
| Field | Value |
|---|---|
| Rating | `★★★★★ 5` |
| Comment | `Easy to find jobs, smooth contract process.` |

### `/complaints` — new complaint:
| Field | Value |
|---|---|
| Category | `SERVICE` |
| Reason | any listed reason |
| Respondent | `Axum General Hospital Construction` |
| Priority | `NORMAL` |
| Details | `Employer changed the agreed salary without written notice.` |
| Evidence | any image/PDF |

---

## 4. Employer dashboard

Sidebar (real): Dashboard · Post Job · Manage Jobs · View Applicants · Shortlist · Interview · Contracts · Payments · Reports · Notifications · Messages · Support · Agreements · Complaints · Company Profile · Settings
- `/employer/jobs` = Manage Jobs · `/employer/applicants` = View Applicants · `/employer/profile` = Company Profile

### `/employer/post-job` — every field:

| Field | Value |
|---|---|
| Job title * | `Senior Mason Needed` |
| Profession * | `Construction` |
| Department | `Site Operations` |
| Location | `Axum` |
| Workers needed | `5` |
| Experience required | `3` |
| Working hours | `8:00 - 17:00` |
| Employment type | `Full-time` |
| Duration | `12 months` |
| Payment frequency | `Monthly` |
| Required skills | `Masonry, Concrete, Tiling` |
| Education required | `Secondary` |
| Deadline | ~3 weeks ahead |
| Salary min / max | `8000` / `12000` |
| Description | `Axum General Hospital expansion needs experienced masons for block work, plastering and tiling. Own tools required. Accommodation near site.` |
| Publish | **Publish** |

### `/employer/applicants` — StatusForm:
| Field | Value |
|---|---|
| Status | `SHORTLISTED` → `INTERVIEW` → `HIRED` |
| Reason | `Strong experience, verified ID` |

### `/employer/interviews`
| Field | Value |
|---|---|
| Interview date/time | tomorrow 10:00 |

### Contract preparation (`/agreements`):
| Field | Value |
|---|---|
| Application | hired mason applicant |
| Job type | `FULL_TIME` |
| Salary type | `MONTHLY` |
| Salary | `10000` |
| Working hours | `8 hrs/day, Mon–Sat` |
| Duration | `12 months` |
| Start date | tomorrow |
| End date | +12 months |
| Probation | `3 months` |
| Benefits | `Health insurance, transport allowance, site accommodation` |
| Leave policy | `Annual leave: 16 days, sick leave: 30 days` |
| Employer duties | `Provide tools, safety equipment, timely salary` |
| Employee duties | `Complete assigned masonry work, follow site safety rules` |
| Responsibilities | `Block work, plastering, tiling, site cleanup` |
| Termination clause | `Either party may terminate with 30 days written notice` |
| Dispute clause | `Disputes resolved through DELALA mediation then Axum labor office` |
| Broker duty | `Facilitate placement and verify documents` |
| Broker | pick broker if listed |

### After contract created:
- **Upload signed doc**: choose scanned signed contract file → Upload
- **Add amendment**:
| Field | Value |
|---|---|
| Note | `Salary increased to 11000 ETB from month 4 as agreed verbally.` |

### `/employer/payments` — ChapaPayButton → test checkout (say "sandbox")
### `/employer/profile`
| Field | Value |
|---|---|
| Company name | `Axum General Hospital Construction` |
| Business type | `Construction` |
| TIN | `TIN-0099887` |
| Employee count | `45` |
| Address | `Axum, Tigray` |
| Contact person | `Fitsum Tesfay` |
| Email | `hr@axumhospital.et` |

---

## 5. Broker dashboard

Sidebar (real): Dashboard · Find Jobs · Find Workers · My Referrals · Earnings · Contracts · Payments · Reports · Settings · Messages · Notifications · Support · Agreements · Complaints
- `/broker/jobs` = Find Jobs · `/broker/workers` = Find Workers · `/broker/referrals` = My Referrals · `/broker/earnings` = Earnings

### Referral form:
| Field | Value |
|---|---|
| Job | `Senior Mason Needed` |
| Worker | registered worker OR blank |
| Worker name | `Abrehet Haile` |
| Commission | `500` |

### `/broker/earnings` — payout details:
| Field | Value |
|---|---|
| Method | `Telebirr` |
| Phone | `+251966778899` |
| Bank name | blank (Telebirr) |
| Account number | blank |

### Request payout:
| Field | Value |
|---|---|
| Amount | `500` (blank = full balance) |
| Note | `March placement commissions` |

### `/matching` — worker-job matching (open via Verification Dashboard quick-link; BROKER + OFFICER can use):
| Field | Value |
|---|---|
| Name | `Abrehet` |
| Profession | `Mason` |
| Skills | `Masonry` |
| Location | `Axum` |
| Min / Max experience | `2` / `10` |
| Availability | `IMMEDIATE` |
| Employment type | `FULL_TIME` |
| Verified only | ☑ checked |
| Select job | `Senior Mason Needed` → shows suitable workers |

### `/broker/payments`, `/broker/contracts`, `/broker/reports`, `/broker/settings` — lists/buttons only

---

## 6. Officer dashboard

Sidebar (real): Verification Dashboard · Verify Employers · Verify Brokers · Pending Reviews · Rejected Records · Reports · Settings · Messages · Notifications · Support · Agreements · Complaints · Admin · Labor · System
- `/verification/employers` = Verify Employers · `/verification/brokers` = Verify Brokers · `/verification/pending` = Pending Reviews · `/verification/rejected` = Rejected Records
- `/commissions` = Commission Management (also in broker/tools sidebar)
- `/matching` = worker-job matching tool

### `/verification/pending` — tick checkboxes (`vids`) → bulk **Approve selected** / **Reject selected** (`decision` buttons); single items have per-row approve/reject
- Users submit docs via profile → **document** file upload (image/PDF) → lands here as pending

### `/commissions`
- Filters: broker dropdown, date **From** `2025-01-01` / **To** `2025-12-31`
- PAID rows → **Mark paid out** → method `Telebirr`, note `Sent via Telebirr ref TRX123`
- Payment rows → **evidence file** upload (receipt scan)
- **Payout requests** → Approve & mark sent / Reject + note (`payoutNote` field: `Duplicate request`)

### AdjustmentForm:
| Field | Value |
|---|---|
| Broker | pick broker |
| Amount | `100` |
| Kind | `ADJUSTMENT` |
| Payment method | `CASH` |
| Txn ref | `OFFICE-001` |
| Payer name | `DELALA Office` |
| Description | `Goodwill adjustment for onboarding` |

### `/admin` — per user: role dropdown, reset password `NewPass@123`, suspend/reactivate, unlock

### Create staff user:
| Field | Value |
|---|---|
| Full name | `Almaz Tesfay` |
| Phone | `+251955000111` |
| Email | `almaz.tesfay@delala.et` |
| Role | `SUPPORT_STAFF` |
| Password | blank = default |

### `/labor` — date filters From/To + stats + Export CSV button
### `/system` — settings panels:
| Field | Value |
|---|---|
| Platform name | `DELALA-AKU` |
| Tagline | `Connecting workers with opportunity in Axum` |
- **Backup now** button → creates DB backup → history list has ↓ download + **Restore** buttons
### `/complaints` (officer view) — handle complaint:
| Field | Value |
|---|---|
| Assigned to | pick support staff user |
| Investigation | `Contacted both parties, reviewing contract terms and payment records.` |
| Resolution | `Broker commission adjusted; employer to pay outstanding amount within 7 days.` |
| Evidence | upload any image/PDF |
### `/reports` + `/reports/print` — date From/To + broker filters, print button

---

## 7. Support staff

Login `+251955000111` → `/support` ticket queue:
- Open ticket → **response** textarea: `Your contract is available under Contracts → View. Download the PDF from there.`
- **Assign to** dropdown: pick a staff member
- Set status: Open → In Progress → Resolved

---

## Golden rule

Type the worker + employer examples FIRST so every screen has real data.
Empty dashboards look dead — filled ones look alive.
