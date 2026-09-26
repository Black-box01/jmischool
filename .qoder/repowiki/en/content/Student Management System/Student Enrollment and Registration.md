# Student Enrollment and Registration

<cite>
**Referenced Files in This Document**
- [NewStudent.jsx](file://src/pages_components/NewStudent.jsx)
- [FullStudent.jsx](file://src/pages_components/FullStudent.jsx)
- [route.ts (student-accounts POST)](file://app/api/student-accounts/route.ts)
- [route.ts (student-accounts PATCH)](file://app/api/student-accounts/[id]/route.ts)
- [emailNotificationService.js](file://src/api/emailNotificationService.js)
- [auditLog.js](file://src/api/auditLog.js)
- [send-email route.ts](file://app/api/send-email/route.ts)
- [authUtils.js](file://src/utils/authUtils.js)
- [serverAdminAuth.ts](file://src/utils/serverAdminAuth.ts)
- [supabaseClient.js](file://src/supabaseClient.js)
- [platform_student_portal_setup.sql](file://src/api/platform_student_portal_setup.sql)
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
This document explains the student enrollment and registration system, covering:
- Single-student registration with form fields for name, class, gender, parent contact, optional token (developer-only), and passport photo upload.
- Drag-and-drop image upload with Supabase Storage integration.
- Bulk student upload for developers, including text format parsing and multiple image handling.
- Role-based access control restricting developer-only features.
- Database operations on the student table and portal account provisioning.
- Audit logging and email notifications for new registrations and updates.
- Integration points with the broader school management system.

## Project Structure
The student enrollment feature spans client-side pages, server API routes, utilities, and database setup scripts:
- Client UIs: NewStudent.jsx (single and bulk enrollment), FullStudent.jsx (student records and edits).
- Server APIs: student-accounts routes for portal login provisioning; send-email route for email delivery.
- Utilities: auth helpers, service/client creation, audit logger, email notification service.
- Database: schema additions for student portal support.

```mermaid
graph TB
subgraph "Client"
NS["NewStudent.jsx"]
FS["FullStudent.jsx"]
end
subgraph "Server"
SA_POST["POST /api/student-accounts"]
SA_PATCH["PATCH /api/student-accounts/:id"]
EMAIL_API["POST /api/send-email"]
end
subgraph "Storage & DB"
SUPABASE_DB["Supabase DB<br/>jmis_student"]
SUPABASE_STORE["Supabase Storage<br/>passport bucket"]
end
NS --> SUPABASE_STORE
NS --> SUPABASE_DB
NS --> EMAIL_API
FS --> SUPABASE_DB
SA_POST --> SUPABASE_DB
SA_PATCH --> SUPABASE_DB
EMAIL_API --> SUPABASE_DB
```

**Diagram sources**
- [NewStudent.jsx:114-136](file://src/pages_components/NewStudent.jsx#L114-L136)
- [NewStudent.jsx:286-373](file://src/pages_components/NewStudent.jsx#L286-L373)
- [FullStudent.jsx:258-265](file://src/pages_components/FullStudent.jsx#L258-L265)
- [route.ts (student-accounts POST):23-74](file://app/api/student-accounts/route.ts#L23-L74)
- [route.ts (student-accounts PATCH):33-64](file://app/api/student-accounts/[id]/route.ts#L33-L64)
- [send-email route.ts:49-120](file://app/api/send-email/route.ts#L49-L120)
- [platform_student_portal_setup.sql:15-26](file://src/api/platform_student_portal_setup.sql#L15-L26)

**Section sources**
- [NewStudent.jsx:1-644](file://src/pages_components/NewStudent.jsx#L1-L644)
- [FullStudent.jsx:1-823](file://src/pages_components/FullStudent.jsx#L1-L823)
- [route.ts (student-accounts POST):1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [route.ts (student-accounts PATCH):1-73](file://app/api/student-accounts/[id]/route.ts#L1-L73)
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [send-email route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [platform_student_portal_setup.sql:1-34](file://src/api/platform_student_portal_setup.sql#L1-L34)

## Core Components
- Single-student enrollment page: collects student details, validates inputs, uploads a passport photo to Supabase Storage, inserts a student record, logs an audit entry, and sends an email notification.
- Bulk student enrollment: parses a text block describing students and tokens, validates image count matches parsed entries, uploads multiple images, and inserts multiple student records with notifications.
- Student portal account provisioning: admin-only API that creates a Supabase Auth user for an existing student and links it back to the student row.
- Student portal account management: admin-only API to reset passwords and set portal status (active/suspended/blocked).
- Email notification service: composes and sends emails via SMTP using configured recipients from settings.
- Audit logging: fire-and-forget logging of actions to an audit table, excluding developer accounts.
- Role-based access control: restricts developer-only features (token field, bulk upload) to developer accounts; protects admin APIs with bearer token validation.

**Section sources**
- [NewStudent.jsx:152-211](file://src/pages_components/NewStudent.jsx#L152-L211)
- [NewStudent.jsx:244-373](file://src/pages_components/NewStudent.jsx#L244-L373)
- [route.ts (student-accounts POST):8-79](file://app/api/student-accounts/route.ts#L8-L79)
- [route.ts (student-accounts PATCH):9-72](file://app/api/student-accounts/[id]/route.ts#L9-L72)
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- [authUtils.js:15-57](file://src/utils/authUtils.js#L15-L57)
- [serverAdminAuth.ts:49-88](file://src/utils/serverAdminAuth.ts#L49-L88)

## Architecture Overview
The enrollment flow integrates UI, storage, database, email, and audit systems:

```mermaid
sequenceDiagram
participant Admin as "Admin UI (NewStudent)"
participant Storage as "Supabase Storage"
participant DB as "Supabase DB"
participant EmailAPI as "/api/send-email"
participant Audit as "Audit Logger"
Admin->>Storage : Upload passport image
Storage-->>Admin : Public URL
Admin->>DB : Insert student record
DB-->>Admin : Success
Admin->>EmailAPI : Send "New Student Added" notification
Admin->>Audit : Log action (fire-and-forget)
```

**Diagram sources**
- [NewStudent.jsx:114-136](file://src/pages_components/NewStudent.jsx#L114-L136)
- [NewStudent.jsx:170-195](file://src/pages_components/NewStudent.jsx#L170-L195)
- [emailNotificationService.js:92-116](file://src/api/emailNotificationService.js#L92-L116)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

## Detailed Component Analysis

### Single Student Registration Workflow
- Form fields: Name, Class dropdown, Gender dropdown, Parent Contact phone number, optional Token (developer-only), Passport photo upload.
- Validation: Basic presence checks are enforced by UI state and disabled submit when required fields are missing; file selection is validated before submission.
- Data processing: On submit, the component optionally uploads the passport image to Supabase Storage, constructs the student payload, and inserts into the student table.
- Post-processing: Sends an email notification and logs the action to the audit log.

```mermaid
flowchart TD
Start(["Submit Student"]) --> CheckFile{"Passport selected?"}
CheckFile --> |Yes| UploadImage["Upload to Storage"]
CheckFile --> |No| SkipUpload["Skip upload"]
UploadImage --> BuildPayload["Build student payload"]
SkipUpload --> BuildPayload
BuildPayload --> InsertDB["Insert into jmis_student"]
InsertDB --> NotifyEmail["Send email notification"]
NotifyEmail --> LogAudit["Log audit entry"]
LogAudit --> End(["Done"])
```

**Diagram sources**
- [NewStudent.jsx:152-211](file://src/pages_components/NewStudent.jsx#L152-L211)
- [NewStudent.jsx:114-136](file://src/pages_components/NewStudent.jsx#L114-L136)

**Section sources**
- [NewStudent.jsx:107-112](file://src/pages_components/NewStudent.jsx#L107-L112)
- [NewStudent.jsx:152-211](file://src/pages_components/NewStudent.jsx#L152-L211)
- [platform_student_portal_setup.sql:15-26](file://src/api/platform_student_portal_setup.sql#L15-L26)

### Drag-and-Drop Image Upload and File Handling
- The passport upload area supports drag-and-drop and click-to-select.
- Selected files are stored in component state and uploaded to Supabase Storage upon submission.
- The public URL is captured and included in the student record.

```mermaid
sequenceDiagram
participant User as "User"
participant UI as "NewStudent UI"
participant Storage as "Supabase Storage"
User->>UI : Drop or select image
UI->>UI : Set file in state
User->>UI : Submit form
UI->>Storage : Upload file
Storage-->>UI : Return public URL
UI->>UI : Store URL in payload
```

**Diagram sources**
- [NewStudent.jsx:213-241](file://src/pages_components/NewStudent.jsx#L213-L241)
- [NewStudent.jsx:114-136](file://src/pages_components/NewStudent.jsx#L114-L136)

**Section sources**
- [NewStudent.jsx:213-241](file://src/pages_components/NewStudent.jsx#L213-L241)
- [NewStudent.jsx:531-561](file://src/pages_components/NewStudent.jsx#L531-L561)

### Bulk Student Upload (Developer Only)
- Input: Multiple images and a text block describing students.
- Text format: First line is the class name; subsequent lines alternate between student name and token. Gender can be inferred from parentheses around “Male” or “Female”.
- Processing: Validates image count equals parsed student count; uploads each image; inserts each student; sends individual notifications per successful insertion.

```mermaid
flowchart TD
StartBulk(["Start Bulk Upload"]) --> ValidateInputs{"Images and data provided?"}
ValidateInputs --> |No| ErrorInputs["Show error"]
ValidateInputs --> |Yes| ParseData["Parse text block"]
ParseData --> ValidateCount{"Images == Students?"}
ValidateCount --> |No| CountError["Show mismatch error"]
ValidateCount --> |Yes| LoopStudents["For each student"]
LoopStudents --> UploadImg["Upload image"]
UploadImg --> InsertStudent["Insert student record"]
InsertStudent --> NotifyOne["Send email notification"]
NotifyOne --> NextStudent{"More students?"}
NextStudent --> |Yes| LoopStudents
NextStudent --> |No| DoneBulk(["Bulk upload complete"])
```

**Diagram sources**
- [NewStudent.jsx:244-283](file://src/pages_components/NewStudent.jsx#L244-L283)
- [NewStudent.jsx:286-373](file://src/pages_components/NewStudent.jsx#L286-L373)

**Section sources**
- [NewStudent.jsx:244-283](file://src/pages_components/NewStudent.jsx#L244-L283)
- [NewStudent.jsx:286-373](file://src/pages_components/NewStudent.jsx#L286-L373)

### Role-Based Access Control
- Developer-only features:
  - Token input field in single-student registration.
  - Bulk upload section.
- Detection:
  - Hard-coded developer emails and devauth table entries determine developer role.
- Admin-only APIs:
  - Student portal account provisioning and management require admin or developer roles.

```mermaid
classDiagram
class AuthHelpers {
+fetchAuthRoles(supabase)
+isAdmin(email, adminEmails)
+isTeacher(email, teacherEmails)
+isSecretary(email, secretaryEmails)
+isDev(email, devEmails)
}
class ServerAuth {
+requireAdminCaller(request) CallerCheck
+generateTempPassword() string
}
class NewStudent {
+devAuth[]
+renderTokenField()
+renderBulkUpload()
}
AuthHelpers <.. NewStudent : "role checks"
ServerAuth <.. AdminAPIs : "protect routes"
```

**Diagram sources**
- [authUtils.js:15-57](file://src/utils/authUtils.js#L15-L57)
- [serverAdminAuth.ts:49-88](file://src/utils/serverAdminAuth.ts#L49-L88)
- [NewStudent.jsx:514-527](file://src/pages_components/NewStudent.jsx#L514-L527)
- [NewStudent.jsx:577-633](file://src/pages_components/NewStudent.jsx#L577-L633)

**Section sources**
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [NewStudent.jsx:514-527](file://src/pages_components/NewStudent.jsx#L514-L527)
- [NewStudent.jsx:577-633](file://src/pages_components/NewStudent.jsx#L577-L633)

### Student Portal Account Provisioning and Management
- Provisioning:
  - Admin-only POST endpoint verifies caller, finds existing student, ensures email uniqueness, creates a Supabase Auth user with temporary password, and links it to the student row.
- Management:
  - Admin-only PATCH endpoint resets password (returns temp password once) and sets portal status (active/suspended/blocked), optionally signing out the user.

```mermaid
sequenceDiagram
participant Admin as "Admin UI"
participant API as "POST /api/student-accounts"
participant DB as "Supabase DB"
participant Auth as "Supabase Auth"
Admin->>API : { studentId, email? }
API->>DB : Find student by id
DB-->>API : Student record
API->>Auth : Create user (temp password)
Auth-->>API : Created user
API->>DB : Update student (link auth_user_id, email, first_login, portal_status)
DB-->>API : Updated student
API-->>Admin : { student, tempPassword }
```

**Diagram sources**
- [route.ts (student-accounts POST):8-79](file://app/api/student-accounts/route.ts#L8-L79)

**Section sources**
- [route.ts (student-accounts POST):8-79](file://app/api/student-accounts/route.ts#L8-L79)
- [route.ts (student-accounts PATCH):9-72](file://app/api/student-accounts/[id]/route.ts#L9-L72)

### Audit Logging Integration
- Actions logged include student_add, student_edit, student_delete.
- Logs are fire-and-forget and exclude developer accounts.
- Details capture relevant context such as name, class, passport changes.

```mermaid
flowchart TD
Action["Student action performed"] --> PrepareEntry["Prepare audit entry"]
PrepareEntry --> ExcludeDev{"Is developer email excluded?"}
ExcludeDev --> |Yes| Skip["Skip logging"]
ExcludeDev --> |No| InsertAudit["Insert into jmis_auditlogs"]
InsertAudit --> Done(["Logged"])
```

**Diagram sources**
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)
- [NewStudent.jsx:177-184](file://src/pages_components/NewStudent.jsx#L177-L184)

**Section sources**
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [NewStudent.jsx:177-184](file://src/pages_components/NewStudent.jsx#L177-L184)

### Email Notification Triggers
- New student registration triggers an email notification with student details.
- Bulk upload triggers per-student notifications.
- Student info updates and deletions also trigger notifications.
- Recipients are resolved from settings or explicitly provided.

```mermaid
sequenceDiagram
participant UI as "NewStudent/FullStudent"
participant Service as "emailNotificationService"
participant API as "/api/send-email"
UI->>Service : sendEmailNotification(subject, message)
Service->>Service : Resolve recipients from settings
Service->>API : POST { subject, message, recipients }
API-->>Service : { messageId }
Service-->>UI : { success, messageId }
```

**Diagram sources**
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)
- [send-email route.ts:49-120](file://app/api/send-email/route.ts#L49-L120)
- [NewStudent.jsx:186-195](file://src/pages_components/NewStudent.jsx#L186-L195)

**Section sources**
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [send-email route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [NewStudent.jsx:186-195](file://src/pages_components/NewStudent.jsx#L186-L195)

## Dependency Analysis
Key dependencies and relationships:
- NewStudent.jsx depends on supabaseClient.js for DB and Storage access, emailNotificationService.js for notifications, and auditLog.js for logging.
- FullStudent.jsx depends on supabaseClient.js and uses emailNotificationService.js and auditLog.js for updates/deletions.
- Server routes depend on serverAdminAuth.ts for caller validation and Supabase service client for privileged operations.
- Email service depends on environment variables for SMTP configuration and reads recipients from settings.

```mermaid
graph LR
NS["NewStudent.jsx"] --> SC["supabaseClient.js"]
NS --> ENS["emailNotificationService.js"]
NS --> AL["auditLog.js"]
FS["FullStudent.jsx"] --> SC
FS --> ENS
FS --> AL
SA_POST["student-accounts POST"] --> SAA["serverAdminAuth.ts"]
SA_PATCH["student-accounts PATCH"] --> SAA
ENS --> SE["send-email route.ts"]
```

**Diagram sources**
- [NewStudent.jsx:6-10](file://src/pages_components/NewStudent.jsx#L6-L10)
- [FullStudent.jsx:4-10](file://src/pages_components/FullStudent.jsx#L4-L10)
- [route.ts (student-accounts POST):1-2](file://app/api/student-accounts/route.ts#L1-L2)
- [route.ts (student-accounts PATCH):1-2](file://app/api/student-accounts/[id]/route.ts#L1-L2)
- [emailNotificationService.js:92-116](file://src/api/emailNotificationService.js#L92-L116)
- [send-email route.ts:1-16](file://app/api/send-email/route.ts#L1-L16)

**Section sources**
- [NewStudent.jsx:1-22](file://src/pages_components/NewStudent.jsx#L1-L22)
- [FullStudent.jsx:1-10](file://src/pages_components/FullStudent.jsx#L1-L10)
- [route.ts (student-accounts POST):1-2](file://app/api/student-accounts/route.ts#L1-L2)
- [route.ts (student-accounts PATCH):1-2](file://app/api/student-accounts/[id]/route.ts#L1-L2)
- [emailNotificationService.js:92-116](file://src/api/emailNotificationService.js#L92-L116)
- [send-email route.ts:1-16](file://app/api/send-email/route.ts#L1-L16)

## Performance Considerations
- Parallel initialization: NewStudent fetches user, teacher, and developer auth data concurrently to reduce latency.
- Batch operations: Bulk upload processes students sequentially but provides immediate feedback per student; consider adding progress indicators for large batches.
- Storage uploads: Each image upload is synchronous within the loop; for very large batches, consider queuing or background processing to avoid blocking the UI.
- Audit logging: Fire-and-forget design prevents UI slowdowns from audit failures.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- No email recipients configured:
  - Ensure jmis_settings contains adminEmail and/or additionalemails.
  - Verify send-email route has GMAIL_USER and GMAIL_APP_PASSWORD set.
- Student not found during portal provisioning:
  - Confirm studentId exists in jmis_student before calling the provisioning API.
- Duplicate email conflict:
  - The provisioning API rejects duplicate emails across students; ensure unique email per student.
- Missing developer permissions:
  - Add the developer’s email to devauth or rely on hard-coded developer emails to unlock token and bulk upload features.
- Passport image upload errors:
  - Check Supabase Storage bucket permissions for the passport bucket and ensure the file type is supported.

**Section sources**
- [emailNotificationService.js:24-56](file://src/api/emailNotificationService.js#L24-L56)
- [send-email route.ts:64-71](file://app/api/send-email/route.ts#L64-L71)
- [route.ts (student-accounts POST):23-46](file://app/api/student-accounts/route.ts#L23-L46)
- [authUtils.js:8-11](file://src/utils/authUtils.js#L8-L11)
- [NewStudent.jsx:114-136](file://src/pages_components/NewStudent.jsx#L114-L136)

## Conclusion
The student enrollment and registration system provides a robust workflow for single and bulk student registration, integrating Supabase Storage for passport photos, Supabase DB for student records, email notifications for operational awareness, and audit logging for accountability. Role-based access control ensures sensitive features like token management and bulk uploads are restricted to developers, while admin-only APIs handle portal account provisioning and lifecycle management. Proper configuration of email credentials and recipient settings is essential for reliable notifications.

[No sources needed since this section summarizes without analyzing specific files]