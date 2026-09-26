# Student Management APIs

<cite>
**Referenced Files in This Document**
- [route.ts](file://app/api/student-accounts/route.ts)
- [route.ts](file://app/api/student-accounts/[id]/route.ts)
- [serverAdminAuth.ts](file://src/utils/serverAdminAuth.ts)
- [platform_student_portal_setup.sql](file://src/api/platform_student_portal_setup.sql)
- [NewStudent.jsx](file://src/pages_components/NewStudent.jsx)
- [auditLog.js](file://src/api/auditLog.js)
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
This document describes the student management API surface for enrolling students and managing their portal accounts. It focuses on:
- Enrolling a new student’s portal login by provisioning an authentication identity and linking it to an existing student record.
- Managing the lifecycle of a student’s portal account (password reset, status changes).
- Request/response schemas, validation rules, error handling, role-based access control, data privacy considerations, and audit logging requirements.

Important scope note: The current endpoints do not create the core student master record; they provision and manage the student’s portal login linked to an existing student row. Student master records are created through the admin UI flow that uses the NewStudent component.

## Project Structure
The student management API is implemented as Next.js App Router route handlers under app/api/student-accounts. Authentication and authorization helpers live in src/utils/serverAdminAuth.ts. Database schema extensions for student portal support are defined in src/api/platform_student_portal_setup.sql.

```mermaid
graph TB
subgraph "API Routes"
A["POST /api/student-accounts<br/>Provision student portal login"]
B["PATCH /api/student-accounts/:id<br/>Reset password / Set status"]
end
subgraph "Auth Helpers"
C["requireAdminCaller()<br/>getCaller()"]
D["serviceClient()"]
E["generateTempPassword()"]
end
subgraph "Data Layer"
F["Supabase Service Client"]
G["jmis_student table"]
H["Supabase Auth Admin API"]
end
A --> C
B --> C
C --> D
A --> D
B --> D
D --> F
F --> G
A --> H
B --> H
```

**Diagram sources**
- [route.ts:1-79](file://app/api/student-accounts/route.ts#L1-L79)
- [route.ts:1-72](file://app/api/student-accounts/[id]/route.ts#L1-L72)
- [serverAdminAuth.ts:13-27](file://src/utils/serverAdminAuth.ts#L13-L27)
- [serverAdminAuth.ts:31-78](file://src/utils/serverAdminAuth.ts#L31-L78)
- [serverAdminAuth.ts:80-88](file://src/utils/serverAdminAuth.ts#L80-L88)
- [platform_student_portal_setup.sql:14-26](file://src/api/platform_student_portal_setup.sql#L14-L26)

**Section sources**
- [route.ts:1-79](file://app/api/student-accounts/route.ts#L1-L79)
- [route.ts:1-72](file://app/api/student-accounts/[id]/route.ts#L1-L72)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [platform_student_portal_setup.sql:1-34](file://src/api/platform_student_portal_setup.sql#L1-L34)

## Core Components
- POST /api/student-accounts: Provisions a portal login for an existing student. Validates caller, resolves email, checks uniqueness, creates an auth user, links it to the student record, and returns the temporary password once.
- PATCH /api/student-accounts/:id: Performs admin actions on a student’s portal account:
  - reset_password: Generates a new temporary password, forces first-login prompt, and signs out the user.
  - set_status: Updates portal_status to active/suspended/blocked and optionally signs out the user when non-active.

These endpoints require administrative or developer privileges enforced via requireAdminCaller.

**Section sources**
- [route.ts:4-74](file://app/api/student-accounts/route.ts#L4-L74)
- [route.ts:4-67](file://app/api/student-accounts/[id]/route.ts#L4-L67)
- [serverAdminAuth.ts:49-78](file://src/utils/serverAdminAuth.ts#L49-L78)

## Architecture Overview
The student enrollment and account management workflow integrates three layers:
- API layer: Route handlers validate requests and enforce RBAC.
- Auth layer: Supabase Auth Admin API manages user identities and sessions.
- Data layer: Supabase client updates jmis_student with portal linkage and status.

```mermaid
sequenceDiagram
participant AdminUI as "Admin UI"
participant API as "POST /api/student-accounts"
participant Auth as "Supabase Auth Admin"
participant DB as "Supabase DB (jmis_student)"
AdminUI->>API : "POST {studentId, email?}"
API->>API : "requireAdminCaller()"
API->>DB : "SELECT student by id"
DB-->>API : "Student record"
API->>DB : "Check email uniqueness"
DB-->>API : "No clash"
API->>Auth : "Create user with temp password"
Auth-->>API : "User ID"
API->>DB : "Update jmis_student with auth_user_id, email, first_login=true, portal_status=active"
DB-->>API : "Updated student"
API-->>AdminUI : "{student, tempPassword}"
```

**Diagram sources**
- [route.ts:8-74](file://app/api/student-accounts/route.ts#L8-L74)
- [platform_student_portal_setup.sql:14-22](file://src/api/platform_student_portal_setup.sql#L14-L22)

## Detailed Component Analysis

### POST /api/student-accounts — Enroll Student Portal Login
Purpose:
- Provision a portal login for an existing student record.
- Validate caller is admin/developer.
- Resolve and validate email.
- Ensure email uniqueness across students and existing auth users.
- Create an auth user with a generated temporary password.
- Link the auth user to the student record and return the temporary password once.

Request body:
- studentId: string (required)
- email: string (optional; falls back to student.email if present)

Response body:
- student: object containing selected fields including id, name, class, email, auth_user_id, portal_status
- tempPassword: string (returned once)

Validation rules:
- Caller must be authenticated and authorized as admin or developer.
- studentId must be present.
- Email must be present after fallback resolution.
- Email must not already belong to another student.
- Student must not already have a portal login (auth_user_id).

Error responses:
- 401 Unauthorized: Missing or invalid admin credentials.
- 400 Bad Request: Missing studentId or missing email after fallback.
- 404 Not Found: Student not found.
- 409 Conflict: Email already used by another student or student already has a portal login.
- 500 Internal Server Error: Auth creation failure or database update failure.

Example request:
- Method: POST
- URL: /api/student-accounts
- Headers: Authorization: Bearer <session_access_token>
- Body: { "studentId": "<existing-student-id>", "email": "<optional-email>" }

Example response:
- Status: 200 OK
- Body: { "student": { ... }, "tempPassword": "Jmi-XXXXXXXX" }

```mermaid
flowchart TD
Start(["POST /api/student-accounts"]) --> CheckAuth["Validate admin/developer caller"]
CheckAuth --> |Fail| Err401["Return 401 Unauthorized"]
CheckAuth --> |Pass| ParseBody["Parse {studentId, email}"]
ParseBody --> ValidateFields{"studentId present?"}
ValidateFields --> |No| Err400a["Return 400 Bad Request"]
ValidateFields --> |Yes| LoadStudent["Load student by id"]
LoadStudent --> StudentFound{"Student exists?"}
StudentFound --> |No| Err404["Return 404 Not Found"]
StudentFound --> |Yes| ResolveEmail["Resolve login email (body or student.email)"]
ResolveEmail --> EmailPresent{"Email present?"}
EmailPresent --> |No| Err400b["Return 400 Bad Request"]
EmailPresent --> |Yes| CheckUniqueness["Check email uniqueness"]
CheckUniqueness --> Clash{"Email clash?"}
Clash --> |Yes| Err409a["Return 409 Conflict"]
Clash --> |No| CheckExistingLogin{"Already has auth_user_id?"}
CheckExistingLogin --> |Yes| Err409b["Return 409 Conflict"]
CheckExistingLogin --> |No| CreateAuth["Create auth user with temp password"]
CreateAuth --> LinkStudent["Link auth_user_id and update portal fields"]
LinkStudent --> Success["Return {student, tempPassword}"]
```

**Diagram sources**
- [route.ts:8-74](file://app/api/student-accounts/route.ts#L8-L74)

**Section sources**
- [route.ts:8-74](file://app/api/student-accounts/route.ts#L8-L74)

### PATCH /api/student-accounts/:id — Manage Student Portal Account
Purpose:
- Reset a student’s portal password and force first-login change.
- Update the student’s portal account status (active/suspended/blocked).

Route parameters:
- id: string (student id)

Request body:
- action: string (required)
  - reset_password: no additional fields required
  - set_status: requires status field with value one of active, suspended, blocked

Response bodies:
- reset_password: { tempPassword: string }
- set_status: { ok: true }

Validation rules:
- Caller must be admin/developer.
- id and action must be present.
- For reset_password: student must already have a portal login (auth_user_id).
- For set_status: status must be one of active, suspended, blocked.

Error responses:
- 401 Unauthorized: Missing or invalid admin credentials.
- 400 Bad Request: Missing id/action, unknown action, missing auth_user_id for reset, or invalid status.
- 404 Not Found: Student not found.
- 500 Internal Server Error: Password reset failure or status update failure.

Example request:
- Method: PATCH
- URL: /api/student-accounts/<student-id>
- Headers: Authorization: Bearer <session_access_token>
- Body: { "action": "reset_password" } or { "action": "set_status", "status": "suspended" }

Example responses:
- reset_password: 200 OK, { "tempPassword": "Jmi-YYYYYYYY" }
- set_status: 200 OK, { "ok": true }

```mermaid
flowchart TD
Start(["PATCH /api/student-accounts/:id"]) --> CheckAuth["Validate admin/developer caller"]
CheckAuth --> |Fail| Err401["Return 401 Unauthorized"]
CheckAuth --> |Pass| ParseParams["Parse id and action"]
ParseParams --> ValidateAction{"id and action present?"}
ValidateAction --> |No| Err400a["Return 400 Bad Request"]
ValidateAction --> |Yes| LoadStudent["Load student by id"]
LoadStudent --> StudentFound{"Student exists?"}
StudentFound --> |No| Err404["Return 404 Not Found"]
StudentFound --> |Yes| BranchAction{"action == 'reset_password'?"}
BranchAction --> |Yes| HasAuth{"Has auth_user_id?"}
HasAuth --> |No| Err400b["Return 400 Bad Request"]
HasAuth --> |Yes| ResetPwd["Generate temp password and update auth user"]
ResetPwd --> ForceFirstLogin["Set first_login=true and sign out user"]
ForceFirstLogin --> RespReset["Return {tempPassword}"]
BranchAction --> |No| BranchStatus{"action == 'set_status'?"}
BranchStatus --> |No| Err400c["Return 400 Bad Request (unknown action)"]
BranchStatus --> |Yes| ValidateStatus{"status in {active,suspended,blocked}?"}
ValidateStatus --> |No| Err400d["Return 400 Bad Request (invalid status)"]
ValidateStatus --> |Yes| UpdateStatus["Update portal_status"]
UpdateStatus --> SignOutIfNonActive{"status != 'active' ?"}
SignOutIfNonActive --> |Yes| SignOut["Sign out user"]
SignOutIfNonActive --> |No| SkipSignOut["Skip sign out"]
SignOut --> RespStatus["Return {ok:true}"]
SkipSignOut --> RespStatus
```

**Diagram sources**
- [route.ts:9-67](file://app/api/student-accounts/[id]/route.ts#L9-L67)

**Section sources**
- [route.ts:9-67](file://app/api/student-accounts/[id]/route.ts#L9-L67)

### GET/PUT/DELETE Endpoints for Student Record Management
Current implementation does not expose dedicated GET/PUT/DELETE routes for student records under /api/student-accounts. Student master records are managed through the admin UI using the NewStudent component and related pages. The student-accounts endpoints focus exclusively on portal login lifecycle management.

For full CRUD operations on student records, use the existing admin UI flows and components rather than direct API calls.

**Section sources**
- [NewStudent.jsx:462-586](file://src/pages_components/NewStudent.jsx#L462-L586)

## Dependency Analysis
The student management API depends on:
- Authentication helper functions for caller verification and service client initialization.
- Supabase Auth Admin API for creating and updating user identities.
- Supabase database client for reading/writing jmis_student.

```mermaid
graph LR
R1["POST /api/student-accounts"] --> A1["requireAdminCaller()"]
R1 --> A2["serviceClient()"]
R1 --> S1["Supabase Auth Admin.createUser()"]
R1 --> D1["UPDATE jmis_student"]
R2["PATCH /api/student-accounts/:id"] --> A1
R2 --> A2
R2 --> S2["Supabase Auth Admin.updateUserById()"]
R2 --> D2["UPDATE jmis_student.portal_status"]
```

**Diagram sources**
- [route.ts:8-74](file://app/api/student-accounts/route.ts#L8-L74)
- [route.ts:9-67](file://app/api/student-accounts/[id]/route.ts#L9-L67)
- [serverAdminAuth.ts:13-27](file://src/utils/serverAdminAuth.ts#L13-L27)
- [serverAdminAuth.ts:31-78](file://src/utils/serverAdminAuth.ts#L31-L78)

**Section sources**
- [route.ts:8-74](file://app/api/student-accounts/route.ts#L8-L74)
- [route.ts:9-67](file://app/api/student-accounts/[id]/route.ts#L9-L67)
- [serverAdminAuth.ts:13-27](file://src/utils/serverAdminAuth.ts#L13-L27)
- [serverAdminAuth.ts:31-78](file://src/utils/serverAdminAuth.ts#L31-L78)

## Performance Considerations
- Minimize repeated lookups: The enrollment endpoint loads the student once and performs uniqueness checks before creating the auth user.
- Avoid unnecessary writes: Status updates only sign out users when transitioning away from active.
- Use indexes: The schema includes indexes on auth_user_id, lower(email), and token to optimize queries.
- Best-effort cleanup: When linking fails after auth user creation, the endpoint attempts to delete the newly created auth user to avoid orphaned identities.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- 401 Unauthorized: Ensure the request includes a valid Authorization header with a bearer token from an admin or developer session.
- 400 Bad Request: Verify required fields (studentId, action, status) are present and valid.
- 404 Not Found: Confirm the student id exists in the database.
- 409 Conflict: Check for duplicate emails across students or pre-existing portal logins.
- 500 Internal Server Error: Review server logs for Supabase Auth or database errors. Temporary passwords are generated server-side; ensure environment variables for Supabase are configured correctly.

Audit logging:
- Audit trail inserts are handled by a fire-and-forget helper that writes to jmis_auditlogs. While the student-accounts endpoints do not explicitly call the audit logger, integration points exist in the broader system.

**Section sources**
- [route.ts:75-78](file://app/api/student-accounts/route.ts#L75-L78)
- [route.ts:68-71](file://app/api/student-accounts/[id]/route.ts#L68-L71)
- [auditLog.js:1-40](file://src/api/auditLog.js#L1-L40)

## Conclusion
The student management API provides secure, admin-only endpoints for provisioning and managing student portal accounts. Enrollment creates a Supabase Auth user, links it to the student record, and returns a one-time temporary password. Account management supports password resets and status changes with appropriate session controls. Role-based access control is enforced via requireAdminCaller, and the schema includes necessary columns and indexes to support portal functionality.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Data Model Notes
The jmis_student table includes portal-related columns:
- auth_user_id: UUID linking to Supabase Auth user
- portal_status: TEXT with values active, suspended, blocked
- email: TEXT used for portal login
- address: TEXT for profile information
- first_login: BOOLEAN to drive password-change prompts

Indexes:
- idx_jmis_student_auth_user
- idx_jmis_student_email
- idx_jmis_student_token

**Section sources**
- [platform_student_portal_setup.sql:14-26](file://src/api/platform_student_portal_setup.sql#L14-L26)

### Role-Based Access Control
- requireAdminCaller validates the caller’s token and checks whether the email belongs to admins or developers.
- Developers are whitelisted via a predefined list and always treated as admin.
- Non-developer callers are checked against jmis_userauth and optionally devauth tables.

**Section sources**
- [serverAdminAuth.ts:31-78](file://src/utils/serverAdminAuth.ts#L31-L78)

### Student Enrollment Workflow Example
End-to-end steps:
1. Admin creates a student record using the NewStudent UI.
2. Admin provisions a portal login via POST /api/student-accounts with studentId and optional email.
3. System validates admin access, resolves email, ensures uniqueness, creates auth user, and links to student record.
4. Admin receives the temporary password once and shares it securely with the student.
5. Student logs in and is prompted to change the password on first login.

```mermaid
sequenceDiagram
participant Admin as "Admin"
participant UI as "NewStudent UI"
participant API as "POST /api/student-accounts"
participant Auth as "Supabase Auth Admin"
participant DB as "jmis_student"
Admin->>UI : "Create student record"
UI->>DB : "Insert student"
Admin->>API : "Provision portal login"
API->>Auth : "Create user"
Auth-->>API : "User ID"
API->>DB : "Link auth_user_id and set portal fields"
API-->>Admin : "Return tempPassword"
```

**Diagram sources**
- [NewStudent.jsx:462-586](file://src/pages_components/NewStudent.jsx#L462-L586)
- [route.ts:8-74](file://app/api/student-accounts/route.ts#L8-L74)