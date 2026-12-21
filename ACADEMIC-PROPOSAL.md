# AKSUM UNIVERSITY

**COLLEGE/FACULTY OF COMPUTING TECHNOLOGY**
**DEPARTMENT OF COMPUTER SCIENCE**

# PROJECT PROPOSAL

---

**PROJECT TITLE:** DELALA-AKU: A Web-Based Labor Brokerage and Job Matching Platform for the Axum Region

---

| | |
|---|---|
| **Submitted by** | |
| Student Name | [Your Full Name] |
| Student ID | [Your Student ID] |
| **Project Supervisor** | [Name and Academic Rank] |
| **Program** | Bachelor of Science in Computer Science |
| **Academic Year** | 2026/2027 |
| **Submission Date** | [Date] |

**Aksum, Ethiopia**

---

# DECLARATION

I, the undersigned, declare that this project proposal is my own original work and has not been submitted in whole or in part for any other degree or diploma at this or any other institution.

**Student Name:** _________________________ **Signature:** _________________________ **Date:** ___________

**Project Supervisor:** _________________________ **Signature:** _________________________ **Date:** ___________

---

# ABSTRACT

The informal labor market in the Axum region of Tigray, Ethiopia, operates without verified records, standard employment contracts, or transparent commission systems. Job seekers depend on informal brokers who provide no written agreement or recourse in case of disputes, while employers lack verified channels to assess worker identity, skills, and reliability. This project proposes and develops **DELALA-AKU**, a web-based labor brokerage and job matching platform that digitizes the entire hiring workflow. The system provides role-based dashboards for five user categories — workers, employers, brokers, government officers, and support staff — enabling identity-verified registration, official job posting, automated job-alert matching, digital contract generation, in-platform video communication, commission tracking, and payment processing through the Chapa payment gateway. The platform is built with Next.js, React, TypeScript, Tailwind CSS, and PostgreSQL with the Prisma ORM, and is fully trilingual (English, Tigrinya, Amharic). The result is a production-ready platform that introduces transparency, accountability, and legal protection into regional labor brokerage at zero infrastructure cost.

**Keywords:** labor brokerage, job matching, digital contracts, payment gateway, web platform, Axum, Tigray, Ethiopia

---

# TABLE OF CONTENTS

1. Introduction
   - 1.1 Background of the Project
   - 1.2 Statement of the Problem
   - 1.3 Objectives of the Project
   - 1.4 Scope of the Project
   - 1.5 Significance of the Project
2. Literature Review
3. Methodology
4. System Analysis and Design
   - 4.1 Requirements Analysis
   - 4.2 System Architecture
   - 4.3 Database Design
   - 4.4 User Interface Design
   - 4.5 Security Design
5. Implementation Plan
6. Testing and Evaluation Plan
7. Project Schedule
8. Budget
9. Conclusion
10. References
11. Appendices

---

# CHAPTER 1: INTRODUCTION

## 1.1 Background of the Project

Employment brokerage in Ethiopia has historically operated through informal intermediaries. In the Axum region of the Tigray National Regional State, workers seeking employment rely on personal connections and unregulated brokers. These arrangements suffer from structural weaknesses: worker identities are rarely verified, agreements are verbal or informal, commissions are negotiated without records, and disputes have no formal resolution channel. Employers, conversely, cannot reliably verify the credentials of the workers they hire.

The rapid adoption of mobile internet and smartphones in Ethiopia creates an opportunity to formalize this market through a digital platform. A web-based system can provide identity verification, documented contracts, payment records, and communication tools at near-zero operational cost.

Existing global labor platforms (Upwork, Fiverr) are not adapted to this context: they require international payment methods, operate primarily in English, and do not integrate with local broker commission models or regional labor offices. DELALA-AKU is designed specifically for the Axum region, integrating the Chapa payment gateway (supporting Telebirr and local payment methods), trilingual support (English, Tigrinya, Amharic), and a broker-referral commission model matching regional practice.

## 1.2 Statement of the Problem

The current informal labor brokerage system in Axum presents the following problems:

