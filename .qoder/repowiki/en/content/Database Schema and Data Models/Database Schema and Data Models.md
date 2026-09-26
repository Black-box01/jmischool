# Database Schema and Data Models

<cite>
**Referenced Files in This Document**
- [supabaseClient.js](file://src/supabaseClient.js)
- [feature_expansion_setup.sql](file://src/api/feature_expansion_setup.sql)
- [platform_staff_management_setup.sql](file://src/api/platform_staff_management_setup.sql)
- [platform_student_portal_setup.sql](file://src/api/platform_student_portal_setup.sql)
- [midterm_results_schema_update.sql](file://src/api/midterm_results_schema_update.sql)
- [class_fees_setup.sql](file://src/api/class_fees_setup.sql)
- [jmis_chat_setup.sql](file://src/api/jmis_chat_setup.sql)
- [platform_attendance_status.sql](file://src/api/platform_attendance_status.sql)
- [email_notification_setup.sql](file://src/api/email_notification_setup.sql)
- [cbt_tables_CREATE_ONE_BY_ONE.sql](file://src/api/cbt_tables_CREATE_ONE_BY_ONE.sql)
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
This document describes the database schema and data models for the JMI School Management System built on Supabase. It focuses on core entities such as students, staff, payments (fees), exams (CBT), attendance, results, audit logs, and messaging. It explains table relationships, keys, indexes, constraints, validation rules, data access patterns via Supabase, lifecycle and archival strategies, security considerations, and sample queries and migration approaches.

## Project Structure
The application is a Next.js frontend that connects to a Supabase Postgres database using a client configured in the app layer. The database schema is defined by SQL migration scripts under src/api. These scripts create or alter tables for staff, students, attendance, results, fees, CBT questions, chat, and settings.

```mermaid
graph TB
Client["Next.js App"] --> Supabase["Supabase Client<br/>@supabase/supabase-js"]
Supabase --> DB["PostgreSQL (Supabase)"]
subgraph "Database Schemas"
A["Students & Portal"]
B["Staff & Assignments"]
C["Attendance"]
D["Results & History"]
E["Fees & Payments"]
F["CBT Questions"]
G["Chat & Messages"]
H["Audit Logs & Settings"]
end
DB --- A
DB --- B
DB --- C
DB --- D
DB --- E
DB --- F
DB --- G
DB --- H
```

**Diagram sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [feature_expansion_setup.sql:14-106](file://src/api/feature_expansion_setup.sql#L14-L106)
- [platform_staff_management_setup.sql:16-83](file://src/api/platform_staff_management_setup.sql#L16-L83)
- [platform_student_portal_setup.sql:15-26](file://src/api/platform_student_portal_setup.sql#L15-L26)
- [midterm_results_schema_update.sql:1-38](file://src/api/midterm_results_schema_update.sql#L1-L38)
- [class_fees_setup.sql:4-38](file://src/api/class_fees_setup.sql#L4-L38)
- [jmis_chat_setup.sql:32-73](file://src/api/jmis_chat_setup.sql#L32-L73)

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Core Components
- Students: Live student records with portal linkage, status, and profile fields.
- Staff: Staff directory with roles, assignments, and optional auth linkage.
- Attendance: Daily check-ins for students and staff with statuses and methods.
- Results: Term-based results including midterm subjects and overall summaries; archived history per session.
- Fees/Payments: Class-specific fee configuration and related payment flows.
- CBT: Question sets for completion and essay types used in computer-based tests.
- Chat: Conversations and messages between parents/students and school staff/admin.
- Audit Logs: Immutable record of administrative actions.
- Settings: Global configuration including email recipients and feature flags.

Key implementation references:
- Student portal columns and indexes: [platform_student_portal_setup.sql:15-26](file://src/api/platform_student_portal_setup.sql#L15-L26)
- Staff directory and assignments: [platform_staff_management_setup.sql:16-83](file://src/api/platform_staff_management_setup.sql#L16-L83)
- Attendance tables and constraints: [feature_expansion_setup.sql:31-67](file://src/api/feature_expansion_setup.sql#L31-L67), [platform_attendance_status.sql:10-12](file://src/api/platform_attendance_status.sql#L10-L12)
- Results and midterm fields: [midterm_results_schema_update.sql:19-32](file://src/api/midterm_results_schema_update.sql#L19-L32)
- Fees setup: [class_fees_setup.sql:4-38](file://src/api/class_fees_setup.sql#L4-L38)
- CBT question tables: [cbt_tables_CREATE_ONE_BY_ONE.sql:11-36](file://src/api/cbt_tables_CREATE_ONE_BY_ONE.sql#L11-L36)
- Chat schema: [jmis_chat_setup.sql:32-73](file://src/api/jmis_chat_setup.sql#L32-L73)
- Audit logs and result history: [feature_expansion_setup.sql:74-106](file://src/api/feature_expansion_setup.sql#L74-L106)
- Email notifications config: [email_notification_setup.sql:5-9](file://src/api/email_notification_setup.sql#L5-L9)

**Section sources**
- [platform_student_portal_setup.sql:15-26](file://src/api/platform_student_portal_setup.sql#L15-L26)
- [platform_staff_management_setup.sql:16-83](file://src/api/platform_staff_management_setup.sql#L16-L83)
- [feature_expansion_setup.sql:31-106](file://src/api/feature_expansion_setup.sql#L31-L106)
- [midterm_results_schema_update.sql:19-32](file://src/api/midterm_results_schema_update.sql#L19-L32)
- [class_fees_setup.sql:4-38](file://src/api/class_fees_setup.sql#L4-L38)
- [cbt_tables_CREATE_ONE_BY_ONE.sql:11-36](file://src/api/cbt_tables_CREATE_ONE_BY_ONE.sql#L11-L36)
- [jmis_chat_setup.sql:32-73](file://src/api/jmis_chat_setup.sql#L32-L73)
- [email_notification_setup.sql:5-9](file://src/api/email_notification_setup.sql#L5-L9)

## Architecture Overview
The system uses Supabase as the backend database and authentication provider. The Next.js app initializes a Supabase client using environment variables and performs CRUD operations against Postgres tables defined by migrations. Row-level security policies are not explicitly shown here; access control relies on Supabase Auth roles and application-level checks.

```mermaid
sequenceDiagram
participant UI as "Next.js UI"
participant Client as "Supabase Client"
participant DB as "PostgreSQL"
UI->>Client : Query/Write (e.g., fetch students)
Client->>DB : Execute SQL (via Supabase JS)
DB-->>Client : Result set / Acknowledgement
Client-->>UI : Render data / Update state
```

**Diagram sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Detailed Component Analysis

### Students and Portal
- Table: jmis_student (live data)
- Added columns:
  - auth_user_id UUID (links to Supabase auth.users)
  - portal_status TEXT with values 'active' | 'suspended' | 'blocked'
  - email TEXT, address TEXT
  - first_login BOOLEAN default TRUE
- Indexes:
  - idx_jmis_student_auth_user on auth_user_id
  - idx_jmis_student_email on lower(email)
  - idx_jmis_student_token on token
- Validation:
  - Portal edits to identity fields are enforced at the UI level; no DB trigger guards name/class/token changes.

```mermaid
flowchart TD
Start(["Student Login"]) --> CheckAuth["Check auth_user_id exists"]
CheckAuth --> |Yes| AllowPortal["Allow portal access"]
CheckAuth --> |No| Deny["Deny portal access"]
AllowPortal --> EditProfile["Edit allowed fields only"]
EditProfile --> End(["Session"])
Deny --> End
```

**Diagram sources**
- [platform_student_portal_setup.sql:15-26](file://src/api/platform_student_portal_setup.sql#L15-L26)

**Section sources**
- [platform_student_portal_setup.sql:15-26](file://src/api/platform_student_portal_setup.sql#L15-L26)

### Staff Directory and Assignments
- Table: jmis_staff
  - Columns include name, role, email, phone, status ('active' | 'inactive'), plus extended fields from later upgrades (staff_no unique, sex, address, class_assigned, designation, subjects array, department, profile_pic, auth_user_id, qr_payload).
  - Auto-generated staff_no via sequence and trigger.
  - Indexes: idx_jmis_staff_name, idx_jmis_staff_status, idx_jmis_staff_email (lower), idx_jmis_staff_auth_user.
- Table: jmis_staff_assignments
  - Links staff to classes/subjects with assignment_type ('class_teacher' | 'subject_teacher') and academic_session.
  - Unique constraint on (staff_id, class, subject, assignment_type, academic_session).
  - Indexes on staff_id and class.
- Table: jmis_secretaryauth
  - Whitelist of secretary emails for read-only dashboard access.

```mermaid
erDiagram
jmis_staff ||--o{ jmis_staff_assignments : "owns"
jmis_staff {
uuid id PK
text name
text role
text email
text phone
text status
timestamptz created_at
text staff_no UK
text sex
text address
text class_assigned
text designation
text[] subjects
text department
text profile_pic
uuid auth_user_id
text qr_payload
}
jmis_staff_assignments {
uuid id PK
uuid staff_id FK
text class
text subject
text assignment_type
text academic_session
timestamptz created_at
}
jmis_secretaryauth {
bigint id PK
text email UK
timestamptz created_at
}
```

**Diagram sources**
- [feature_expansion_setup.sql:14-24](file://src/api/feature_expansion_setup.sql#L14-L24)
- [platform_staff_management_setup.sql:16-83](file://src/api/platform_staff_management_setup.sql#L16-L83)

**Section sources**
- [feature_expansion_setup.sql:14-24](file://src/api/feature_expansion_setup.sql#L14-L24)
- [platform_staff_management_setup.sql:16-83](file://src/api/platform_staff_management_setup.sql#L16-L83)

### Attendance
- Tables:
  - jmis_attendance: daily student check-ins with student_name, class, date, session, term, check_in_time, method ('qr' | 'manual'), status ('present' | 'absent' | 'late'), recorded_by (staff email).
  - Unique constraint: (student_name, class, date).
  - Indexes: date, class, term, student_name.
  - jmis_staff_attendance: daily staff check-ins with staff_id FK to jmis_staff, unique on (staff_name, date).
- Validation:
  - Server-side uniqueness prevents duplicate entries per day.

```mermaid
sequenceDiagram
participant Teacher as "Teacher Portal"
participant DB as "PostgreSQL"
Teacher->>DB : INSERT jmis_attendance (student_name, class, date, method, status)
DB-->>Teacher : Success/Fail (unique constraint)
Note over Teacher,DB : Duplicate entry blocked by unique constraint
```

**Diagram sources**
- [feature_expansion_setup.sql:31-47](file://src/api/feature_expansion_setup.sql#L31-L47)
- [platform_attendance_status.sql:10-12](file://src/api/platform_attendance_status.sql#L10-L12)

**Section sources**
- [feature_expansion_setup.sql:31-47](file://src/api/feature_expansion_setup.sql#L31-L47)
- [platform_attendance_status.sql:10-12](file://src/api/platform_attendance_status.sql#L10-L12)

### Results and Midterms
- Table: jmis_result (existing live table)
  - Added JSONB columns for midterm subjects per term: term1midtermsubjects, term2midtermsubjects, term3midtermsubjects.
  - Added JSONB objects for overall midterm results: overall1midterm, overall2midterm, overall3midterm.
  - GIN indexes on midterm subject arrays for efficient querying.
- Archival:
  - jmis_result_history mirrors jmis_result structure (created with LIKE INCLUDING ALL) and includes archived_at and archived_session for retention/archival.
  - Indexes on studentId and studentClass for historical lookups.

```mermaid
flowchart TD
Start(["Term Close"]) --> Archive["Copy jmis_result rows to jmis_result_history"]
Archive --> SetMeta["Set archived_at and archived_session"]
SetMeta --> Done(["History preserved"])
```

**Diagram sources**
- [midterm_results_schema_update.sql:19-32](file://src/api/midterm_results_schema_update.sql#L19-L32)
- [feature_expansion_setup.sql:94-101](file://src/api/feature_expansion_setup.sql#L94-L101)

**Section sources**
- [midterm_results_schema_update.sql:19-32](file://src/api/midterm_results_schema_update.sql#L19-L32)
- [feature_expansion_setup.sql:94-101](file://src/api/feature_expansion_setup.sql#L94-L101)

### Fees and Payments
- Table: jmis_class_specific_fees
  - Stores next_term_fees per class_name (unique).
  - Default rows inserted for common classes.
  - Index on class_name.
- Settings:
  - jmis_settings.use_class_specific_fees flag enables/disables class-specific fee logic.
- Payment flows:
  - Application pages handle payment creation and receipts; database schema focuses on fee configuration and storage.

```mermaid
erDiagram
jmis_class_specific_fees {
serial id PK
varchar class_name UK
decimal next_term_fees
timestamp created_at
timestamp updated_at
}
```

**Diagram sources**
- [class_fees_setup.sql:4-38](file://src/api/class_fees_setup.sql#L4-L38)

**Section sources**
- [class_fees_setup.sql:4-38](file://src/api/class_fees_setup.sql#L4-L38)

### CBT Exams (Questions)
- Tables:
  - jmis_cbtcompletion and jmis_cbtessay store question sets for different purposes ('practice', 'test', 'midterm', 'exam').
  - Fields include subject, class, term, duration, purpose, questions JSONB, image, timestamps.
  - Indexes on subject, class, term, purpose for performance.

```mermaid
erDiagram
jmis_cbtcompletion {
uuid id PK
text subject
text class
text term
integer duration
text purpose
jsonb questions
text image
timestamptz created_at
timestamptz updated_at
}
jmis_cbtessay {
uuid id PK
text subject
text class
text term
integer duration
text purpose
jsonb questions
text image
timestamptz created_at
timestamptz updated_at
}
```

**Diagram sources**
- [cbt_tables_CREATE_ONE_BY_ONE.sql:11-36](file://src/api/cbt_tables_CREATE_ONE_BY_ONE.sql#L11-L36)

**Section sources**
- [cbt_tables_CREATE_ONE_BY_ONE.sql:11-36](file://src/api/cbt_tables_CREATE_ONE_BY_ONE.sql#L11-L36)

### Messaging (Chat)
- Tables:
  - jmis_chat_conversations: pairs a student/parent with a teacher or admin; deterministic pair_key; snapshots for display; indices on student_id, teacher_staff_id, school_type.
  - jmis_chat_messages: messages within conversations with sender_side, sender_key, body, attachments, reply_to_id, soft delete, edited_at; index on conversation_id and created_at.
- Security note:
  - Parents do not have Supabase Auth accounts; messages readable by anon key; thread safety via unguessable UUIDs.

```mermaid
erDiagram
jmis_chat_conversations {
uuid id PK
text pair_key UK
text student_id
text student_name
text student_class
text school_type
text teacher_staff_id
text school_label
timestamptz created_at
timestamptz updated_at
}
jmis_chat_messages {
uuid id PK
uuid conversation_id FK
text sender_side
text sender_key
text sender_name
text body
text attachment_url
text attachment_name
text attachment_mime
bigint attachment_size
uuid reply_to_id FK
timestamptz edited_at
boolean deleted
timestamptz created_at
}
jmis_chat_conversations ||--o{ jmis_chat_messages : "has many"
```

**Diagram sources**
- [jmis_chat_setup.sql:32-73](file://src/api/jmis_chat_setup.sql#L32-L73)

**Section sources**
- [jmis_chat_setup.sql:32-73](file://src/api/jmis_chat_setup.sql#L32-L73)

### Audit Logs and Settings
- Table: jmis_auditlogs
  - Records admin/teacher actions with email, role, action, target_table, record_id, details JSONB, created_at.
  - Indexes on created_at, email, action.
- Table: jmis_settings
  - Additional column additionalEmails for multiple notification recipients.
  - Flag use_class_specific_fees for enabling class-specific fees.

```mermaid
flowchart TD
Action["Admin/Teacher Action"] --> Log["Insert into jmis_auditlogs"]
Log --> Review["Review logs by email/action/date"]
```

**Diagram sources**
- [feature_expansion_setup.sql:74-86](file://src/api/feature_expansion_setup.sql#L74-L86)
- [email_notification_setup.sql:5-9](file://src/api/email_notification_setup.sql#L5-L9)

**Section sources**
- [feature_expansion_setup.sql:74-86](file://src/api/feature_expansion_setup.sql#L74-L86)
- [email_notification_setup.sql:5-9](file://src/api/email_notification_setup.sql#L5-L9)

## Dependency Analysis
Core dependencies among tables:
- jmis_staff_assignments depends on jmis_staff (FK).
- jmis_staff_attendance depends on jmis_staff (FK).
- jmis_chat_messages depends on jmis_chat_conversations (FK).
- jmis_result_history mirrors jmis_result structure for archival.
- jmis_class_specific_fees supports payment workflows but has no direct FK to payments in this schema snapshot.

```mermaid
graph LR
Staff["jmis_staff"] --> Assign["jmis_staff_assignments"]
Staff --> StaffAtt["jmis_staff_attendance"]
Conv["jmis_chat_conversations"] --> Msg["jmis_chat_messages"]
Result["jmis_result"] --> Hist["jmis_result_history"]
```

**Diagram sources**
- [platform_staff_management_setup.sql:62-73](file://src/api/platform_staff_management_setup.sql#L62-L73)
- [feature_expansion_setup.sql:53-67](file://src/api/feature_expansion_setup.sql#L53-L67)
- [jmis_chat_setup.sql:45-60](file://src/api/jmis_chat_setup.sql#L45-L60)
- [feature_expansion_setup.sql:94-101](file://src/api/feature_expansion_setup.sql#L94-L101)

**Section sources**
- [platform_staff_management_setup.sql:62-73](file://src/api/platform_staff_management_setup.sql#L62-L73)
- [feature_expansion_setup.sql:53-67](file://src/api/feature_expansion_setup.sql#L53-L67)
- [jmis_chat_setup.sql:45-60](file://src/api/jmis_chat_setup.sql#L45-L60)
- [feature_expansion_setup.sql:94-101](file://src/api/feature_expansion_setup.sql#L94-L101)

## Performance Considerations
- Use indexes strategically:
  - Student portal: auth_user_id, email (lower), token.
  - Staff: name, status, email (lower), auth_user_id.
  - Attendance: date, class, term, student_name; ensure updates reflect new status/recorded_by fields.
  - Results: GIN indexes on midterm subject arrays for fast containment queries.
  - CBT: subject, class, term, purpose indexes.
  - Chat: conversation_id + created_at ordering; student/teacher lookup indexes.
- Avoid heavy JSONB scans; prefer targeted queries and partial indexes where applicable.
- Keep archival tables (jmis_result_history) indexed for reporting.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Duplicate attendance entries:
  - Ensure unique constraint (student_name, class, date) is respected; validate inputs before insert.
  - Reference: [feature_expansion_setup.sql:42-42](file://src/api/feature_expansion_setup.sql#L42-L42)
- Missing midterm fields:
  - Run midterm schema update to add JSONB columns and indexes if not present.
  - Reference: [midterm_results_schema_update.sql:19-32](file://src/api/midterm_results_schema_update.sql#L19-L32)
- Staff auto-numbering:
  - Verify sequence and trigger exist to generate staff_no.
  - Reference: [platform_staff_management_setup.sql:29-51](file://src/api/platform_staff_management_setup.sql#L29-L51)
- Chat message deletion:
  - Soft delete via deleted flag; UI should render “message deleted” when true.
  - Reference: [jmis_chat_setup.sql:58-58](file://src/api/jmis_chat_setup.sql#L58-L58)
- Email notifications:
  - Confirm additionalEmails column exists and contains comma-separated addresses.
  - Reference: [email_notification_setup.sql:5-9](file://src/api/email_notification_setup.sql#L5-L9)

**Section sources**
- [feature_expansion_setup.sql:42-42](file://src/api/feature_expansion_setup.sql#L42-L42)
- [midterm_results_schema_update.sql:19-32](file://src/api/midterm_results_schema_update.sql#L19-L32)
- [platform_staff_management_setup.sql:29-51](file://src/api/platform_staff_management_setup.sql#L29-L51)
- [jmis_chat_setup.sql:58-58](file://src/api/jmis_chat_setup.sql#L58-L58)
- [email_notification_setup.sql:5-9](file://src/api/email_notification_setup.sql#L5-L9)

## Conclusion
The JMI School Management System’s database schema centers around robust tables for students, staff, attendance, results, fees, CBT questions, chat, and audit logs. Migrations define clear constraints, indexes, and validation rules to ensure data integrity and performance. Archival via jmis_result_history supports long-term retention of academic records. Access control leverages Supabase Auth and application-level checks; future enhancements can introduce row-level security for stricter isolation.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Data Lifecycle and Retention Policies
- Active data:
  - Students, staff, attendance, results, fees, CBT questions, chat messages remain active for current sessions/terms.
- Archival:
  - jmis_result_history stores copies of results per session with archived_at and archived_session for historical reporting.
- Deletion:
  - Chat messages support soft delete; consider periodic cleanup of old messages based on policy.
- Settings:
  - Feature flags like use_class_specific_fees control behavior.

**Section sources**
- [feature_expansion_setup.sql:94-106](file://src/api/feature_expansion_setup.sql#L94-L106)
- [jmis_chat_setup.sql:58-58](file://src/api/jmis_chat_setup.sql#L58-L58)

### Security and Privacy
- Authentication:
  - Students and staff may link to Supabase auth.users via auth_user_id; portal status controls access.
- Data visibility:
  - Chat messages are readable by anon key; rely on unguessable conversation IDs for privacy.
- Auditability:
  - All admin/teacher actions logged in jmis_auditlogs for accountability.
- PII handling:
  - Minimize exposure of sensitive fields; enforce UI-level immutability for identity fields where DB triggers are not used.

**Section sources**
- [platform_student_portal_setup.sql:15-26](file://src/api/platform_student_portal_setup.sql#L15-L26)
- [jmis_chat_setup.sql:16-22](file://src/api/jmis_chat_setup.sql#L16-L22)
- [feature_expansion_setup.sql:74-86](file://src/api/feature_expansion_setup.sql#L74-L86)

### Sample Queries
- Find all students with active portal status:
  - SELECT * FROM jmis_student WHERE portal_status = 'active';
- Get midterm subjects for a student in term 1:
  - SELECT term1midtermsubjects FROM jmis_result WHERE studentId = '<id>';
- List attendance for a class on a given date:
  - SELECT * FROM jmis_attendance WHERE class = '<class>' AND date = '<date>';
- Retrieve CBT questions for a subject and term:
  - SELECT questions FROM jmis_cbtcompletion WHERE subject = '<subject>' AND term = '<term>';
- Fetch recent messages in a conversation:
  - SELECT * FROM jmis_chat_messages WHERE conversation_id = '<conv_id>' ORDER BY created_at DESC;

[No sources needed since these are illustrative examples]

### Data Migration Strategies
- Apply migrations incrementally:
  - Run each script in order; verify tables and columns after each step.
- Idempotent changes:
  - Use IF NOT EXISTS and ALTER TABLE ADD COLUMN IF NOT EXISTS to avoid errors on re-runs.
- Backfills:
  - Populate defaults (e.g., class fees) and backfill missing fields where necessary.
- Archival workflow:
  - Copy active results to jmis_result_history before clearing or updating live tables for new terms.

**Section sources**
- [class_fees_setup.sql:13-31](file://src/api/class_fees_setup.sql#L13-L31)
- [midterm_results_schema_update.sql:19-32](file://src/api/midterm_results_schema_update.sql#L19-L32)
- [feature_expansion_setup.sql:94-101](file://src/api/feature_expansion_setup.sql#L94-L101)