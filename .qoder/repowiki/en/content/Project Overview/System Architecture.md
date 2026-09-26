# System Architecture

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [package.json](file://package.json)
- [next.config.mjs](file://next.config.mjs)
- [middleware.ts](file://middleware.ts)
- [app/layout.tsx](file://app/layout.tsx)
- [app/admin-layout.tsx](file://app/admin-layout.tsx)
- [src/supabaseClient.js](file://src/supabaseClient.js)
- [src/utils/authUtils.js](file://src/utils/authUtils.js)
- [src/utils/serverAdminAuth.ts](file://src/utils/serverAdminAuth.ts)
- [app/api/health/route.ts](file://app/api/health/route.ts)
- [app/api/send-email/route.ts](file://app/api/send-email/route.ts)
- [app/api/staff-accounts/route.ts](file://app/api/staff-accounts/route.ts)
- [app/api/student-accounts/route.ts](file://app/api/student-accounts/route.ts)
- [app/payments/page.tsx](file://app/payments/page.tsx)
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
This document describes the architecture of the JMI School Management System, a Next.js application using the App Router with server-side rendering and client components. The system separates frontend React components from backend API routes, integrates Supabase for authentication and data operations, and connects to external services such as Paystack (for payments) and EmailJS/Nodemailer (for email notifications). It also documents role-based access control, middleware protection, data flow patterns, infrastructure requirements, and deployment topology considerations.

## Project Structure
The project follows the Next.js App Router layout:
- app/: Route segments, layouts, and API route handlers
- src/: Shared frontend code including components, utilities, styles, and Supabase client configuration
- public/: Static assets and templates
- Configuration files at the root for Next.js, TypeScript, ESLint, and Vercel deployment

```mermaid
graph TB
subgraph "Next.js App"
RootLayout["Root Layout<br/>app/layout.tsx"]
AdminLayout["Admin Layout<br/>app/admin-layout.tsx"]
PaymentsPage["Payments Page<br/>app/payments/page.tsx"]
PaystackPage["Paystack Page<br/>app/paystack/page.jsx"]
HealthAPI["Health API<br/>app/api/health/route.ts"]
EmailAPI["Email API<br/>app/api/send-email/route.ts"]
StaffAPI["Staff Accounts API<br/>app/api/staff-accounts/route.ts"]
StudentAPI["Student Accounts API<br/>app/api/student-accounts/route.ts"]
end
subgraph "Shared Frontend"
SupabaseClient["Supabase Client<br/>src/supabaseClient.js"]
AuthUtils["Role Helpers<br/>src/utils/authUtils.js"]
ServerAuth["Server Auth Utils<br/>src/utils/serverAdminAuth.ts"]
end
RootLayout --> AdminLayout
AdminLayout --> PaymentsPage
AdminLayout --> PaystackPage
PaymentsPage --> EmailAPI
PaystackPage --> EmailAPI
AdminLayout --> StaffAPI
AdminLayout --> StudentAPI
AdminLayout --> HealthAPI
AdminLayout --> SupabaseClient
StaffAPI --> ServerAuth
StudentAPI --> ServerAuth
EmailAPI --> SupabaseClient
```

**Diagram sources**
- [app/layout.tsx:1-59](file://app/layout.tsx#L1-L59)
- [app/admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [app/payments/page.tsx:1-8](file://app/payments/page.tsx#L1-L8)
- [app/paystack/page.jsx:1-8](file://app/paystack/page.jsx#L1-L8)
- [app/api/health/route.ts:1-9](file://app/api/health/route.ts#L1-L9)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [app/api/staff-accounts/route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [app/api/student-accounts/route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/utils/authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [src/utils/serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

**Section sources**
- [README.md:1-37](file://README.md#L1-L37)
- [package.json:1-56](file://package.json#L1-L56)
- [next.config.mjs:1-20](file://next.config.mjs#L1-L20)

## Core Components
- Application shell and SSR:
  - Root layout sets metadata, fonts, theme initialization, and external scripts via Next.js Script.
  - Admin layout enforces authorization, renders SideNav/BottomNav, and gates admin-only paths.
- Authentication and roles:
  - Client-side role helpers fetch admin/teacher/dev/secretary lists from Supabase tables.
  - Server-side auth utilities validate bearer tokens and enforce admin/dev access for privileged APIs.
- API routes:
  - Health check endpoint returns status and timestamp.
  - Email sending endpoint uses Nodemailer with Gmail SMTP and reads admin recipients from Supabase settings.
  - Staff and student account provisioning endpoints create Supabase Auth users and link them to database records.
- Payment pages:
  - Payments page renders NewPayment component.
  - Paystack page renders NewPaymentWithPaystack component.

**Section sources**
- [app/layout.tsx:1-59](file://app/layout.tsx#L1-L59)
- [app/admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [src/utils/authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [src/utils/serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [app/api/health/route.ts:1-9](file://app/api/health/route.ts#L1-L9)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [app/api/staff-accounts/route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [app/api/student-accounts/route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [app/payments/page.tsx:1-8](file://app/payments/page.tsx#L1-L8)
- [app/paystack/page.jsx:1-8](file://app/paystack/page.jsx#L1-L8)

## Architecture Overview
The system is built on Next.js App Router with server-rendered layouts and client components. Supabase provides authentication and database access. External integrations include Paystack for payments and email services (Gmail via Nodemailer; EmailJS available as a dependency). Middleware protects selected routes at the edge.

```mermaid
graph TB
Browser["Browser / SPA"]
NextApp["Next.js App Router<br/>SSR + Client Components"]
Middleware["Next.js Middleware<br/>Route Protection"]
APIServer["API Routes<br/>Node.js Runtime"]
Supabase["Supabase<br/>Auth + Database"]
Paystack["Paystack<br/>Payment Gateway"]
EmailService["Email Service<br/>Gmail SMTP / EmailJS"]
Browser --> NextApp
NextApp --> Middleware
NextApp --> APIServer
NextApp --> Supabase
APIServer --> Supabase
NextApp --> Paystack
APIServer --> EmailService
```

**Diagram sources**
- [middleware.ts:1-40](file://middleware.ts#L1-L40)
- [app/layout.tsx:1-59](file://app/layout.tsx#L1-L59)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [package.json:15-41](file://package.json#L15-L41)

## Detailed Component Analysis

### Authentication and Authorization Model
- Client-side role resolution:
  - Fetches admin, teacher, developer, and secretary emails from Supabase tables and normalizes case-insensitive checks.
  - Provides helper functions for isAdmin, isTeacher, isSecretary, isDev, canTakeAttendance, canManageStaffAttendance.
- Server-side caller validation:
  - Extracts bearer token from Authorization header, validates it against Supabase, and resolves user identity.
  - Enforces admin/dev access for privileged endpoints by checking jmis_userauth and devauth tables.
- Admin layout gating:
  - Loads current user, resolves roles, restricts secretary paths, and shows UnauthorizedModal when not authorized.

```mermaid
sequenceDiagram
participant UI as "Admin Layout<br/>app/admin-layout.tsx"
participant Supabase as "Supabase Client<br/>src/supabaseClient.js"
participant Roles as "Role Helpers<br/>src/utils/authUtils.js"
UI->>Supabase : getUser()
Supabase-->>UI : currentUser
UI->>Roles : fetchAuthRoles(supabase)
Roles->>Supabase : select admin/teacher/dev/secretary tables
Supabase-->>Roles : role lists
Roles-->>UI : {adminEmails, teacherEmails, devEmails, secretaryEmails}
UI->>UI : compute isAdmin/isSecretary/isAuthorized
UI-->>UI : render content or UnauthorizedModal
```

**Diagram sources**
- [app/admin-layout.tsx:55-95](file://app/admin-layout.tsx#L55-L95)
- [src/utils/authUtils.js:15-36](file://src/utils/authUtils.js#L15-L36)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [src/utils/authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [app/admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)

### Privileged API Endpoints (Staff and Student Account Provisioning)
- Staff accounts:
  - Requires admin/dev caller via bearer token.
  - Creates Supabase Auth user with temporary password and inserts staff record linking auth_user_id.
  - Validates uniqueness of staff email and rolls back auth user if DB insert fails.
- Student accounts:
  - Requires admin/dev caller via bearer token.
  - Links an existing student record to a newly created Supabase Auth user with temporary password.
  - Prevents duplicate login emails and ensures one login per student.

```mermaid
sequenceDiagram
participant AdminUI as "Admin UI"
participant API as "API Routes"
participant ServerAuth as "serverAdminAuth.ts"
participant Supabase as "Supabase"
AdminUI->>API : POST /api/staff-accounts | Bearer token
API->>ServerAuth : requireAdminCaller(request)
ServerAuth->>Supabase : getUser(token), query role tables
Supabase-->>ServerAuth : user + role info
ServerAuth-->>API : CallerCheck or null
API->>Supabase : Create Auth user + Insert staff row
Supabase-->>API : Created staff + tempPassword
API-->>AdminUI : {staff, tempPassword}
```

**Diagram sources**
- [app/api/staff-accounts/route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [src/utils/serverAdminAuth.ts:29-78](file://src/utils/serverAdminAuth.ts#L29-L78)

**Section sources**
- [app/api/staff-accounts/route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [app/api/student-accounts/route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [src/utils/serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

### Email Notification Flow
- The email API accepts subject, message, and optional recipients.
- If no recipients are provided, it reads adminEmail from Supabase settings.
- Uses Nodemailer with Gmail SMTP configured via environment variables.
- Returns success with messageId or error details.

```mermaid
flowchart TD
Start(["POST /api/send-email"]) --> Validate["Validate subject/message"]
Validate --> Recipients{"Recipients provided?"}
Recipients --> |Yes| BuildMail["Build mail options"]
Recipients --> |No| GetAdmin["Fetch adminEmail from Supabase"]
GetAdmin --> HasAdmin{"Admin email found?"}
HasAdmin --> |No| ErrorNoRecipients["Return 500: No recipients"]
HasAdmin --> |Yes| BuildMail
BuildMail --> Send["Send via Nodemailer (Gmail SMTP)"]
Send --> Success["Return 200 with messageId"]
Validate --> |Invalid| ErrorMissing["Return 400: Missing fields"]
```

**Diagram sources**
- [app/api/send-email/route.ts:49-121](file://app/api/send-email/route.ts#L49-L121)

**Section sources**
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)

### Payment Pages and External Integrations
- Payments page renders NewPayment component.
- Paystack page renders NewPaymentWithPaystack component.
- Dependencies include @emailjs/browser and flutterwave-react-v3 (optional), indicating readiness for EmailJS and payment gateways.

```mermaid
sequenceDiagram
participant User as "User"
participant PaymentsPage as "Payments Page<br/>app/payments/page.tsx"
participant PaystackPage as "Paystack Page<br/>app/paystack/page.jsx"
participant Paystack as "Paystack"
participant EmailAPI as "Email API<br/>app/api/send-email/route.ts"
User->>PaymentsPage : Open payments UI
User->>PaystackPage : Initiate Paystack payment
PaystackPage->>Paystack : Process payment
Paystack-->>PaystackPage : Payment result
PaystackPage->>EmailAPI : Notify admin/email confirmation
EmailAPI-->>PaystackPage : Email sent status
```

**Diagram sources**
- [app/payments/page.tsx:1-8](file://app/payments/page.tsx#L1-L8)
- [app/paystack/page.jsx:1-8](file://app/paystack/page.jsx#L1-L8)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [package.json:15-41](file://package.json#L15-L41)

**Section sources**
- [app/payments/page.tsx:1-8](file://app/payments/page.tsx#L1-L8)
- [app/paystack/page.jsx:1-8](file://app/paystack/page.jsx#L1-L8)
- [package.json:15-41](file://package.json#L15-L41)

### Middleware and Route Protection
- Middleware defines protected routes (/home, /payments, /student, /result, /setting) and logs access.
- Matcher excludes API routes, static assets, images, and favicon.
- Full session verification is noted as a future enhancement.

```mermaid
flowchart TD
Request["Incoming Request"] --> Match["Match path against protected list"]
Match --> IsProtected{"Is protected route?"}
IsProtected --> |Yes| LogAccess["Log protected route access"]
IsProtected --> |No| Allow["Allow request"]
LogAccess --> Allow
Allow --> Next["Next.js continues handling"]
```

**Diagram sources**
- [middleware.ts:4-26](file://middleware.ts#L4-L26)
- [middleware.ts:29-40](file://middleware.ts#L29-L40)

**Section sources**
- [middleware.ts:1-40](file://middleware.ts#L1-L40)

## Dependency Analysis
Key runtime dependencies:
- Next.js 16.x for App Router and SSR
- Supabase JS client and auth helpers
- EmailJS browser SDK and Nodemailer for email delivery
- Bootstrap and React-Bootstrap for UI
- Chart.js and react-chartjs-2 for analytics
- PDF generation (jspdf), QR code (qrcode), Excel (xlsx), HTML-to-canvas (html2canvas)
- Optional Flutterwave integration

```mermaid
graph LR
Next["Next.js 16"]
React["React 19"]
Supabase["@supabase/supabase-js"]
EmailJS["@emailjs/browser"]
Nodemailer["nodemailer"]
Bootstrap["bootstrap/react-bootstrap"]
Charts["chart.js/react-chartjs-2"]
Utilities["jspdf/qrcode/xlsx/html2canvas"]
Next --> React
Next --> Supabase
Next --> EmailJS
Next --> Nodemailer
Next --> Bootstrap
Next --> Charts
Next --> Utilities
```

**Diagram sources**
- [package.json:15-41](file://package.json#L15-L41)

**Section sources**
- [package.json:1-56](file://package.json#L1-L56)

## Performance Considerations
- Use Next.js Script with afterInteractive strategy for third-party scripts to avoid hydration mismatches and improve initial paint.
- Prefer server-side data fetching where possible to reduce client bundle size and leverage SSR benefits.
- Minimize unnecessary re-renders in client components by memoizing state and avoiding heavy computations on the main thread.
- Leverage Supabase RLS policies to offload security checks to the database layer.
- Cache frequently accessed read-only data (e.g., settings) at the edge or within the app to reduce repeated queries.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Email service misconfiguration:
  - Ensure GMAIL_USER and GMAIL_APP_PASSWORD are set in the server environment.
  - Verify adminEmail exists in Supabase settings if no explicit recipients are provided.
- Authentication failures:
  - Confirm SUPABASE_SERVICE_ROLE_KEY is configured for server-side privileged operations.
  - Validate bearer token format and ensure Authorization header is included in requests.
- Role access issues:
  - Check that role tables (jmis_userauth, jmis_teacherauth, devauth, jmis_secretaryauth) contain correct entries.
  - Verify admin/dev hard-coded fallbacks in server utils match intended developers.
- Protected route behavior:
  - Review middleware matcher and protectedRoutes list to ensure appropriate coverage.

**Section sources**
- [app/api/send-email/route.ts:64-71](file://app/api/send-email/route.ts#L64-L71)
- [app/api/send-email/route.ts:73-90](file://app/api/send-email/route.ts#L73-L90)
- [src/utils/serverAdminAuth.ts:19-27](file://src/utils/serverAdminAuth.ts#L19-L27)
- [src/utils/serverAdminAuth.ts:49-78](file://src/utils/serverAdminAuth.ts#L49-L78)
- [middleware.ts:4-26](file://middleware.ts#L4-L26)

## Conclusion
The JMI School Management System leverages Next.js App Router for SSR and modular routing, with clear separation between frontend components and backend API routes. Supabase underpins authentication and data operations, while external services like Paystack and email providers extend functionality. Role-based access control is enforced both client-side and server-side, with middleware providing additional route protection. The architecture supports scalable data flows from user interactions through API routes to database operations, with well-defined boundaries for external integrations.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Infrastructure Requirements
- Environment variables:
  - NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY
  - SUPABASE_SERVICE_ROLE_KEY (server-only)
  - GMAIL_USER, GMAIL_APP_PASSWORD (for email)
- Deployment platform:
  - Vercel recommended for Next.js hosting with environment variable management.
- Database schema:
  - Tables referenced include jmis_settings, jmis_staff, jmis_student, jmis_userauth, jmis_teacherauth, devauth, jmis_secretaryauth.

**Section sources**
- [next.config.mjs:4-7](file://next.config.mjs#L4-L7)
- [src/utils/serverAdminAuth.ts:7-11](file://src/utils/serverAdminAuth.ts#L7-L11)
- [app/api/send-email/route.ts:11-14](file://app/api/send-email/route.ts#L11-L14)