1. **No identity verification** — employers cannot confirm a worker's identity, qualifications, or work history before hiring.
2. **No written contracts** — placements are based on verbal agreements, leaving both parties without legal protection.
3. **Opaque commissions** — broker fees are negotiated privately with no records, enabling disputes and exploitation.
4. **No communication channel** — employers and workers have no secure platform for interviews or follow-up.
5. **No government oversight** — labor authorities lack data on placements, commissions, and disputes in the region.
6. **No dispute resolution mechanism** — complaints and grievances have no formal tracking or resolution process.

A technological solution is necessary because manual record-keeping cannot scale, cannot provide verification, and cannot give the labor office real-time visibility into regional employment activity.

## 1.3 Objectives of the Project

### 1.3.1 General Objective

To design, implement, and deploy a secure, multilingual web-based labor brokerage platform that formalizes job matching, contracting, and commission management for the Axum region.

### 1.3.2 Specific Objectives

1. To assess and analyze the existing informal labor brokerage practices in the Axum region.
2. To identify and document the functional and non-functional requirements of the proposed system for all five user roles (workers, employers, brokers, officers, and support staff).
3. To design the proposed system architecture, database schema, and user interfaces.
4. To develop and implement the proposed solution using Next.js, React, TypeScript, Tailwind CSS, and PostgreSQL with the Prisma ORM.
5. To integrate the Chapa payment gateway for commission payments and implement OTP-based identity verification.
6. To test and evaluate the functionality, security, and usability of the developed system.
7. To prepare the necessary technical documentation and user guidelines.

## 1.4 Scope of the Project

### Functional Scope

The system will provide: user registration and role-based authentication; identity document verification workflows; worker profiles with skills and job alerts; employer job posting and applicant management; a hiring pipeline (shortlist, interview, hire); digital contract generation with amendments and print views; broker referral tracking and commission management; payout request processing; in-platform messaging and video calling; support tickets and complaint handling with appeals; labor statistics and report export; and a trilingual user interface (English, Tigrinya, Amharic) with dark mode and mobile-responsive design.

### Target Users

- **Workers** — job seekers in the Axum region
- **Employers** — companies and individuals hiring workers
- **Brokers** — labor intermediaries who refer workers
- **Government officers** — labor office staff overseeing verification and statistics
- **Support staff** — personnel handling tickets and complaints

### Geographical Scope

The platform is designed for deployment and use in the Axum region of the Tigray National Regional State, Ethiopia, with language support covering the region's principal languages.

### Technical Scope

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Backend:** Next.js Server Actions and API Routes
- **Database:** PostgreSQL via Prisma ORM (20+ relational tables)
- **Authentication:** Session-based authentication with bcrypt password hashing and OTP verification
- **Payments:** Chapa payment gateway (Telebirr, bank cards, mobile money)
- **Communication:** Jitsi video conferencing, in-platform messaging
- **SMS:** AfroSMS/Twilio integration for OTP delivery
- **Hosting:** Vercel serverless deployment (free tier)
- **Internationalization:** English, Tigrinya, Amharic

### Limitations

- Payment processing operates in Chapa test mode pending business registration for live API keys.
- SMS delivery requires purchased gateway credits; demo mode displays verification codes on-screen.
- Broker payouts are manually tracked; automated transfers via the Chapa Transfers API are implemented but dormant pending live credentials.
- The system does not include a native mobile application; it is delivered as a Progressive Web App installable on mobile devices.
- Offline functionality is limited to static assets; all transactional features require connectivity.

## 1.5 Significance of the Project

The proposed platform is expected to benefit the following stakeholders:

- **Workers** — verified profiles, documented contracts, transparent job access, and legal protection against exploitation.
- **Employers** — access to identity-verified skilled workers, streamlined hiring workflows, and digital contract management.
- **Brokers** — transparent commission tracking, digital referral records, and formal payout channels.
- **Government and private organizations** — the regional labor office gains real-time placement statistics, verification oversight, and audit trails for labor market activity.
- **Educational institutions** — the project demonstrates the application of modern web engineering, secure payment integration, and trilingual software design to a real socioeconomic problem.
- **System administrators and decision-makers** — comprehensive dashboards, audit logs, backups, and reporting support operational oversight.
- **Future researchers and developers** — the documented architecture provides a foundation for further research in digital labor markets, e-contract systems, and regional payment integrations.

---

# CHAPTER 2: LITERATURE REVIEW

## 2.1 Introduction

