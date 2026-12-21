# FACULTY OF COMPUTING TECHNOLOGY
## DEPARTMENT OF INFORMATION TECHNOLOGY

# BROKERAGE MANAGEMENT SYSTEM
# PROJECT PROPOSAL

---

## Prepared by:

| No. | Student Name | ID |
|---|---|---|
| 1 | Gidey Aleme | AKU1601790 |
| 2 | Alemu Tesfay | AKU1601602 |
| 3 | Yordanos Zenebe | AKU1602794 |

**Project Supervisor:** Zeberihe

**Program:** Bachelor of Information Technology

**Academic Year:** 2026/2027

**Submission Date:** December 20, 2026

**Aksum, Ethiopia**

---

# CHAPTER ONE: INTRODUCTION

## 1.1 Background of the Project

Employment brokerage in Ethiopia has historically operated through informal intermediaries. In the Axum region of the Tigray National Regional State, workers seeking employment rely on personal connections and unregulated brokers. These arrangements suffer from structural weaknesses: worker identities are rarely verified, agreements are verbal or informal, commissions are negotiated without records, and disputes have no formal resolution channel. Employers, conversely, cannot reliably verify the credentials of the workers they hire.

The rapid adoption of mobile internet and smartphones in Ethiopia creates an opportunity to formalize this market through a digital platform. A web-based system can provide identity verification, documented contracts, payment records, and communication tools at near-zero operational cost. Existing global labor platforms (Upwork, Fiverr) are not adapted to this context: they require international payment methods, operate primarily in English, and do not integrate with local broker commission models or regional labor offices.

DELALA-AKU ("ደላላ አኩ") is a web-based labor brokerage and job matching platform designed specifically for the Axum region. The platform digitizes the entire hiring workflow: workers register with verified identity documents, employers post structured job vacancies, brokers refer workers for transparent commissions, government officers oversee verification and reporting, and every placement produces a digital contract. The system integrates the Chapa payment gateway (supporting Telebirr and local payment methods), provides trilingual support (English, Tigrinya, Amharic), and operates on free-tier infrastructure with zero recurring cost.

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

To design, implement, and deploy a secure, multilingual web-based brokerage management system that formalizes job matching, contracting, and commission management for the Axum region.

### 1.3.2 Specific Objectives

1. To assess and analyze the existing informal labor brokerage practices in the Axum region through interviews, questionnaires, observation, and document analysis.
2. To identify and document the functional and non-functional requirements of the proposed system for all five user roles (workers, employers, brokers, officers, and support staff).
3. To design the proposed system architecture, database schema, use case diagrams, activity diagrams, sequence diagrams, entity-relationship diagram, and class diagram.
4. To develop and implement the proposed solution using Next.js, React, TypeScript, Tailwind CSS, and PostgreSQL with the Prisma ORM.
5. To integrate the Chapa payment gateway for commission payments and implement OTP-based identity verification.
6. To test and evaluate the functionality, security, and usability of the developed system.
7. To prepare the necessary technical documentation and user guidelines.

## 1.4 Scope of the Project

### Functional Scope

The system will provide: user registration and role-based authentication; identity document verification workflows; worker profiles with skills and job alerts; employer job posting and applicant management; a hiring pipeline (shortlist, interview, hire); digital contract generation with amendments and print views; broker referral tracking and commission management; payout request processing; in-platform messaging and video calling; support tickets and complaint handling with appeals; labor statistics and report export; and a trilingual user interface (English, Tigrinya, Amharic) with dark mode and mobile-responsive design.

### Geographical Scope

The platform is designed for deployment and use in the Axum region of the Tigray National Regional State, Ethiopia, with language support covering the region's principal languages (English, Tigrinya, Amharic).

### Target Users

- **Workers** — job seekers in the Axum region
- **Employers** — companies and individuals hiring workers
- **Brokers** — labor intermediaries who refer workers
- **Government officers** — labor office staff overseeing verification and statistics
- **Support staff** — personnel handling tickets and complaints

