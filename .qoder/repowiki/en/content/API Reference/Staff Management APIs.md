# Staff Management APIs

<cite>
**Referenced Files in This Document**
- [route.ts](file://app/api/staff-accounts/route.ts)
- [route.ts](file://app/api/staff-accounts/[id]/route.ts)
- [serverAdminAuth.ts](file://src/utils/serverAdminAuth.ts)
- [platform_staff_management_setup.sql](file://src/api/platform_staff_management_setup.sql)
- [StaffAccounts.jsx](file://src/pages_components/StaffAccounts.jsx)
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

## Introduction
This document describes the staff management API endpoints used to create and manage staff accounts, with a focus on:
- POST /api/staff-accounts: Create a new staff member, including Supabase authentication setup and temporary password generation.
- PATCH /api/staff-accounts/[id]: Update staff profiles, reset passwords, and change account status (active, suspended, blocked).

The system enforces admin-only access control, validates required fields, prevents duplicate emails, and integrates with Supabase for both database operations and user authentication.

## Project Structure
The staff management feature is implemented as Next.js App Router API routes backed by Supabase. The frontend UI that calls these endpoints lives in a React component.

```mermaid
graph TB
Client["Admin UI<br/>StaffAccounts.jsx"] --> API_Create["POST /api/staff-accounts<br/>route.ts"]
Client --> API_Update["PATCH /api/staff-accounts/[id]<br/>route.ts"]
API_Create --> AuthCheck["requireAdminCaller()<br/>serverAdminAuth.ts"]
API_Update --> AuthCheck
API_Create --> Supabase["Supabase Service Client<br/>serviceClient()"]
API_Update --> Supabase
Supabase --> DB["jmis_staff + auth.users"]
```

**Diagram sources**
- [route.ts:10-67](file://app/api/staff-accounts/route.ts#L10-L67)
- [route.ts:9-92](file://app/api/staff-accounts/[id]/route.ts#L9-L92)
- [serverAdminAuth.ts:19-27](file://src/utils/serverAdminAuth.ts#L19-L27)
- [serverAdminAuth.ts:50-78](file://src/utils/serverAdminAuth.ts#L50-L78)

**Section sources**
- [route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [route.ts:1-98](file://app/api/staff-accounts/[id]/route.ts#L1-L98)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [StaffAccounts.jsx:137-151](file://src/pages_components/StaffAccounts.jsx#L137-L151)

## Core Components
- POST /api/staff-accounts
  - Purpose: Create a staff record and a corresponding Supabase auth user; return the staff row and a one-time temporary password.
  - Access: Admin or developer only.
  - Validation: Requires name and email; rejects duplicate staff emails.
  - Data mapping: Maps request fields to jmis_staff columns; sets defaults where applicable.
  - Authentication: Uses service-role client to call Supabase admin APIs.
  - Error handling: Returns 400/401/409/500 with descriptive messages.

- PATCH /api/staff-accounts/[id]
  - Purpose: Perform admin actions on an existing staff member:
    - update profile fields
    - reset portal password
    - set status (active, suspended, blocked)
  - Access: Admin or developer only.
  - Validation: Requires id and action; validates allowed fields and status values.
  - Side effects: Syncs auth metadata when name changes; force-signs out when status becomes non-active.

- Server-side authentication helper
  - requireAdminCaller(request): Validates bearer token, checks admin/dev roles via tables and environment configuration.
  - serviceClient(): Creates a Supabase client using the server-only service role key.
  - generateTempPassword(): Generates a secure, unguessable temporary password.

**Section sources**
- [route.ts:10-67](file://app/api/staff-accounts/route.ts#L10-L67)
- [route.ts:9-92](file://app/api/staff-accounts/[id]/route.ts#L9-L92)
- [serverAdminAuth.ts:19-27](file://src/utils/serverAdminAuth.ts#L19-L27)
- [serverAdminAuth.ts:50-78](file://src/utils/serverAdminAuth.ts#L50-L78)
- [serverAdminAuth.ts:80-88](file://src/utils/serverAdminAuth.ts#L80-L88)

## Architecture Overview
The API follows a layered approach:
- Frontend: Admin UI sends requests with Authorization Bearer tokens.
- Route handlers: Validate caller identity, parse input, enforce business rules.
- Supabase integration: Use service-role client to interact with database and auth.admin APIs.
- Database: Store staff records in jmis_staff; link to auth.users via auth_user_id.

```mermaid
sequenceDiagram
participant AdminUI as "Admin UI"
participant API as "POST /api/staff-accounts"
participant Auth as "requireAdminCaller()"
participant Svc as "serviceClient()"
participant SupaAuth as "Supabase Auth Admin"
participant DB as "Supabase Database"
AdminUI->>API : POST {name,email,...}
API->>Auth : Verify admin/dev
Auth-->>API : Caller or null
alt Not admin
API-->>AdminUI : 401 {error : "Admin access required"}
else Admin OK
API->>Svc : Get service-role client
API->>DB : Check duplicate email
DB-->>API : Existing or none
alt Duplicate
API-->>AdminUI : 409 {error : "Duplicate email"}
else No duplicate
API->>SupaAuth : CreateUser(email,password,metadata)
SupaAuth-->>API : User created
API->>DB : Insert jmis_staff row
DB-->>API : Staff row
API-->>AdminUI : 200 {staff,tempPassword}
end
end
```

**Diagram sources**
- [route.ts:10-67](file://app/api/staff-accounts/route.ts#L10-L67)
- [serverAdminAuth.ts:50-78](file://src/utils/serverAdminAuth.ts#L50-L78)

## Detailed Component Analysis

### POST /api/staff-accounts
- Endpoint: POST /api/staff-accounts
- Access Control: Admin or developer only via requireAdminCaller.
- Request Body Schema:
  - name: string (required)
  - email: string (required)
  - sex: string (optional)
  - address: string (optional)
  - class_assigned: string (optional)
  - designation: string (optional)
  - department: string (default "Academic")
  - subjects: string[] or single string (converted to array)
  - phone: string (optional)
  - profile_pic: string (optional)
- Response Schema:
  - Success: 200 { staff: object, tempPassword: string }
  - Errors:
    - 400 { error: "NAME and EMAIL are required" }
    - 401 { error: "Admin access required" }
    - 409 { error: "A staff member with this email already exists" }
    - 500 { error: "Failed to create portal login: ..." } or { error: "Failed to save staff record: ..." }
- Processing Logic:
  - Parse and validate required fields.
  - Check for duplicate email in jmis_staff.
  - Create Supabase auth user with generated temporary password.
  - Insert staff record into jmis_staff with linked auth_user_id.
  - Return staff data and temporary password.

```mermaid
flowchart TD
Start(["POST /api/staff-accounts"]) --> Validate["Validate name and email"]
Validate --> Valid{"Valid?"}
Valid --> |No| Err400["Return 400"]
Valid --> |Yes| CheckDup["Check duplicate email in jmis_staff"]
CheckDup --> Dup{"Duplicate?"}
Dup --> |Yes| Err409["Return 409"]
Dup --> |No| CreateAuth["Create Supabase auth user"]
CreateAuth --> AuthOK{"Auth created?"}
AuthOK --> |No| Err500a["Return 500 (auth failure)"]
AuthOK --> |Yes| InsertDB["Insert jmis_staff row"]
InsertDB --> DBOK{"Insert success?"}
DBOK --> |No| Rollback["Delete orphaned auth user"] --> Err500b["Return 500 (db failure)"]
DBOK --> |Yes| Return["Return 200 {staff,tempPassword}"]
```

**Diagram sources**
- [route.ts:10-67](file://app/api/staff-accounts/route.ts#L10-L67)

**Section sources**
- [route.ts:10-67](file://app/api/staff-accounts/route.ts#L10-L67)

### PATCH /api/staff-accounts/[id]
- Endpoint: PATCH /api/staff-accounts/[id]
- Access Control: Admin or developer only via requireAdminCaller.
- Path Parameter:
  - id: string (required)
- Request Body Schema:
  - action: string ("update", "reset_password", "set_status")
  - profile: object (only for "update"; contains allowed fields)
  - status: string (only for "set_status"; must be "active", "suspended", or "blocked")
- Allowed Profile Fields:
  - name, sex, address, class_assigned, designation, department, subjects, email, phone, profile_pic
- Response Schema:
  - update: 200 { staff: object }
  - reset_password: 200 { tempPassword: string }
  - set_status: 200 { staff: object }
  - Errors:
    - 400 { error: "Missing staff id or action" } or { error: "Invalid status" } or { error: "Unknown action" }
    - 401 { error: "Admin access required" }
    - 404 { error: "Staff member not found" }
    - 500 { error: "Update failed: ..." } or { error: "Password reset failed: ..." } or { error: "Status update failed: ..." }
- Processing Logic:
  - Fetch staff by id; return 404 if not found.
  - For "update": apply allowed fields, sync auth metadata if name changes.
  - For "reset_password": generate new temp password, update auth user, sign out user.
  - For "set_status": validate status, update record, sign out if non-active.

```mermaid
flowchart TD
Start(["PATCH /api/staff-accounts/[id]"]) --> Load["Load staff by id"]
Load --> Found{"Found?"}
Found --> |No| Err404["Return 404"]
Found --> |Yes| Action{"Action type?"}
Action --> |update| UpdateFields["Apply allowed fields"]
UpdateFields --> SyncMeta["Sync auth metadata if name changed"]
SyncMeta --> RetUpdate["Return updated staff"]
Action --> |reset_password| ResetAuth["Generate temp password and update auth"]
ResetAuth --> SignOutReset["Force sign out"]
SignOutReset --> RetReset["Return tempPassword"]
Action --> |set_status| ValidateStatus["Validate status value"]
ValidateStatus --> UpdateStatus["Update status in DB"]
UpdateStatus --> SignOutBlock["Sign out if non-active"]
SignOutBlock --> RetStatus["Return updated staff"]
Action --> |other| Err400["Return 400 Unknown action"]
```

**Diagram sources**
- [route.ts:9-92](file://app/api/staff-accounts/[id]/route.ts#L9-L92)

**Section sources**
- [route.ts:9-92](file://app/api/staff-accounts/[id]/route.ts#L9-L92)

### Authentication and Access Control
- requireAdminCaller(request):
  - Extracts bearer token from Authorization header.
  - Validates token via Supabase getUser(token).
  - Checks admin/dev roles using jmis_userauth and devauth tables.
  - Returns caller info or null if unauthorized.
- serviceClient():
  - Initializes Supabase client with service-role key from environment.
- generateTempPassword():
  - Produces a secure, random password prefixed with "Jmi-".

```mermaid
classDiagram
class ServerAuth {
+anonClient() SupabaseClient
+serviceClient() SupabaseClient
+getCaller(request) User|null
+requireAdminCaller(request) CallerCheck|null
+generateTempPassword() string
}
class CallerCheck {
+user User
+email string
+isAdmin boolean
+isDev boolean
}
ServerAuth --> CallerCheck : "returns"
```

**Diagram sources**
- [serverAdminAuth.ts:13-27](file://src/utils/serverAdminAuth.ts#L13-L27)
- [serverAdminAuth.ts:31-40](file://src/utils/serverAdminAuth.ts#L31-L40)
- [serverAdminAuth.ts:42-47](file://src/utils/serverAdminAuth.ts#L42-L47)
- [serverAdminAuth.ts:50-78](file://src/utils/serverAdminAuth.ts#L50-L78)
- [serverAdminAuth.ts:80-88](file://src/utils/serverAdminAuth.ts#L80-L88)

**Section sources**
- [serverAdminAuth.ts:13-27](file://src/utils/serverAdminAuth.ts#L13-L27)
- [serverAdminAuth.ts:31-40](file://src/utils/serverAdminAuth.ts#L31-L40)
- [serverAdminAuth.ts:50-78](file://src/utils/serverAdminAuth.ts#L50-L78)
- [serverAdminAuth.ts:80-88](file://src/utils/serverAdminAuth.ts#L80-L88)

### Data Model and Validation Rules
- jmis_staff table includes:
  - name, sex, address, class_assigned, designation, department, subjects (array), email, phone, profile_pic, auth_user_id, status, staff_no (auto-generated), qr_payload (auto-generated).
- Default values:
  - department defaults to "Academic".
  - staff_no auto-generated via trigger.
  - qr_payload auto-generated via trigger.
- Validation rules:
  - name and email required for creation.
  - Duplicate email rejected.
  - Subjects normalized to array.
  - Status restricted to active/suspended/blocked.

```mermaid
erDiagram
JMIS_STAFF {
uuid id PK
text name
text sex
text address
text class_assigned
text designation
text department
text[] subjects
text email
text phone
text profile_pic
uuid auth_user_id
text status
text staff_no
text qr_payload
}
```

**Diagram sources**
- [platform_staff_management_setup.sql:16-26](file://src/api/platform_staff_management_setup.sql#L16-L26)
- [platform_staff_management_setup.sql:28-54](file://src/api/platform_staff_management_setup.sql#L28-L54)

**Section sources**
- [platform_staff_management_setup.sql:16-26](file://src/api/platform_staff_management_setup.sql#L16-L26)
- [platform_staff_management_setup.sql:28-54](file://src/api/platform_staff_management_setup.sql#L28-L54)

### Integration Patterns
- Frontend usage:
  - Admin UI sends requests with Authorization Bearer token.
  - On successful creation, displays one-time temporary password in modal.
  - Handles errors via toast notifications.
- Example flows:
  - Create staff: Upload optional profile picture, submit form, receive staff and tempPassword.
  - Update staff: Send patch with action "update" and profile fields.
  - Reset password: Send patch with action "reset_password".
  - Set status: Send patch with action "set_status" and valid status.

**Section sources**
- [StaffAccounts.jsx:137-151](file://src/pages_components/StaffAccounts.jsx#L137-L151)
- [StaffAccounts.jsx:198-242](file://src/pages_components/StaffAccounts.jsx#L198-L242)

## Dependency Analysis
- API routes depend on:
  - requireAdminCaller for access control.
  - serviceClient for Supabase operations.
  - generateTempPassword for secure password generation.
- Frontend depends on:
  - Supabase client for session management.
  - Storage buckets for profile pictures.

```mermaid
graph LR
API_Create["POST route.ts"] --> Auth["serverAdminAuth.ts"]
API_Update["PATCH route.ts"] --> Auth
Auth --> Supabase["Supabase Client"]
Supabase --> DB["jmis_staff"]
Frontend["StaffAccounts.jsx"] --> API_Create
Frontend --> API_Update
```

**Diagram sources**
- [route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [route.ts:1-98](file://app/api/staff-accounts/[id]/route.ts#L1-L98)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [StaffAccounts.jsx:137-151](file://src/pages_components/StaffAccounts.jsx#L137-L151)

**Section sources**
- [route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [route.ts:1-98](file://app/api/staff-accounts/[id]/route.ts#L1-L98)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [StaffAccounts.jsx:137-151](file://src/pages_components/StaffAccounts.jsx#L137-L151)

## Performance Considerations
- Duplicate email check occurs before auth user creation to avoid unnecessary operations.
- Service-role client avoids browser-side exposure of privileged keys.
- Optional fields default to null or safe values to minimize validation overhead.
- Force sign-out on status change ensures immediate security enforcement.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Common errors:
  - 401 Unauthorized: Ensure Authorization header contains valid bearer token.
  - 400 Bad Request: Check required fields (name, email) and action/status values.
  - 409 Conflict: Email already exists in jmis_staff.
  - 500 Internal Server Error: Review Supabase auth/database errors; check environment variables for service-role key.
- Debugging tips:
  - Verify SUPABASE_SERVICE_ROLE_KEY is configured.
  - Confirm jmis_userauth and devauth tables contain expected admin/dev emails.
  - Check storage bucket permissions for profile_pic uploads.

**Section sources**
- [route.ts:10-71](file://app/api/staff-accounts/route.ts#L10-L71)
- [route.ts:9-97](file://app/api/staff-accounts/[id]/route.ts#L9-L97)
- [serverAdminAuth.ts:19-27](file://src/utils/serverAdminAuth.ts#L19-L27)

## Conclusion
The staff management APIs provide a secure, validated mechanism for creating and managing staff accounts with Supabase integration. Admin-only access control, robust error handling, and clear data models ensure reliable operation. The frontend integrates seamlessly, offering a user-friendly experience for administrators.

[No sources needed since this section summarizes without analyzing specific files]