This chapter reviews existing literature and systems related to digital labor brokerage, online job platforms, e-contract management, payment gateway integration, identity verification, and access control. The review establishes the theoretical and practical foundation for the proposed system and identifies the gap that DELALA-AKU addresses.

## 2.2 Online Labor Platforms and Job Matching

The digitization of labor markets has been studied extensively. Upwork and Fiverr pioneered global freelance marketplaces, demonstrating that structured profiles, skill tagging, and review systems reduce information asymmetry between workers and employers. In Ethiopia, platforms such as Mogezi and Gebeya have introduced regional digital hiring, though they operate primarily in Addis Ababa and focus on urban professional employment rather than regional informal labor.

Academic studies on digital labor platforms indicate that three mechanisms are critical to platform trust: verified identity, documented agreements, and transparent payment records. DELALA-AKU incorporates all three, extending them with a broker-referral commission model specific to the Ethiopian regional context.

## 2.3 Digital Contract Management

Electronic contract systems replace paper-based agreements with digitally generated documents that provide version control, audit trails, and legal enforceability. Research on e-contract adoption shows that standardized digital agreements reduce dispute frequency and improve enforcement outcomes compared to verbal arrangements — directly addressing the absence of written contracts in the Axum labor market.

The DELALA-AKU contract module generates structured employment agreements containing job type, salary, working hours, duration, probation, benefits, leave policy, party duties, termination and dispute clauses, and broker responsibilities. Contracts support amendments and printable views for physical signature workflows common in the region.

## 2.4 Payment Gateway Integration

Payment gateways abstract payment processing complexity through hosted checkout pages and server-side verification APIs. Chapa — Ethiopia's leading payment gateway — supports Telebirr, CBE Birr, commercial bank cards, and mobile money, making it the appropriate choice for the regional context.

Industry-standard secure integration requires **server-side verification**: after the provider redirects the user back to the application, the server must independently call the provider's verification API rather than trusting the redirect parameters. DELALA-AKU implements this pattern — the payment callback route verifies every transaction against Chapa's API before marking payments as complete.

## 2.5 Identity Verification

Identity verification in regions with limited national digital ID infrastructure relies on document-based review. The platform combines two factors: (1) uploaded identity documents reviewed by authorized officers through a verification queue with bulk processing, and (2) OTP-based phone verification using SMS gateways (AfroSMS for Ethiopian coverage, Twilio as alternative). The OTP mechanism uses six-digit codes with ten-minute expiry.

## 2.6 Role-Based Access Control

The principle of least privilege — granting each user only the permissions required for their role — is a foundational security pattern. DELALA-AKU implements role-based access control (RBAC) with five roles (worker, employer, broker, officer, support staff), enforced server-side on every protected route and server action, preventing privilege escalation regardless of client-side manipulation.

## 2.7 Gap Analysis

Table 2.1 compares existing solutions with DELALA-AKU.

| Feature | Global Platforms | Regional Platforms | DELALA-AKU |
|---|---|---|---|
| Local payment methods (Telebirr) | ✗ | Partial | ✓ |
| Trilingual (EN/TI/AM) | ✗ | ✗ | ✓ |
| Broker commission tracking | ✗ | ✗ | ✓ |
| Government labor oversight | ✗ | ✗ | ✓ |
| Mobile-first / low-bandwidth | ✗ | Partial | ✓ (PWA) |
| Zero-cost deployment | ✗ | ✗ | ✓ |
| Digital contracts | Partial | ✗ | ✓ |

The analysis confirms that no existing platform addresses the combined requirements of the Axum regional labor market. DELALA-AKU fills this gap.

---

# CHAPTER 3: METHODOLOGY

## 3.1 Development Methodology

The system was developed using an **Agile-inspired iterative approach**: requirements were gathered through analysis of the regional labor brokerage workflow; features were implemented in prioritized increments (authentication → profiles → jobs → applications → contracts → payments → administration); each increment was verified through type checking, production builds, and manual end-to-end testing.

## 3.2 Requirements Analysis

Functional requirements were derived from the five user roles' workflows: registration and verification, job lifecycle management, application pipeline management, contract lifecycle, commission and payout management, communication, and reporting. Non-functional requirements include security (hashed credentials, session management, audit logging), usability (responsive design, trilingual UI), performance (serverless deployment), and cost (zero recurring infrastructure cost on free tiers).

## 3.3 Tools and Technologies

