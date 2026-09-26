# Introduction and Purpose

<cite>
**Referenced Files in This Document**   
- [README.md](file://README.md)
- [package.json](file://package.json)
- [app/layout.tsx](file://app/layout.tsx)
- [app/page.tsx](file://app/page.tsx)
- [src/pages_components/Home.jsx](file://src/pages_components/Home.jsx)
- [src/pages_components/StaffAccounts.jsx](file://src/pages_components/StaffAccounts.jsx)
- [src/pages_components/TermlyFees.jsx](file://src/pages_components/TermlyFees.jsx)
- [src/pages_components/CbtQuestions.jsx](file://src/pages_components/CbtQuestions.jsx)
- [src/pages_components/AttendanceTaker.jsx](file://src/pages_components/AttendanceTaker.jsx)
- [src/pages_components/NewStudent.jsx](file://src/pages_components/NewStudent.jsx)
- [src/pages_components/NewPayment.jsx](file://src/pages_components/NewPayment.jsx)
- [src/pages_components/Result.jsx](file://src/pages_components/Result.jsx)
- [src/api/platform_staff_portal_setup.sql](file://src/api/platform_staff_portal_setup.sql)
- [app/api/health/route.ts](file://app/api/health/route.ts)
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
JMI School Management System is a complete school administration platform designed to streamline educational institution operations by replacing manual record keeping, fragmented communication, and ad-hoc payment processing with a unified digital workflow. The system centralizes student records, staff accounts, attendance tracking, termly fees management, examination and CBT question handling, results processing, payments, announcements, lesson planning, and parent enquiries into one Next.js application backed by Supabase.

The platform serves four primary user groups:
- Administrators: manage staff accounts, set termly fees, oversee payments, monitor attendance, review results, configure CBT questions, and track parent enquiries.
- Teachers: take attendance, manage CBT questions, enter results, plan lessons, share notes, and communicate through the staff portal.
- Staff members: access their assigned classes and subjects, view announcements, and participate in administrative workflows.
- Students: engage with CBT exams, view results, and benefit from streamlined school services.

Traditional schools often struggle with paper-based records, inconsistent fee collection, disconnected exam processes, and slow communication between parents, teachers, and administrators. JMI addresses these challenges by providing role-based dashboards, automated audit trails, email notifications, QR-based attendance, structured termly fee sheets, integrated CBT question management, and centralized result handling.

The system’s value proposition varies by stakeholder:
- Administrators gain operational control through staff account provisioning, fee configuration, payment analytics, enquiry follow-up pipelines, and audit logs.
- Teachers save time on attendance, grading, and lesson preparation while maintaining clear class and subject assignments.
- Staff receive structured access through staff accounts and targeted portals for their responsibilities.
- Students experience smoother enrollment, transparent fee structures, reliable attendance tracking, and accessible exam and result workflows.

Modern educational technology requires secure authentication, responsive interfaces, scalable data storage, and integrations for payments, email, and document handling. JMI meets these needs using Next.js, React, Bootstrap, Supabase for authentication and database operations, charting libraries for analytics, and utilities for PDF generation, Excel export, QR scanning, and email notifications.

**Section sources**
- [app/layout.tsx:17-23](file://app/layout.ts.tsx#L17-L23)
- [app/page.tsx:3-7](file://app/page.tsx#L3-L7)
- [src/pages_components/Home.jsx:102-123](file://src/pages_components/Home.jsx#L102-L123)
- [src/pages_components/StaffAccounts.jsx:1-10](file://src/pages_components/StaffAccounts.jsx#L1-L10)
- [src/pages_components/TermlyFees.jsx:17-92](file://src/pages_components/TermlyFees.jsx#L17-L92)
- [src/pages_components/CbtQuestions.jsx:42-59](file://src/pages_components/CbtQuestions.jsx#L42-L59)
- [src/pages_components/AttendanceTaker.jsx:84-118](file://src/pages_components/AttendanceTaker.jsx#L84-L118)
- [src/pages_components/NewStudent.jsx:23-40](file://src/pages_components/NewStudent.jsx#L23-L40)
- [src/pages_components/NewPayment.jsx:23-52](file://src/pages_components/NewPayment.jsx#L23-L52)
- [src/pages_components/Result.jsx:110-157](file://src/pages_components/Result.jsx#L110-L157)
- [src/api/platform_staff_portal_setup.sql:28-39](file://src/api/platform_staff_portal_setup.sql#L28-L39)
- [app/api/health/route.ts:3-8](file://app/api/health/route.ts#L3-L8)

## Project Structure
At a high level, the project follows a Next.js App Router layout with pages under `app/` and reusable page components under `src/pages_components/`. Core functionality includes:
- Authentication and routing via Supabase helpers and Next.js navigation.
- Role-based dashboards for administrators and teachers.
- Dedicated modules for staff accounts, termly fees, CBT questions, attendance, student enrollment, payments, and results.
- Database schema definitions and setup scripts under `src/api/`.
- Utilities for authentication, date handling, subject mapping, and NLP scoring.

```mermaid
graph TB
Root["Next.js App Root<br/>app/layout.tsx"] --> HomeRoute["Root Redirect<br/>app/page.tsx"]
HomeRoute --> Login["Login Flow"]
Login --> Dashboard["Admin/Teacher Dashboard<br/>src/pages_components/Home.jsx"]
Dashboard --> Attendance["Attendance Module<br/>src/pages_components/AttendanceTaker.jsx"]
Dashboard --> Payments["Payments Module<br/>src/pages_components/NewPayment.jsx"]
Dashboard --> Results["Results Module<br/>src/pages_components/Result.jsx"]
Dashboard --> CBT["CBT Questions & Exams<br/>src/pages_components/CbtQuestions.jsx"]
Dashboard --> Fees["Termly Fees<br/>src/pages_components/TermlyFees.jsx"]
Dashboard --> Staff["Staff Accounts<br/>src/pages_components/StaffAccounts.jsx"]
Dashboard --> Students["New Student Enrollment<br/>src/pages_components/NewStudent.jsx"]
```

**Diagram sources**
- [app/layout.tsx:17-23](file://app/layout.tsx#L17-L23)
- [app/page.tsx:3-7](file://app/page.tsx#L3-L7)
- [src/pages_components/Home.jsx:102-123](file://src/pages_components/Home.jsx#L102-L123)
- [src/pages_components/AttendanceTaker.jsx:84-118](file://src/pages_components/AttendanceTaker.jsx#L84-L118)
- [src/pages_components/NewPayment.jsx:23-52](file://src/pages_components/NewPayment.jsx#L23-L52)
- [src/pages_components/Result.jsx:110-157](file://src/pages_components/Result.jsx#L110-L157)
- [src/pages_components/CbtQuestions.jsx:42-59](file://src/pages_components/CbtQuestions.jsx#L42-L59)
- [src/pages_components/TermlyFees.jsx:17-92](file://src/pages_components/TermlyFees.jsx#L17-L92)
- [src/pages_components/StaffAccounts.jsx:1-10](file://src/pages_components/StaffAccounts.jsx#L1-L10)
- [src/pages_components/NewStudent.jsx:23-40](file://src/pages_components/NewStudent.jsx#L23-L40)

**Section sources**
- [README.md:1-37](file://README.md#L1-L37)
- [package.json:1-56](file://package.json#L1-L56)
- [app/layout.tsx:17-23](file://app/layout.tsx#L17-L23)
- [app/page.tsx:3-7](file://app/page.tsx#L3-L7)

## Core Components
The system’s core components reflect its mission to modernize school administration:
- Dashboard: aggregates key metrics such as total students, staff accounts, present counts, successful payments, recent activity, and enquiry statistics. It adapts content based on whether the user is a teacher or administrator.
- Staff Accounts: enables administrators to create staff records, provision portal logins, reset passwords, manage status (active/suspended/blocked), and assign class or subject responsibilities.
- Termly Fees: provides structured fee sheets per class covering school fees, uniforms, textbooks, exercise books, and other levies; supports creation and updates.
- CBT Questions: manages objective, completion, and essay question sets with metadata like subject, class, term, duration, purpose, and images; supports import/export and audit logging.
- Attendance: supports QR scanning and manual check-in/out for students and staff, tracks daily presence, and maintains session and term context.
- New Student: handles single and bulk student enrollment with passport uploads, tokens, and email notifications.
- Payments: records selected payments per student, generates invoices, validates existing entries, and integrates receipt image storage.
- Results: allows teachers to enter scores, compute grades, preview report cards, export data, and send notifications.

These components collectively solve manual record keeping, payment processing challenges, examination management, and communication gaps by digitizing workflows, enforcing role-based access, and providing real-time dashboards and audit trails.

**Section sources**
- [src/pages_components/Home.jsx:396-451](file://src/pages_components/Home.jsx#L396-L451)
- [src/pages_components/StaffAccounts.jsx:1-10](file://src/pages_components/StaffAccounts.jsx#L1-L10)
- [src/pages_components/TermlyFees.jsx:17-92](file://src/pages_components/TermlyFees.jsx#L17-L92)
- [src/pages_components/CbtQuestions.jsx:42-59](file://src/pages_components/CbtQuestions.jsx#L42-L59)
- [src/pages_components/AttendanceTaker.jsx:84-118](file://src/pages_components/AttendanceTaker.jsx#L84-L118)
- [src/pages_components/NewStudent.jsx:23-40](file://src/pages_components/NewStudent.jsx#L23-L40)
- [src/pages_components/NewPayment.jsx:23-52](file://src/pages_components/NewPayment.jsx#L23-L52)
- [src/pages_components/Result.jsx:110-157](file://src/pages_components/Result.jsx#L110-L157)

## Architecture Overview
JMI School Management System uses a client-side heavy architecture built on Next.js and React, with Supabase providing authentication, database queries, and storage. The root layout defines site metadata and theme initialization, while the root page redirects to login. The dashboard orchestrates multiple modules that interact with Supabase tables for students, staff, attendance, payments, results, and CBT data.

```mermaid
graph TB
Client["Browser Client<br/>Next.js + React"] --> Auth["Supabase Auth"]
Client --> DB["Supabase Database"]
Client --> Storage["Supabase Storage"]
Client --> API["Next.js API Routes"]
API --> Health["Health Check<br/>app/api/health/route.ts"]
Client --> Dashboard["Dashboard<br/>Home.jsx"]
Dashboard --> Modules["Modules<br/>Attendance, Payments, Results, CBT, Fees, Staff, Students"]
Modules --> DB
Modules --> Storage
Modules --> API
```

**Diagram sources**
- [app/layout.tsx:17-23](file://app/layout.tsx#L17-L23)
- [app/page.tsx:3-7](file://app/page.tsx#L3-L7)
- [app/api/health/route.ts:3-8](file://app/api/health/route.ts#L3-L8)
- [src/pages_components/Home.jsx:102-123](file://src/pages_components/Home.jsx#L102-L123)

**Section sources**
- [app/layout.tsx:17-23](file://app/layout.tsx#L17-L23)
- [app/page.tsx:3-7](file://app/page.tsx#L3-L7)
- [app/api/health/route.ts:3-8](file://app/api/health/route.ts#L3-L8)

## Detailed Component Analysis

### Dashboard and Role-Based Access
The dashboard initializes user state, fetches teacher and admin roles, and displays different panels depending on the current user’s permissions. It shows attendance summaries, recent students, CBT results and questions, parent enquiries, and payment analytics. For teachers, it emphasizes attendance and CBT features; for administrators, it adds payments and enquiries.

```mermaid
flowchart TD
Start(["Dashboard Load"]) --> GetUser["Get Current User"]
GetUser --> FetchRoles["Fetch Teacher & Admin Roles"]
FetchRoles --> IsTeacher{"Is Teacher?"}
IsTeacher --> |Yes| ShowTeacherPanels["Show Attendance & CBT Panels"]
IsTeacher --> |No| ShowAdminPanels["Show Payments & Enquiries Panels"]
ShowTeacherPanels --> RenderStats["Render Stats & Recent Activity"]
ShowAdminPanels --> RenderStats
RenderStats --> End(["Dashboard Ready"])
```

**Diagram sources**
- [src/pages_components/Home.jsx:102-123](file://src/pages_components/Home.jsx#L102-L123)
- [src/pages_components/Home.jsx:308-312](file://src/pages_components/Home.jsx#L308-L312)
- [src/pages_components/Home.jsx:396-451](file://src/pages_components/Home.jsx#L396-L451)

**Section sources**
- [src/pages_components/Home.jsx:102-123](file://src/pages_components/Home.jsx#L102-L123)
- [src/pages_components/Home.jsx:308-312](file://src/pages_components/Home.jsx#L308-L312)
- [src/pages_components/Home.jsx:396-451](file://src/pages_components/Home.jsx#L396-L451)

### Staff Accounts Provisioning
Staff accounts are created with portal logins, temporary passwords shown once, and full lifecycle management including password resets, status changes, and class/subject assignments. The component enforces admin-only access and logs actions for auditability.

```mermaid
sequenceDiagram
participant Admin as "Administrator"
participant UI as "StaffAccounts.jsx"
participant API as "API Route"
participant DB as "Supabase"
participant Audit as "Audit Log"
Admin->>UI : Create New Staff Account
UI->>API : POST /api/staff-accounts
API->>DB : Create Auth User & Staff Record
DB-->>API : Created Staff Data
API-->>UI : Temp Password & Staff Row
UI->>Audit : Log staff_add action
UI-->>Admin : Display Temporary Password
```

**Diagram sources**
- [src/pages_components/StaffAccounts.jsx:198-242](file://src/pages_components/StaffAccounts.jsx#L198-L242)
- [src/pages_components/StaffAccounts.jsx:244-269](file://src/pages_components/StaffAccounts.jsx#L244-L269)

**Section sources**
- [src/pages_components/StaffAccounts.jsx:1-10](file://src/pages_components/StaffAccounts.jsx#L1-L10)
- [src/pages_components/StaffAccounts.jsx:198-242](file://src/pages_components/StaffAccounts.jsx#L198-L242)
- [src/pages_components/StaffAccounts.jsx:244-269](file://src/pages_components/StaffAccounts.jsx#L244-L269)

### Termly Fees Management
Termly fees are organized into grouped fields for school fees, uniforms, textbooks, exercise books, and other levies. Administrators can update existing fee sheets or create new ones, with validation and toast feedback.

```mermaid
flowchart TD
Start(["Open Termly Fees"]) --> LoadData["Load Fee Sheets"]
LoadData --> HasSheets{"Fee Sheets Exist?"}
HasSheets --> |Yes| UpdateForm["Update Existing Fee Sheet"]
HasSheets --> |No| CreateForm["Create New Fee Sheet"]
UpdateForm --> Validate["Validate Fields"]
CreateForm --> Validate
Validate --> Save["Save to jmis_classfees"]
Save --> Success["Show Success Toast"]
Success --> End(["Fees Updated"])
```

**Diagram sources**
- [src/pages_components/TermlyFees.jsx:17-92](file://src/pages_components/TermlyFees.jsx#L17-L92)
- [src/pages_components/TermlyFees.jsx:184-215](file://src/pages_components/TermlyFees.jsx#L184-L215)

**Section sources**
- [src/pages_components/TermlyFees.jsx:17-92](file://src/pages_components/TermlyFees.jsx#L17-L92)
- [src/pages_components/TermlyFees.jsx:184-215](file://src/pages_components/TermlyFees.jsx#L184-L215)

### CBT Question Management
CBT supports three session types: objective, completion, and essay. The component consolidates questions from multiple tables, supports manual entry and file upload, and provides export capabilities. It also logs actions and sends email notifications.

```mermaid
classDiagram
class CbtQuestions {
+fetchCbtQuestions()
+handleAddQuestion()
+handleDocumentUpload()
+handleSaveQuestion()
+handleEditQuestion()
+handleDeleteQuestion()
+handleExportDoc()
}
class SessionTypes {
+objective
+completion
+essay
}
class Tables {
+jmis_cbtQuestions
+jmis_cbt_completion
+jmis_cbt_essay
}
CbtQuestions --> SessionTypes : "uses"
CbtQuestions --> Tables : "reads/writes"
```

**Diagram sources**
- [src/pages_components/CbtQuestions.jsx:42-59](file://src/pages_components/CbtQuestions.jsx#L42-L59)
- [src/pages_components/CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [src/pages_components/CbtQuestions.jsx:732-755](file://src/pages_components/CbtQuestions.jsx#L732-L755)

**Section sources**
- [src/pages_components/CbtQuestions.jsx:42-59](file://src/pages_components/CbtQuestions.jsx#L42-L59)
- [src/pages_components/CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [src/pages_components/CbtQuestions.jsx:732-755](file://src/pages_components/CbtQuestions.jsx#L732-L755)

### Attendance Tracking
Attendance supports QR scanning and manual check-in/out for both students and staff. It toggles sign-in/sign-out states, records methods, and maintains daily lists. Secretary users have read-only access.

```mermaid
sequenceDiagram
participant Operator as "Operator"
participant Scanner as "QR Scanner"
participant UI as "AttendanceTaker.jsx"
participant DB as "Supabase"
participant Audit as "Audit Log"
Operator->>Scanner : Scan QR Code
Scanner-->>UI : Parsed Payload
UI->>DB : Check Existing Attendance
alt Already Inside
DB-->>UI : Sign Out Record
UI->>Audit : Log attendance_signout
else Not Present
DB-->>UI : Insert Check-In Record
UI->>Audit : Log attendance_checkin
end
UI-->>Operator : Update Today List
```

**Diagram sources**
- [src/pages_components/AttendanceTaker.jsx:166-247](file://src/pages_components/AttendanceTaker.jsx#L166-L247)
- [src/pages_components/AttendanceTaker.jsx:269-328](file://src/pages_components/AttendanceTaker.jsx#L269-L328)

**Section sources**
- [src/pages_components/AttendanceTaker.jsx:84-118](file://src/pages_components/AttendanceTaker.jsx#L84-L118)
- [src/pages_components/AttendanceTaker.jsx:166-247](file://src/pages_components/AttendanceTaker.jsx#L166-L247)
- [src/pages_components/AttendanceTaker.jsx:269-328](file://src/pages_components/AttendanceTaker.jsx#L269-L328)

### Student Enrollment
New student enrollment supports single entry and bulk upload, with passport image uploads, token assignment, and email notifications. Developer-only features include bulk upload and token fields.

```mermaid
flowchart TD
Start(["Open New Student"]) --> SingleOrBulk{"Single or Bulk?"}
SingleOrBulk --> |Single| SingleForm["Fill Name, Class, Gender, Contact"]
SingleOrBulk --> |Bulk| BulkForm["Select Images + Paste Data"]
SingleForm --> UploadPassport["Upload Passport Image"]
BulkForm --> ValidateCount{"Image Count Matches Students?"}
ValidateCount --> |Yes| ProcessBulk["Process Each Student"]
ValidateCount --> |No| Error["Show Validation Error"]
UploadPassport --> SaveStudent["Insert into jmis_student"]
ProcessBulk --> SaveStudent
SaveStudent --> Notify["Send Email Notification"]
Notify --> End(["Enrollment Complete"])
```

**Diagram sources**
- [src/pages_components/NewStudent.jsx:152-211](file://src/pages_components/NewStudent.jsx#L152-L211)
- [src/pages_components/NewStudent.jsx:285-373](file://src/pages_components/NewStudent.jsx#L285-L373)

**Section sources**
- [src/pages_components/NewStudent.jsx:23-40](file://src/pages_components/NewStudent.jsx#L23-L40)
- [src/pages_components/NewStudent.jsx:152-211](file://src/pages_components/NewStudent.jsx#L152-L211)
- [src/pages_components/NewStudent.jsx:285-373](file://src/pages_components/NewStudent.jsx#L285-L373)

### Payment Processing
Payment processing allows selecting multiple payment types, setting amounts, generating invoice numbers, validating existing entries, and storing receipt images. It integrates with audit logging and email notifications.

```mermaid
sequenceDiagram
participant Admin as "Administrator"
participant UI as "NewPayment.jsx"
participant DB as "Supabase"
participant Audit as "Audit Log"
Admin->>UI : Select Payments & Enter Amounts
UI->>DB : Check Existing Payments
alt Duplicate Found
DB-->>UI : Existing Entry
UI-->>Admin : Warn About Duplicate
else No Duplicate
DB-->>UI : Insert Payment Records
UI->>Audit : Log payment action
UI-->>Admin : Success Feedback
end
```

**Diagram sources**
- [src/pages_components/NewPayment.jsx:158-200](file://src/pages_components/NewPayment.jsx#L158-L200)

**Section sources**
- [src/pages_components/NewPayment.jsx:23-52](file://src/pages_components/NewPayment.jsx#L23-L52)
- [src/pages_components/NewPayment.jsx:158-200](file://src/pages_components/NewPayment.jsx#L158-L200)

### Results and Grading
Results handling supports entering scores, computing grades, previewing report cards, exporting data, and sending notifications. It adapts subject lists and grading logic based on class levels.

```mermaid
flowchart TD
Start(["Open Results"]) --> LoadSubjects["Load Subjects by Class"]
LoadSubjects --> EnterScores["Enter Scores & Psychomotor/Affective Domains"]
EnterScores --> ComputeGrades["Compute Grades & Remarks"]
ComputeGrades --> Preview["Preview Report Card"]
Preview --> Export["Export to Excel/PDF"]
Export --> Notify["Send Email Notification"]
Notify --> End(["Results Complete"])
```

**Diagram sources**
- [src/pages_components/Result.jsx:110-157](file://src/pages_components/Result.jsx#L110-L157)
- [src/pages_components/Result.jsx:72-107](file://src/pages_components/Result.jsx#L72-L107)

**Section sources**
- [src/pages_components/Result.jsx:110-157](file://src/pages_components/Result.jsx#L110-L157)
- [src/pages_components/Result.jsx:72-107](file://src/pages_components/Result.jsx#L72-L107)

## Dependency Analysis
The system depends on several external libraries and internal utilities:
- Next.js and React for the frontend framework and component model.
- Supabase for authentication, database queries, and storage.
- Bootstrap and React-Bootstrap for UI components.
- Chart.js and react-chartjs-2 for analytics visualization.
- html5-qrcode for QR scanning.
- xlsx for Excel export.
- nodemailer and @emailjs/browser for email notifications.
- Internal utilities for authentication, date handling, subject mapping, and NLP scoring.

```mermaid
graph TB
Framework["Next.js + React"] --> UI["Bootstrap + React-Bootstrap"]
Framework --> Charts["Chart.js + react-chartjs-2"]
Framework --> QR["html5-qrcode"]
Framework --> Excel["xlsx"]
Framework --> Email["@emailjs/browser + nodemailer"]
Framework --> Supabase["Supabase JS Client"]
Supabase --> DB["Database Tables"]
Supabase --> Storage["File Storage"]
```

**Diagram sources**
- [package.json:15-41](file://package.json#L15-L41)

**Section sources**
- [package.json:15-41](file://package.json#L15-L41)

## Performance Considerations
- Use count-only queries where possible to reduce payload size, as seen in attendance stats and enquiry counts.
- Parallelize independent data fetching using Promise.all to improve initial load performance.
- Debounce duplicate QR scans to prevent redundant database writes.
- Limit list sizes with pagination or limits in recent activity panels.
- Avoid unnecessary re-renders by memoizing filtered lists and computed values.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Authentication failures: verify Supabase credentials and ensure users exist in auth tables.
- Missing tables: some features depend on SQL setup scripts; run required migrations before accessing related modules.
- Camera unavailable: QR scanner requires HTTPS on mobile devices; fall back to manual check-in.
- Email notifications disabled: email functionality may be commented out for deployment environments; check service configuration.
- Permission errors: ensure users have appropriate roles in admin/teacher/dev auth tables.

**Section sources**
- [src/pages_components/AttendanceTaker.jsx:269-328](file://src/pages_components/AttendanceTaker.jsx#L269-L328)
- [src/pages_components/CbtQuestions.jsx:38-40](file://src/pages_components/CbtQuestions.jsx#L38-L40)
- [src/pages_components/Result.jsx:45-66](file://src/pages_components/Result.jsx#L45-L66)

## Conclusion
JMI School Management System provides a comprehensive, role-aware platform that modernizes school administration by digitizing core workflows. It addresses manual record keeping, payment processing challenges, examination management, and communication gaps through integrated modules for staff accounts, termly fees, CBT questions, attendance, student enrollment, payments, and results. The system’s architecture leverages Next.js, React, and Supabase to deliver a responsive, scalable, and auditable solution tailored for administrators, teachers, staff members, and students.

[No sources needed since this section summarizes without analyzing specific files]