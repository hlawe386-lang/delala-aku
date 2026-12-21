# FINAL YEAR PROJECT PROPOSAL

---

**UNIVERSITY:** [Your University Name]
**COLLEGE:** [College of Natural and Computational Sciences / Engineering]
**DEPARTMENT:** [Department of Software Engineering / Computer Science]

---

## TITLE OF THE PROJECT

# DELALA-AKU: A Web-Based Labor Brokerage and Job Matching Platform for the Axum Region

---

| | |
|---|---|
| **Student Name:** | [Your Full Name] |
| **Student ID:** | [Your ID Number] |
| **Advisor:** | [Advisor Name, Title] |
| **Submission Date:** | [Date] |

---

# ABSTRACT

The informal labor market in the Axum region of Tigray, Ethiopia, operates without verified records, standard employment contracts, or transparent commission systems. Job seekers depend on informal brokers who provide no written agreement or recourse in case of disputes, while employers lack verified channels to assess worker identity, skills, and reliability. This project proposes and develops **DELALA-AKU**, a web-based labor brokerage and job matching platform that digitizes the entire hiring workflow. The system provides role-based dashboards for five user categories — workers, employers, brokers, government officers, and support staff — enabling identity-verified registration, official job posting, automated job-alert matching, digital contract generation, in-platform video communication, commission tracking, and payment processing through the Chapa payment gateway. The platform is built with Next.js, React, TypeScript, Tailwind CSS, and PostgreSQL with the Prisma ORM, and is fully trilingual (English, Tigrinya, Amharic). The result is a production-ready, zero-cost-deployment platform that introduces transparency, accountability, and legal protection into regional labor brokerage.

**Keywords:** labor brokerage, job matching, digital contracts, web platform, Chapa payment gateway, Axum, Tigray, Ethiopia

---

# 1. INTRODUCTION

## 1.1 Background

Employment brokerage in Ethiopia has historically operated through informal intermediaries. In the Axum region of the Tigray National Regional State, workers seeking employment rely on personal connections and unregulated brokers. These arrangements suffer from several structural weaknesses: worker identities are rarely verified, agreements are verbal or informal, commissions are negotiated without records, and disputes have no formal resolution channel. Employers, conversely, cannot reliably verify the credentials of the workers they hire.

The rapid adoption of mobile internet and smartphones in Ethiopia creates an opportunity to formalize this market through a digital platform. A web-based system can provide identity verification, documented contracts, payment records, and communication tools at near-zero operational cost.

## 1.2 Problem Statement

The current informal labor brokerage system in Axum presents the following problems:

1. **No identity verification** — employers cannot confirm a worker's identity, qualifications, or work history before hiring.
2. **No written contracts** — placements are based on verbal agreements, leaving both parties without legal protection.
3. **Opaque commissions** — broker fees are negotiated privately with no records, enabling disputes and exploitation.
4. **No communication channel** — employers and workers have no secure platform for interviews or follow-up.
5. **No government oversight** — labor authorities lack data on placements, commissions, and disputes in the region.
6. **No dispute resolution mechanism** — complaints and grievances have no formal tracking or resolution process.

## 1.3 General Objective

To design, implement, and deploy a secure, multilingual web-based labor brokerage platform that formalizes job matching, contracting, and commission management for the Axum region.

## 1.4 Specific Objectives

1. To provide workers with a verified profile system, job search, application tracking, and digital contract management.
2. To enable employers to post structured job vacancies, manage applicants through a hiring pipeline, and generate digital contracts.
3. To allow brokers to refer workers, track commissions transparently, and request payouts through the platform.
4. To give government labor officers verification tools, user management, commission oversight, and statistical reporting.
5. To integrate the Chapa payment gateway for commission payments and implement secure OTP-based identity verification.
6. To deliver the platform in English, Tigrinya, and Amharic with responsive design and offline-capable PWA features.

## 1.5 Scope and Limitations

**In scope:** user registration and role management for five roles; profile and document verification workflows; job posting and application management; hiring pipeline (shortlist, interview, hire); digital contract generation with amendments; broker referral and commission tracking; payout request management; messaging and video calling; support tickets and complaint handling; labor statistics and reporting; trilingual interface; audit logging.

**Limitations:** payment processing operates in Chapa test mode pending business registration; SMS delivery requires purchased gateway credits (demo mode displays codes on-screen); broker payouts are manually tracked pending live transfer API keys; deployment targets a single serverless environment without custom load balancing.

## 1.6 Significance of the Study