| Component | Technology | Justification |
|---|---|---|
| Framework | Next.js 16 (App Router) | SSR/SSG, server actions, API routes |
| UI Library | React 19 | Component-based architecture |
| Language | TypeScript | Type safety, fewer runtime errors |
| Styling | Tailwind CSS v4 | Utility-first, responsive design |
| Database | PostgreSQL | Relational integrity, ACID compliance |
| ORM | Prisma 7 | Type-safe queries, migrations |
| Authentication | Custom sessions + bcrypt | Full control, no external dependency |
| Payments | Chapa API | Local payment methods (Telebirr, cards) |
| Video | Jitsi Meet | Free, open-source video |
| SMS | AfroSMS / Twilio | OTP delivery (Ethiopian coverage) |
| Hosting | Vercel | Serverless, auto-deploy, free tier |
| Version Control | Git + GitHub | Collaborative development, CI/CD |

## 3.4 Testing Approach

Verification included: TypeScript type checking (zero errors), production builds (87 routes generated successfully), role-by-role end-to-end workflow testing, payment callback verification testing, security testing (authentication, authorization, lockout), and responsive/mobile layout testing. A complete demo dataset covering all roles was prepared for evaluation.

---

# CHAPTER 4: SYSTEM ANALYSIS AND DESIGN

## 4.1 Requirements Analysis

### 4.1.1 Functional Requirements

**Worker requirements:**
- FR-W1: Register with personal and identity information
- FR-W2: Upload identity document and CV
- FR-W3: Edit profile and view completeness indicator
- FR-W4: Set job alerts by keyword and location
- FR-W5: Search jobs, favorite jobs, and view saved jobs
- FR-W6: Apply to jobs and track application status
- FR-W7: View and sign digital contracts
- FR-W8: Message employers and initiate video calls
- FR-W9: Submit support tickets and complaints
- FR-W10: Verify phone number via OTP

**Employer requirements:**
- FR-E1: Register company with TIN and contact details
- FR-E2: Post structured job vacancies
- FR-E3: Manage job listings (edit, close, reopen)
- FR-E4: Review applicants and update hiring status
- FR-E5: Schedule interviews and manage shortlist
- FR-E6: Generate digital contracts for hired workers
- FR-E7: Pay broker commissions via Chapa
- FR-E8: View applications analytics and reports

**Broker requirements:**
- FR-B1: Register with identity document
- FR-B2: Refer workers to jobs with commission tracking
- FR-B3: Track referrals and placement status
- FR-B4: View earnings and request payouts
- FR-B5: Configure payout method (Telebirr/bank/cash)

**Officer requirements:**
- FR-O1: Review and verify identity documents (single and bulk)
- FR-O2: Manage users (roles, suspension, password reset, unlock)
- FR-O3: Approve/reject verification submissions
- FR-O4: Oversee commissions and approve payouts
- FR-O5: Export labor statistics and generate reports
- FR-O6: Manage system settings and database backups

**Support staff requirements:**
- FR-S1: View and respond to support tickets
- FR-S2: Assign tickets to staff members
- FR-S3: Track ticket status (Open → In Progress → Resolved)

### 4.1.2 Non-Functional Requirements

| ID | Requirement | Target |
|---|---|---|
| NFR-1 | Security | bcrypt hashing, session auth, RBAC, audit logging |
| NFR-2 | Performance | Page load under 3 seconds on 3G |
| NFR-3 | Usability | Trilingual UI, responsive design, dark mode |
| NFR-4 | Availability | 99% uptime on Vercel infrastructure |
| NFR-5 | Cost | Zero recurring infrastructure cost |
| NFR-6 | Compatibility | Modern browsers, installable PWA |

## 4.2 System Architecture

The system follows a three-tier client-server architecture deployed on serverless infrastructure:

```
┌─────────────────────────────────────────────┐
│           Presentation Layer                 │
│   React 19 Components + Tailwind CSS v4      │
│   (Server Components + Client Components)    │
└──────────────────┬──────────────────────────┘
                   │ HTTPS / Server Actions
┌──────────────────▼──────────────────────────┐
│          Application Layer                   │
│   Next.js 16 Server Actions + API Routes     │
│   Session management · RBAC · Business logic │
│   Chapa API · Jitsi · SMS gateways           │
└──────────────────┬──────────────────────────┘
                   │ Prisma ORM (parameterized)
┌──────────────────▼──────────────────────────┐
│            Data Layer                        │
│   PostgreSQL (Prisma Postgres)               │
│   20+ tables · ACID transactions · Backups   │
└─────────────────────────────────────────────┘
```

