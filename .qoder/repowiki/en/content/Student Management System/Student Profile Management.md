# Student Profile Management

<cite>
**Referenced Files in This Document**
- [page.jsx](file://app/full_student/page.jsx)
- [FullStudent.jsx](file://src/pages_components/FullStudent.jsx)
- [NewStudent.jsx](file://src/pages_components/NewStudent.jsx)
- [route.ts (student-accounts POST)](file://app/api/student-accounts/route.ts)
- [route.ts (student-accounts PATCH)](file://app/api/student-accounts/[id]/route.ts)
- [auditLog.js](file://src/api/auditLog.js)
- [authUtils.js](file://src/utils/authUtils.js)
- [platform_student_portal_setup.sql](file://src/api/platform_student_portal_setup.sql)
- [page.tsx (attendance)](file://app/attendance/page.tsx)
- [page.tsx (result)](file://app/result/page.tsx)
- [page.tsx (payments)](file://app/payments/page.tsx)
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
10. Appendices

## Introduction
This document explains the student profile management system that enables administrators to view, edit, and manage comprehensive student records. It covers personal information, academic history, attendance records, performance metrics, search and filtering, editing with validation and persistence, relationships with payments, attendance, and results, data export, security considerations, audit trails, and common administrative tasks.

## Project Structure
The student profile feature is implemented as a Next.js client-side page that dynamically loads a React component responsible for listing, searching, editing, exporting, and managing student records. Administrative actions are enforced via role checks and server-side API routes for portal account lifecycle operations.

```mermaid
graph TB
A["app/full_student/page.jsx"] --> B["src/pages_components/FullStudent.jsx"]
C["src/pages_components/NewStudent.jsx"] --> D["Supabase DB: jmis_student"]
B --> D
B --> E["Supabase Storage: passport bucket"]
B --> F["src/api/auditLog.js"]
G["app/api/student-accounts/route.ts"] --> D
H["app/api/student-accounts/[id]/route.ts"] --> D
I["src/utils/authUtils.js"] --> B
J["src/api/platform_student_portal_setup.sql"] --> D
K["app/attendance/page.tsx"] --> L["Attendance module"]
M["app/result/page.tsx"] --> N["Results module"]
O["app/payments/page.tsx"] --> P["Payments module"]
```

**Diagram sources**
- [page.jsx:1-24](file://app/full_student/page.jsx#L1-L24)
- [FullStudent.jsx:1-800](file://src/pages_components/FullStudent.jsx#L1-L800)
- [NewStudent.jsx:1-644](file://src/pages_components/NewStudent.jsx#L1-L644)
- [route.ts (student-accounts POST):1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [route.ts (student-accounts PATCH):1-73](file://app/api/student-accounts/[id]/route.ts#L1-L73)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [platform_student_portal_setup.sql:1-34](file://src/api/platform_student_portal_setup.sql#L1-L34)
- [page.tsx (attendance):1-25](file://app/attendance/page.tsx#L1-L25)
- [page.tsx (result):1-8](file://app/result/page.tsx#L1-L8)
- [page.tsx (payments):1-8](file://app/payments/page.tsx#L1-L8)

**Section sources**
- [page.jsx:1-24](file://app/full_student/page.jsx#L1-L24)
- [FullStudent.jsx:1-800](file://src/pages_components/FullStudent.jsx#L1-L800)
- [NewStudent.jsx:1-644](file://src/pages_components/NewStudent.jsx#L1-L644)

## Core Components
- Full Student Records Page: Client wrapper that renders the student management UI without SSR issues.
- FullStudent Component: Central UI for browsing students, searching/filtering, editing profiles, uploading or capturing passport photos, exporting to Excel, deleting records, and logging changes.
- New Student Form: Adds new student records, uploads passport images, supports bulk upload for developers, and logs additions.
- Student Accounts APIs: Server endpoints to create/reset passwords and set portal status for student accounts.
- Audit Logging: Fire-and-forget logging of admin/teacher actions to an audit table.
- Role Utilities: Shared helpers to determine admin/teacher/dev roles from auth tables and built-in developer emails.
- Database Schema Additions: Portal-related columns and indexes on the student table.

**Section sources**
- [page.jsx:1-24](file://app/full_student/page.jsx#L1-L24)
- [FullStudent.jsx:1-800](file://src/pages_components/FullStudent.jsx#L1-L800)
- [NewStudent.jsx:1-644](file://src/pages_components/NewStudent.jsx#L1-L644)
- [route.ts (student-accounts POST):1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [route.ts (student-accounts PATCH):1-73](file://app/api/student-accounts/[id]/route.ts#L1-L73)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [platform_student_portal_setup.sql:1-34](file://src/api/platform_student_portal_setup.sql#L1-L34)

## Architecture Overview
Administrators access the student profile management through a Next.js route that renders a client component. The component fetches student records and related result tokens in parallel, enforces role-based access, and provides CRUD-like operations (view, edit, delete). Passport photos are stored in Supabase Storage and referenced by filenames. Changes are persisted to the database and logged to the audit trail. Student portal account lifecycle (create, reset password, status change) is handled by secure server routes using service-role access.

```mermaid
sequenceDiagram
participant Admin as "Admin UI"
participant Page as "full_student/page.jsx"
participant UI as "FullStudent.jsx"
participant DB as "Supabase DB"
participant Store as "Supabase Storage"
participant Audit as "Audit Logger"
participant API as "student-accounts API"
Admin->>Page : Navigate to /full_student
Page->>UI : Render client component
UI->>DB : Fetch students, results, auth roles
DB-->>UI : Students + Results + Roles
UI->>Store : Upload/Capture passport photo
Store-->>UI : Filename
UI->>DB : Update student record
UI->>Audit : Log action (fire-and-forget)
Admin->>API : Create/Reset password/Set status
API->>DB : Update student portal fields
API-->>Admin : Result (temp password or ok)
```

**Diagram sources**
- [page.jsx:1-24](file://app/full_student/page.jsx#L1-L24)
- [FullStudent.jsx:1-800](file://src/pages_components/FullStudent.jsx#L1-L800)
- [route.ts (student-accounts POST):1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [route.ts (student-accounts PATCH):1-73](file://app/api/student-accounts/[id]/route.ts#L1-L73)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)

## Detailed Component Analysis

### Full Student Records (View, Edit, Export, Delete)
- Viewing and Filtering: Loads all students and result tokens; filters by name or class in real time.
- Editing: Opens a modal to update name, class, gender, parent contact, token/token count (for dev users), and passport photo (upload/camera/remove). Saves updates to both student and result tables.
- Export: Exports current student list to Excel for admins only.
- Delete: Confirms deletion, removes associated results first, then deletes the student row.
- Security: Restricts access to admins and dev users based on role utilities.
- Audit: Logs edits and deletions.

```mermaid
flowchart TD
Start(["Open Edit Modal"]) --> Fields["Update fields<br/>Name, Class, Gender, Contact, Token(s)"]
Fields --> Photo{"Passport changed?"}
Photo --> |Yes| Upload["Upload or capture photo"]
Photo --> |No| SkipPhoto["Keep existing"]
Upload --> Save["Save Changes"]
SkipPhoto --> Save
Save --> Persist["Persist to DB (student + result)"]
Persist --> Audit["Log action"]
Audit --> Refresh["Re-fetch data"]
Refresh --> End(["Close Modal"])
```

**Diagram sources**
- [FullStudent.jsx:163-355](file://src/pages_components/FullStudent.jsx#L163-L355)
- [FullStudent.jsx:430-435](file://src/pages_components/FullStudent.jsx#L430-L435)
- [FullStudent.jsx:357-428](file://src/pages_components/FullStudent.jsx#L357-L428)

**Section sources**
- [FullStudent.jsx:67-150](file://src/pages_components/FullStudent.jsx#L67-L150)
- [FullStudent.jsx:163-355](file://src/pages_components/FullStudent.jsx#L163-L355)
- [FullStudent.jsx:430-435](file://src/pages_components/FullStudent.jsx#L430-L435)
- [FullStudent.jsx:357-428](file://src/pages_components/FullStudent.jsx#L357-L428)
- [FullStudent.jsx:437-440](file://src/pages_components/FullStudent.jsx#L437-L440)
- [FullStudent.jsx:459-486](file://src/pages_components/FullStudent.jsx#L459-L486)

### New Student (Add, Bulk Upload, Passport Upload)
- Single Add: Collects name, class, gender, parent contact, optional token (dev-only), and passport image; uploads image to storage; inserts student record; sends email notification; logs addition.
- Bulk Upload: Developer-only feature to parse text input and multiple images, validate counts, upload images, insert records, notify, and report progress.
- Validation: Basic client-side checks (e.g., required fields, matching image count).

```mermaid
sequenceDiagram
participant Admin as "Admin UI"
participant Form as "NewStudent.jsx"
participant Store as "Storage"
participant DB as "Database"
participant Audit as "Audit Logger"
Admin->>Form : Fill form + select image(s)
Form->>Store : Upload image(s)
Store-->>Form : Public URLs/Filenames
Form->>DB : Insert student record(s)
Form->>Audit : Log action
Form-->>Admin : Success message
```

**Diagram sources**
- [NewStudent.jsx:152-211](file://src/pages_components/NewStudent.jsx#L152-L211)
- [NewStudent.jsx:285-373](file://src/pages_components/NewStudent.jsx#L285-L373)

**Section sources**
- [NewStudent.jsx:52-105](file://src/pages_components/NewStudent.jsx#L52-L105)
- [NewStudent.jsx:114-136](file://src/pages_components/NewStudent.jsx#L114-L136)
- [NewStudent.jsx:152-211](file://src/pages_components/NewStudent.jsx#L152-L211)
- [NewStudent.jsx:243-373](file://src/pages_components/NewStudent.jsx#L243-L373)
- [NewStudent.jsx:411-422](file://src/pages_components/NewStudent.jsx#L411-L422)

### Student Portal Account Management (Create, Reset Password, Status)
- Create Login: Admin provisions a portal login for an existing student by creating a Supabase auth user, linking it to the student record, and returning a one-time temporary password.
- Reset Password: Generates a new temporary password, forces first-login prompt, and signs out active sessions.
- Set Status: Updates portal status (active/suspended/blocked) and signs out if non-active.

```mermaid
sequenceDiagram
participant Admin as "Admin UI"
participant API as "student-accounts API"
participant Auth as "Supabase Auth"
participant DB as "Database"
Admin->>API : POST {studentId, email?}
API->>Auth : Create user (temp password)
Auth-->>API : User created
API->>DB : Link auth_user_id, set portal_status
API-->>Admin : {student, tempPassword}
Admin->>API : PATCH {action : 'reset_password'}
API->>Auth : Update password
API->>DB : Mark first_login=true
API-->>Admin : {tempPassword}
Admin->>API : PATCH {action : 'set_status', status}
API->>DB : Update portal_status
API->>Auth : Sign out if not active
API-->>Admin : {ok}
```

**Diagram sources**
- [route.ts (student-accounts POST):1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [route.ts (student-accounts PATCH):1-73](file://app/api/student-accounts/[id]/route.ts#L1-L73)

**Section sources**
- [route.ts (student-accounts POST):1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [route.ts (student-accounts PATCH):1-73](file://app/api/student-accounts/[id]/route.ts#L1-L73)

### Data Models and Relationships
- Student Record: Holds identity and profile fields, plus portal linkage and status.
- Results: Stores per-student tokens and counts used by the student profile view.
- Attendance and Payments: Related modules linked conceptually by student/class context; their pages are separate but share the same student entity context.

```mermaid
erDiagram
JMIS_STUDENT {
uuid id PK
string name
string class
string sex
string parentcontact
string token
string passport
uuid auth_user_id FK
text email
text address
boolean first_login
text portal_status
}
JMIS_RESULT {
int studentId FK
string token
int tokenCount
}
JMIS_STUDENT ||--o{ JMIS_RESULT : "has many"
```

**Diagram sources**
- [platform_student_portal_setup.sql:14-26](file://src/api/platform_student_portal_setup.sql#L14-L26)
- [FullStudent.jsx:81-88](file://src/pages_components/FullStudent.jsx#L81-L88)

**Section sources**
- [platform_student_portal_setup.sql:14-26](file://src/api/platform_student_portal_setup.sql#L14-L26)
- [FullStudent.jsx:81-88](file://src/pages_components/FullStudent.jsx#L81-L88)

### Search and Filtering
- Real-time filter by name or class in the student list.
- Dev-only columns (token, token count) shown conditionally based on role.

**Section sources**
- [FullStudent.jsx:437-440](file://src/pages_components/FullStudent.jsx#L437-L440)
- [FullStudent.jsx:537-542](file://src/pages_components/FullStudent.jsx#L537-L542)

### Profile Editing Interface
- Modal-based editing with fields for name, class, gender, parent contact, and dev-only token fields.
- Passport photo support: upload, live camera capture, remove to placeholder.
- Validation: Basic client-side checks; save flow persists to both student and result tables.
- Persistence: Updates to jmis_student and jmis_result; re-fetches to refresh UI.

**Section sources**
- [FullStudent.jsx:163-355](file://src/pages_components/FullStudent.jsx#L163-L355)
- [FullStudent.jsx:602-729](file://src/pages_components/FullStudent.jsx#L602-L729)

### Data Export and Reporting
- Export to Excel: Admin-only button exports current filtered student list to an .xlsx file.
- Reporting: Results and attendance are accessible via dedicated pages; student profile integrates token data from results.

**Section sources**
- [FullStudent.jsx:430-435](file://src/pages_components/FullStudent.jsx#L430-L435)
- [page.tsx (result):1-8](file://app/result/page.tsx#L1-L8)
- [page.tsx (attendance):1-25](file://app/attendance/page.tsx#L1-L25)

### Security Considerations
- Role-based access: Only admins and dev users can access full student records; teachers are redirected.
- Service-role API: Student account creation/reset/status changes use server-side routes with service-role client to protect credentials.
- Email verification: Portal accounts created with confirmed email; first-login flag prompts password change.
- Session control: Non-active statuses sign out the student session.

**Section sources**
- [FullStudent.jsx:128-139](file://src/pages_components/FullStudent.jsx#L128-L139)
- [FullStudent.jsx:459-486](file://src/pages_components/FullStudent.jsx#L459-L486)
- [route.ts (student-accounts POST):1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [route.ts (student-accounts PATCH):1-73](file://app/api/student-accounts/[id]/route.ts#L1-L73)

### Audit Trail Maintenance
- Actions logged include student add, edit, and delete with actor email, role, target table, record ID, and details.
- Developer emails excluded from audit logging to avoid noise.

**Section sources**
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [FullStudent.jsx:325-338](file://src/pages_components/FullStudent.jsx#L325-L338)
- [FullStudent.jsx:419-426](file://src/pages_components/FullStudent.jsx#L419-L426)
- [NewStudent.jsx:177-184](file://src/pages_components/NewStudent.jsx#L177-L184)

### Common Administrative Tasks
- Update student information: Open edit modal, modify fields, optionally update passport photo, save changes.
- View academic progress: Check token/token count in the student list (dev-only) and navigate to results page for detailed grades.
- Manage student status: Use student accounts API to reset password or set portal status (active/suspended/blocked).
- Add new student: Use the add student form or bulk upload (developer-only).

**Section sources**
- [FullStudent.jsx:163-355](file://src/pages_components/FullStudent.jsx#L163-L355)
- [FullStudent.jsx:537-542](file://src/pages_components/FullStudent.jsx#L537-L542)
- [route.ts (student-accounts PATCH):1-73](file://app/api/student-accounts/[id]/route.ts#L1-L73)
- [NewStudent.jsx:152-211](file://src/pages_components/NewStudent.jsx#L152-L211)
- [NewStudent.jsx:285-373](file://src/pages_components/NewStudent.jsx#L285-L373)

## Dependency Analysis
- Frontend dependencies: Next.js routing, Supabase client, XLSX for export, Bootstrap modals, Toast notifications.
- Backend dependencies: Next.js API routes, Supabase service-role client, Supabase Auth admin methods.
- Data dependencies: jmis_student, jmis_result, jmis_auditlogs, Supabase Storage passport bucket.
- Cross-module integration: Attendance and results pages link conceptually to student records via shared identifiers (studentId, class).

```mermaid
graph LR
UI["FullStudent.jsx"] --> DB["jmis_student"]
UI --> RES["jmis_result"]
UI --> AUD["jmis_auditlogs"]
UI --> STORE["passport bucket"]
API["student-accounts API"] --> DB
API --> AUTH["Supabase Auth"]
NEW["NewStudent.jsx"] --> DB
ATT["Attendance page"] --> DB
RES_PAGE["Result page"] --> DB
PAY["Payments page"] --> DB
```

**Diagram sources**
- [FullStudent.jsx:1-800](file://src/pages_components/FullStudent.jsx#L1-L800)
- [NewStudent.jsx:1-644](file://src/pages_components/NewStudent.jsx#L1-L644)
- [route.ts (student-accounts POST):1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [route.ts (student-accounts PATCH):1-73](file://app/api/student-accounts/[id]/route.ts#L1-L73)
- [page.tsx (attendance):1-25](file://app/attendance/page.tsx#L1-L25)
- [page.tsx (result):1-8](file://app/result/page.tsx#L1-L8)
- [page.tsx (payments):1-8](file://app/payments/page.tsx#L1-L8)

**Section sources**
- [FullStudent.jsx:1-800](file://src/pages_components/FullStudent.jsx#L1-L800)
- [NewStudent.jsx:1-644](file://src/pages_components/NewStudent.jsx#L1-L644)
- [route.ts (student-accounts POST):1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [route.ts (student-accounts PATCH):1-73](file://app/api/student-accounts/[id]/route.ts#L1-L73)

## Performance Considerations
- Parallel data fetching: Uses Promise.allSettled to load auth roles, student records, and results concurrently to reduce latency.
- Conditional rendering: Dev-only fields and features are gated to minimize unnecessary UI overhead for non-dev users.
- Export efficiency: Exports only currently filtered dataset to keep file size manageable.
- Storage optimization: Passport images uploaded once; filename references stored to avoid large payloads.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Camera unavailable: If getUserMedia fails, fall back to file upload for passport photos.
- Network errors: Toast messages inform users when fetching or saving fails; ensure internet connectivity.
- Duplicate email: Student account creation rejects duplicate emails across students; resolve conflicts before provisioning.
- Missing permissions: Ensure Supabase Storage bucket 'passport' exists and has appropriate rules; otherwise uploads fail.
- Audit failures: Audit logging is fire-and-forget; failures do not block user flows but may be logged to console.

**Section sources**
- [FullStudent.jsx:199-217](file://src/pages_components/FullStudent.jsx#L199-L217)
- [FullStudent.jsx:258-265](file://src/pages_components/FullStudent.jsx#L258-L265)
- [route.ts (student-accounts POST):37-46](file://app/api/student-accounts/route.ts#L37-L46)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

## Conclusion
The student profile management system provides a robust, role-gated interface for administrators to manage student records, integrate with results and attendance modules, and maintain secure portal accounts. It emphasizes efficient data loading, clear editing workflows, reliable export capabilities, and comprehensive audit logging. Security is enforced at both UI and API layers, with careful handling of sensitive operations like password resets and status changes.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices
- Access Control Summary:
  - Admins: Full access to student records, export, and account lifecycle APIs.
  - Teachers: Redirected away from full student records.
  - Developers: Additional visibility of token fields and bulk upload features.

**Section sources**
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [FullStudent.jsx:128-139](file://src/pages_components/FullStudent.jsx#L128-L139)
- [FullStudent.jsx:537-542](file://src/pages_components/FullStudent.jsx#L537-L542)
- [NewStudent.jsx:577-633](file://src/pages_components/NewStudent.jsx#L577-L633)