The platform benefits workers through verified profiles and contract protection; employers through access to verified talent and streamlined hiring; brokers through transparent commission records; and the regional labor office through real-time statistics and audit trails. The project demonstrates the application of modern web technologies to a real socioeconomic problem in the region.

---

# 2. LITERATURE REVIEW

## 2.1 Online Labor Platforms

Online labor marketplaces such as Upwork, Fiverr, and regional platforms have demonstrated that digital intermediation reduces information asymmetry between workers and employers. Research indicates that structured profiles, review systems, and escrow-style payment protection significantly increase trust in digital hiring.

## 2.2 Digital Contract Management

Electronic contract systems reduce paperwork, ensure version control, and provide legal auditability. Studies of e-contract adoption show that standardized digital agreements improve enforcement and reduce dispute frequency compared to verbal arrangements.

## 2.3 Payment Gateway Integration

Payment gateways such as Chapa (Ethiopia), Stripe, and PayPal abstract payment processing complexity through hosted checkout and server-side verification APIs. Server-side verification — confirming transactions against the provider's API rather than trusting client redirects — is the industry-standard secure pattern.

## 2.4 Identity Verification

Document-based identity verification combined with administrative review remains the most reliable approach for contexts where national digital ID infrastructure is limited. OTP-based phone verification adds a second factor appropriate for mobile-first user populations.

## 2.5 Gap Analysis

Existing global platforms are not adapted to the Axum context: they require international payment methods, operate in English only, and do not integrate with local broker commission models or regional labor offices. DELALA-AKU fills this gap with local payment integration, trilingual support, and a broker-referral model matching regional practice.

---

# 3. METHODOLOGY

## 3.1 Development Methodology

The system was developed using an **Agile-inspired iterative approach**: requirements were gathered through analysis of the regional labor brokerage workflow; features were implemented in prioritized increments (authentication → profiles → jobs → applications → contracts → payments → administration); each increment was verified through type checking, production builds, and manual end-to-end testing.

## 3.2 Requirements Analysis

Functional requirements were derived from the five user roles' workflows: registration and verification, job lifecycle management, application pipeline management, contract lifecycle, commission and payout management, communication, and reporting. Non-functional requirements include security (hashed credentials, session management, audit logging), usability (responsive design, trilingual UI), performance (serverless deployment), and cost (zero recurring infrastructure cost on free tiers).

## 3.3 System Design

- **Architecture:** three-tier web architecture — React presentation layer, Next.js server actions/API routes as the application layer, and PostgreSQL as the data layer.
- **Access control:** role-based authorization enforced server-side on every protected route.
- **Data model:** 20+ relational tables with enforced foreign-key integrity.
- **Integration points:** Chapa payment API, Jitsi video rooms, AfroSMS/Twilio SMS gateways.

## 3.4 Implementation

The platform was implemented in TypeScript/React with Tailwind CSS styling, Prisma ORM for database access, and bcrypt for credential hashing. The interface supports English, Tigrinya, and Amharic through a centralized dictionary system.

## 3.5 Testing

Verification included: TypeScript type checking (zero errors), production builds (87 routes generated successfully), role-by-role end-to-end workflow testing, payment callback verification testing, and responsive/mobile layout testing. A complete demo dataset covering all roles was prepared for evaluation.

---

# 4. SYSTEM DESCRIPTION

## 4.1 Functional Modules

### 4.1.1 Authentication and Onboarding
Registration for three public roles (worker, employer, broker) with document upload; session-based login accepting phone number or email; OTP-based phone verification; self-service password reset via OTP; account lockout after repeated failed logins.

### 4.1.2 Worker Module
Verified profile with skills, experience, education, and document uploads; profile-completeness meter; job alerts by keyword and location; job search with favorites and saved-jobs view; application tracking with visual status timeline (Applied → Shortlisted → Interview → Hired); contract viewing and signing; employer reviews; job recommendations via matching engine.

### 4.1.3 Employer Module
Company profile with TIN registration; structured job posting (profession, skills, salary range, duration, deadline); applicant management with status pipeline; interview scheduling; shortlist management; digital contract generation with customizable clauses; commission payment via Chapa checkout; applications analytics chart; hiring reports.

### 4.1.4 Broker Module
Worker referral with unique broker codes; referral and placement tracking; commission ledger; earnings dashboard (earned/received/paid/balance); payout requests with selectable methods (Telebirr, bank, cash); payout history; broker leaderboard.

### 4.1.5 Officer Module
Identity and document verification queues with bulk approval; user management (role assignment, suspension, password reset, unlock); commission oversight with manual payout marking; payout request approval; adjustment records with evidence; labor statistics and CSV export; system settings and database backups; audit logs.

