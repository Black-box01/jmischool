# Staff Management System

<cite>
**Referenced Files in This Document**
- [page.jsx](file://app/staff_accounts/page.jsx)
- [page.jsx](file://app/staff_attendance/page.jsx)
- [StaffAccounts.jsx](file://src/pages_components/StaffAccounts.jsx)
- [StaffAttendance.jsx](file://src/pages_components/StaffAttendance.jsx)
- [route.ts](file://app/api/staff-accounts/route.ts)
- [route.ts](file://app/api/staff-accounts/[id]/route.ts)
- [seed_staff_from_docx.mjs](file://scripts/seed_staff_from_docx.mjs)
- [serverAdminAuth.ts](file://src/utils/serverAdminAuth.ts)
- [authUtils.js](file://src/utils/authUtils.js)
- [auditLog.js](file://src/api/auditLog.js)
- [supabaseClient.js](file://src/supabaseClient.js)
- [platform_staff_management_setup.sql](file://src/api/platform_staff_management_setup.sql)
- [platform_attendance_status.sql](file://src/api/platform_attendance_status.sql)
- [page.jsx](file://app/auditlogs/page.jsx)
- [AuditLogs.jsx](file://src/pages_components/AuditLogs.jsx)
- [middleware.ts](file://middleware.ts)
</cite>

## Update Summary
**Changes Made**
- Added comprehensive staff seeding system documentation for automated account provisioning
- Enhanced API endpoint documentation with automatic teaching authorization synchronization
- Updated staff onboarding workflows to include bulk seeding capabilities
- Added new section covering the seed script functionality and credential generation

## Table of Contents
1. Introduction
2. Project Structure
3. Core Components
4. Architecture Overview
5. Detailed Component Analysis
6. Staff Seeding System
7. Dependency Analysis
8. Performance Considerations
9. Troubleshooting Guide
10. Conclusion
11. Appendices

## Introduction
This document explains the staff management system for a school platform, focusing on:
- Staff account provisioning and role-based access through both manual and automated methods
- Automated staff seeding from STAFF PROFILE.docx file for bulk account creation
- Role assignment (class teacher vs subject teacher) with automatic teaching authorization sync
- Attendance management workflows for staff and students
- Staff dashboard interface and administrative oversight tools
- Integration with the broader school management system (Supabase Auth, storage, database)
- Onboarding processes, permissions, and audit logging for compliance

The content is written for HR administrators to understand workflows and for system integrators to understand code-level behavior.

## Project Structure
The staff management feature spans Next.js App Router pages, client-side components, server API routes, utility scripts, shared utilities, and SQL migrations.

```mermaid
graph TB
subgraph "Next.js Pages"
SA_Page["app/staff_accounts/page.jsx"]
ATT_Page["app/staff_attendance/page.jsx"]
AUD_Page["app/auditlogs/page.jsx"]
end
subgraph "Client Components"
SA_Comp["src/pages_components/StaffAccounts.jsx"]
ATT_Comp["src/pages_components/StaffAttendance.jsx"]
AUD_Comp["src/pages_components/AuditLogs.jsx"]
end
subgraph "API Routes"
POST_Route["app/api/staff-accounts/route.ts"]
PATCH_Route["app/api/staff-accounts/[id]/route.ts"]
end
subgraph "Utility Scripts"
Seed_Script["scripts/seed_staff_from_docx.mjs"]
end
subgraph "Utilities"
SrvAuth["src/utils/serverAdminAuth.ts"]
AuthUtils["src/utils/authUtils.js"]
AuditLog["src/api/auditLog.js"]
SupaCli["src/supabaseClient.js"]
end
subgraph "Database & Storage"
DB_Schema["src/api/platform_staff_management_setup.sql"]
AttStatus["src/api/platform_attendance_status.sql"]
end
SA_Page --> SA_Comp
ATT_Page --> ATT_Comp
AUD_Page --> AUD_Comp
SA_Comp --> POST_Route
SA_Comp --> PATCH_Route
SA_Comp --> SupaCli
SA_Comp --> AuthUtils
SA_Comp --> AuditLog
ATT_Comp --> SupaCli
ATT_Comp --> AuthUtils
AUD_Comp --> SupaCli
AUD_Comp --> AuthUtils
POST_Route --> SrvAuth
PATCH_Route --> SrvAuth
Seed_Script --> SrvAuth
SrvAuth --> SupaCli
SA_Comp -.-> DB_Schema
ATT_Comp -.-> AttStatus
```

**Diagram sources**
- [page.jsx:1-25](file://app/staff_accounts/page.jsx#L1-L25)
- [page.jsx:1-25](file://app/staff_attendance/page.jsx#L1-L25)
- [page.jsx:1-25](file://app/auditlogs/page.jsx#L1-L25)
- [StaffAccounts.jsx:1-718](file://src/pages_components/StaffAccounts.jsx#L1-L718)
- [StaffAttendance.jsx:1-285](file://src/pages_components/StaffAttendance.jsx#L1-L285)
- [AuditLogs.jsx:1-181](file://src/pages_components/AuditLogs.jsx#L1-L181)
- [route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [route.ts:1-120](file://app/api/staff-accounts/[id]/route.ts#L1-L120)
- [seed_staff_from_docx.mjs:1-225](file://scripts/seed_staff_from_docx.mjs#L1-L225)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [platform_staff_management_setup.sql:1-94](file://src/api/platform_staff_management_setup.sql#L1-L94)
- [platform_attendance_status.sql:1-19](file://src/api/platform_attendance_status.sql#L1-L19)

**Section sources**
- [page.jsx:1-25](file://app/staff_accounts/page.jsx#L1-L25)
- [page.jsx:1-25](file://app/staff_attendance/page.jsx#L1-L25)
- [page.jsx:1-25](file://app/auditlogs/page.jsx#L1-L25)

## Core Components
- Staff Accounts UI: Admin-only page to create/edit staff records, manage portal logins, reset passwords, set status (active/suspended/blocked), and assign classes or subjects.
- Staff Attendance UI: Admin-only view to inspect attendance records for both students and staff, filter by month/day/class, and see per-person day counts.
- Audit Logs UI: Admin-only view to query audit entries with filters and drill-down into details.
- Server API Routes: Secure endpoints that enforce admin/developer checks using bearer tokens and service-role Supabase client.
- Staff Seeding Script: Automated bulk account creation tool that processes STAFF PROFILE.docx to generate 27 initial staff accounts with credentials.
- Utilities: Role resolution helpers, temporary password generation, and fire-and-forget audit logging.

Key responsibilities:
- Provisioning: Create Supabase auth users and staff directory rows; return one-time temp password once.
- Bulk Seeding: Automate creation of multiple staff accounts from structured data files.
- Permissions: Restrict sensitive pages to admins/developers via role tables and middleware patterns.
- Assignments: Link staff to classes and subjects to scope portal data.
- Teaching Authorization: Automatic synchronization between department assignments and teaching access permissions.
- Attendance: Read-only historical view for admins; supports pagination and filtering.
- Audit: Record changes to staff records and assignments for compliance.

**Section sources**
- [StaffAccounts.jsx:1-718](file://src/pages_components/StaffAccounts.jsx#L1-L718)
- [StaffAttendance.jsx:1-285](file://src/pages_components/StaffAttendance.jsx#L1-L285)
- [AuditLogs.jsx:1-181](file://src/pages_components/AuditLogs.jsx#L1-L181)
- [route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [route.ts:1-120](file://app/api/staff-accounts/[id]/route.ts#L1-L120)
- [seed_staff_from_docx.mjs:1-225](file://scripts/seed_staff_from_docx.mjs#L1-L225)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)

## Architecture Overview
The system uses a layered approach:
- Client pages dynamically import heavy components to avoid SSR issues.
- Client components call server API routes with bearer tokens from the current session.
- Server routes validate caller identity and privileges, then use a service-role Supabase client to perform privileged operations.
- Database schema extensions define staff profiles, assignments, and attendance fields.
- Audit logs are appended asynchronously to support compliance without blocking user flows.
- Utility scripts provide bulk operations for initial data setup and maintenance tasks.

```mermaid
sequenceDiagram
participant Admin as "Admin Browser"
participant Page as "StaffAccounts Page"
participant API as "POST /api/staff-accounts"
participant Auth as "Supabase Auth (service-role)"
participant DB as "PostgreSQL (jmis_staff)"
participant Store as "Storage (staff_passport)"
Admin->>Page : Open "New Staff Account"
Page->>Store : Upload profile picture
Store-->>Page : Public URL
Page->>API : POST {name,email,...} + Bearer token
API->>API : requireAdminCaller() validates admin/dev
API->>Auth : Create user with temp password
Auth-->>API : User created
API->>DB : Insert jmis_staff row (links auth_user_id)
DB-->>API : Created staff record
API-->>Page : {staff, tempPassword}
Page->>Page : Show one-time password modal
```

**Diagram sources**
- [StaffAccounts.jsx:198-242](file://src/pages_components/StaffAccounts.jsx#L198-L242)
- [route.ts:10-67](file://app/api/staff-accounts/route.ts#L10-L67)
- [serverAdminAuth.ts:29-78](file://src/utils/serverAdminAuth.ts#L29-L78)

## Detailed Component Analysis

### Staff Account Provisioning and Management
- Creation flow:
  - Admin opens the Staff Accounts page and fills the form.
  - Profile picture is uploaded to storage; URL stored in staff record.
  - A server route creates a Supabase auth user with a generated temporary password and inserts a staff record linking to the auth user.
  - The UI shows the temporary password once and logs the action.
- Editing and status management:
  - Admin can update profile fields, reset passwords, and change status to active/suspended/blocked.
  - When blocked or suspended, the server signs out the user to prevent continued access.
- Role assignment:
  - Admins add class or subject assignments for each staff member.
  - Class teachers get full class access; subject teachers get scoped access to their subjects.
- Access control:
  - Only admins/developers can open this page.
  - Roles are resolved from role tables and built-in developer lists.

```mermaid
flowchart TD
Start(["Open Staff Accounts"]) --> CheckRole{"Is admin/developer?"}
CheckRole --> |No| Deny["Show 'Not authorised'"]
CheckRole --> |Yes| LoadData["Load staff list and assignments"]
LoadData --> Action{"Create/Edit/Reset/Status"}
Action --> |Create| UploadPic["Upload profile picture"]
UploadPic --> CallAPI["POST /api/staff-accounts"]
CallAPI --> TempPwd["Return temp password"]
TempPwd --> ShowModal["Show one-time password"]
Action --> |Edit| UpdateAPI["PATCH /api/staff-accounts/:id (update)"]
Action --> |Reset| ResetAPI["PATCH ... (reset_password)"]
Action --> |Status| StatusAPI["PATCH ... (set_status)"]
UpdateAPI --> Log["logAction(...)"]
ResetAPI --> Log
StatusAPI --> Log
Log --> End(["Done"])
```

**Diagram sources**
- [StaffAccounts.jsx:118-151](file://src/pages_components/StaffAccounts.jsx#L118-L151)
- [StaffAccounts.jsx:198-269](file://src/pages_components/StaffAccounts.jsx#L198-L269)
- [route.ts:10-67](file://app/api/staff-accounts/route.ts#L10-L67)
- [route.ts:33-90](file://app/api/staff-accounts/[id]/route.ts#L33-L90)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

**Section sources**
- [StaffAccounts.jsx:1-718](file://src/pages_components/StaffAccounts.jsx#L1-L718)
- [route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [route.ts:1-120](file://app/api/staff-accounts/[id]/route.ts#L1-L120)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)

### Attendance Management Workflow
- Admin-only attendance records view:
  - Switch between student and staff attendance.
  - Filter by specific day or month; optional class filter for students.
  - Paginated results with summary of days present per person.
- Data model:
  - Student attendance table includes check-in/out times and method.
  - Staff attendance table mirrors structure for staff members.
  - Optional status columns exist for class-level attendance tracking.

```mermaid
sequenceDiagram
participant Admin as "Admin Browser"
participant Page as "StaffAttendance Page"
participant DB as "PostgreSQL (attendance tables)"
Admin->>Page : Select "Staff" tab
Page->>DB : Query jmis_staff_attendance (date/month filters)
DB-->>Page : Paginated records
Page->>Page : Compute summary (days present per staff)
Page-->>Admin : Render tables and summaries
```

**Diagram sources**
- [StaffAttendance.jsx:81-109](file://src/pages_components/StaffAttendance.jsx#L81-L109)
- [StaffAttendance.jsx:111-125](file://src/pages_components/StaffAttendance.jsx#L111-L125)
- [platform_attendance_status.sql:10-12](file://src/api/platform_attendance_status.sql#L10-L12)

**Section sources**
- [StaffAttendance.jsx:1-285](file://src/pages_components/StaffAttendance.jsx#L1-L285)
- [platform_attendance_status.sql:1-19](file://src/api/platform_attendance_status.sql#L1-L19)

### Audit Logging and Compliance
- Fire-and-forget audit logging:
  - Every staff-related mutation logs an entry with actor email, role, action, target table, record id, and details snapshot.
  - Developer accounts are intentionally excluded from audit logs.
- Audit logs UI:
  - Admins can filter by email, action, table, date range, and drill down by staff member.
  - Details JSON is expandable per row.

```mermaid
flowchart TD
Mutate["Staff mutation (create/update/reset/status)"] --> LogCall["logAction(supabase, {...})"]
LogCall --> AsyncInsert["Append to jmis_auditlogs (fire-and-forget)"]
AsyncInsert --> Done["UI continues without waiting"]
```

**Diagram sources**
- [StaffAccounts.jsx:215-228](file://src/pages_components/StaffAccounts.jsx#L215-L228)
- [StaffAccounts.jsx:247-250](file://src/pages_components/StaffAccounts.jsx#L247-L250)
- [StaffAccounts.jsx:261-264](file://src/pages_components/StaffAccounts.jsx#L261-L264)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- [AuditLogs.jsx:57-86](file://src/pages_components/AuditLogs.jsx#L57-L86)

**Section sources**
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [AuditLogs.jsx:1-181](file://src/pages_components/AuditLogs.jsx#L1-L181)

### Staff Dashboard Interface and Administrative Oversight
- Staff Accounts page:
  - Directory view with search and status filters.
  - Actions: edit profile, reset password, view assignments, suspend/block/activate.
  - Assignment modal to add/remove class/subject assignments.
- Attendance Records page:
  - Unified view for students and staff attendance with filters and pagination.
  - Summary cards showing days present per person.
- Audit Logs page:
  - Filtering and drill-down capabilities for compliance review.

**Section sources**
- [StaffAccounts.jsx:343-531](file://src/pages_components/StaffAccounts.jsx#L343-L531)
- [StaffAttendance.jsx:151-278](file://src/pages_components/StaffAttendance.jsx#L151-L278)
- [AuditLogs.jsx:98-175](file://src/pages_components/AuditLogs.jsx#L98-L175)

### Integration with Broader School Management System
- Authentication and authorization:
  - Bearer token validation on server routes ensures only signed-in admins/developers can provision accounts.
  - Role resolution reads from multiple role tables and includes built-in developer emails.
- Data synchronization:
  - Staff records link to Supabase auth.users via auth_user_id.
  - Profile pictures stored in a dedicated storage bucket.
  - Database schema extensions add necessary columns and indexes for performance and functionality.
- Middleware:
  - Route-level protection pattern exists for other protected areas; staff features rely on explicit checks in components and server routes.

**Section sources**
- [serverAdminAuth.ts:29-78](file://src/utils/serverAdminAuth.ts#L29-L78)
- [authUtils.js:15-57](file://src/utils/authUtils.js#L15-L57)
- [platform_staff_management_setup.sql:16-54](file://src/api/platform_staff_management_setup.sql#L16-L54)
- [middleware.ts:4-25](file://middleware.ts#L4-L25)

## Staff Seeding System

### Automated Staff Account Provisioning
The system includes a comprehensive staff seeding script that automates the creation of 27 initial staff accounts from a structured STAFF PROFILE.docx file. This eliminates manual data entry and ensures consistency across the staff directory.

#### Seed Script Capabilities
- **Bulk Account Creation**: Processes predefined staff roster data to create multiple accounts simultaneously
- **Supabase Authentication Setup**: Creates authenticated users with provisional login credentials
- **Database Record Generation**: Inserts complete staff profiles with auto-generated staff numbers and QR payloads
- **Teaching Authorization Management**: Automatically grants academic staff access to results and CBT features
- **Credential Generation**: Produces professional Word documents containing login credentials for distribution

#### Execution Modes
The seed script operates in two modes:
- **Dry Run Mode** (`--dry`): Plans the entire operation without making changes, generates draft credentials document
- **Production Mode**: Executes all operations including Supabase authentication and database modifications

```mermaid
flowchart TD
Start(["Run seed_staff_from_docx.mjs"]) --> CheckEnv{"Environment configured?"}
CheckEnv --> |No| Error["Exit with error message"]
CheckEnv --> |Yes| ProcessStaff["Process staff roster (27 accounts)"]
ProcessStaff --> GenerateEmail["Generate unique email addresses"]
GenerateEmail --> GenPassword["Generate secure temporary passwords"]
GenPassword --> CheckExisting{"Staff already exists?"}
CheckExisting --> |Yes| Skip["Skip existing staff"]
CheckExisting --> |No| CreateAuth["Create Supabase auth user"]
CreateAuth --> CreateProfile["Insert staff profile record"]
CreateProfile --> GrantAccess{"Academic staff?"}
GrantAccess --> |Yes| AddTeachAuth["Add to jmis_teacherauth"]
GrantAccess --> |No| Continue["Continue"]
AddTeachAuth --> Continue
Continue --> TrackResult["Track success/failure"]
TrackResult --> GenerateDoc["Generate credentials document"]
GenerateDoc --> Complete["Complete process"]
```

**Diagram sources**
- [seed_staff_from_docx.mjs:158-224](file://scripts/seed_staff_from_docx.mjs#L158-L224)
- [seed_staff_from_docx.mjs:172-214](file://scripts/seed_staff_from_docx.mjs#L172-L214)

#### Credential Management
The system generates professional Word documents containing:
- Staff name and designation
- Provisional login email address
- Temporary password (securely generated)
- Portal URL and usage instructions
- Professional formatting with school branding

#### Email Generation Strategy
The script employs intelligent email generation to ensure uniqueness:
- Primary format: `firstname.lastname@jmischool.com`
- Fallback formats include middle names and numeric suffixes
- Conflict detection prevents duplicate email addresses
- All emails follow consistent naming conventions

**Section sources**
- [seed_staff_from_docx.mjs:1-225](file://scripts/seed_staff_from_docx.mjs#L1-L225)

### Enhanced API Endpoint with Teaching Authorization Sync
The staff account API endpoints now include automatic synchronization between department assignments and teaching authorization access, ensuring consistent permissions across the system.

#### Department-Based Access Control
- **Academic Staff**: Automatically granted access to results and CBT features through `jmis_teacherauth` table
- **Non-Academic Staff**: Removed from teaching authorization when department changes to non-academic roles
- **Dynamic Updates**: Real-time synchronization when staff department or email changes occur

#### Teaching Authorization Synchronization Logic
When updating staff records, the system automatically:
1. Checks if the staff member's department has changed
2. Removes non-academic staff from teaching authorization
3. Adds academic staff to teaching authorization if not already present
4. Handles email changes by updating existing authorization records
5. Maintains data integrity with best-effort error handling

```mermaid
flowchart TD
UpdateRequest["Staff Update Request"] --> CheckDept{"Department changed?"}
CheckDept --> |No| Return["Return updated staff"]
CheckDept --> |Yes| GetTargetEmail["Get target email address"]
GetTargetEmail --> CheckDeptType{"Department type?"}
CheckDeptType --> |Non-Academic| RemoveAuth["Remove from jmis_teacherauth"]
CheckDeptType --> |Academic| CheckExisting{"Already in jmis_teacherauth?"}
CheckExisting --> |Yes| UpdateEmail["Update email if changed"]
CheckExisting --> |No| AddAuth["Add to jmis_teacherauth"]
RemoveAuth --> Return
UpdateEmail --> Return
AddAuth --> Return
```

**Diagram sources**
- [route.ts:56-74](file://app/api/staff-accounts/[id]/route.ts#L56-L74)

#### Error Handling and Data Integrity
- Best-effort synchronization allows API operations to continue even if authorization updates fail
- Rollback mechanisms clean up orphaned authentication users if database insertion fails
- Comprehensive error logging aids in troubleshooting synchronization issues

**Section sources**
- [route.ts:1-120](file://app/api/staff-accounts/[id]/route.ts#L1-L120)

## Dependency Analysis
- Client components depend on:
  - Supabase client for data queries and storage.
  - Role utilities for access checks.
  - Audit logger for compliance events.
- Server routes depend on:
  - Admin/developer caller verification.
  - Service-role Supabase client for privileged operations.
- Utility scripts depend on:
  - Environment configuration for Supabase credentials.
  - File system access for credential document generation.
  - Supabase service client for bulk operations.
- Database dependencies:
  - Staff directory and assignments tables.
  - Attendance tables with optional status fields.
  - Teaching authorization table for role-based access control.

```mermaid
graph LR
SA["StaffAccounts.jsx"] --> SU["supabaseClient.js"]
SA --> AU["authUtils.js"]
SA --> AL["auditLog.js"]
ATT["StaffAttendance.jsx"] --> SU
ATT --> AU
AUD["AuditLogs.jsx"] --> SU
AUD --> AU
POST["POST /api/staff-accounts"] --> SAU["serverAdminAuth.ts"]
PATCH["PATCH /api/staff-accounts/:id"] --> SAU
Seed["seed_staff_from_docx.mjs"] --> SAU
SAU --> SU
```

**Diagram sources**
- [StaffAccounts.jsx:1-718](file://src/pages_components/StaffAccounts.jsx#L1-L718)
- [StaffAttendance.jsx:1-285](file://src/pages_components/StaffAttendance.jsx#L1-L285)
- [AuditLogs.jsx:1-181](file://src/pages_components/AuditLogs.jsx#L1-L181)
- [route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [route.ts:1-120](file://app/api/staff-accounts/[id]/route.ts#L1-L120)
- [seed_staff_from_docx.mjs:1-225](file://scripts/seed_staff_from_docx.mjs#L1-L225)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)

**Section sources**
- [StaffAccounts.jsx:1-718](file://src/pages_components/StaffAccounts.jsx#L1-L718)
- [StaffAttendance.jsx:1-285](file://src/pages_components/StaffAttendance.jsx#L1-L285)
- [AuditLogs.jsx:1-181](file://src/pages_components/AuditLogs.jsx#L1-L181)
- [route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [route.ts:1-120](file://app/api/staff-accounts/[id]/route.ts#L1-L120)
- [seed_staff_from_docx.mjs:1-225](file://scripts/seed_staff_from_docx.mjs#L1-L225)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)

## Performance Considerations
- Pagination:
  - Attendance records load in pages to reduce payload size and improve responsiveness.
- Efficient queries:
  - Queries order by date and time and apply filters before fetching ranges.
- Asynchronous audit logging:
  - Audit inserts do not block UI interactions.
- Storage fallback:
  - Profile picture upload falls back to a legacy bucket if the dedicated bucket is missing.
- Bulk operations:
  - Staff seeding script processes accounts sequentially to maintain data integrity.
  - Batch operations minimize database round-trips during initial setup.

## Troubleshooting Guide
- Not authorized errors:
  - Ensure the current user is listed in admin/developer roles or matches built-in developer emails.
- Duplicate staff email:
  - The server rejects creation if a staff member with the same email already exists.
- Missing role tables:
  - Some role tables may not exist until migrations run; utilities handle failures gracefully.
- Attendance loading failures:
  - Verify attendance tables exist and contain data; check error messages in toast notifications.
- Audit logs not visible:
  - Confirm the user has admin/developer privileges and filters are not too restrictive.
- Seed script failures:
  - Ensure SUPABASE_SERVICE_ROLE_KEY is properly configured in environment variables.
  - Check network connectivity to Supabase services.
  - Review console output for specific error messages during execution.
- Teaching authorization sync issues:
  - Verify jmis_teacherauth table exists and is accessible.
  - Check department field values match expected formats ('Academic' or 'Non-Academic').
  - Monitor error logs for best-effort synchronization failures.

**Section sources**
- [route.ts:20-30](file://app/api/staff-accounts/route.ts#L20-L30)
- [authUtils.js:15-35](file://src/utils/authUtils.js#L15-L35)
- [StaffAttendance.jsx:81-109](file://src/pages_components/StaffAttendance.jsx#L81-L109)
- [AuditLogs.jsx:57-86](file://src/pages_components/AuditLogs.jsx#L57-L86)
- [seed_staff_from_docx.mjs:162-165](file://scripts/seed_staff_from_docx.mjs#L162-L165)

## Conclusion
The staff management system provides secure, auditable, and scalable tools for HR administrators to onboard staff, assign roles, and monitor attendance. With the addition of automated staff seeding capabilities and enhanced API endpoints featuring automatic teaching authorization synchronization, the system now offers both manual and bulk provisioning options. It integrates tightly with Supabase for authentication, storage, and database operations, while enforcing strict access controls and maintaining compliance through detailed audit logs.

## Appendices

### Database Schema Highlights
- Staff directory enhancements:
  - New columns for staff_no, sex, address, class_assigned, designation, subjects, department, profile_pic, auth_user_id, qr_payload.
  - Auto-generation of staff_no and QR payload via trigger.
- Assignments:
  - Dedicated table to link staff to classes and subjects with uniqueness constraints.
- Attendance status:
  - Optional columns for status and recorded_by to support class-level attendance tracking.
- Teaching authorization:
  - Separate table managing access to results and CBT features based on staff department and role.

**Section sources**
- [platform_staff_management_setup.sql:16-73](file://src/api/platform_staff_management_setup.sql#L16-L73)
- [platform_attendance_status.sql:10-12](file://src/api/platform_attendance_status.sql#L10-L12)

### Staff Seeding Script Configuration
- Environment requirements:
  - NEXT_PUBLIC_SUPABASE_URL: Supabase project URL
  - SUPABASE_SERVICE_ROLE_KEY: Service role key for privileged operations
- Usage examples:
  - Dry run: `node scripts/seed_staff_from_docx.mjs --dry`
  - Production: `node scripts/seed_staff_from_docx.mjs`
- Output files:
  - Credentials document generated in Downloads folder
  - Console output showing success/failure status for each staff member

**Section sources**
- [seed_staff_from_docx.mjs:13-16](file://scripts/seed_staff_from_docx.mjs#L13-L16)
- [seed_staff_from_docx.mjs:216-221](file://scripts/seed_staff_from_docx.mjs#L216-L221)