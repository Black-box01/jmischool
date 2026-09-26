# Project Overview

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [package.json](file://package.json)
- [app/layout.tsx](file://app/layout.tsx)
- [src/supabaseClient.js](file://src/supabaseClient.js)
- [middleware.ts](file://middleware.ts)
- [app/home/page.tsx](file://app/home/page.tsx)
- [src/pages_components/Home.jsx](file://src/pages_components/Home.jsx)
- [app/CBTHome/page.jsx](file://app/CBTHome/page.jsx)
- [src/pages_components/CbtQuestions.jsx](file://src/pages_components/CbtQuestions.jsx)
- [app/staff_accounts/page.jsx](file://app/staff_accounts/page.jsx)
- [src/pages_components/StaffAccounts.jsx](file://src/pages_components/StaffAccounts.jsx)
- [app/payments/page.tsx](file://app/payments/page.tsx)
- [src/pages_components/NewPayment.jsx](file://src/pages_components/NewPayment.jsx)
- [app/api/staff-accounts/route.ts](file://app/api/staff-accounts/route.ts)
- [app/api/student-accounts/route.ts](file://app/api/student-accounts/route.ts)
</cite>

## Table of Contents
1. Introduction
2. Project Structure
3. Core Components
4. Architecture Overview
5. Detailed Component Analysis
6. Dependency Analysis
7. Performance Considerations
8. Troubleshooting Guide
9. Conclusion

## Introduction
JMI School Management System is a complete school administration platform that centralizes student management, staff administration, payments (including termly fees), computer-based testing (CBT), attendance, results, and academic operations. It is built with Next.js 16 and Supabase for authentication and data storage, providing both an administrative dashboard and role-based portals for teachers, staff, and students. The system supports real-world school workflows such as managing staff accounts, recording termly fees, conducting CBT exams, tracking attendance, and generating receipts and reports.

For beginners: the platform helps schools manage daily operations like taking attendance, collecting fees, running CBT exams, and publishing results in one place. For experienced developers: it uses a modern stack (Next.js 16, React 19, Bootstrap 5.3.8, Chart.js, Supabase, EmailJS, Paystack integration) with server-side API routes for secure operations and client-side components for interactive dashboards.

**Section sources**
- [README.md:1-37](file://README.md#L1-L37)
- [package.json:1-56](file://package.json#L1-L56)

## Project Structure
The application follows a Next.js App Router structure under app/ with feature-based pages and shared UI logic in src/. Key areas include:
- app/: Route definitions for pages and API endpoints
- src/pages_components/: Reusable page-level components (dashboard, payments, CBT, staff accounts)
- src/components/: Shared UI components (cards, navigation, charts)
- src/utils/: Utilities for auth, dates, subjects, and server admin helpers
- src/api/: Database schema scripts and email services
- public/: Static assets including templates used by CBT features

```mermaid
graph TB
subgraph "App Router"
A["app/home/page.tsx"]
B["app/CBTHome/page.jsx"]
C["app/staff_accounts/page.jsx"]
D["app/payments/page.tsx"]
E["app/api/* routes"]
end
subgraph "Pages Components"
F["src/pages_components/Home.jsx"]
G["src/pages_components/CbtQuestions.jsx"]
H["src/pages_components/StaffAccounts.jsx"]
I["src/pages_components/NewPayment.jsx"]
end
subgraph "Infrastructure"
J["src/supabaseClient.js"]
K["middleware.ts"]
L["app/layout.tsx"]
end
A --> F
B --> G
C --> H
D --> I
F --> J
G --> J
H --> J
I --> J
E --> J
L --> F
L --> G
L --> H
L --> I
K --> A
K --> D
```

**Diagram sources**
- [app/home/page.tsx:1-8](file://app/home/page.tsx#L1-L8)
- [src/pages_components/Home.jsx:102-375](file://src/pages_components/Home.jsx#L102-L375)
- [app/CBTHome/page.jsx:1-24](file://app/CBTHome/page.jsx#L1-L24)
- [src/pages_components/CbtQuestions.jsx:120-149](file://src/pages_components/CbtQuestions.jsx#L120-L149)
- [app/staff_accounts/page.jsx:1-25](file://app/staff_accounts/page.jsx#L1-L25)
- [src/pages_components/StaffAccounts.jsx:118-151](file://src/pages_components/StaffAccounts.jsx#L118-L151)
- [app/payments/page.tsx:1-8](file://app/payments/page.tsx#L1-L8)
- [src/pages_components/NewPayment.jsx:54-112](file://src/pages_components/NewPayment.jsx#L54-L112)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [middleware.ts:4-26](file://middleware.ts#L4-L26)
- [app/layout.tsx:1-59](file://app/layout.tsx#L1-L59)

**Section sources**
- [app/layout.tsx:1-59](file://app/layout.tsx#L1-L59)
- [middleware.ts:4-26](file://middleware.ts#L4-L26)

## Core Components
- Dashboard (Home): Aggregates key metrics (students, staff accounts, attendance today, payments), recent activity (attendance, CBT results/questions), and quick actions. Uses Supabase to fetch counts and lists, and renders charts and cards via shared components.
- Staff Accounts: Admin-only provisioning of staff records and portal logins. Creates Supabase auth users with temporary passwords, stores staff details, and supports assignments and profile images.
- Student Accounts: Admin-only creation of portal logins for existing students, linking them to Supabase auth and marking first login status.
- Payments: Captures termly fees and other payments, validates inputs, checks duplicates, persists records, and integrates with payment flows and notifications.
- CBT Questions: Manages question sets across objective, completion, and essay sessions; supports filtering by subject, class, purpose, term, and session type; archives older sets.

These components collectively enable core school operations: enrollment and identity management, fee collection, assessment delivery, and operational oversight.

**Section sources**
- [src/pages_components/Home.jsx:102-375](file://src/pages_components/Home.jsx#L102-L375)
- [src/pages_components/StaffAccounts.jsx:118-200](file://src/pages_components/StaffAccounts.jsx#L118-L200)
- [app/api/student-accounts/route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [src/pages_components/NewPayment.jsx:54-200](file://src/pages_components/NewPayment.jsx#L54-L200)
- [src/pages_components/CbtQuestions.jsx:120-200](file://src/pages_components/CbtQuestions.jsx#L120-L200)

## Architecture Overview
The system uses Next.js 16 for routing and rendering, React 19 for UI, Bootstrap 5.3.8 for styling, and Supabase for authentication and database access. Server-side API routes enforce admin-only operations using service-role clients and bearer token verification. Client components interact with Supabase directly for read-heavy operations and call API routes for privileged writes.

```mermaid
graph TB
Client["Browser (React 19 + Bootstrap)"]
Next["Next.js 16 App Router"]
Middleware["Middleware (route protection)"]
API["API Routes (server-side)"]
Supabase["Supabase Auth & DB"]
Storage["Supabase Storage"]
Email["EmailJS / Nodemailer"]
Charts["Chart.js"]
Client --> Next
Next --> Middleware
Middleware --> Next
Next --> API
Next --> Client
API --> Supabase
Client --> Supabase
Client --> Storage
Client --> Email
Client --> Charts
```

**Diagram sources**
- [app/layout.tsx:1-59](file://app/layout.tsx#L1-L59)
- [middleware.ts:4-26](file://middleware.ts#L4-L26)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [app/api/staff-accounts/route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [app/api/student-accounts/route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [package.json:15-42](file://package.json#L15-L42)

## Detailed Component Analysis

### Dashboard (Home)
The dashboard initializes user context, loads roles, and fetches statistics and recent activity from Supabase tables. It displays:
- Stat cards for students, staff accounts, present today, and payments
- Attendance panel with progress and latest check-ins
- Recent students, CBT results/questions, and parent enquiries
- Admin-only analytics and search for payments

```mermaid
sequenceDiagram
participant U as "User"
participant P as "Home Page Component"
participant S as "Supabase Client"
U->>P : Load dashboard
P->>S : Get current user
P->>S : Fetch teacher/auth roles
P->>S : Query attendance stats (today/month/term)
P->>S : Query recent students, CBT results/questions
S-->>P : Data arrays and counts
P-->>U : Render dashboard panels and charts
```

**Diagram sources**
- [src/pages_components/Home.jsx:102-375](file://src/pages_components/Home.jsx#L102-L375)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [app/home/page.tsx:1-8](file://app/home/page.tsx#L1-L8)
- [src/pages_components/Home.jsx:102-375](file://src/pages_components/Home.jsx#L102-L375)

### Staff Accounts Provisioning
Admins create staff members and portal logins via a protected API route. The flow ensures uniqueness, creates a Supabase auth user with a temporary password, inserts staff record, and returns credentials once.

```mermaid
sequenceDiagram
participant A as "Admin UI"
participant M as "Middleware"
participant R as "API /staff-accounts"
participant SA as "Supabase Service Client"
A->>M : POST create staff account
M->>R : Forward request
R->>SA : Verify admin caller
R->>SA : Check duplicate email
R->>SA : Create auth user (temp password)
R->>SA : Insert staff row
SA-->>R : Created staff + tempPassword
R-->>A : Return staff and tempPassword
```

**Diagram sources**
- [app/staff_accounts/page.jsx:1-25](file://app/staff_accounts/page.jsx#L1-L25)
- [src/pages_components/StaffAccounts.jsx:118-200](file://src/pages_components/StaffAccounts.jsx#L118-L200)
- [app/api/staff-accounts/route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [middleware.ts:4-26](file://middleware.ts#L4-L26)

**Section sources**
- [app/api/staff-accounts/route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [src/pages_components/StaffAccounts.jsx:118-200](file://src/pages_components/StaffAccounts.jsx#L118-L200)

### Student Portal Login Creation
Admins provision portal logins for existing students. The endpoint validates student existence, prevents email clashes, creates an auth user, updates the student record, and returns temporary credentials.

```mermaid
sequenceDiagram
participant A as "Admin UI"
participant R as "API /student-accounts"
participant SA as "Supabase Service Client"
A->>R : POST create student login
R->>SA : Find student by id
R->>SA : Check email uniqueness
R->>SA : Create auth user (temp password)
R->>SA : Update student (auth_user_id, first_login)
SA-->>R : Updated student
R-->>A : Return student and tempPassword
```

**Diagram sources**
- [app/api/student-accounts/route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)

**Section sources**
- [app/api/student-accounts/route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)

### Payments (Termly Fees and Other Payments)
The payments component collects termly fees and other charges, validates required fields, checks for duplicates, persists records, and integrates with payment flows and notifications. It also supports receipt image uploads and audit logging.

```mermaid
flowchart TD
Start(["Open Payments Page"]) --> Init["Initialize user and roles"]
Init --> Validate{"All fields filled?"}
Validate --> |No| ShowError["Show validation error"]
Validate --> |Yes| CheckDup["Check existing payments"]
CheckDup --> DupFound{"Duplicate found?"}
DupFound --> |Yes| HandleDup["Handle duplicate (update or notify)"]
DupFound --> |No| Persist["Persist payment record"]
Persist --> Notify["Send email notification"]
Notify --> Receipt["Attach receipt image if provided"]
Receipt --> Done(["Complete"])
ShowError --> End(["Exit"])
HandleDup --> End
Done --> End
```

**Diagram sources**
- [src/pages_components/NewPayment.jsx:54-200](file://src/pages_components/NewPayment.jsx#L54-L200)

**Section sources**
- [app/payments/page.tsx:1-8](file://app/payments/page.tsx#L1-L8)
- [src/pages_components/NewPayment.jsx:54-200](file://src/pages_components/NewPayment.jsx#L54-L200)

### CBT Question Management
The CBT module manages question sets across three session types: objective, completion, and essay. It aggregates data from multiple tables, supports filtering by subject, class, purpose, term, and session type, and archives older sets.

```mermaid
sequenceDiagram
participant T as "Teacher/Admin"
participant Q as "CbtQuestions Component"
participant S as "Supabase Client"
T->>Q : Open CBT Questions
Q->>S : Fetch objective/completion/essay questions
S-->>Q : Combined question list with sessionType
Q->>Q : Apply filters (subject/class/purpose/term/sessionType)
Q-->>T : Display filtered question sets
```

**Diagram sources**
- [app/CBTHome/page.jsx:1-24](file://app/CBTHome/page.jsx#L1-L24)
- [src/pages_components/CbtQuestions.jsx:120-200](file://src/pages_components/CbtQuestions.jsx#L120-L200)

**Section sources**
- [app/CBTHome/page.jsx:1-24](file://app/CBTHome/page.jsx#L1-L24)
- [src/pages_components/CbtQuestions.jsx:120-200](file://src/pages_components/CbtQuestions.jsx#L120-L200)

## Dependency Analysis
Key dependencies and their roles:
- Next.js 16: Application framework and routing
- React 19: UI library for components
- Bootstrap 5.3.8: Styling and responsive layout
- Chart.js: Data visualization for dashboards
- Supabase JS: Authentication and database client
- EmailJS/Nodemailer: Email notifications
- Paystack: Payment processing integration
- Additional utilities: uuid, html2canvas, jspdf, xlsx for exports and PDF generation

```mermaid
graph LR
Next["Next.js 16"] --> React["React 19"]
React --> Bootstrap["Bootstrap 5.3.8"]
React --> ChartJS["Chart.js"]
Next --> Supabase["@supabase/supabase-js"]
Next --> EmailJS["@emailjs/browser"]
Next --> Paystack["Paystack integration"]
React --> Utils["uuid, html2canvas, jspdf, xlsx"]
```

**Diagram sources**
- [package.json:15-42](file://package.json#L15-L42)

**Section sources**
- [package.json:15-42](file://package.json#L15-L42)

## Performance Considerations
- Use count-only queries for dashboard stats to minimize payload size
- Parallelize independent Supabase requests to reduce load time
- Avoid heavy SSR for components requiring browser APIs; use dynamic imports with ssr: false where needed
- Leverage caching strategies for static assets and fonts
- Optimize chart data by limiting series and using pagination for large datasets

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing tables or schemas: Some widgets gracefully handle missing tables (e.g., enquiries, attendance) by showing empty states; ensure setup scripts are executed before relying on those features
- Authentication errors: Verify environment variables for Supabase URL and anon key; confirm middleware protects routes appropriately
- Duplicate entries: Payment and staff/student account creation includes duplicate checks; resolve conflicts by updating existing records or correcting input data
- Email delivery: Ensure EmailJS or Nodemailer configuration is correct; consult email-related scripts and debug guides in the repository

**Section sources**
- [src/pages_components/Home.jsx:126-155](file://src/pages_components/Home.jsx#L126-L155)
- [src/pages_components/NewPayment.jsx:158-200](file://src/pages_components/NewPayment.jsx#L158-L200)
- [app/api/staff-accounts/route.ts:20-30](file://app/api/staff-accounts/route.ts#L20-L30)
- [app/api/student-accounts/route.ts:37-50](file://app/api/student-accounts/route.ts#L37-L50)

## Conclusion
JMI School Management System provides a comprehensive, role-aware platform for school administration. Its architecture leverages Next.js 16 and Supabase to deliver secure, scalable features including student and staff management, termly fees, CBT assessments, attendance tracking, and reporting. The modular design and clear separation between client components and server-side API routes enable maintainability and extensibility. Schools can adopt this system to streamline operations, improve transparency, and support digital transformation in education.

[No sources needed since this section summarizes without analyzing specific files]