# Core Data Models

<cite>
**Referenced Files in This Document**
- [feature_expansion_setup.sql](file://src/api/feature_expansion_setup.sql)
- [platform_staff_management_setup.sql](file://src/api/platform_staff_management_setup.sql)
- [platform_attendance_status.sql](file://src/api/platform_attendance_status.sql)
- [platform_attendance_signout_setup.sql](file://src/api/platform_attendance_signout_setup.sql)
- [platform_attendance_rls_fix.sql](file://src/api/platform_attendance_rls_fix.sql)
- [staff-accounts route.ts](file://app/api/staff-accounts/route.ts)
- [staff-accounts [id] route.ts](file://app/api/staff-accounts/[id]/route.ts)
- [StaffAttendance.jsx](file://src/pages_components/StaffAttendance.jsx)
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
This document describes the core data models for staff management and attendance tracking in the JMI School Management System. It focuses on:
- The primary staff directory table and its role-based access control (RBAC) model
- Staff assignments to classes and subjects
- Attendance tables for students and staff, including sign-in/out and class-level status
- Primary keys, foreign keys, indexes, constraints, and validation rules
- Status management (active/inactive/suspended/blocked)
- Sample queries for retrieval, filtering, and integration between staff and attendance
- Security considerations and recommended access patterns

## Project Structure
The data model is defined by SQL migration scripts under src/api and consumed by Next.js API routes and client pages. Key files:
- Schema definitions and upgrades: feature_expansion_setup.sql, platform_staff_management_setup.sql, platform_attendance_status.sql, platform_attendance_signout_setup.sql, platform_attendance_rls_fix.sql
- Admin APIs for staff account lifecycle: app/api/staff-accounts/route.ts and app/api/staff-accounts/[id]/route.ts
- Client-side attendance viewer: src/pages_components/StaffAttendance.jsx

```mermaid
graph TB
subgraph "Data Layer"
A["jmis_staff"]
B["jmis_staff_assignments"]
C["jmis_secretaryauth"]
D["jmis_staff_attendance"]
E["jmis_attendance"]
end
subgraph "API Layer"
F["POST /api/staff-accounts"]
G["PATCH /api/staff-accounts/:id"]
end
subgraph "UI Layer"
H["StaffAccounts UI"]
I["StaffAttendance Records UI"]
end
H --> F
H --> G
I --> D
I --> E
F --> A
G --> A
A --> D
A --> E
B --> A
```

**Diagram sources**
- [feature_expansion_setup.sql:10-67](file://src/api/feature_expansion_setup.sql#L10-L67)
- [platform_staff_management_setup.sql:11-73](file://src/api/platform_staff_management_setup.sql#L11-L73)
- [platform_attendance_signout_setup.sql:10-18](file://src/api/platform_attendance_signout_setup.sql#L10-L18)
- [staff-accounts route.ts:10-67](file://app/api/staff-accounts/route.ts#L10-L67)
- [staff-accounts [id] route.ts:9-90](file://app/api/staff-accounts/[id]/route.ts#L9-L90)
- [StaffAttendance.jsx:31-107](file://src/pages_components/StaffAttendance.jsx#L31-L107)

**Section sources**
- [feature_expansion_setup.sql:10-67](file://src/api/feature_expansion_setup.sql#L10-L67)
- [platform_staff_management_setup.sql:11-73](file://src/api/platform_staff_management_setup.sql#L11-L73)
- [platform_attendance_signout_setup.sql:10-18](file://src/api/platform_attendance_signout_setup.sql#L10-L18)
- [staff-accounts route.ts:10-67](file://app/api/staff-accounts/route.ts#L10-L67)
- [staff-accounts [id] route.ts:9-90](file://app/api/staff-accounts/[id]/route.ts#L9-L90)
- [StaffAttendance.jsx:31-107](file://src/pages_components/StaffAttendance.jsx#L31-L107)

## Core Components
This section documents the core entities, their attributes, relationships, constraints, and validation rules.

### Entity: jmis_staff
Purpose: Central staff directory with profile, portal linkage, and RBAC metadata.

Primary key:
- id: UUID (default gen_random_uuid())

Key columns:
- name: TEXT NOT NULL
- email: TEXT (indexed lowercased)
- phone: TEXT
- sex: TEXT
- address: TEXT
- class_assigned: TEXT (display homeroom/class)
- designation: TEXT (e.g., Teacher, Security, Secretary)
- department: TEXT DEFAULT 'Academic'
- subjects: TEXT[] DEFAULT '{}'
- profile_pic: TEXT (path in storage bucket)
- auth_user_id: UUID (Supabase auth.users.id)
- qr_payload: TEXT (auto-generated JSON string payload)
- status: TEXT DEFAULT 'active' (values include active, inactive, suspended, blocked; legacy inactive tolerated)
- created_at: TIMESTAMPTZ DEFAULT NOW()

Additional derived fields:
- staff_no: TEXT UNIQUE (auto-generated as JMI-XXXX via sequence and trigger)

Indexes:
- idx_jmis_staff_name
- idx_jmis_staff_status
- idx_jmis_staff_email (lower(email))
- idx_jmis_staff_auth_user (auth_user_id)

Constraints and defaults:
- Unique constraint on staff_no
- Trigger trg_jmis_staff_defaults sets staff_no and qr_payload when missing
- Status semantics widened beyond active/inactive to support operational states

Validation rules:
- name required at API layer
- email unique across directory and Supabase auth
- status restricted to active, inactive, suspended, blocked at API layer

Relationships:
- One-to-many with jmis_staff_assignments via staff_id
- One-to-one with Supabase auth.users via auth_user_id (logical link)
- One-to-many with jmis_staff_attendance via staff_id (foreign key allows null on delete)

Sample queries:
- Retrieve all active staff: SELECT * FROM jmis_staff WHERE status = 'active';
- Filter by designation: SELECT * FROM jmis_staff WHERE designation = 'Teacher';
- Lookup by staff number: SELECT * FROM jmis_staff WHERE staff_no = 'JMI-0001';
- Join with assignments: SELECT s.*, a.class, a.subject, a.assignment_type FROM jmis_staff s JOIN jmis_staff_assignments a ON a.staff_id = s.id;

Security notes:
- auth_user_id links to Supabase auth; do not expose sensitive auth tokens in logs
- Use service-role client for admin operations; never call from browser

**Section sources**
- [feature_expansion_setup.sql:10-24](file://src/api/feature_expansion_setup.sql#L10-L24)
- [platform_staff_management_setup.sql:11-55](file://src/api/platform_staff_management_setup.sql#L11-L55)
- [staff-accounts route.ts:20-67](file://app/api/staff-accounts/route.ts#L20-L67)
- [staff-accounts [id] route.ts:72-90](file://app/api/staff-accounts/[id]/route.ts#L72-L90)

### Entity: jmis_staff_assignments
Purpose: Maps staff members to classes and subjects, driving scoping rules in the staff portal.

Primary key:
- id: UUID (default gen_random_uuid())

Columns:
- staff_id: UUID NOT NULL REFERENCES jmis_staff(id) ON DELETE CASCADE
- class: TEXT NOT NULL
- subject: TEXT (NULL means whole class teacher)
- assignment_type: TEXT NOT NULL DEFAULT 'subject_teacher' (values: class_teacher, subject_teacher)
- academic_session: TEXT
- created_at: TIMESTAMPTZ DEFAULT NOW()

Constraints:
- Unique composite: (staff_id, class, subject, assignment_type, academic_session)

Indexes:
- idx_jmis_staff_assign_staff (staff_id)
- idx_jmis_staff_assign_class (class)

Validation rules:
- assignment_type restricted to class_teacher or subject_teacher
- subject may be NULL to represent class teacher scope

Sample queries:
- Find all subjects taught by a staff member: SELECT subject FROM jmis_staff_assignments WHERE staff_id = ? AND assignment_type = 'subject_teacher';
- Find class teachers: SELECT staff_id, class FROM jmis_staff_assignments WHERE assignment_type = 'class_teacher';

**Section sources**
- [platform_staff_management_setup.sql:56-73](file://src/api/platform_staff_management_setup.sql#L56-L73)

### Entity: jmis_secretaryauth
Purpose: Registry of secretary emails granted read-only dashboard access.

Primary key:
- id: BIGINT GENERATED ALWAYS AS IDENTITY

Columns:
- email: TEXT NOT NULL UNIQUE
- created_at: TIMESTAMPTZ DEFAULT NOW()

Constraints:
- Unique email

Sample queries:
- Check if an email has secretary access: SELECT 1 FROM jmis_secretaryauth WHERE email = ?;

**Section sources**
- [platform_staff_management_setup.sql:75-83](file://src/api/platform_staff_management_setup.sql#L75-L83)

### Entity: jmis_staff_attendance
Purpose: Daily check-in/out records for staff.

Primary key:
- id: BIGINT GENERATED ALWAYS AS IDENTITY

Columns:
- staff_id: UUID REFERENCES jmis_staff(id) ON DELETE SET NULL
- staff_name: TEXT NOT NULL
- role: TEXT
- date: DATE NOT NULL
- session: TEXT
- term: TEXT
- check_in_time: TIMESTAMPTZ DEFAULT NOW()
- method: TEXT DEFAULT 'manual' (qr | manual)
- check_out_time: TIMESTAMPTZ
- sign_out_method: TEXT (qr | manual)
- created_at: TIMESTAMPTZ DEFAULT NOW()

Constraints:
- Unique per day per staff name: (staff_name, date)

Indexes:
- idx_jmis_staff_att_date (date)
- idx_jmis_staff_att_name (staff_name)
- idx_jmis_staff_att_signout (date, check_out_time)

Validation rules:
- method/sign_out_method values: manual or qr
- Uniqueness prevents duplicate daily entries by staff_name

Sample queries:
- Today’s present staff still in school: SELECT * FROM jmis_staff_attendance WHERE date = CURRENT_DATE AND check_out_time IS NULL;
- Staff attendance for a month: SELECT * FROM jmis_staff_attendance WHERE date >= 'YYYY-MM-01' AND date <= LAST_DAY('YYYY-MM-01');
- Join with staff directory: SELECT sa.*, s.name, s.designation, s.status FROM jmis_staff_attendance sa JOIN jmis_staff s ON s.id = sa.staff_id;

**Section sources**
- [feature_expansion_setup.sql:49-67](file://src/api/feature_expansion_setup.sql#L49-L67)
- [platform_attendance_signout_setup.sql:10-18](file://src/api/platform_attendance_signout_setup.sql#L10-L18)

### Entity: jmis_attendance
Purpose: Daily check-in/out records for students.

Primary key:
- id: BIGINT GENERATED ALWAYS AS IDENTITY

Columns:
- student_id: BIGINT
- student_name: TEXT NOT NULL
- class: TEXT NOT NULL
- date: DATE NOT NULL
- session: TEXT
- term: TEXT
- check_in_time: TIMESTAMPTZ DEFAULT NOW()
- method: TEXT DEFAULT 'manual' (qr | manual)
- check_out_time: TIMESTAMPTZ
- sign_out_method: TEXT (qr | manual)
- status: TEXT DEFAULT 'present' (present | absent | late)
- recorded_by: TEXT (staff email who recorded class attendance)
- created_at: TIMESTAMPTZ DEFAULT NOW()

Constraints:
- Unique per day per student+class: (student_name, class, date)

Indexes:
- idx_jmis_attendance_date (date)
- idx_jmis_attendance_class (class)
- idx_jmis_attendance_term (term)
- idx_jmis_attendance_name (student_name)
- idx_jmis_attendance_signout (date, check_out_time)

Validation rules:
- method/sign_out_method values: manual or qr
- status values: present, absent, late
- recorded_by stores the staff email responsible for class-level attendance entry

Sample queries:
- Class attendance status for a student today: SELECT status, recorded_by FROM jmis_attendance WHERE student_name = ? AND class = ? AND date = CURRENT_DATE;
- Late arrivals this month: SELECT * FROM jmis_attendance WHERE status = 'late' AND date >= 'YYYY-MM-01' AND date <= LAST_DAY('YYYY-MM-01');

**Section sources**
- [feature_expansion_setup.sql:26-47](file://src/api/feature_expansion_setup.sql#L26-L47)
- [platform_attendance_status.sql:10-11](file://src/api/platform_attendance_status.sql#L10-L11)
- [platform_attendance_signout_setup.sql:10-18](file://src/api/platform_attendance_signout_setup.sql#L10-L18)

### Entity Relationships Overview
```mermaid
erDiagram
JMIS_STAFF {
uuid id PK
text name
text email
text phone
text sex
text address
text class_assigned
text designation
text department
text[] subjects
text profile_pic
uuid auth_user_id
text qr_payload
text status
timestamp created_at
}
JMIS_STAFF_ASSIGNMENTS {
uuid id PK
uuid staff_id FK
text class
text subject
text assignment_type
text academic_session
timestamp created_at
}
JMIS_SECRETARYAUTH {
bigint id PK
text email UK
timestamp created_at
}
JMIS_STAFF_ATTENDANCE {
bigint id PK
uuid staff_id FK
text staff_name
text role
date date
text session
text term
timestamp check_in_time
text method
timestamp check_out_time
text sign_out_method
timestamp created_at
}
JMIS_ATTENDANCE {
bigint id PK
bigint student_id
text student_name
text class
date date
text session
text term
timestamp check_in_time
text method
timestamp check_out_time
text sign_out_method
text status
text recorded_by
timestamp created_at
}
JMIS_STAFF ||--o{ JMIS_STAFF_ASSIGNMENTS : "has many"
JMIS_STAFF ||--o{ JMIS_STAFF_ATTENDANCE : "has many"
```

**Diagram sources**
- [feature_expansion_setup.sql:10-67](file://src/api/feature_expansion_setup.sql#L10-L67)
- [platform_staff_management_setup.sql:11-73](file://src/api/platform_staff_management_setup.sql#L11-L73)
- [platform_attendance_status.sql:10-11](file://src/api/platform_attendance_status.sql#L10-L11)
- [platform_attendance_signout_setup.sql:10-18](file://src/api/platform_attendance_signout_setup.sql#L10-L18)

## Architecture Overview
The system separates concerns into database schema, server-side admin APIs, and client UIs.

```mermaid
sequenceDiagram
participant AdminUI as "Admin UI"
participant API as "Next.js API"
participant Auth as "Supabase Auth"
participant DB as "PostgreSQL"
AdminUI->>API : POST /api/staff-accounts {name,email,...}
API->>Auth : Create user (service-role)
Auth-->>API : User created + temp password
API->>DB : Insert jmis_staff (with auth_user_id)
DB-->>API : Staff row
API-->>AdminUI : {staff, tempPassword}
```

**Diagram sources**
- [staff-accounts route.ts:10-67](file://app/api/staff-accounts/route.ts#L10-L67)
- [feature_expansion_setup.sql:10-24](file://src/api/feature_expansion_setup.sql#L10-L24)

## Detailed Component Analysis

### Staff Directory and Role-Based Access Control
- Roles:
  - jmis_staff.role: Staff, Teacher, Admin (legacy field retained)
  - jmis_staff.designation: Operational role such as Teacher, Security, Secretary
  - jmis_secretaryauth: Explicit list of secretary emails for read-only access
- Portal linkage:
  - jmis_staff.auth_user_id maps to Supabase auth.users
  - Admin APIs create/update auth users using service-role client
- Status management:
  - jmis_staff.status supports active, inactive, suspended, blocked
  - PATCH /api/staff-accounts/:id enforces allowed statuses and can force sign-out non-active users

```mermaid
flowchart TD
Start(["Admin creates staff"]) --> Validate["Validate name/email"]
Validate --> CreateAuth["Create Supabase user"]
CreateAuth --> InsertStaff["Insert jmis_staff with auth_user_id"]
InsertStaff --> ReturnTemp["Return temp password once"]
ReturnTemp --> End(["Done"])
```

**Diagram sources**
- [staff-accounts route.ts:10-67](file://app/api/staff-accounts/route.ts#L10-L67)

**Section sources**
- [platform_staff_management_setup.sql:11-83](file://src/api/platform_staff_management_setup.sql#L11-L83)
- [staff-accounts route.ts:10-67](file://app/api/staff-accounts/route.ts#L10-L67)
- [staff-accounts [id] route.ts:9-90](file://app/api/staff-accounts/[id]/route.ts#L9-L90)

### Staff Assignments and Scoping
- jmis_staff_assignments defines which staff teach which classes/subjects
- assignment_type distinguishes class teachers (NULL subject) from subject teachers
- Indexes optimize lookups by staff and class

```mermaid
flowchart TD
AssignStart["Assign staff to class/subject"] --> TypeCheck{"assignment_type?"}
TypeCheck --> |class_teacher| SetNullSubject["Set subject NULL"]
TypeCheck --> |subject_teacher| SetSubject["Set subject value"]
SetNullSubject --> SaveAssignment["Save assignment"]
SetSubject --> SaveAssignment
SaveAssignment --> End(["Scoping rules applied"])
```

**Diagram sources**
- [platform_staff_management_setup.sql:56-73](file://src/api/platform_staff_management_setup.sql#L56-L73)

**Section sources**
- [platform_staff_management_setup.sql:56-73](file://src/api/platform_staff_management_setup.sql#L56-L73)

### Attendance Integration Between Staff and Students
- Student attendance: jmis_attendance includes status and recorded_by for class-level attendance
- Staff attendance: jmis_staff_attendance tracks check-in/out per day
- Sign-out enhancements: Both tables gain check_out_time and sign_out_method
- Admin UI filters attendance by day/month and toggles between student and staff views

```mermaid
sequenceDiagram
participant UI as "StaffAttendance UI"
participant DB as "PostgreSQL"
UI->>DB : Query jmis_staff_attendance (filtered by date/month)
DB-->>UI : Attendance rows
UI->>DB : Query jmis_attendance (filtered by date/month/class)
DB-->>UI : Attendance rows
UI->>UI : Compute summary days present
```

**Diagram sources**
- [StaffAttendance.jsx:81-107](file://src/pages_components/StaffAttendance.jsx#L81-L107)
- [platform_attendance_signout_setup.sql:10-18](file://src/api/platform_attendance_signout_setup.sql#L10-L18)

**Section sources**
- [StaffAttendance.jsx:31-107](file://src/pages_components/StaffAttendance.jsx#L31-L107)
- [platform_attendance_status.sql:10-11](file://src/api/platform_attendance_status.sql#L10-L11)
- [platform_attendance_signout_setup.sql:10-18](file://src/api/platform_attendance_signout_setup.sql#L10-L18)

## Dependency Analysis
```mermaid
graph LR
A["jmis_staff"] --> B["jmis_staff_assignments"]
A --> C["jmis_staff_attendance"]
D["jmis_attendance"] -.->|"recorded_by"| A
E["jmis_secretaryauth"] -.->|"read-only access"| A
```

- Direct dependencies:
  - jmis_staff_assignments depends on jmis_staff via staff_id
  - jmis_staff_attendance depends on jmis_staff via staff_id
- Indirect dependencies:
  - jmis_attendance.recorded_by references staff email but no enforced FK; ensure referential integrity at application level
  - jmis_secretaryauth provides access policy hints but does not enforce DB-level RLS

**Diagram sources**
- [platform_staff_management_setup.sql:56-83](file://src/api/platform_staff_management_setup.sql#L56-L83)
- [feature_expansion_setup.sql:49-67](file://src/api/feature_expansion_setup.sql#L49-L67)

**Section sources**
- [platform_staff_management_setup.sql:56-83](file://src/api/platform_staff_management_setup.sql#L56-L83)
- [feature_expansion_setup.sql:49-67](file://src/api/feature_expansion_setup.sql#L49-L67)

## Performance Considerations
- Index usage:
  - jmis_staff: name, status, email (lower), auth_user_id
  - jmis_staff_assignments: staff_id, class
  - jmis_staff_attendance: date, staff_name, (date, check_out_time)
  - jmis_attendance: date, class, term, student_name, (date, check_out_time)
- Query patterns:
  - Prefer filtering by date ranges and status to leverage indexes
  - Avoid full-table scans by using indexed columns in WHERE clauses
- Storage:
  - profile_pic paths should reference a centralized storage bucket; avoid storing large binaries in DB

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Duplicate staff email during creation:
  - Cause: Email already exists in jmis_staff or Supabase auth
  - Resolution: Ensure unique email; API returns conflict error
- Invalid status update:
  - Cause: Status not in allowed set
  - Resolution: Use active, inactive, suspended, or blocked
- Orphaned auth user after failed insert:
  - Cause: Database insert fails after auth user creation
  - Resolution: API attempts to delete the orphaned auth user; retry operation
- Attendance duplicates:
  - Cause: Attempting to record same student/day or staff/day again
  - Resolution: Enforce uniqueness constraints; handle errors gracefully

**Section sources**
- [staff-accounts route.ts:20-67](file://app/api/staff-accounts/route.ts#L20-L67)
- [staff-accounts [id] route.ts:72-90](file://app/api/staff-accounts/[id]/route.ts#L72-L90)
- [feature_expansion_setup.sql:42-64](file://src/api/feature_expansion_setup.sql#L42-L64)

## Conclusion
The JMI School Management System’s core data models provide a robust foundation for staff management and attendance tracking. The design emphasizes:
- Clear separation of identity (Supabase auth) and directory (jmis_staff)
- Flexible role modeling through designation and explicit secretary registry
- Strong constraints and indexes for performance and integrity
- Comprehensive attendance tracking for both students and staff with sign-in/out and class-level status
- Secure admin APIs that enforce validation and status transitions

Adhering to these models and access patterns ensures reliable, scalable, and secure operations for staff-related workflows.