# Student Management System

<cite>
**Referenced Files in This Document**   
- [NewStudent.jsx](file://src/pages_components/NewStudent.jsx)
- [AttendanceTaker.jsx](file://src/pages_components/AttendanceTaker.jsx)
- [IdCards.jsx](file://src/pages_components/IdCards.jsx)
- [Result.jsx](file://src/pages_components/Result.jsx)
- [route.ts](file://app/api/student-accounts/route.ts)
- [platform_student_portal_setup.sql](file://src/api/platform_student_portal_setup.sql)
- [feature_expansion_setup.sql](file://src/api/feature_expansion_setup.sql)
- [platform_attendance_signout_setup.sql](file://src/api/platform_attendance_signout_setup.sql)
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

## Introduction
This document explains the student management system implemented in the project. It covers:
- Student enrollment and registration workflows
- Profile data, passport photos, tokens, and portal account provisioning
- Attendance tracking with QR scanning and manual entry
- ID card generation with QR codes, preview, and PDF export
- Academic history integration through results and attendance
- Database schema and audit logging

The content is written for school administrators to understand daily operations and for developers who need to extend or maintain the functionality.

## Project Structure
The student management features are primarily implemented as Next.js client components under `src/pages_components`, with supporting API routes and SQL setup scripts under `app/api` and `src/api`.

```mermaid
graph TB
subgraph "Frontend Pages"
NS["NewStudent.jsx"]
AT["AttendanceTaker.jsx"]
IC["IdCards.jsx"]
RS["Result.jsx"]
HM["Home.jsx"]
end
subgraph "API Routes"
SA["student-accounts/route.ts"]
end
subgraph "Database Setup"
FES["feature_expansion_setup.sql"]
PAS["platform_attendance_signout_setup.sql"]
PSP["platform_student_portal_setup.sql"]
end
NS --> |"Inserts jmis_student"| DB["Supabase Database"]
AT --> |"Reads/Updates jmis_attendance"| DB
IC --> |"Reads jmis_student + Storage"| DB
RS --> |"Reads jmis_result / jmis_result_history / jmis_attendance"| DB
SA --> |"Provisions portal login for existing student"| DB
HM --> |"Dashboard links to attendance"| AT
```

**Diagram sources**
- [NewStudent.jsx:152-210](file://src/pages_components/NewStudent.jsx#L152-L210)
- [AttendanceTaker.jsx:166-247](file://src/pages_components/AttendanceTaker.jsx#L166-L247)
- [IdCards.jsx:133-153](file://src/pages_components/IdCards.jsx#L133-L153)
- [Result.jsx:369-413](file://src/pages_components/Result.jsx#L369-L413)
- [route.ts:4-34](file://app/api/student-accounts/route.ts#L4-L34)
- [feature_expansion_setup.sql:27-67](file://src/api/feature_expansion_setup.sql#L27-L67)
- [platform_attendance_signout_setup.sql:10-18](file://src/api/platform_attendance_signout_setup.sql#L10-L18)
- [platform_student_portal_setup.sql:23-26](file://src/api/platform_student_portal_setup.sql#L23-L26)

**Section sources**
- [NewStudent.jsx:1-644](file://src/pages_components/NewStudent.jsx#L1-L644)
- [AttendanceTaker.jsx:1-883](file://src/pages_components/AttendanceTaker.jsx#L1-L883)
- [IdCards.jsx:1-394](file://src/pages_components/IdCards.jsx#L1-L394)
- [Result.jsx:360-559](file://src/pages_components/Result.jsx#L360-L559)
- [route.ts:1-34](file://app/api/student-accounts/route.ts#L1-L34)
- [feature_expansion_setup.sql:1-123](file://src/api/feature_expansion_setup.sql#L1-L123)
- [platform_attendance_signout_setup.sql:1-26](file://src/api/platform_attendance_signout_setup.sql#L1-L26)
- [platform_student_portal_setup.sql:23-33](file://src/api/platform_student_portal_setup.sql#L23-L33)
- [Home.jsx:454-473](file://src/pages_components/Home.jsx#L454-L473)

## Core Components
- **Student Enrollment**: The NewStudent component handles single and bulk student registration, image upload, audit logging, and email notifications.
- **Attendance Tracking**: The AttendanceTaker component supports QR-based check-in/check-out and manual selection, with today’s lists and role-based permissions.
- **ID Card Generation**: The IdCards component generates scannable QR codes, previews front/back cards, and exports PDFs using html2canvas and jsPDF.
- **Academic Integration**: The Result component integrates attendance history into academic records and reads archived result history.
- **Portal Account Provisioning**: The student-accounts API route provisions a portal login for an existing student record.

**Section sources**
- [NewStudent.jsx:152-210](file://src/pages_components/NewStudent.jsx#L152-L210)
- [AttendanceTaker.jsx:166-247](file://src/pages_components/AttendanceTaker.jsx#L166-L247)
- [IdCards.jsx:115-153](file://src/pages_components/IdCards.jsx#L115-L153)
- [Result.jsx:369-413](file://src/pages_components/Result.jsx#L369-L413)
- [route.ts:4-34](file://app/api/student-accounts/route.ts#L4-L34)

## Architecture Overview
The system follows a client-driven architecture where React components interact directly with Supabase for data and storage. Server-side API routes provide restricted administrative actions such as portal account provisioning.

```mermaid
sequenceDiagram
participant Admin as "Administrator"
participant UI as "Next.js Client"
participant SB as "Supabase Database"
participant ST as "Supabase Storage"
participant API as "student-accounts API"
Admin->>UI : Open "Add New Student"
UI->>ST : Upload passport photo
ST-->>UI : Public URL
UI->>SB : Insert student record
SB-->>UI : Success
UI->>API : POST student-accounts (provision portal login)
API->>SB : Read student by id
API-->>UI : Temporary password once
Admin->>UI : Open "Attendance"
UI->>SB : Load settings + students
Admin->>UI : Scan QR or select manually
UI->>SB : Check-in / sign-out attendance
SB-->>UI : Updated today list
Admin->>UI : Open "ID Cards"
UI->>SB : Load students (paginated)
UI->>UI : Generate QR codes
Admin->>UI : Download PDF
UI->>UI : Render front/back cards and export
```

**Diagram sources**
- [NewStudent.jsx:114-136](file://src/pages_components/NewStudent.jsx#L114-L136)
- [NewStudent.jsx:152-210](file://src/pages_components/NewStudent.jsx#L152-L210)
- [route.ts:8-34](file://app/api/student-accounts/route.ts#L8-L34)
- [AttendanceTaker.jsx:125-160](file://src/pages_components/AttendanceTaker.jsx#L125-L160)
- [AttendanceTaker.jsx:166-247](file://src/pages_components/AttendanceTaker.jsx#L166-L247)
- [IdCards.jsx:115-153](file://src/pages_components/IdCards.jsx#L115-L153)
- [IdCards.jsx:216-250](file://src/pages_components/IdCards.jsx#L216-L250)

## Detailed Component Analysis

### Student Enrollment and Registration
The enrollment workflow supports:
- Single student registration with name, class, gender, parent contact, optional token, and passport photo
- Bulk student upload with paired images and text data
- Audit logging and email notification on successful creation
- Role checks to restrict access and expose developer-only fields

Key behaviors:
- Passport photos are uploaded to the `passport` storage bucket and stored as public URLs in the student record.
- The form collects required fields and inserts a row into `jmis_student`.
- Developer-only token input is conditionally shown based on dev authentication.
- Bulk upload validates that the number of images matches parsed student entries.

```mermaid
flowchart TD
Start(["Open Add New Student"]) --> Auth["Verify user and roles"]
Auth --> Form["Fill student details<br/>Name, Class, Gender,<br/>Parent Contact, Token (dev only)"]
Form --> Photo{"Passport selected?"}
Photo --> |Yes| Upload["Upload to storage<br/>Get public URL"]
Photo --> |No| SkipPhoto["Skip photo"]
Upload --> Insert["Insert jmis_student"]
SkipPhoto --> Insert
Insert --> Notify["Audit log + Email notification"]
Notify --> Done(["Success feedback"])
```

**Diagram sources**
- [NewStudent.jsx:52-105](file://src/pages_components/NewStudent.jsx#L52-L105)
- [NewStudent.jsx:114-136](file://src/pages_components/NewStudent.jsx#L114-L136)
- [NewStudent.jsx:152-210](file://src/pages_components/NewStudent.jsx#L152-L210)
- [NewStudent.jsx:285-373](file://src/pages_components/NewStudent.jsx#L285-L373)

**Section sources**
- [NewStudent.jsx:107-112](file://src/pages_components/NewStudent.jsx#L107-L112)
- [NewStudent.jsx:114-136](file://src/pages_components/NewStudent.jsx#L114-L136)
- [NewStudent.jsx:152-210](file://src/pages_components/NewStudent.jsx#L152-L210)
- [NewStudent.jsx:243-373](file://src/pages_components/NewStudent.jsx#L243-L373)
- [NewStudent.jsx:411-422](file://src/pages_components/NewStudent.jsx#L411-L422)

### Attendance Tracking Interface
The attendance interface provides:
- QR code scanning via camera for fast check-ins and sign-outs
- Manual check-in and sign-out by selecting class and student
- Today’s attendance table with method badges and quick sign-out actions
- Staff attendance tab with directory management and check-in/sign-out
- Role-based permissions: admin/teacher/dev can write; secretary can view read-only

Core logic:
- A shared function determines whether to check in, sign out, or re-check in based on the existing row for the student on the current date.
- QR payloads support JSON `{sid,name,class}` and a tolerant pipe format `sid|name|class`.
- Duplicate scans are debounced to prevent accidental double-sign-outs.
- Attendance rows include session and term from settings.

```mermaid
flowchart TD
Entry(["Attendance Page"]) --> Init["Load settings + students + staff"]
Init --> Mode{"QR scan or Manual?"}
Mode --> |QR| Scan["Start camera scanner"]
Scan --> Parse["Parse QR payload"]
Parse --> Verify["Verify student exists"]
Verify --> Mark["markStudentPresent()"]
Mode --> |Manual| Select["Select class + student"]
Select --> Mark
Mark --> State{"Existing row today?"}
State --> |No| Create["Create attendance row"]
State --> |Yes & Inside| SignOut["Update check_out_time"]
State --> |Yes & Signed Out| ReCheckIn["Reset check_in_time, clear checkout"]
Create --> Refresh["Refresh today list"]
SignOut --> Refresh
ReCheckIn --> Refresh
```

**Diagram sources**
- [AttendanceTaker.jsx:28-47](file://src/pages_components/AttendanceTaker.jsx#L28-L47)
- [AttendanceTaker.jsx:125-160](file://src/pages_components/AttendanceTaker.jsx#L125-L160)
- [AttendanceTaker.jsx:166-247](file://src/pages_components/AttendanceTaker.jsx#L166-L247)
- [AttendanceTaker.jsx:269-328](file://src/pages_components/AttendanceTaker.jsx#L269-L328)
- [AttendanceTaker.jsx:337-360](file://src/pages_components/AttendanceTaker.jsx#L337-L360)

**Section sources**
- [AttendanceTaker.jsx:84-117](file://src/pages_components/AttendanceTaker.jsx#L84-L117)
- [AttendanceTaker.jsx:166-247](file://src/pages_components/AttendanceTaker.jsx#L166-L247)
- [AttendanceTaker.jsx:269-328](file://src/pages_components/AttendanceTaker.jsx#L269-L328)
- [AttendanceTaker.jsx:337-360](file://src/pages_components/AttendanceTaker.jsx#L337-L360)
- [AttendanceTaker.jsx:551-560](file://src/pages_components/AttendanceTaker.jsx#L551-L560)
- [AttendanceTaker.jsx:591-705](file://src/pages_components/AttendanceTaker.jsx#L591-L705)

### ID Card Generation System
The ID card system includes:
- Paginated loading of students with name, class, sex, and passport
- QR code generation per student containing `{sid,name,class}`
- Front/back card templates with school branding and contact info
- Preview modal and PDF export for single or batch selections

Template customization:
- School name is defined at the top of the component.
- Front header uses a gradient background and displays the school logo and title.
- Back footer includes school address, phone, email, and developer credits.
- Card dimensions match CR-80 ID card size (54mm x 85.6mm).

Export process:
- Uses html2canvas to capture DOM nodes and jsPDF to assemble pages.
- Generates one page per card side and saves a PDF file.

```mermaid
sequenceDiagram
participant Admin as "Administrator"
participant UI as "IdCards.jsx"
participant SB as "Supabase Database"
participant QR as "qrcode library"
participant PDF as "html2canvas + jsPDF"
Admin->>UI : Open ID Cards
UI->>SB : Load students (page 0)
SB-->>UI : Students list
UI->>QR : Generate QR for each student
QR-->>UI : Data URLs
Admin->>UI : Preview card
UI-->>Admin : Show front/back
Admin->>UI : Download PDF
UI->>PDF : Capture nodes and build PDF
PDF-->>Admin : File download
```

**Diagram sources**
- [IdCards.jsx:57-79](file://src/pages_components/IdCards.jsx#L57-L79)
- [IdCards.jsx:115-153](file://src/pages_components/IdCards.jsx#L115-L153)
- [IdCards.jsx:165-213](file://src/pages_components/IdCards.jsx#L165-L213)
- [IdCards.jsx:216-250](file://src/pages_components/IdCards.jsx#L216-L250)

**Section sources**
- [IdCards.jsx:10-20](file://src/pages_components/IdCards.jsx#L10-L20)
- [IdCards.jsx:57-79](file://src/pages_components/IdCards.jsx#L57-L79)
- [IdCards.jsx:115-153](file://src/pages_components/IdCards.jsx#L115-L153)
- [IdCards.jsx:165-213](file://src/pages_components/IdCards.jsx#L165-L213)
- [IdCards.jsx:216-250](file://src/pages_components/IdCards.jsx#L216-L250)
- [IdCards.jsx:270-394](file://src/pages_components/IdCards.jsx#L270-L394)

### Student Record Updates and Academic History
Academic history integration:
- The Result component fetches attendance for the selected student within the current term and pre-fills present/absent days when possible.
- It also loads live results from `jmis_result` and falls back to archived results from `jmis_result_history` if no live row exists.
- Subject mapping and class normalization ensure consistent lookups across terms.

Data model relationships:
- `jmis_student` holds core student profile data.
- `jmis_attendance` tracks daily presence with session/term context.
- `jmis_result` stores term subjects and scores.
- `jmis_result_history` archives previous sessions.

```mermaid
erDiagram
JMIS_STUDENT {
bigint id PK
text name
text class
text sex
text parentcontact
text token
text passport
text user_id
}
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
timestamptz check_out_time
text sign_out_method
}
JMIS_RESULT {
jsonb term1Subjects
jsonb term2Subjects
jsonb term3Subjects
jsonb overall1st
jsonb overall2nd
jsonb overall3rd
}
JMIS_RESULT_HISTORY {
like_jmis_result
timestamptz archived_at
text archived_session
}
JMIS_STUDENT ||--o{ JMIS_ATTENDANCE : "daily records"
JMIS_RESULT_HISTORY ||--|| JMIS_RESULT : "mirrors schema"
```

**Diagram sources**
- [platform_student_portal_setup.sql:23-26](file://src/api/platform_student_portal_setup.sql#L23-L26)
- [feature_expansion_setup.sql:30-47](file://src/api/feature_expansion_setup.sql#L30-L47)
- [feature_expansion_setup.sql:52-67](file://src/api/feature_expansion_setup.sql#L52-L67)
- [feature_expansion_setup.sql:88-101](file://src/api/feature_expansion_setup.sql#L88-L101)
- [platform_attendance_signout_setup.sql:10-18](file://src/api/platform_attendance_signout_setup.sql#L10-L18)
- [Result.jsx:369-413](file://src/pages_components/Result.jsx#L369-L413)
- [Result.jsx:624-653](file://src/pages_components/Result.jsx#L624-L653)

**Section sources**
- [Result.jsx:369-413](file://src/pages_components/Result.jsx#L369-L413)
- [Result.jsx:624-653](file://src/pages_components/Result.jsx#L624-L653)
- [feature_expansion_setup.sql:88-101](file://src/api/feature_expansion_setup.sql#L88-L101)

### Portal Account Provisioning
Administrators can provision a portal login for an existing student:
- The API requires admin caller verification.
- It reads the student by `studentId`, validates an email, and returns a temporary password once.
- The database includes indexes for `auth_user_id`, email, and token to support portal access.

```mermaid
sequenceDiagram
participant Admin as "Administrator"
participant API as "student-accounts/route.ts"
participant SB as "Supabase Database"
Admin->>API : POST { studentId, email? }
API->>API : requireAdminCaller()
API->>SB : SELECT student by id
SB-->>API : Student row
API->>API : Validate email
API-->>Admin : Temporary password (once)
```

**Diagram sources**
- [route.ts:8-34](file://app/api/student-accounts/route.ts#L8-L34)
- [platform_student_portal_setup.sql:23-26](file://src/api/platform_student_portal_setup.sql#L23-L26)

**Section sources**
- [route.ts:1-34](file://app/api/student-accounts/route.ts#L1-L34)
- [platform_student_portal_setup.sql:23-33](file://src/api/platform_student_portal_setup.sql#L23-L33)

## Dependency Analysis
The student management modules depend on:
- Supabase client for database queries and storage operations
- Authentication utilities for role checks
- External libraries: html5-qrcode for QR scanning, qrcode for generating QR data URLs, html2canvas and jsPDF for PDF export
- Shared styles and toast notifications for UX feedback

```mermaid
graph LR
NS["NewStudent.jsx"] --> SB["supabaseClient.js"]
AT["AttendanceTaker.jsx"] --> SB
IC["IdCards.jsx"] --> SB
RS["Result.jsx"] --> SB
AT --> H5Q["html5-qrcode"]
IC --> QR["qrcode"]
IC --> H2C["html2canvas"]
IC --> JSP["jspdf"]
AT --> AU["authUtils.js"]
NS --> AU
IC --> AU
```

**Diagram sources**
- [AttendanceTaker.jsx:3-9](file://src/pages_components/AttendanceTaker.jsx#L3-L9)
- [IdCards.jsx:3-8](file://src/pages_components/IdCards.jsx#L3-L8)
- [NewStudent.jsx:3-11](file://src/pages_components/NewStudent.jsx#L3-L11)
- [Result.jsx:360-559](file://src/pages_components/Result.jsx#L360-L559)

**Section sources**
- [AttendanceTaker.jsx:3-9](file://src/pages_components/AttendanceTaker.jsx#L3-L9)
- [IdCards.jsx:3-8](file://src/pages_components/IdCards.jsx#L3-L8)
- [NewStudent.jsx:3-11](file://src/pages_components/NewStudent.jsx#L3-L11)

## Performance Considerations
- Pagination: ID cards load students in batches of 100 to avoid large initial payloads.
- Debouncing: QR scanner ignores duplicate consecutive scans within a short window to prevent redundant updates.
- Parallel queries: Attendance initialization loads settings and students concurrently.
- Indexes: Attendance tables include indexes on date, class, term, and student name to optimize filtering.
- Storage: Passport photos are stored separately and referenced by URL to keep database rows lean.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Camera unavailable for QR scanning: Use manual check-in instead; mobile devices require HTTPS.
- Unrecognized QR code: Ensure the QR payload contains name and class; verify format compatibility.
- Duplicate attendance: The database enforces uniqueness per student/day; the UI shows informational messages rather than errors.
- Access denied: Confirm user roles; admin/teacher/dev can write attendance; secretary has read-only access.
- ID card PDF generation failure: Check browser permissions and network access for external libraries; ensure CORS is configured for images.
- Portal account provisioning error: Ensure the student exists and an email is provided; verify admin caller validation.

**Section sources**
- [AttendanceTaker.jsx:283-328](file://src/pages_components/AttendanceTaker.jsx#L283-L328)
- [AttendanceTaker.jsx:166-247](file://src/pages_components/AttendanceTaker.jsx#L166-L247)
- [AttendanceTaker.jsx:542-549](file://src/pages_components/AttendanceTaker.jsx#L542-L549)
- [IdCards.jsx:216-250](file://src/pages_components/IdCards.jsx#L216-L250)
- [route.ts:8-34](file://app/api/student-accounts/route.ts#L8-L34)

## Conclusion
The student management system provides a comprehensive set of tools for school administrators:
- Efficient student enrollment with image handling and audit trails
- Flexible attendance tracking with QR and manual options
- Professional ID card generation with customizable templates and PDF export
- Integrated academic history linking attendance and results
- Secure portal account provisioning for student access

Developers can extend these features by adding new fields to the student profile, enhancing QR formats, customizing ID card templates, or integrating additional modules such as payments and messaging.

[No sources needed since this section summarizes without analyzing specific files]