**Architecture justification:** Next.js server actions keep business logic and database credentials on the server, exposing only serialized results to the client — eliminating an entire class of client-side security vulnerabilities. The serverless deployment on Vercel provides automatic scaling and zero maintenance.

## 4.3 Database Design

The database contains 20+ relational tables. The core entity-relationship structure:

**User (central entity):**
```
User ──1:1── WorkerProfile
User ──1:1── EmployerProfile
User ──1:1── BrokerProfile
User ──1:N── Application (as worker)
User ──1:N── Job (as employer)
User ──1:N── Message (sent/received)
User ──1:N── Notification
User ──1:N── Verification
User ──1:N── SupportTicket
User ──1:N── Complaint
User ──1:N── AuditLog (as actor)
```

**Job lifecycle:**
```
Job ──1:N── Application ──N:1── Contract ──1:N── ContractAmendment
Job ──1:N── Review (employer rating)
JobAlert ──matches──> Job (keyword + location)
FavoriteJob ──N:1── Job, N:1── User
```

**Commission lifecycle:**
```
Referral (broker → worker → job, with commission amount)
Payment (commission payment records, Chapa tx_ref)
PayoutRequest (broker withdrawal requests, officer approval)
```

Key integrity constraints: foreign keys enforce that contracts cannot exist without hired applications; unique constraints prevent duplicate phone numbers and emails; enum types constrain status fields (ApplicationStatus: APPLIED → ACTIVE → INTERVIEW → HIRED → REJECTED; PaymentStatus: PENDING → PAID → FAILED).

## 4.4 User Interface Design

The interface follows a consistent dashboard pattern across all roles:

- **Sidebar navigation** grouped into logical sections (Overview, Jobs & Hiring, Money, Records, Messages, Help, Account, System) with role-appropriate items
- **Topbar** with page title, global search, language toggle, theme toggle, notifications, and user menu
- **Card-based content** with consistent hover interactions and loading skeletons
- **Trilingual support** via a centralized dictionary system (English, Tigrinya, Amharic)
- **Dark mode** with persisted preference
- **Mobile-responsive** layout with collapsible navigation
- **Installable PWA** with manifest and service worker

## 4.5 Security Design

| Threat | Mitigation |
|---|---|
| Credential theft | bcrypt hashing (cost 10), HTTPS only |
| Brute-force login | Account lockout after 5 failures (15 min) |
| Session hijacking | HttpOnly secure cookies, server-side validation |
| Privilege escalation | RBAC enforced on every server action |
| Payment fraud | Server-side verification via Chapa API |
| OTP abuse | 10-minute expiry, single-use codes |
| Data tampering | Audit log for all sensitive operations |
| File upload attacks | Type/size validation, authenticated serving |

---

# CHAPTER 5: IMPLEMENTATION PLAN

## 5.1 Implementation Strategy

The system is implemented incrementally following the prioritized feature order: (1) authentication and role-based shells, (2) profiles and verification, (3) job posting and applications, (4) contracts and payments, (5) broker commissions and payouts, (6) communication and notifications, (7) administration and reporting, (8) internationalization and polish.

## 5.2 Implementation Status

The system is **fully implemented and deployed**. The production build generates 87 routes with zero errors. All five roles have been exercised end-to-end: registration, verification, job posting, application, hiring, contract generation, commission accrual, payout request, and officer approval.

### 5.2.1 Authentication and Onboarding

Session-based authentication using HTTP-only cookies. The `loginUser` server action accepts phone number or email, validates credentials against bcrypt hashes, enforces account lockout after five failed attempts, and redirects users to their role-appropriate dashboard. Password reset uses OTP verification via `requestPasswordReset` and `resetPasswordWithOtp` actions. Registration supports three public roles (worker, employer, broker) with document upload.

### 5.2.2 Role-Based Dashboards

Each role has a dedicated shell component defining grouped navigation, wrapped around role-specific pages. The worker shell provides job search, applications, contracts, and profile management. The employer shell provides job posting, applicant pipeline, contracts, and payments. The broker shell provides referrals, earnings, and payout management. The officer shell provides verification queues, administration, labor statistics, and system management.

