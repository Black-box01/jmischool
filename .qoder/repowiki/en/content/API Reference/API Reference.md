# API Reference

<cite>
**Referenced Files in This Document**
- [route.ts](file://app/api/health/route.ts)
- [route.ts](file://app/api/send-email/route.ts)
- [route.ts](file://app/api/staff-accounts/route.ts)
- [route.ts](file://app/api/staff-accounts/[id]/route.ts)
- [route.ts](file://app/api/student-accounts/route.ts)
- [route.ts](file://app/api/student-accounts/[id]/route.ts)
- [serverAdminAuth.ts](file://src/utils/serverAdminAuth.ts)
- [middleware.ts](file://middleware.ts)
- [feature_expansion_setup.sql](file://src/api/feature_expansion_setup.sql)
- [platform_student_portal_setup.sql](file://src/api/platform_student_portal_setup.sql)
- [package.json](file://package.json)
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
This document describes the RESTful endpoints exposed by the JMI School Management System Next.js application. It covers:
- Staff accounts management (create and manage staff portal logins)
- Student accounts enrollment management (provision and manage student portal logins)
- Email service for notifications
- Health check endpoint for system monitoring

It also documents authentication, request/response schemas, error handling, security considerations, rate limiting guidance, versioning strategy, and client integration patterns.

## Project Structure
The API is implemented as Next.js App Router route handlers under app/api. Each endpoint is a file exporting HTTP method handlers that return JSON responses. Authentication and privileged operations are enforced server-side using Supabase clients and admin/dev role checks.

```mermaid
graph TB
Client["Client Application"] --> Health["GET /api/health"]
Client --> Email["POST /api/send-email"]
Client --> StaffCreate["POST /api/staff-accounts"]
Client --> StaffPatch["PATCH /api/staff-accounts/:id"]
Client --> StudentCreate["POST /api/student-accounts"]
Client --> StudentPatch["PATCH /api/student-accounts/:id"]
subgraph "Next.js Server"
Auth["requireAdminCaller<br/>serverAdminAuth.ts"]
Supabase["Supabase Service Client"]
SMTP["Gmail SMTP via Nodemailer"]
end
StaffCreate --> Auth
StaffPatch --> Auth
StudentCreate --> Auth
StudentPatch --> Auth
Email --> SMTP
StaffCreate --> Supabase
StaffPatch --> Supabase
StudentCreate --> Supabase
StudentPatch --> Supabase
```

**Diagram sources**
- [route.ts:1-9](file://app/api/health/route.ts#L1-L9)
- [route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [route.ts:1-98](file://app/api/staff-accounts/[id]/route.ts#L1-L98)
- [route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [route.ts:1-73](file://app/api/student-accounts/[id]/route.ts#L1-L73)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

**Section sources**
- [route.ts:1-9](file://app/api/health/route.ts#L1-L9)
- [route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [route.ts:1-98](file://app/api/staff-accounts/[id]/route.ts#L1-L98)
- [route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [route.ts:1-73](file://app/api/student-accounts/[id]/route.ts#L1-L73)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

## Core Components
- Health Check: Simple GET endpoint returning status and timestamp.
- Send Email: POST endpoint to send emails via Gmail SMTP; supports optional recipients or fallback to admin email from settings.
- Staff Accounts:
  - POST /api/staff-accounts: Create a staff member and their portal login; returns a one-time temporary password.
  - PATCH /api/staff-accounts/:id: Update profile, reset password, or set account status (active/suspended/blocked).
- Student Accounts:
  - POST /api/student-accounts: Provision a portal login for an existing student; returns a one-time temporary password.
  - PATCH /api/student-accounts/:id: Reset password or set portal status (active/suspended/blocked).

Authentication:
- Privileged endpoints require an Authorization header with a valid Bearer JWT.
- The server validates the token and enforces admin/dev access through requireAdminCaller.

Environment and dependencies:
- Supabase service-role key is required on the server for privileged operations.
- Gmail SMTP credentials are required for email sending.
- Nodemailer is used for SMTP transport.

**Section sources**
- [route.ts:1-9](file://app/api/health/route.ts#L1-L9)
- [route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [route.ts:1-98](file://app/api/staff-accounts/[id]/route.ts#L1-L98)
- [route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [route.ts:1-73](file://app/api/student-accounts/[id]/route.ts#L1-L73)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [package.json:15-30](file://package.json#L15-L30)

## Architecture Overview
The API follows a thin controller pattern:
- Route handlers validate inputs and enforce authorization.
- Business logic delegates to Supabase clients (service-role for privileged writes).
- Email delivery uses Nodemailer with Gmail SMTP.

```mermaid
sequenceDiagram
participant C as "Client"
participant H as "Health Endpoint"
participant E as "Email Endpoint"
participant S as "Staff/Student Endpoints"
participant A as "Auth Middleware"
participant DB as "Supabase"
participant G as "Gmail SMTP"
C->>H : GET /api/health
H-->>C : {status, timestamp, message}
C->>E : POST /api/send-email
E->>DB : Read admin email (optional)
E->>G : Send mail
E-->>C : {message, messageId}
C->>S : POST/PATCH (privileged)
S->>A : requireAdminCaller(request)
A-->>S : CallerCheck or null
S->>DB : CRUD operations
S-->>C : JSON response
```

**Diagram sources**
- [route.ts:1-9](file://app/api/health/route.ts#L1-L9)
- [route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [route.ts:1-98](file://app/api/staff-accounts/[id]/route.ts#L1-L98)
- [route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [route.ts:1-73](file://app/api/student-accounts/[id]/route.ts#L1-L73)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

## Detailed Component Analysis

### Health Check API
- Method: GET
- URL: /api/health
- Authentication: None
- Response schema:
  - status: string ("ok")
  - timestamp: string (ISO date)
  - message: string

Example response:
{
  "status": "ok",
  "timestamp": "2025-01-01T00:00:00.000Z",
  "message": "JMI School Management System API is running"
}

Error handling:
- No explicit errors; always returns 200 with status object.

**Section sources**
- [route.ts:1-9](file://app/api/health/route.ts#L1-L9)

### Email Service API
- Method: GET
  - URL: /api/send-email
  - Authentication: None
  - Purpose: Verify email service availability
  - Response: { message: "Email API is running" }

- Method: POST
  - URL: /api/send-email
  - Authentication: None
  - Request body:
    - subject: string (required)
    - message: string (required)
    - recipients: string | string[] (optional; if omitted, admin email is fetched from settings)
  - Environment requirements:
    - GMAIL_USER
    - GMAIL_APP_PASSWORD
  - Success response:
    - message: string
    - messageId: string
  - Error responses:
    - 400: Missing required fields
    - 500: Email service not configured, no recipients configured, or SMTP failure

Notes:
- If recipients are provided as an array, they are joined into a comma-separated list.
- If recipients are omitted, the endpoint reads adminEmail from jmis_settings.

```mermaid
flowchart TD
Start(["POST /api/send-email"]) --> Validate["Validate subject and message"]
Validate --> Valid{"Valid?"}
Valid --> |No| Err400["Return 400: Missing required fields"]
Valid --> |Yes| CheckEnv["Check GMAIL_USER and GMAIL_APP_PASSWORD"]
CheckEnv --> EnvOk{"Credentials present?"}
EnvOk --> |No| Err500Config["Return 500: Email service not configured"]
EnvOk --> |Yes| ResolveTo["Resolve recipients or fetch admin email"]
ResolveTo --> ToOk{"Recipient resolved?"}
ToOk --> |No| Err500Recipients["Return 500: No email recipients configured"]
ToOk --> |Yes| SendMail["Send via Gmail SMTP"]
SendMail --> Ok["Return 200: {message, messageId}"]
```

**Diagram sources**
- [route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)

**Section sources**
- [route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)

### Staff Accounts API

#### Create Staff Account
- Method: POST
- URL: /api/staff-accounts
- Authentication: Required (Bearer token; admin/dev only)
- Request body:
  - name: string (required)
  - email: string (required)
  - sex: string (optional)
  - address: string (optional)
  - class_assigned: string (optional)
  - designation: string (optional)
  - department: string (optional; defaults to "Academic")
  - subjects: string[] | string (optional; normalized to array)
  - phone: string (optional)
  - profile_pic: string (optional)
- Behavior:
  - Validates caller is admin/dev.
  - Rejects duplicate staff email.
  - Creates Supabase auth user with a generated temporary password.
  - Inserts staff record linked to auth_user_id.
  - Returns created staff row and tempPassword once.
- Success response:
  - staff: object
  - tempPassword: string
- Errors:
  - 401: Admin access required
  - 400: NAME and EMAIL are required
  - 409: Duplicate staff email
  - 500: Failed to create portal login or save staff record

```mermaid
sequenceDiagram
participant C as "Client"
participant R as "POST /api/staff-accounts"
participant A as "requireAdminCaller"
participant DB as "Supabase"
C->>R : {name, email, ...}
R->>A : Validate admin/dev
A-->>R : CallerCheck or null
R->>DB : Check duplicate email
DB-->>R : Existing?
R->>DB : Create auth user (temp password)
DB-->>R : Created user id
R->>DB : Insert staff row (link auth_user_id)
DB-->>R : Staff record
R-->>C : {staff, tempPassword}
```

**Diagram sources**
- [route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

**Section sources**
- [route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

#### Manage Staff Account
- Method: PATCH
- URL: /api/staff-accounts/:id
- Authentication: Required (Bearer token; admin/dev only)
- Request body:
  - action: string (required) — "update" | "reset_password" | "set_status"
  - profile: object (only when action = "update"; allowed fields: name, sex, address, class_assigned, designation, department, subjects, email, phone, profile_pic)
  - status: string (only when action = "set_status"; allowed values: "active" | "suspended" | "blocked")
- Behavior:
  - update: Applies allowed fields; syncs auth metadata name best-effort.
  - reset_password: Generates new temp password, signs out user to force re-login.
  - set_status: Updates staff status; non-active statuses sign out the user.
- Success responses:
  - update: { staff: object }
  - reset_password: { tempPassword: string }
  - set_status: { staff: object }
- Errors:
  - 401: Admin access required
  - 400: Missing id/action, unknown action, invalid status, or missing auth_user_id for reset
  - 404: Staff member not found
  - 500: Update/reset/status operation failed

```mermaid
flowchart TD
Start(["PATCH /api/staff-accounts/:id"]) --> Validate["Validate id and action"]
Validate --> Action{"Action type"}
Action --> |update| UpdateProfile["Apply allowed fields<br/>Sync auth metadata"]
Action --> |reset_password| ResetPwd["Generate temp password<br/>Sign out user"]
Action --> |set_status| SetStatus["Validate status enum<br/>Update status<br/>Sign out if non-active"]
UpdateProfile --> RespUpdate["Return updated staff"]
ResetPwd --> RespReset["Return tempPassword"]
SetStatus --> RespStatus["Return updated staff"]
```

**Diagram sources**
- [route.ts:1-98](file://app/api/staff-accounts/[id]/route.ts#L1-L98)

**Section sources**
- [route.ts:1-98](file://app/api/staff-accounts/[id]/route.ts#L1-L98)

### Student Accounts API

#### Enroll Student Portal Login
- Method: POST
- URL: /api/student-accounts
- Authentication: Required (Bearer token; admin/dev only)
- Request body:
  - studentId: string (required)
  - email: string (optional; falls back to student.email)
- Behavior:
  - Validates caller is admin/dev.
  - Ensures student exists.
  - Requires a login email; rejects duplicates across students.
  - Creates Supabase auth user with a generated temporary password.
  - Links auth_user_id to student and sets first_login and portal_status.
  - Returns student summary and tempPassword once.
- Success response:
  - student: object (id, name, class, email, auth_user_id, portal_status)
  - tempPassword: string
- Errors:
  - 401: Admin access required
  - 400: studentId is required; An email is required for the portal login
  - 404: Student not found
  - 409: Email already used by another student; Student already has a portal login
  - 500: Failed to create portal login or link login to student

```mermaid
sequenceDiagram
participant C as "Client"
participant R as "POST /api/student-accounts"
participant A as "requireAdminCaller"
participant DB as "Supabase"
C->>R : {studentId, email?}
R->>A : Validate admin/dev
A-->>R : CallerCheck or null
R->>DB : Fetch student by id
DB-->>R : Student or null
R->>DB : Check email uniqueness
DB-->>R : Clash?
R->>DB : Create auth user (temp password)
DB-->>R : Created user id
R->>DB : Update student (link auth_user_id, set first_login, portal_status)
DB-->>R : Updated student
R-->>C : {student, tempPassword}
```

**Diagram sources**
- [route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

**Section sources**
- [route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

#### Manage Student Portal Login
- Method: PATCH
- URL: /api/student-accounts/:id
- Authentication: Required (Bearer token; admin/dev only)
- Request body:
  - action: string (required) — "reset_password" | "set_status"
  - status: string (only when action = "set_status"; allowed values: "active" | "suspended" | "blocked")
- Behavior:
  - reset_password: Generates new temp password, marks first_login true, signs out user.
  - set_status: Updates portal_status; non-active statuses sign out the user.
- Success responses:
  - reset_password: { tempPassword: string }
  - set_status: { ok: true }
- Errors:
  - 401: Admin access required
  - 400: Missing id/action, unknown action, invalid status, or no portal login yet
  - 404: Student not found
  - 500: Password reset or status update failed

```mermaid
flowchart TD
Start(["PATCH /api/student-accounts/:id"]) --> Validate["Validate id and action"]
Validate --> Action{"Action type"}
Action --> |reset_password| ResetPwd["Generate temp password<br/>Mark first_login=true<br/>Sign out user"]
Action --> |set_status| SetStatus["Validate status enum<br/>Update portal_status<br/>Sign out if non-active"]
ResetPwd --> RespReset["Return tempPassword"]
SetStatus --> RespStatus["Return {ok:true}"]
```

**Diagram sources**
- [route.ts:1-73](file://app/api/student-accounts/[id]/route.ts#L1-L73)

**Section sources**
- [route.ts:1-73](file://app/api/student-accounts/[id]/route.ts#L1-L73)

## Dependency Analysis
Key runtime dependencies:
- Supabase JS SDK for database and auth operations.
- Nodemailer for SMTP email delivery.
- Next.js App Router for routing and server functions.

```mermaid
graph LR
PKG["package.json"] --> SUP["@supabase/supabase-js"]
PKG --> NODE["nodemailer"]
PKG --> NEXT["next"]
ROUTES["API Routes"] --> SUP
ROUTES --> NODE
ROUTES --> AUTH["serverAdminAuth.ts"]
```

**Diagram sources**
- [package.json:15-30](file://package.json#L15-L30)
- [route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [route.ts:1-98](file://app/api/staff-accounts/[id]/route.ts#L1-L98)
- [route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [route.ts:1-73](file://app/api/student-accounts/[id]/route.ts#L1-L73)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

**Section sources**
- [package.json:15-30](file://package.json#L15-L30)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

## Performance Considerations
- Rate Limiting:
  - No built-in rate limiting is present in the API routes.
  - For production, apply a rate limiter at the platform level (e.g., Vercel middleware, reverse proxy, or edge layer) to protect against abuse, especially for email sending and account provisioning.
- Database Access:
  - Use minimal queries and avoid unnecessary selects.
  - Leverage indexes defined in schema scripts (e.g., email and status indexes).
- Email Delivery:
  - SMTP calls can be slow; consider queuing background jobs for high-volume scenarios.
- Caching:
  - Health and email GET endpoints are lightweight; caching may be appropriate depending on usage patterns.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- 401 Unauthorized:
  - Ensure Authorization header includes a valid Bearer token.
  - Confirm the caller is recognized as admin or developer.
- 400 Bad Request:
  - Validate required fields per endpoint.
  - Ensure action and status enums match expected values.
- 404 Not Found:
  - Verify resource IDs exist before calling PATCH endpoints.
- 409 Conflict:
  - Duplicate email for staff or student creation.
  - Student already has a portal login.
- 500 Internal Server Error:
  - Email service: Check GMAIL_USER and GMAIL_APP_PASSWORD environment variables.
  - Supabase: Ensure SUPABASE_SERVICE_ROLE_KEY is configured on the server.
  - Network or SMTP failures: Inspect logs for detailed error messages.

Debugging tips:
- Log request payloads and responses during development.
- Verify Supabase tables and columns exist (see schema scripts below).
- Use the health and email GET endpoints to verify service availability.

**Section sources**
- [route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [route.ts:1-98](file://app/api/staff-accounts/[id]/route.ts#L1-L98)
- [route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [route.ts:1-73](file://app/api/student-accounts/[id]/route.ts#L1-L73)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

## Conclusion
The JMI School Management System exposes a focused set of administrative APIs for managing staff and student portal accounts, along with an email notification service and a health check. All privileged endpoints enforce strict server-side authentication and authorization. Clients should implement robust error handling, respect input validation rules, and follow the recommended security practices outlined in this document.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Authentication and Security
- Authorization:
  - Include Authorization: Bearer <JWT> header for all privileged endpoints.
  - Tokens are validated server-side; sessions are not persisted in route handlers.
- Admin/Developer Access:
  - requireAdminCaller verifies the caller’s email against known admin/dev lists and database entries.
- Secrets:
  - SUPABASE_SERVICE_ROLE_KEY must be set server-side.
  - GMAIL_USER and GMAIL_APP_PASSWORD must be configured for email sending.
- Input Validation:
  - Always validate required fields and enums on the client side to reduce errors.
- Session Invalidation:
  - When setting non-active statuses or resetting passwords, users are signed out to enforce secure re-authentication.

**Section sources**
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

### Data Models Referenced by APIs
- jmis_staff:
  - Columns include id, name, role, email, phone, status, created_at.
  - Indexes: name, status.
- jmis_student (portal support):
  - Additional columns: auth_user_id, portal_status, email, address, first_login.
  - Indexes: auth_user_id, email, token.

```mermaid
erDiagram
JMIS_STAFF {
uuid id PK
text name
text role
text email
text phone
text status
timestamptz created_at
}
JMIS_STUDENT {
bigint id PK
uuid auth_user_id
text portal_status
text email
text address
boolean first_login
}
```

**Diagram sources**
- [feature_expansion_setup.sql:10-24](file://src/api/feature_expansion_setup.sql#L10-L24)
- [platform_student_portal_setup.sql:14-26](file://src/api/platform_student_portal_setup.sql#L14-L26)

**Section sources**
- [feature_expansion_setup.sql:10-24](file://src/api/feature_expansion_setup.sql#L10-L24)
- [platform_student_portal_setup.sql:14-26](file://src/api/platform_student_portal_setup.sql#L14-L26)

### Client Implementation Guidelines
- Base URL: Your deployed Next.js API base path (e.g., https://your-domain.vercel.app).
- Headers:
  - Content-Type: application/json
  - Authorization: Bearer <JWT> (for privileged endpoints)
- Example requests:
  - Health: GET /api/health
  - Email: POST /api/send-email with { subject, message, recipients? }
  - Staff: POST /api/staff-accounts with required fields; PATCH /api/staff-accounts/:id with action and payload
  - Student: POST /api/student-accounts with studentId; PATCH /api/student-accounts/:id with action and payload
- Error handling:
  - Handle 4xx for client/input errors and 5xx for server/service configuration issues.
  - Retry transient 5xx errors with exponential backoff where appropriate.
- Versioning:
  - No explicit API versioning is present. Introduce a version prefix (e.g., /api/v1/...) when evolving the API to maintain backward compatibility.

[No sources needed since this section provides general guidance]