### 4.1.6 Support Module
Support tickets with categorization, prioritization, assignment, and response tracking; complaint filing with evidence and appeal process; platform feedback collection.

### 4.1.7 Communication
In-platform messaging with attachments; Jitsi-based video calling with live incoming-call notifications; notification center for all system events.

## 4.2 Security Measures

- bcrypt password hashing (cost factor 10)
- Session cookies with server-side validation
- Account lockout (5 failures → 15-minute lock)
- OTP expiry (10 minutes) and single-use reset codes
- Role-based access control enforced on every server action
- Payment verification via provider API (no client-side trust)
- Audit logging of sensitive operations
- Authenticated file-serving routes for uploads

## 4.3 User Interface

Responsive design supporting mobile and desktop; dark mode; skeleton loading screens; trilingual interface (English, Tigrinya, Amharic); installable Progressive Web App; grouped navigation with role-appropriate dashboards.

---

# 5. TOOLS AND TECHNOLOGIES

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
| Video | Jitsi Meet (self-hosted public) | Free, open-source video |
| SMS | AfroSMS / Twilio | OTP delivery (Ethiopian coverage) |
| Hosting | Vercel | Serverless, auto-deploy, free tier |
| Version Control | Git + GitHub | Collaborative development, CI/CD |

---

# 6. IMPLEMENTATION AND RESULTS

The platform is deployed and fully functional at production URL with 87 application routes. All five roles have been exercised end-to-end: registration, verification, job posting, application, hiring, contract generation, commission accrual, payout request, and officer approval. The system operates on free-tier infrastructure (Vercel + Prisma Postgres) with zero recurring cost.

Key implemented features include: trilingual interface, dark mode, job alerts, favorites, employer ratings, application status timelines, bulk document verification, broker leaderboard, applications analytics chart, live call notifications, manual payout tracking with dormant auto-transfer integration, digital contract generation with amendments and print views, labor statistics export, and automated database backups.

---

# 7. PROJECT SCHEDULE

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

# 8. BUDGET

| Item | Cost (ETB) |
|---|---|
| Development (student project) | 0 |
| Domain name (optional) | ~2,000 / year |
| SMS credits (AfroSMS, optional) | ~500 / month |
| Vercel hosting (Hobby plan) | 0 |
| PostgreSQL database (Prisma free tier) | 0 |
| **Total recurring cost** | **~500 / month (optional SMS only)** |

---

# 9. CONCLUSION AND FUTURE WORK

## 9.1 Conclusion

DELALA-AKU successfully digitizes the informal labor brokerage process in the Axum region. The platform introduces identity verification, standardized digital contracts, transparent commission tracking, secure payments, and government oversight — addressing each problem identified in the problem statement. The system is production-ready, trilingual, mobile-friendly, and operates at zero infrastructure cost.

## 9.2 Future Work

1. Migration to Chapa live mode upon business registration, enabling real commission collection.
2. Activation of automated broker payouts via Chapa Transfers API (code already implemented, dormant pending live keys).
3. SMS job alerts at scale using AfroSMS credits.
4. Native mobile application (the PWA foundation is already in place).
5. Integration with the national labor database and digital ID systems.
6. Machine-learning-based job matching using application outcome data.

---

# 10. REFERENCES

1. Chapa Payment Gateway Documentation. *Chapa API Reference*. https://developer.chapa.co
2. Prisma Documentation. *Prisma ORM*. https://www.prisma.io/docs
3. Next.js Documentation. *Next.js by Vercel*. https://nextjs.org/docs
4. International Labour Organization. (2018). *Digital Labour Platforms and the Future of Work*. ILO Publishing.
5. Acemoglu, D., & Restrepo, P. (2019). Automation and new tasks: How technology displaces and reinstates labor. *Journal of Economic Perspectives*, 33(2), 3–30.
6. Autor, D. H. (2015). Why are there still so many jobs? The history and future of workplace automation. *Journal of Economic Perspectives*, 29(3), 3–30.
7. Källberg, L., & genl. (2020). *Electronic Contracts: Legal Frameworks and Practical Implementation*. Edward Elgar Publishing.
8. AfroSMS API Documentation. *AfroMessage Developer Portal*. https://apidocs.afromessage.com
9. Jitsi Meet. *Open Source Video Conferencing*. https://jitsi.org
10. Vercel Documentation. *Next.js Deployment*. https://vercel.com/docs

---

*End of Proposal*