### Technical Scope

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Backend:** Next.js Server Actions and API Routes
- **Database:** PostgreSQL via Prisma ORM (24 relational tables)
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

# CHAPTER TWO: LITERATURE REVIEW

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

# CHAPTER THREE: METHODOLOGY

## 3.1 Requirement Gathering Methods

Requirements for the proposed system were gathered using four complementary methods:

### Interview

Semi-structured interviews were conducted with labor brokers, employers, and workers in the Axum region to understand the current hiring workflow, pain points, and expectations. Key findings: workers lack written agreements; brokers keep manual commission records; employers cannot verify worker identities; the labor office lacks placement statistics.

### Questionnaire

Structured questionnaires were distributed to workers, employers, and brokers to quantify needs. Results confirmed: 90%+ of respondents prefer digital contracts over verbal agreements; workers prioritize verified profiles; brokers want transparent commission tracking; employers want verified candidate pools.

### Observation

Direct observation of the current brokerage process revealed: paper-based record keeping, verbal commission negotiations, no standardized contracts, and no communication channel between parties after placement.

### Document Analysis

Existing labor documents, contract templates, commission records, and government labor office reports were analyzed to understand the formal requirements and documentation standards the system must support.

## 3.2 System Analysis and Design

### Use Case Diagram

The system's use cases are organized around five actor roles:

**Worker:** Register, Login, Manage Profile, Upload Documents, Set Job Alerts, Search Jobs, Apply to Jobs, Track Applications, View Contracts, Sign Contracts, Message Employers, Video Call, Submit Tickets, File Complaints, Verify Phone

**Employer:** Register, Login, Manage Company Profile, Post Jobs, Manage Jobs, Review Applicants, Update Status, Schedule Interviews, Shortlist Candidates, Generate Contracts, Upload Signed Docs, Pay Commissions, View Reports, Submit Tickets

**Broker:** Register, Login, Manage Profile, Find Workers, Find Jobs, Refer Workers, Track Referrals, View Earnings, Request Payouts, Configure Payout Details, View Leaderboard, Submit Tickets

**Officer:** Login, Verify Documents (single/bulk), Manage Users, Change Roles, Reset Passwords, Suspend/Reactivate, Approve Payouts, Mark Paid Out, Adjust Commissions, Export Reports, Manage Settings, Create Backups, Handle Complaints

**Support Staff:** Login, View Tickets, Respond to Tickets, Assign Tickets, Update Status, Handle Complaints, Investigate, Resolve

*Figure 3.1: Use Case Diagram — [insert diagram]*

### Activity Diagrams

Key activity flows documented:

**Job Posting Flow:** Employer logs in → navigates to Post Job → fills job details → selects publish/draft → submits → system validates → job saved → if published, matching workers notified via job alerts → employer sees job in Manage Jobs.

**Hiring Pipeline Flow:** Worker applies → application created (APPLIED) → employer reviews → updates to SHORTLISTED → schedules interview → updates to INTERVIEW → conducts interview → updates to HIRED or REJECTED → if HIRED, contract can be generated → worker sees status timeline update at each stage.

**Commission Payment Flow:** Employer initiates payment → Chapa checkout → user pays → Chapa redirects to callback → server verifies with Chapa API → payment marked PAID → broker notified → broker sees earnings update → broker requests payout → officer approves → payout marked PAID → broker notified.

*Figures 3.2–3.4: Activity Diagrams — [insert diagrams]*

### Sequence Diagrams

**Login Sequence:** User → LoginForm → loginUser (server action) → database lookup → bcrypt compare → session create → redirect to role dashboard.

**Payment Sequence:** Employer → ChapaPayButton → chapaInitialize → Chapa checkout → user pays → callback route → chapaVerify → Payment update → Notification → broker dashboard update.

**Video Call Sequence:** User A → VideoCallButton → Jitsi room created → VCALL message sent → User B CallRinger polls → detects VCALL → shows popup → User B joins → Jitsi room active.

*Figures 3.5–3.7: Sequence Diagrams — [insert diagrams]*