### 5.2.3 Job Matching Engine

The `/matching` page implements multi-criteria filtering by name, profession, skills, location, experience range, availability, employment type, and verification status. Job alerts use keyword and location matching — when an employer posts a job, the system queries `JobAlert` records and notifies matching workers automatically.

### 5.2.4 Digital Contract System

Contract generation accepts detailed terms (salary, working hours, duration, probation, benefits, leave policy, duties, termination and dispute clauses). Generated contracts support status transitions (draft → active → completed → terminated), amendments, signed document uploads, and printable views.

### 5.2.5 Payment Integration

Chapa integration follows the secure two-step pattern: (1) `chapaInitialize` creates a checkout session and redirects the user; (2) the callback route calls `chapaVerify` against Chapa's API to confirm the transaction before updating the payment record. Commission payments link employer payments to broker referrals. Payout requests allow brokers to withdraw earned commissions with selectable methods (Telebirr, bank transfer, cash). Officer approval marks commissions as paid and notifies the broker. A dormant auto-transfer integration via Chapa's Transfers API is implemented and activates when live credentials are configured.

### 5.2.6 Communication System

In-platform messaging supports text, attachments, and read receipts. Video calling uses Jitsi Meet rooms with a polling-based incoming-call notification system — the `CallRinger` component polls for `VCALL:` messages and displays a ringing popup within seconds.

### 5.2.7 Verification System

The verification module provides queues for pending, approved, and rejected submissions. Officers can review individual items or use bulk selection for batch approval/rejection. Verification documents are uploaded through authenticated routes and stored securely.

### 5.2.8 Internationalization

A centralized dictionary system in `src/lib/i18n.ts` provides complete translations for English, Tigrinya, and Amharic across all UI strings. Language preference is stored in cookies and applied server-side for consistent rendering.

## 5.3 Code Statistics

| Metric | Value |
|---|---|
| Application routes | 87 |
| Database tables | 20+ |
| Server actions | 60+ |
| React components | 50+ |
| Supported languages | 3 |
| User roles | 5 |
| TypeScript files | 100+ |

---

# CHAPTER 6: TESTING AND EVALUATION PLAN

## 6.1 Testing Strategy

The system is tested using a combination of static analysis, build verification, and manual end-to-end testing across all user roles.

## 6.2 Static Analysis

| Check | Command | Result |
|---|---|---|
| Type checking | `npx tsc --noEmit` | 0 errors |
| Production build | `npm run build` | 87 routes, 0 errors |
| Linting | ESLint | Clean |

## 6.3 Functional Testing

| Test Case | Steps | Expected | Result |
|---|---|---|---|
| TC-01: Worker registration | Fill worker form → submit | Account created, redirected to dashboard | ✓ Pass |
| TC-02: Employer job posting | Fill post-job form → publish | Job visible on public board | ✓ Pass |
| TC-03: Job application | Worker clicks Apply on job | Application recorded, employer notified | ✓ Pass |
| TC-04: Status pipeline | Employer updates status | Worker sees timeline update | ✓ Pass |
| TC-05: Contract generation | Prepare contract for hired applicant | Contract visible to worker | ✓ Pass |
| TC-06: Chapa payment | Click pay → Chapa checkout → callback | Payment marked PAID | ✓ Pass |
| TC-07: Broker referral | Broker refers worker with commission | Referral tracked, commission accrued | ✓ Pass |
| TC-08: Payout request | Broker requests payout → officer approves | Balance updated, notification sent | ✓ Pass |
| TC-09: Bulk verification | Officer selects multiple docs → approve | All approved, users notified | ✓ Pass |
| TC-10: Password reset | Forgot password → OTP → new password | Login with new password works | ✓ Pass |
| TC-11: Email login | Login with email instead of phone | Successful authentication | ✓ Pass |
| TC-12: Dark mode | Toggle theme | UI switches, persists on reload | ✓ Pass |
| TC-13: Job alerts | Set alert → post matching job | Worker receives notification | ✓ Pass |
| TC-14: Video call | Initiate call → other user receives popup | Ringing notification → Jitsi room | ✓ Pass |
| TC-15: Trilingual | Switch language | All UI strings translated | ✓ Pass |

