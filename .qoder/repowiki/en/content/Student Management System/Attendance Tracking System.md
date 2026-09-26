# Attendance Tracking System

<cite>
**Referenced Files in This Document**
- [page.jsx](file://app/attendance/page.jsx)
- [AttendanceTaker.jsx](file://src/pages_components/AttendanceTaker.jsx)
- [Attendance.css](file://src/styles/Attendance.css)
- [StaffAttendance.jsx](file://src/pages_components/StaffAttendance.jsx)
- [feature_expansion_setup.sql](file://src/api/feature_expansion_setup.sql)
- [platform_attendance_signout_setup.sql](file://src/api/platform_attendance_signout_setup.sql)
- [platform_attendance_rls_fix.sql](file://src/api/platform_attendance_rls_fix.sql)
- [authUtils.js](file://src/utils/authUtils.js)
- [Home.jsx](file://src/pages_components/Home.jsx)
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
This document explains the student attendance tracking system implemented in the application. It covers:
- Dual-mode attendance taking with QR code scanning and manual entry
- QR payload parsing and validation against the student directory
- Automated attendance marking using student identifiers
- Real-time daily attendance updates for students and staff
- Attendance history viewing and basic reporting
- Data structures, storage schema, and query optimization
- Operational workflows such as daily check-in, sign-out verification, and report generation

The system is a client-side Next.js application that interacts with Supabase tables for persistence and uses role-based access control to restrict who can take or view attendance.

## Project Structure
The attendance feature spans routing, UI components, styles, database schemas, and utilities:
- Routing page mounts the attendance UI without server-side rendering
- The main attendance component implements both QR scanning and manual entry
- A separate records page provides historical attendance views and summaries
- SQL scripts define attendance tables, indexes, and row-level policies
- Role helpers determine permissions for attendance actions

```mermaid
graph TB
Route["Next.js Route<br/>app/attendance/page.jsx"] --> UI["Attendance UI<br/>src/pages_components/AttendanceTaker.jsx"]
UI --> Styles["Styles<br/>src/styles/Attendance.css"]
UI --> DB["Supabase Tables<br/>jmis_attendance / jmis_staff_attendance"]
UI --> Roles["Role Helpers<br/>src/utils/authUtils.js"]
Records["Attendance Records Page<br/>src/pages_components/StaffAttendance.jsx"] --> DB
HomeDashboard["Dashboard Stats<br/>src/pages_components/Home.jsx"] --> DB
```

**Diagram sources**
- [page.jsx:1-25](file://app/attendance/page.jsx#L1-L25)
- [AttendanceTaker.jsx:1-120](file://src/pages_components/AttendanceTaker.jsx#L1-L120)
- [StaffAttendance.jsx:1-60](file://src/pages_components/StaffAttendance.jsx#L1-L60)
- [Home.jsx:168-194](file://src/pages_components/Home.jsx#L168-L194)

**Section sources**
- [page.jsx:1-25](file://app/attendance/page.jsx#L1-L25)
- [AttendanceTaker.jsx:1-120](file://src/pages_components/AttendanceTaker.jsx#L1-L120)
- [StaffAttendance.jsx:1-60](file://src/pages_components/StaffAttendance.jsx#L1-L60)
- [Home.jsx:168-194](file://src/pages_components/Home.jsx#L168-L194)

## Core Components
- Attendance route: dynamically loads the attendance UI on the client side to avoid SSR issues.
- AttendanceTaker: primary component implementing:
  - Student attendance (QR scanner + manual entry)
  - Staff attendance (check-in/out and directory management)
  - Real-time today’s list refresh
  - Audit logging for key actions
- AttendanceRecords: historical attendance viewer with filters by day/month/class and summary of days present per person.
- Database schemas: define attendance tables, indexes, and RLS policies.
- Auth utilities: provide role checks for admin, teacher, developer, secretary, and convenience helpers.

Key responsibilities:
- QR scanning and payload parsing
- Manual selection and submission
- Sign-in/sign-out toggling based on existing records
- Today’s attendance statistics and rate calculation
- Staff directory CRUD and status toggling
- Historical queries and pagination

**Section sources**
- [page.jsx:1-25](file://app/attendance/page.jsx#L1-L25)
- [AttendanceTaker.jsx:84-164](file://src/pages_components/AttendanceTaker.jsx#L84-L164)
- [StaffAttendance.jsx:31-109](file://src/pages_components/StaffAttendance.jsx#L31-L109)
- [feature_expansion_setup.sql:26-67](file://src/api/feature_expansion_setup.sql#L26-L67)
- [platform_attendance_signout_setup.sql:10-18](file://src/api/platform_attendance_signout_setup.sql#L10-L18)
- [authUtils.js:15-57](file://src/utils/authUtils.js#L15-L57)

## Architecture Overview
The system follows a client-driven architecture:
- Next.js routes render React components
- Components call Supabase directly from the browser
- Supabase enforces RLS policies and stores data in Postgres
- UI updates reactively after successful mutations

```mermaid
sequenceDiagram
participant User as "User"
participant Route as "Route page.jsx"
participant UI as "AttendanceTaker.jsx"
participant Scanner as "html5-qrcode"
participant DB as "Supabase"
participant Audit as "Audit Logs"
User->>Route : Open /attendance
Route->>UI : Render AttendanceTaker
UI->>DB : Load settings, students, staff
UI->>DB : Load today's attendance
User->>UI : Start QR Scanner
UI->>Scanner : Initialize camera
Scanner-->>UI : Decoded text
UI->>UI : Parse QR payload
UI->>DB : Validate student exists
UI->>DB : Insert/update attendance record
UI->>Audit : Log action
UI->>UI : Refresh today's list
```

**Diagram sources**
- [page.jsx:6-23](file://app/attendance/page.jsx#L6-L23)
- [AttendanceTaker.jsx:125-164](file://src/pages_components/AttendanceTaker.jsx#L125-L164)
- [AttendanceTaker.jsx:283-328](file://src/pages_components/AttendanceTaker.jsx#L283-L328)
- [AttendanceTaker.jsx:166-247](file://src/pages_components/AttendanceTaker.jsx#L166-L247)

## Detailed Component Analysis

### Attendance Route and Client-Side Rendering
- The route dynamically imports the attendance component to prevent SSR issues with camera APIs.
- It renders a loading placeholder until the client is ready.

Operational notes:
- Avoids server-side execution of browser-only features
- Ensures consistent behavior across environments

**Section sources**
- [page.jsx:1-25](file://app/attendance/page.jsx#L1-L25)

### AttendanceTaker: Dual-Mode Interface
Responsibilities:
- Manage user roles and permissions
- Load session/term settings and student/staff directories
- Display real-time attendance stats and today’s lists
- Provide QR scanning and manual entry forms
- Toggle sign-in/sign-out based on existing records
- Manage staff directory and attendance

Key behaviors:
- QR payload parsing supports JSON and pipe-delimited formats
- Duplicate scan debouncing prevents double-check-ins
- Student existence validation before recording attendance
- Unified markStudentPresent function handles check-in, sign-out, and re-check-in
- Audit logging for significant actions

```mermaid
flowchart TD
Start(["Scan or Submit"]) --> Mode{"QR or Manual?"}
Mode --> |QR| Parse["Parse QR Payload"]
Parse --> ValidPayload{"Valid payload?"}
ValidPayload --> |No| ErrorQR["Show error: unrecognized QR"]
ValidPayload --> |Yes| ValidateStudent["Validate student exists"]
ValidateStudent --> Found{"Found?"}
Found --> |No| ErrorStudent["Show error: student not found"]
Found --> |Yes| MarkPresent["markStudentPresent()"]
Mode --> |Manual| SelectClass["Select class and student"]
SelectClass --> SubmitManual["Submit manual check-in"]
SubmitManual --> MarkPresent
MarkPresent --> CheckExisting{"Existing record today?"}
CheckExisting --> |No| Insert["Insert new attendance"]
CheckExisting --> |Yes| HasCheckout{"Has check_out_time?"}
HasCheckout --> |No| SignOut["Update check_out_time"]
HasCheckout --> |Yes| ReCheckIn["Reset check_in_time and clear checkout"]
Insert --> Refresh["Refresh today's list"]
SignOut --> Refresh
ReCheckIn --> Refresh
Refresh --> End(["Done"])
```

**Diagram sources**
- [AttendanceTaker.jsx:30-45](file://src/pages_components/AttendanceTaker.jsx#L30-L45)
- [AttendanceTaker.jsx:283-328](file://src/pages_components/AttendanceTaker.jsx#L283-L328)
- [AttendanceTaker.jsx:166-247](file://src/pages_components/AttendanceTaker.jsx#L166-L247)

Permissions and visibility:
- Admins, teachers, and developers can write attendance
- Secretaries have read-only access to attendance views
- Staff tab is visible only to admins and developers

**Section sources**
- [AttendanceTaker.jsx:84-118](file://src/pages_components/AttendanceTaker.jsx#L84-L118)
- [AttendanceTaker.jsx:166-247](file://src/pages_components/AttendanceTaker.jsx#L166-L247)
- [AttendanceTaker.jsx:283-328](file://src/pages_components/AttendanceTaker.jsx#L283-L328)
- [AttendanceTaker.jsx:337-360](file://src/pages_components/AttendanceTaker.jsx#L337-L360)

### QR Code Generation and Validation
- QR payloads are parsed into structured objects supporting JSON and pipe-delimited formats
- After parsing, the system validates that the student exists in the student directory before recording attendance
- Camera initialization requires HTTPS on mobile devices; fallback to manual entry if unavailable

Implementation highlights:
- Debounce duplicate scans within a short time window
- Graceful handling of camera errors and permission issues

Note: QR generation logic is not present in the analyzed files; the system accepts pre-generated QR codes containing student identifiers.

**Section sources**
- [AttendanceTaker.jsx:30-45](file://src/pages_components/AttendanceTaker.jsx#L30-L45)
- [AttendanceTaker.jsx:283-328](file://src/pages_components/AttendanceTaker.jsx#L283-L328)

### Manual Attendance Entry
- Users select a class and then a student name
- The form indicates whether the selected student is currently inside school
- Submission triggers the same unified markStudentPresent flow used by QR scanning

UX considerations:
- Class filter narrows student options
- Button label changes between Check In and Check Out depending on current state

**Section sources**
- [AttendanceTaker.jsx:337-360](file://src/pages_components/AttendanceTaker.jsx#L337-L360)
- [AttendanceTaker.jsx:620-662](file://src/pages_components/AttendanceTaker.jsx#L620-L662)

### Real-Time Attendance Updates
- Today’s attendance lists for students and staff are refreshed after each mutation
- Statistics include enrolled count, present today, and attendance rate percentage
- The interface shows method badges (QR/manual) and check-out status

Data refresh strategy:
- Parallel queries for student and staff attendance for the current date
- Immediate UI update via state setters

**Section sources**
- [AttendanceTaker.jsx:152-164](file://src/pages_components/AttendanceTaker.jsx#L152-L164)
- [AttendanceTaker.jsx:591-602](file://src/pages_components/AttendanceTaker.jsx#L591-L602)
- [AttendanceTaker.jsx:664-704](file://src/pages_components/AttendanceTaker.jsx#L664-L704)

### Attendance History Viewing and Reporting
- The records page allows filtering by specific day or month and by class (for students)
- Displays paginated attendance history with check-in/check-out times and methods
- Computes a summary of distinct days present per person on the current page

Reporting capabilities:
- Basic counts of days present per person
- Filtered historical queries optimized with date ranges
- Pagination to handle large datasets

Limitations:
- No advanced analytics or trend analysis in the analyzed code
- Absence notifications and integration with academic performance tracking are not implemented in the reviewed components

**Section sources**
- [StaffAttendance.jsx:31-109](file://src/pages_components/StaffAttendance.jsx#L31-L109)
- [StaffAttendance.jsx:111-125](file://src/pages_components/StaffAttendance.jsx#L111-L125)
- [StaffAttendance.jsx:151-284](file://src/pages_components/StaffAttendance.jsx#L151-L284)

### Staff Attendance Management
- Staff check-in mirrors student sign-in/sign-out toggle behavior
- Staff directory supports adding, deactivating, and removing staff members
- Status toggling and deletion are logged in audit logs

Access control:
- Staff tab is restricted to admins and developers
- Directory operations require write permissions

**Section sources**
- [AttendanceTaker.jsx:362-430](file://src/pages_components/AttendanceTaker.jsx#L362-L430)
- [AttendanceTaker.jsx:451-532](file://src/pages_components/AttendanceTaker.jsx#L451-L532)
- [AttendanceTaker.jsx:708-785](file://src/pages_components/AttendanceTaker.jsx#L708-L785)

### Dashboard Integration
- The dashboard aggregates attendance counts for students and staff for today and the current term/month
- Uses efficient count queries to minimize payload size

**Section sources**
- [Home.jsx:168-194](file://src/pages_components/Home.jsx#L168-L194)

## Dependency Analysis
Component relationships and external dependencies:
- AttendanceTaker depends on:
  - Supabase client for data operations
  - html5-qrcode for camera-based QR scanning
  - authUtils for role checks
  - auditLog for action logging
- StaffAttendance depends on:
  - Supabase client
  - dateUtils for end-of-month calculations
- Styles are encapsulated in Attendance.css

```mermaid
graph LR
AttendanceTaker["AttendanceTaker.jsx"] --> Supabase["Supabase Client"]
AttendanceTaker --> Html5Qr["html5-qrcode"]
AttendanceTaker --> AuthUtils["authUtils.js"]
AttendanceTaker --> Audit["auditLog"]
StaffAttendance["StaffAttendance.jsx"] --> Supabase
StaffAttendance --> DateUtils["dateUtils"]
AttendanceCSS["Attendance.css"] --> AttendanceTaker
```

**Diagram sources**
- [AttendanceTaker.jsx:1-26](file://src/pages_components/AttendanceTaker.jsx#L1-L26)
- [StaffAttendance.jsx:1-23](file://src/pages_components/StaffAttendance.jsx#L1-L23)
- [Attendance.css:1-10](file://src/styles/Attendance.css#L1-L10)

**Section sources**
- [AttendanceTaker.jsx:1-26](file://src/pages_components/AttendanceTaker.jsx#L1-L26)
- [StaffAttendance.jsx:1-23](file://src/pages_components/StaffAttendance.jsx#L1-L23)
- [Attendance.css:1-10](file://src/styles/Attendance.css#L1-L10)

## Performance Considerations
- Indexes:
  - Date, class, term, and name indexes on student attendance
  - Date and name indexes on staff attendance
  - Composite indexes on date and check_out_time for sign-out queries
- Query patterns:
  - Filtering by date and class reduces result sets
  - Count queries for dashboard stats minimize data transfer
- Pagination:
  - Records page uses page size constants to limit memory usage
- Client-side optimizations:
  - Debounced QR scans reduce redundant processing
  - Conditional rendering avoids unnecessary camera initialization

Recommendations:
- For very large populations, consider server-side aggregation endpoints for reports
- Cache class lists and settings to reduce repeated reads
- Use Supabase subscriptions for live updates if needed

**Section sources**
- [feature_expansion_setup.sql:44-47](file://src/api/feature_expansion_setup.sql#L44-L47)
- [feature_expansion_setup.sql:66-67](file://src/api/feature_expansion_setup.sql#L66-L67)
- [platform_attendance_signout_setup.sql:16-18](file://src/api/platform_attendance_signout_setup.sql#L16-L18)
- [StaffAttendance.jsx:24-24](file://src/pages_components/StaffAttendance.jsx#L24-L24)
- [AttendanceTaker.jsx:293-297](file://src/pages_components/AttendanceTaker.jsx#L293-L297)

## Troubleshooting Guide
Common issues and resolutions:
- Camera unavailable:
  - Ensure HTTPS on mobile devices
  - Fallback to manual check-in when camera fails to start
- Unrecognized QR code:
  - Verify QR payload format (JSON or pipe-delimited)
  - Confirm student exists in the directory
- Duplicate attendance:
  - Server-side unique constraints prevent duplicates per student/day
  - UI shows informational messages for already-present students
- Access denied:
  - Verify user roles via auth utilities
  - Secretaries cannot perform write operations

Operational tips:
- Use the “Sign out” button for students still inside school
- Reset filters on the records page to default to current month
- Check audit logs for traceability of attendance actions

**Section sources**
- [AttendanceTaker.jsx:318-327](file://src/pages_components/AttendanceTaker.jsx#L318-L327)
- [AttendanceTaker.jsx:299-314](file://src/pages_components/AttendanceTaker.jsx#L299-L314)
- [AttendanceTaker.jsx:227-233](file://src/pages_components/AttendanceTaker.jsx#L227-L233)
- [AttendanceTaker.jsx:542-549](file://src/pages_components/AttendanceTaker.jsx#L542-L549)

## Conclusion
The attendance tracking system provides a robust dual-mode interface for capturing student and staff attendance through QR scanning and manual entry. It ensures data integrity with validation and unique constraints, offers real-time updates, and supports historical review with basic reporting. While offline capabilities and advanced analytics are not implemented in the analyzed code, the current design lays a solid foundation for future enhancements such as offline sync, absence notifications, and deeper integrations with academic performance tracking.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Data Model Overview
The attendance system relies on two primary tables:
- jmis_attendance: student daily attendance with optional sign-out tracking
- jmis_staff_attendance: staff daily attendance with optional sign-out tracking

Both tables include indexes for performance and support session/term metadata where applicable.

```mermaid
erDiagram
JMIS_ATTENDANCE {
bigint id PK
bigint student_id
text student_name
text class
date date
text session
text term
timestamptz check_in_time
text method
timestamptz created_at
timestamptz check_out_time
text sign_out_method
}
JMIS_STAFF_ATTENDANCE {
bigint id PK
uuid staff_id FK
text staff_name
text role
date date
text session
text term
timestamptz check_in_time
text method
timestamptz created_at
timestamptz check_out_time
text sign_out_method
}
JMIS_STAFF ||--o{ JMIS_STAFF_ATTENDANCE : "has many"
```

**Diagram sources**
- [feature_expansion_setup.sql:30-47](file://src/api/feature_expansion_setup.sql#L30-L47)
- [feature_expansion_setup.sql:52-67](file://src/api/feature_expansion_setup.sql#L52-L67)
- [platform_attendance_signout_setup.sql:10-14](file://src/api/platform_attendance_signout_setup.sql#L10-L14)

**Section sources**
- [feature_expansion_setup.sql:30-47](file://src/api/feature_expansion_setup.sql#L30-L47)
- [feature_expansion_setup.sql:52-67](file://src/api/feature_expansion_setup.sql#L52-L67)
- [platform_attendance_signout_setup.sql:10-18](file://src/api/platform_attendance_signout_setup.sql#L10-L18)

### Row-Level Security Policies
- RLS policies allow anonymous and authenticated users to read/write attendance tables as configured
- Policies ensure data access aligns with application requirements

**Section sources**
- [platform_attendance_rls_fix.sql:40-55](file://src/api/platform_attendance_rls_fix.sql#L40-L55)

### Common Workflows

#### Daily Attendance Taking
- Teachers/admins open the attendance page
- They can scan QR codes or manually select students
- Each action toggles sign-in/sign-out based on existing records
- Today’s list updates immediately

**Section sources**
- [AttendanceTaker.jsx:166-247](file://src/pages_components/AttendanceTaker.jsx#L166-L247)
- [AttendanceTaker.jsx:283-328](file://src/pages_components/AttendanceTaker.jsx#L283-L328)
- [AttendanceTaker.jsx:337-360](file://src/pages_components/AttendanceTaker.jsx#L337-L360)

#### Attendance Verification
- Administrators use the records page to verify check-in/check-out history
- Filters by day, month, and class help locate specific events
- Summary table shows days present per person for the filtered dataset

**Section sources**
- [StaffAttendance.jsx:81-109](file://src/pages_components/StaffAttendance.jsx#L81-L109)
- [StaffAttendance.jsx:111-125](file://src/pages_components/StaffAttendance.jsx#L111-L125)
- [StaffAttendance.jsx:151-284](file://src/pages_components/StaffAttendance.jsx#L151-L284)

#### Generating Reports for Different Time Periods
- Select a specific day or month on the records page
- Optionally filter by class for student attendance
- Export or analyze the displayed records for reporting needs

**Section sources**
- [StaffAttendance.jsx:187-211](file://src/pages_components/StaffAttendance.jsx#L187-L211)
- [StaffAttendance.jsx:213-271](file://src/pages_components/StaffAttendance.jsx#L213-L271)