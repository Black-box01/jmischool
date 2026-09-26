# Getting Started Guide

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [package.json](file://package.json)
- [next.config.mjs](file://next.config.mjs)
- [src/supabaseClient.js](file://src/supabaseClient.js)
- [app/api/student-accounts/route.ts](file://app/api/student-accounts/route.ts)
- [app/api/staff-accounts/route.ts](file://app/api/staff-accounts/route.ts)
- [src/utils/serverAdminAuth.ts](file://src/utils/serverAdminAuth.ts)
- [app/api/send-email/route.ts](file://app/api/send-email/route.ts)
- [src/api/FINAL_cbt_tables.sql](file://src/api/FINAL_cbt_tables.sql)
- [src/api/platform_student_portal_setup.sql](file://src/api/platform_student_portal_setup.sql)
- [app/paystack/page.jsx](file://app/paystack/page.jsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)
10. [Appendices](#appendices)

## Introduction
This guide helps you set up and run the school management application locally, configure Supabase, create initial database tables, and perform common tasks such as creating student accounts, processing payments, and setting up CBT exams. It also explains the project structure and development workflow so both beginners and developers can get productive quickly.

## Project Structure
The project is a Next.js application with:
- app/ for pages and API routes (Next.js App Router)
- src/ for shared components, utilities, and SQL setup scripts
- public/ for static assets and templates
- Configuration files at the root (e.g., next.config.mjs, package.json)

```mermaid
graph TB
A["Root"] --> B["app/"]
A --> C["src/"]
A --> D["public/"]
B --> B1["Pages (e.g., home, login, paystack)"]
B --> B2["API Routes (e.g., student-accounts, staff-accounts, send-email)"]
C --> C1["Components & Utils"]
C --> C2["SQL Setup Scripts"]
D --> D1["Static Assets & Templates"]
```

**Section sources**
- [README.md:1-37](file://README.md#L1-L37)
- [package.json:1-56](file://package.json#L1-L56)

## Core Components
- Supabase client initialization reads environment variables to connect to your Supabase project.
- Server-side admin helpers provide secure access using a service role key and validate admin/dev callers.
- API routes handle student and staff account provisioning, email sending, and health checks.
- Database setup scripts define core tables for CBT and student portal fields.

Key responsibilities:
- Environment configuration: URL and keys for Supabase are loaded from process.env.
- Admin-only operations: Staff/student account creation uses server-side auth and service-role key.
- Email delivery: SMTP via Gmail requires additional environment variables.

**Section sources**
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/utils/serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [app/api/student-accounts/route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [app/api/staff-accounts/route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)

## Architecture Overview
High-level flow:
- Frontend pages call Next.js API routes.
- API routes use Supabase clients (anon or service-role) to read/write data.
- Admin/dev users are validated before privileged actions.
- Optional email notifications are sent via Gmail SMTP.

```mermaid
sequenceDiagram
participant UI as "Browser"
participant Next as "Next.js App"
participant API as "API Routes"
participant SB as "Supabase"
participant Mail as "Gmail SMTP"
UI->>Next : Load page
Next->>SB : Initialize client (env vars)
UI->>API : POST /api/student-accounts
API->>API : requireAdminCaller()
API->>SB : Create auth user + insert student row
API-->>UI : { student, tempPassword }
UI->>API : POST /api/send-email
API->>Mail : Send via Gmail SMTP
Mail-->>API : Delivery status
API-->>UI : { message, messageId }
```

**Diagram sources**
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [app/api/student-accounts/route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [src/utils/serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

## Detailed Component Analysis

### Prerequisites
- Node.js and npm installed on your machine.
- A Supabase account and a new project created.
- Git installed to clone the repository.

### Installation Steps
1. Clone the repository to your local machine.
2. Install dependencies:
   - Run the dev script defined in package.json.
3. Start the development server:
   - Use the dev script to launch the Next.js server.

Verification:
- Open http://localhost:3000 in your browser to confirm the app starts.

**Section sources**
- [README.md:3-17](file://README.md#L3-L17)
- [package.json:5-10](file://package.json#L5-L10)

### Environment Configuration
Required environment variables:
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- SUPABASE_SERVICE_ROLE_KEY (server-only; never expose to the browser)
- GMAIL_USER and GMAIL_APP_PASSWORD (optional, only if you plan to send emails)

Where they are used:
- Supabase client loads NEXT_PUBLIC_* variables.
- next.config.mjs exposes NEXT_PUBLIC_* variables to the Next.js runtime.
- serverAdminAuth.ts reads SUPABASE_SERVICE_ROLE_KEY for privileged operations.
- send-email route reads GMAIL_USER and GMAIL_APP_PASSWORD.

Steps:
1. In your Supabase project dashboard, copy the Project URL and anon public key.
2. Generate a service role key in Supabase and keep it secret.
3. If enabling email, generate a Gmail App Password and note your Gmail address.
4. Create a .env file at the project root with the above variables.

**Section sources**
- [src/supabaseClient.js:3-7](file://src/supabaseClient.js#L3-L7)
- [next.config.mjs:4-7](file://next.config.mjs#L4-L7)
- [src/utils/serverAdminAuth.ts:7-27](file://src/utils/serverAdminAuth.ts#L7-L27)
- [app/api/send-email/route.ts:6-15](file://app/api/send-email/route.ts#L6-L15)

### Database Schema Creation
Run these SQL scripts in the Supabase SQL Editor to initialize required tables and columns:
- Student portal support columns: adds auth_user_id, portal_status, email, address, first_login, and indexes.
- CBT tables: creates completion and essay question tables with indexes.

Execution steps:
1. Open Supabase Dashboard > SQL Editor.
2. Paste the content of platform_student_portal_setup.sql and run it.
3. Paste the content of FINAL_cbt_tables.sql and run it.

Verification:
- Confirm that jmis_student has the new columns.
- Confirm that jmis_cbt_completion and jmis_cbt_essay exist.

**Section sources**
- [src/api/platform_student_portal_setup.sql:1-34](file://src/api/platform_student_portal_setup.sql#L1-L34)
- [src/api/FINAL_cbt_tables.sql:1-50](file://src/api/FINAL_cbt_tables.sql#L1-L50)

### Local Development Server Startup
- Run the dev script to start the local server.
- The app will be available at http://localhost:3000.

**Section sources**
- [README.md:3-17](file://README.md#L3-L17)
- [package.json:5-10](file://package.json#L5-L10)

### Basic Usage Examples

#### Creating a Student Account
Purpose: Provision a portal login for an existing student record.

Flow:
- Admin calls POST /api/student-accounts with studentId and optional email.
- The route validates admin access, checks for duplicate emails, generates a temporary password, creates a Supabase auth user, and links it to the student record.

Expected response:
- Returns the updated student object and a one-time temporary password.

Notes:
- Requires admin/dev caller validation.
- Uses service-role key for privileged Supabase operations.

**Section sources**
- [app/api/student-accounts/route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [src/utils/serverAdminAuth.ts:49-88](file://src/utils/serverAdminAuth.ts#L49-L88)

#### Creating a Staff Account
Purpose: Create a staff member and their portal login.

Flow:
- Admin calls POST /api/staff-accounts with required fields like name and email.
- The route checks for duplicates, creates a Supabase auth user, inserts a staff record, and returns the staff object plus a temporary password.

Expected response:
- Returns the created staff object and a one-time temporary password.

**Section sources**
- [app/api/staff-accounts/route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [src/utils/serverAdminAuth.ts:49-88](file://src/utils/serverAdminAuth.ts#L49-L88)

#### Processing Payments
Purpose: Initiate payments through Paystack.

How it works:
- The paystack page renders a payment component that integrates with Paystack.
- Ensure Paystack credentials are configured in your environment where applicable.

Navigation:
- Visit the paystack page to trigger the payment flow.

**Section sources**
- [app/paystack/page.jsx:1-8](file://app/paystack/page.jsx#L1-L8)

#### Setting Up CBT Exams
Purpose: Prepare the database for CBT questions and results.

Steps:
- Run the CBT tables SQL script to create jmis_cbt_completion and jmis_cbt_essay tables.
- Populate questions via your admin interface or data tools once the tables exist.

**Section sources**
- [src/api/FINAL_cbt_tables.sql:1-50](file://src/api/FINAL_cbt_tables.sql#L1-L50)

### Verification Steps
- Health check: GET /api/health should return a success message when running.
- Email API: GET /api/send-email should return a running message; POST requires valid Gmail credentials.
- Supabase connectivity: Ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are correct.
- Admin access: Verify that your email is recognized as admin/dev by the server helper.

**Section sources**
- [app/api/send-email/route.ts:18-21](file://app/api/send-email/route.ts#L18-L21)
- [src/utils/serverAdminAuth.ts:49-78](file://src/utils/serverAdminAuth.ts#L49-L78)

## Dependency Analysis
Key runtime dependencies:
- Next.js framework and React
- Supabase JS client and auth helpers
- Nodemailer for email sending
- UI libraries (Bootstrap, React Bootstrap, Chart.js)
- Utilities for QR codes, PDFs, and spreadsheets

```mermaid
graph LR
P["package.json"] --> N["next"]
P --> R["react / react-dom"]
P --> S["@supabase/*"]
P --> E["nodemailer"]
P --> U["utilities (qrcode, jspdf, xlsx)"]
```

**Diagram sources**
- [package.json:15-42](file://package.json#L15-L42)

**Section sources**
- [package.json:15-42](file://package.json#L15-L42)

## Performance Considerations
- Keep Supabase queries selective and indexed; the provided SQL scripts include useful indexes for CBT tables and student portal fields.
- Avoid unnecessary re-renders in React components; leverage Next.js data fetching patterns.
- For email sending, batch recipients where possible and handle retries gracefully.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

Common issues and resolutions:
- Supabase connection errors:
  - Ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set correctly.
  - Verify SUPABASE_SERVICE_ROLE_KEY is present on the server for admin endpoints.
- Admin access denied:
  - Confirm your email is recognized as admin/dev by the server helper logic.
- Email not sending:
  - Set GMAIL_USER and GMAIL_APP_PASSWORD.
  - Check Gmail App Password settings and SMTP configuration.
- Build or runtime errors related to env exposure:
  - Only NEXT_PUBLIC_* variables are exposed to the browser; do not rely on other env vars in client code.

**Section sources**
- [src/supabaseClient.js:3-7](file://src/supabaseClient.js#L3-L7)
- [next.config.mjs:4-7](file://next.config.mjs#L4-L7)
- [src/utils/serverAdminAuth.ts:7-27](file://src/utils/serverAdminAuth.ts#L7-L27)
- [app/api/send-email/route.ts:64-71](file://app/api/send-email/route.ts#L64-L71)

## Conclusion
You now have the essentials to install, configure, and run the application locally, set up the database schema, and perform common administrative tasks. Use the provided API routes and SQL scripts as the foundation for further customization and feature expansion.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Development Workflow
- Code organization:
  - app/: Pages and API routes following Next.js conventions.
  - src/: Shared components, utilities, and SQL setup scripts.
  - public/: Static assets and templates.
- File structure navigation:
  - Start with app/home and app/login to understand routing.
  - Explore app/api/* for backend logic.
  - Review src/utils/* for shared helpers and authentication flows.
- Basic customization:
  - Update styles under src/styles/ and components under src/components/.
  - Extend features by adding new API routes and corresponding pages.

**Section sources**
- [README.md:1-37](file://README.md#L1-L37)
- [package.json:1-56](file://package.json#L1-L56)