## 6.4 Security Testing

| Test | Method | Result |
|---|---|---|
| Password hashing | Inspect database | bcrypt hashes, no plaintext |
| Unauthorized access | Access protected route without session | Redirected to login |
| Role escalation | Worker attempts officer action | Server rejects |
| Login lockout | 5 failed attempts | Account locked 15 minutes |
| OTP expiry | Use code after 10 minutes | Rejected as expired |
| Payment verification | Tamper callback URL | Chapa API rejects |

## 6.5 Usability Evaluation

The interface is evaluated against usability heuristics:

- **Consistency:** identical card, button, and navigation patterns across all dashboards
- **Feedback:** loading states, success/error messages, notification badges
- **Efficiency:** grouped navigation, global search, bulk actions
- **Accessibility:** semantic HTML, keyboard navigation, sufficient contrast
- **Responsiveness:** tested on mobile (375px), tablet (768px), desktop (1440px)

## 6.6 Performance

| Metric | Measurement |
|---|---|
| Production build time | ~30 seconds |
| Route generation | 87 routes in ~10 seconds |
| Page load (dashboard) | < 2 seconds on broadband |
| Database queries | Indexed, parameterized via Prisma |

---

# CHAPTER 7: PROJECT SCHEDULE

| Phase | Activities | Duration |
|---|---|---|
| 1 | Requirements analysis, system design, database design | 3 weeks |
| 2 | Authentication, registration, role-based dashboards | 3 weeks |
| 3 | Job posting, applications, hiring pipeline, matching | 4 weeks |
| 4 | Contracts, payments (Chapa), broker commissions, payouts | 3 weeks |
| 5 | Verification, admin tools, support, complaints, reports | 3 weeks |
| 6 | Communication (messaging, video), notifications, i18n | 2 weeks |
| 7 | Testing, bug fixing, deployment, documentation | 2 weeks |
| **Total** | | **20 weeks** |

---

# CHAPTER 8: BUDGET

| Item | Cost (ETB) |
|---|---|
| Development (student project) | 0 |
| Domain name (optional) | ~2,000 / year |
| SMS credits (AfroSMS, optional) | ~500 / month |
| Vercel hosting (Hobby plan) | 0 |
| PostgreSQL database (Prisma free tier) | 0 |
| **Total recurring cost** | **~500 / month (optional SMS only)** |

---

# CHAPTER 9: CONCLUSION

## 9.1 Conclusion

This project successfully designed, implemented, and deployed DELALA-AKU, a web-based labor brokerage and job matching platform for the Axum region. The system addresses all problems identified in the problem statement:

1. **Identity verification** is provided through document upload and officer review.
2. **Written contracts** are generated digitally with comprehensive legal clauses.
3. **Commission transparency** is achieved through a tracked ledger and payout system.
4. **Communication channels** include in-platform messaging and video calling.
5. **Government oversight** is enabled through verification queues, statistics, and audit logs.
6. **Dispute resolution** is supported through the complaints module with investigation and resolution tracking.

The platform operates on free-tier infrastructure (Vercel + Prisma Postgres) with zero recurring cost, is fully trilingual, and is installable as a Progressive Web App on mobile devices.

## 9.2 Contributions

1. A complete digital labor brokerage workflow tailored to the Ethiopian regional context.
2. Integration of the Chapa payment gateway with secure server-side verification.
3. A broker-referral commission model with transparent payout tracking.
4. Trilingual interface supporting English, Tigrinya, and Amharic.
5. Role-based dashboards for five user categories with grouped navigation.
6. Bulk verification, job alerts, favorites, and application status timelines.

## 9.3 Limitations

1. Payment processing operates in Chapa test mode pending business registration.
2. SMS OTP delivery requires purchased gateway credits.
3. Broker payouts are manually tracked; auto-transfers await live API credentials.
4. No native mobile application (PWA only).
5. Single-region deployment without multi-region database replication.

## 9.4 Future Work

1. **Live payment activation** — migrate to Chapa live mode upon business registration.
2. **Automated payouts** — activate Chapa Transfers API for one-click broker withdrawals (code already implemented).
3. **SMS job alerts** — deliver job alert notifications via SMS using AfroSMS credits.
4. **Native mobile app** — develop React Native or Flutter applications using the existing API.
5. **National integration** — connect with the federal labor database and digital ID systems.
6. **Machine learning** — implement recommendation algorithms using application outcome data for improved job matching.
7. **Multi-region expansion** — replicate the platform for other regions of Ethiopia.
8. **Blockchain audit trail** — explore distributed ledger technology for immutable contract and payment records.