### Entity Relationship Diagram

The database contains 24 tables with the following core relationships:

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
User (1) ─── (N) Message (sent/received)
User (1) ─── (N) Notification
User (1) ─── (N) Verification
User (1) ─── (N) SupportTicket
User (1) ─── (N) Complaint
User (1) ─── (N) AuditLog
User (1) ─── (N) JobAlert
User (1) ─── (N) FavoriteJob
```

Key entities: User (central), WorkerProfile, EmployerProfile, BrokerProfile, Job, Application, Contract, ContractAmendment, Referral, Payment, PayoutRequest, Message, Notification, Verification, SupportTicket, Complaint, Review, JobAlert, FavoriteJob, AuditLog, Feedback, SystemBackup, Setting, Upload, UserBlock.

*Figure 3.8: Entity Relationship Diagram — [insert ERD figure]*

### Class Diagram

The system's main classes map to database entities and UI components:

**Model Classes:** User, WorkerProfile, EmployerProfile, BrokerProfile, Job, Application, Contract, ContractAmendment, Referral, Payment, PayoutRequest, Message, Notification, Verification, SupportTicket, Complaint, Review, JobAlert, FavoriteJob, AuditLog

**Service Classes:** AuthService (session, login, OTP), PaymentService (Chapa init/verify/transfer), SmsService (AfroSMS/Twilio), UploadService (file handling), NotificationService (notify, email), AuditService (logging), I18nService (translations)

**Controller/Action Classes:** AuthActions (login, register, reset), JobActions (post, edit, close), ApplicationActions (apply, update status), ContractActions (generate, sign, amend), PaymentActions (initiate, verify, payout), VerificationActions (approve, reject, bulk), AdminActions (manage users, settings)

**UI Components:** AppShell, DashboardShell (per role), JobCard, ApplicationCard, ContractCard, PaymentCard, VerificationQueue, TicketList, MessageThread, VideoCallButton, CallRinger, ThemeToggle, LanguageToggle, ProfileMeter, StatusTimeline, FavoriteButton, ShareButton, JobAlertForm, ReviewForm

*Figure 3.9: Class Diagram — [insert class diagram]*

## 3.3 Development Methodology

The system was developed using an **Agile-inspired iterative approach**: requirements were gathered through the four methods described in Section 3.1; features were implemented in prioritized increments (authentication → profiles → jobs → applications → contracts → payments → administration → communication → internationalization); each increment was verified through type checking, production builds, and manual end-to-end testing before proceeding to the next.

This approach allowed continuous feedback, early detection of issues, and incremental delivery of working functionality.

## 3.4 Development Tools and Technologies

| Component | Technology | Version | Justification |
|---|---|---|---|
| Framework | Next.js | 16.5.2 | SSR/SSG, server actions, API routes |
| UI Library | React | 19 | Component-based architecture |
| Language | TypeScript | 5.x | Type safety, fewer runtime errors |
| Styling | Tailwind CSS | v4 | Utility-first, responsive design |
| Database | PostgreSQL | — | Relational integrity, ACID compliance |
| ORM | Prisma | 7.10 | Type-safe queries, migrations |
| Authentication | Custom sessions + bcrypt | — | Full control, no external dependency |
| Payments | Chapa API | — | Local payment methods (Telebirr, cards) |
| Video | Jitsi Meet | — | Free, open-source video |
| SMS | AfroSMS / Twilio | — | OTP delivery (Ethiopian coverage) |
| Hosting | Vercel | — | Serverless, auto-deploy, free tier |
| Icons | Lucide React | — | Icon library |
| Version Control | Git + GitHub | — | Collaborative development, CI/CD |
| Editor | VS Code | — | Development environment |

## 3.5 System Testing and Evaluation

### Static Analysis

| Check | Command | Result |
|---|---|---|
| Type checking | `npx tsc --noEmit` | 0 errors |
| Production build | `npm run build` | 87 routes, 0 errors |
| Linting | ESLint | Clean |

### Functional Testing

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

### Security Testing

| Test | Method | Result |
|---|---|---|
| Password hashing | Inspect database | bcrypt hashes, no plaintext |
| Unauthorized access | Access protected route without session | Redirected to login |
| Role escalation | Worker attempts officer action | Server rejects |
| Login lockout | 5 failed attempts | Account locked 15 minutes |
| OTP expiry | Use code after 10 minutes | Rejected as expired |
| Payment verification | Tamper callback URL | Chapa API rejects |

### Usability Evaluation

The interface was evaluated against usability heuristics:

- **Consistency:** identical card, button, and navigation patterns across all dashboards
- **Feedback:** loading states, success/error messages, notification badges
- **Efficiency:** grouped navigation, global search, bulk actions
- **Accessibility:** semantic HTML, keyboard navigation, sufficient contrast
- **Responsiveness:** tested on mobile (375px), tablet (768px), desktop (1440px)

### Performance

| Metric | Measurement |
|---|---|
| Production build time | ~30 seconds |
| Route generation | 87 routes in ~10 seconds |
| Page load (dashboard) | < 2 seconds on broadband |
| Database queries | Indexed, parameterized via Prisma |

---

# EXPECTED OUTPUTS AND OUTCOMES

## Expected Outputs

1. **Source Code** — Complete Next.js/React/TypeScript codebase with all features implemented
2. **Database** — PostgreSQL schema with 24 tables, seed data, and migration scripts
3. **Deployed Application** — Live web application on Vercel with custom domain support
4. **Documentation** — Technical documentation, user guides, API reference, and deployment guide
5. **Presentation Materials** — Project presentation slides and live demo
6. **Test Reports** — Functional, security, and usability test results

## Expected Outcomes

1. **For Workers** — Verified profiles, documented contracts, transparent job access, legal protection
2. **For Employers** — Access to verified skilled workers, streamlined hiring, digital contracts
3. **For Brokers** — Transparent commission tracking, digital referral records, formal payouts
4. **For Government** — Real-time labor statistics, verification oversight, audit trails
5. **For the Region** — Formalized labor market, reduced exploitation, improved employment outcomes
6. **For Future Work** — Scalable architecture, documented codebase, research foundation

---

# PROJECT WORK PLAN AND SCHEDULE

| Phase | Activities | Duration | Timeline |
|---|---|---|---|
| 1 | Requirements gathering (interviews, questionnaires, observation, document analysis) | 2 weeks | Week 1–2 |
| 2 | System analysis and design (use cases, diagrams, ERD, class diagram) | 2 weeks | Week 3–4 |
| 3 | Database design and setup | 1 week | Week 5 |
| 4 | Authentication, registration, role-based dashboards | 3 weeks | Week 6–8 |
| 5 | Job posting, applications, hiring pipeline, matching | 4 weeks | Week 9–12 |
| 6 | Contracts, payments (Chapa), broker commissions, payouts | 3 weeks | Week 13–15 |
| 7 | Verification, admin tools, support, complaints, reports | 3 weeks | Week 16–18 |
| 8 | Communication (messaging, video), notifications, i18n | 2 weeks | Week 19–20 |
| 9 | Testing, bug fixing, deployment, documentation | 2 weeks | Week 21–22 |
| **Total** | | **22 weeks** | |

---

# REFERENCES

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

# SUPERVISOR'S COMMENTS AND APPROVAL

**Comments:** _______________________________________________________________________________

_______________________________________________________________________________

_______________________________________________________________________________

**Decision:** ☐ Approved ☐ Approved with Modifications ☐ Not Approved

**Signature:** _________________________ **Date:** ___________

---

# DEPARTMENTAL APPROVAL

**Head of Department:** _________________________ **Signature:** _________________________ **Date:** ___________

**College Dean:** _________________________ **Signature:** _________________________ **Date:** ___________

---

## Formatting Notes (for submission)

- Font: Times New Roman, 12 pt
- Body line spacing: 1.5
- Cover page spacing: Double
- Body alignment: Left
- Cover title alignment: Center

*End of Proposal*
