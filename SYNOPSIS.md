# AKSUM UNIVERSITY

**COLLEGE/FACULTY OF COMPUTING TECHNOLOGY**
**DEPARTMENT OF COMPUTER SCIENCE**

# UNDERGRADUATE PROJECT SYNOPSIS

---

**PROJECT TITLE:** DELALA-AKU: A Web-Based Labor Brokerage and Job Matching Platform for the Axum Region

---

## Submitted by

| No. | Student Name | Student ID |
|---|---|---|
| 1 | [Your Full Name] | [Your Student ID] |
| 2 | — | — |

**Project Supervisor:** [Name and Academic Rank]

**Program:** Bachelor of Science in Computer Science

**Academic Year:** 2026/2027

**Submission Date:** [Date]

**Aksum, Ethiopia**

---

# 1. INTRODUCTION

## 1.1 Background of the Project

Employment brokerage in Ethiopia has historically operated through informal intermediaries. In the Axum region of the Tigray National Regional State, workers seeking employment rely on personal connections and unregulated brokers. These arrangements suffer from structural weaknesses: worker identities are rarely verified, agreements are verbal or informal, commissions are negotiated without records, and disputes have no formal resolution channel. Employers, conversely, cannot reliably verify the credentials of the workers they hire.

The rapid adoption of mobile internet and smartphones in Ethiopia creates an opportunity to formalize this market through a digital platform. A web-based system can provide identity verification, documented contracts, payment records, and communication tools at near-zero operational cost. Existing global labor platforms are not adapted to this context — they require international payment methods, operate primarily in English, and do not integrate with local broker commission models or regional labor offices.

DELALA-AKU is a web-based labor brokerage and job matching platform designed specifically for the Axum region. The platform digitizes the entire hiring workflow: workers register with verified identity documents, employers post structured job vacancies, brokers refer workers for transparent commissions, government officers oversee verification and reporting, and every placement produces a digital contract. The system is built with modern web technologies (Next.js, React, TypeScript, PostgreSQL) and is fully trilingual (English, Tigrinya, Amharic).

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
- **Future researchers and developers** — the open-source codebase and documented architecture provide a foundation for further research in digital labor markets, e-contract systems, and regional payment integrations.

---

*End of Synopsis*