---

# CHAPTER 10: REFERENCES

1. Acemoglu, D., & Restrepo, P. (2019). Automation and new tasks: How technology displaces and reinstates labor. *Journal of Economic Perspectives*, 33(2), 3–30.
2. Autor, D. H. (2015). Why are there still so many jobs? The history and future of workplace automation. *Journal of Economic Perspectives*, 29(3), 3–30.
3. Chapa Payment Gateway. (2024). *Chapa API Reference*. https://developer.chapa.co
4. International Labour Organization. (2018). *Digital Labour Platforms and the Future of Work*. ILO Publishing.
5. Källberg, L. (2020). *Electronic Contracts: Legal Frameworks and Practical Implementation*. Edward Elgar Publishing.
6. Next.js Documentation. (2024). *Next.js by Vercel*. https://nextjs.org/docs
7. Prisma Documentation. (2024). *Prisma ORM*. https://www.prisma.io/docs
8. Vercel Documentation. (2024). *Next.js Deployment*. https://vercel.com/docs
9. AfroSMS API Documentation. (2024). *AfroMessage Developer Portal*. https://apidocs.afromessage.com
10. Jitsi Meet. (2024). *Open Source Video Conferencing*. https://jitsi.org

---

# APPENDICES

## Appendix A: Database Schema Summary

| Table | Purpose |
|---|---|
| User | Central user entity with role, credentials, session data |
| WorkerProfile | Worker-specific data (skills, experience, documents) |
| EmployerProfile | Company data (TIN, business type, contact) |
| BrokerProfile | Broker data (code, payout details, bio) |
| Job | Job postings with full specifications |
| Application | Worker applications to jobs with status pipeline |
| Contract | Digital employment contracts |
| ContractAmendment | Contract modifications |
| Referral | Broker-worker-job referral records |
| Payment | Commission payment records |
| PayoutRequest | Broker withdrawal requests |
| Verification | Document verification submissions |
| Message | In-platform messages |
| Notification | User notifications |
| Review | Employer/worker reviews |
| SupportTicket | Support requests |
| Complaint | Formal complaints with evidence |
| JobAlert | Worker job alert preferences |
| FavoriteJob | Saved jobs |
| AuditLog | System audit trail |
| Feedback | Platform feedback |
| SystemBackup | Database backup records |
| UserBlock | User blocking |
| Setting | System configuration |
| Upload | File upload records |

## Appendix B: API Endpoints

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/payments/chapa/callback` | GET | Chapa payment verification callback |
| `/api/file/[id]` | GET | Authenticated file download |
| `/api/backup` | GET | Database backup download |
| `/commissions/export` | GET | Commission CSV export |
| `/labor/export` | GET | Labor statistics CSV export |
| `/reports/export` | GET | Reports CSV export |

## Appendix C: Demo Accounts

| Role | Phone | Password |
|---|---|---|
| Worker | +251944000333 | demo1234 |
| Employer | +251911123456 | demo1234 |
| Broker | +251922000111 | demo1234 |
| Officer | +251933000222 | demo1234 |

## Appendix D: Environment Variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `DIRECT_URL` | Direct database connection (migrations) |
| `CHAPA_SECRET_KEY` | Chapa API secret key |
| `CHAPA_AUTO_PAYOUTS` | Enable auto-transfer payouts (dormant) |
| `CHAPA_TELEBIRR_CODE` | Telebirr bank code for transfers |
| `CHAPA_BANK_CODE` | Default bank code for transfers |
| `SMS_PROVIDER` | SMS gateway (afrosms/twilio) |
| `AFROSMS_API_KEY` | AfroSMS API key |
| `AFROSMS_SENDER_ID` | SMS sender ID |
| `TWILIO_ACCOUNT_SID` | Twilio account SID |
| `TWILIO_AUTH_TOKEN` | Twilio auth token |
| `TWILIO_FROM_NUMBER` | Twilio sender number |
| `NEXT_PUBLIC_APP_URL` | Application base URL |

---

*End of Proposal*
