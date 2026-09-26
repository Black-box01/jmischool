# Key Features Summary

<cite>
**Referenced Files in This Document**
- [FullStudent.jsx](file://src/pages_components/FullStudent.jsx)
- [StaffAccounts.jsx](file://src/pages_components/StaffAccounts.jsx)
- [TermlyFees.jsx](file://src/pages_components/TermlyFees.jsx)
- [FullPayment.jsx](file://src/pages_components/FullPayment.jsx)
- [Receipt.jsx](file://src/pages_components/Receipt.jsx)
- [CbtQuestions.jsx](file://src/pages_components/CbtQuestions.jsx)
- [CompletionExam.jsx](file://src/pages_components/CompletionExam.jsx)
- [EssayExam.jsx](file://src/pages_components/EssayExam.jsx)
- [AdminLessonPlans.jsx](file://src/components/AdminLessonPlans.jsx)
- [AuditLogs.jsx](file://src/pages_components/AuditLogs.jsx)
- [emailNotificationService.js](file://src/api/emailNotificationService.js)
- [platform_staff_portal_setup.sql](file://src/api/platform_staff_portal_setup.sql)
- [platform_attendance_rls_fix.sql](file://src/api/platform_attendance_rls_fix.sql)
- [AttendanceTaker.jsx](file://src/pages_components/AttendanceTaker.jsx)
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

## Introduction
This section summarizes the system’s key capabilities for schools: student lifecycle management, staff administration, financial management, computer-based testing (CBT), lesson plan management, and communication tools. It also highlights advanced features such as audit logging, data export/import, and email notifications. The goal is to help decision-makers understand daily operational benefits while establishing a foundation for detailed feature documentation.

## Project Structure
The application is organized around Next.js pages and reusable components that implement each feature area. Data operations use Supabase (database and storage), with server-side API routes for secure actions like staff account provisioning and email delivery. SQL migrations define tables and policies for attendance, staff portal access, and CBT structures.

```mermaid
graph TB
subgraph "Frontend Pages"
FS["FullStudent.jsx"]
SA["StaffAccounts.jsx"]
TF["TermlyFees.jsx"]
FP["FullPayment.jsx"]
RC["Receipt.jsx"]
CBTQ["CbtQuestions.jsx"]
CE["CompletionExam.jsx"]
EE["EssayExam.jsx"]
ALP["AdminLessonPlans.jsx"]
AUD["AuditLogs.jsx"]
end
subgraph "Services & APIs"
ENS["emailNotificationService.js"]
ATT["AttendanceTaker.jsx"]
end
subgraph "Database & Storage"
DB["Supabase Tables"]
STG["Supabase Storage"]
end
FS --> DB
SA --> DB
TF --> DB
FP --> DB
RC --> STG
CBTQ --> DB
CE --> DB
EE --> DB
ALP --> DB
AUD --> DB
ENS --> DB
ATT --> DB
```

**Diagram sources**
- [FullStudent.jsx:1-10](file://src/pages_components/FullStudent.jsx#L1-L10)
- [StaffAccounts.jsx:1-10](file://src/pages_components/StaffAccounts.jsx#L1-L10)
- [TermlyFees.jsx:1-15](file://src/pages_components/TermlyFees.jsx#L1-L15)
- [FullPayment.jsx:1-25](file://src/pages_components/FullPayment.jsx#L1-L25)
- [Receipt.jsx:1-25](file://src/pages_components/Receipt.jsx#L1-L25)
- [CbtQuestions.jsx:1-15](file://src/pages_components/CbtQuestions.jsx#L1-L15)
- [CompletionExam.jsx:1-15](file://src/pages_components/CompletionExam.jsx#L1-L15)
- [EssayExam.jsx:1-15](file://src/pages_components/EssayExam.jsx#L1-L15)
- [AdminLessonPlans.jsx:1-15](file://src/components/AdminLessonPlans.jsx#L1-L15)
- [AuditLogs.jsx:1-15](file://src/pages_components/AuditLogs.jsx#L1-L15)
- [emailNotificationService.js:1-20](file://src/api/emailNotificationService.js#L1-L20)
- [AttendanceTaker.jsx:774-882](file://src/pages_components/AttendanceTaker.jsx#L774-L882)

**Section sources**
- [FullStudent.jsx:1-10](file://src/pages_components/FullStudent.jsx#L1-L10)
- [StaffAccounts.jsx:1-10](file://src/pages_components/StaffAccounts.jsx#L1-L10)
- [TermlyFees.jsx:1-15](file://src/pages_components/TermlyFees.jsx#L1-L15)
- [FullPayment.jsx:1-25](file://src/pages_components/FullPayment.jsx#L1-L25)
- [Receipt.jsx:1-25](file://src/pages_components/Receipt.jsx#L1-L25)
- [CbtQuestions.jsx:1-15](file://src/pages_components/CbtQuestions.jsx#L1-L15)
- [CompletionExam.jsx:1-15](file://src/pages_components/CompletionExam.jsx#L1-L15)
- [EssayExam.jsx:1-15](file://src/pages_components/EssayExam.jsx#L1-L15)
- [AdminLessonPlans.jsx:1-15](file://src/components/AdminLessonPlans.jsx#L1-L15)
- [AuditLogs.jsx:1-15](file://src/pages_components/AuditLogs.jsx#L1-L15)
- [emailNotificationService.js:1-20](file://src/api/emailNotificationService.js#L1-L20)
- [AttendanceTaker.jsx:774-882](file://src/pages_components/AttendanceTaker.jsx#L774-L882)

## Core Components
- Student lifecycle management: enrollment, profile updates, passport photos, result tokens, and export to Excel.
- Staff administration: staff accounts creation, role/assignment management, status control, and password resets.
- Financial management: termly fees configuration, payment recording, receipt upload/view/print, and export.
- Computer-based testing (CBT): objective, completion, and essay sessions; question authoring; NLP scoring; auto-save; results persistence; email notifications.
- Lesson plan management: submission, review workflow, filtering, preview/print.
- Communication tools: email notifications for key events (student edits/deletions, payments, CBT activities).

**Section sources**
- [FullStudent.jsx:267-355](file://src/pages_components/FullStudent.jsx#L267-L355)
- [StaffAccounts.jsx:198-242](file://src/pages_components/StaffAccounts.jsx#L198-L242)
- [TermlyFees.jsx:184-215](file://src/pages_components/TermlyFees.jsx#L184-L215)
- [FullPayment.jsx:188-195](file://src/pages_components/FullPayment.jsx#L188-L195)
- [Receipt.jsx:197-218](file://src/pages_components/Receipt.jsx#L197-L218)
- [CbtQuestions.jsx:732-780](file://src/pages_components/CbtQuestions.jsx#L732-L780)
- [CompletionExam.jsx:149-204](file://src/pages_components/CompletionExam.jsx#L149-L204)
- [EssayExam.jsx:134-189](file://src/pages_components/EssayExam.jsx#L134-L189)
- [AdminLessonPlans.jsx:37-52](file://src/components/AdminLessonPlans.jsx#L37-L52)
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)

## Architecture Overview
High-level flow across major features:
- Admins manage students, staff, fees, payments, and lesson plans via dedicated pages.
- CBT workflows support question authoring and student exam taking with local auto-save and server-side result storage.
- Email notifications are sent through a centralized service using configured recipients.
- Audit logs capture critical actions for compliance and troubleshooting.

```mermaid
sequenceDiagram
participant Admin as "Admin"
participant UI as "Pages (e.g., FullStudent, StaffAccounts)"
participant DB as "Supabase"
participant Mail as "Email Service"
participant Log as "Audit Logs"
Admin->>UI : Create/Update records
UI->>DB : Persist changes
DB-->>UI : Success
UI->>Mail : Send notification (optional)
UI->>Log : Record action
Mail-->>Admin : Email delivered
```

**Diagram sources**
- [FullStudent.jsx:304-338](file://src/pages_components/FullStudent.jsx#L304-L338)
- [StaffAccounts.jsx:215-233](file://src/pages_components/StaffAccounts.jsx#L215-L233)
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)
- [AuditLogs.jsx:57-84](file://src/pages_components/AuditLogs.jsx#L57-L84)

## Detailed Component Analysis

### Student Lifecycle Management
- Enrollment and profiles: create/edit student records, update class/gender/contact, manage passport photos via camera or file upload, and store result tokens.
- Export: admins can export student lists to Excel for reporting.
- Notifications: on edit/delete, emails are sent to configured recipients.
- Audit trail: every significant change is logged with actor details and context.

Practical example: A bursar adds a new student, uploads their passport photo, sets term tokens, and exports the updated roster at month-end.

**Section sources**
- [FullStudent.jsx:114-146](file://src/pages_components/FullStudent.jsx#L114-L146)
- [FullStudent.jsx:258-338](file://src/pages_components/FullStudent.jsx#L258-L338)
- [FullStudent.jsx:430-435](file://src/pages_components/FullStudent.jsx#L430-L435)

### Staff Administration
- Account provisioning: create staff accounts with portal logins, generate temporary passwords shown once, and manage status (active/suspended/blocked).
- Role assignment: assign class teacher or subject teacher roles per academic session.
- Security: only admins/devs can access staff account management; server-side checks enforce restrictions.
- Audit trail: all staff account actions are logged.

Practical example: An HR admin creates a new teacher account, assigns them to JSS1 as class teacher, and shares the one-time password securely.

```mermaid
flowchart TD
Start(["Create Staff Account"]) --> Validate["Validate name and email"]
Validate --> CreateAccount["Create staff record + auth user"]
CreateAccount --> ShowPassword["Show one-time password"]
ShowPassword --> AssignRoles["Assign class/subject roles"]
AssignRoles --> LogAction["Log action to audit"]
LogAction --> End(["Done"])
```

**Diagram sources**
- [StaffAccounts.jsx:198-242](file://src/pages_components/StaffAccounts.jsx#L198-L242)
- [StaffAccounts.jsx:288-321](file://src/pages_components/StaffAccounts.jsx#L288-L321)

**Section sources**
- [StaffAccounts.jsx:198-242](file://src/pages_components/StaffAccounts.jsx#L198-L242)
- [StaffAccounts.jsx:288-321](file://src/pages_components/StaffAccounts.jsx#L288-L321)
- [platform_staff_portal_setup.sql:28-39](file://src/api/platform_staff_portal_setup.sql#L28-L39)

### Financial Management
- Termly fees: configure school fees, uniforms, textbooks, exercise books, and other levies per class; bulk update fee sheets.
- Payments: record payments, search/filter by name/class/description/term, edit/delete records, and export to Excel.
- Receipts: upload, view, download receipts; print formatted receipts; link receipts to payments.
- Notifications: deletion or modification events can trigger email alerts.

Practical example: During fee collection week, the bursar records payments, prints receipts for parents, and exports the day’s transactions.

**Section sources**
- [TermlyFees.jsx:184-215](file://src/pages_components/TermlyFees.jsx#L184-L215)
- [FullPayment.jsx:188-195](file://src/pages_components/FullPayment.jsx#L188-L195)
- [FullPayment.jsx:197-265](file://src/pages_components/FullPayment.jsx#L197-L265)
- [Receipt.jsx:197-218](file://src/pages_components/Receipt.jsx#L197-L218)

### Computer-Based Testing (CBT)
- Question authoring: create objective, completion, and essay question sets; import from JSON/DOCX; archive old sets; filter by subject/class/term/purpose/session type.
- Exam taking: students take timed exams with auto-save to local storage; unlock via admin password; submit to evaluate scores.
- Scoring: NLP-based evaluation for completion and essay answers; keyword matching and word count enforcement; detailed feedback.
- Results: persisted to database; practice mode avoids saving; email notifications sent to administrators with detailed breakdowns.

Practical example: A teacher uploads a completion exam template, runs it during class, and receives an automated email summary with per-question feedback.

```mermaid
sequenceDiagram
participant Teacher as "Teacher"
participant Author as "CbtQuestions.jsx"
participant DB as "Supabase"
participant Student as "CompletionExam/EssayExam"
participant NLP as "NLP Scorer"
participant Mail as "Email Service"
Teacher->>Author : Upload/Save questions
Author->>DB : Store question set
Student->>DB : Fetch questions for class/subject
Student->>NLP : Evaluate answers
NLP-->>Student : Scores + feedback
Student->>DB : Save results (non-practice)
Student->>Mail : Send result email
```

**Diagram sources**
- [CbtQuestions.jsx:732-780](file://src/pages_components/CbtQuestions.jsx#L732-L780)
- [CompletionExam.jsx:149-204](file://src/pages_components/CompletionExam.jsx#L149-L204)
- [EssayExam.jsx:134-189](file://src/pages_components/EssayExam.jsx#L134-L189)
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)

**Section sources**
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [CbtQuestions.jsx:732-780](file://src/pages_components/CbtQuestions.jsx#L732-L780)
- [CompletionExam.jsx:149-204](file://src/pages_components/CompletionExam.jsx#L149-L204)
- [EssayExam.jsx:134-189](file://src/pages_components/EssayExam.jsx#L134-L189)

### Lesson Plan Management
- Submission and review: teachers submit plans; admins filter by class/status; approve, mark revision, or keep pending; preview and print in school format.
- Workflow: supports multiple statuses and reviewer tracking.

Practical example: Academic office reviews weekly plans, marks those needing revision, and prints approved plans for inspection.

**Section sources**
- [AdminLessonPlans.jsx:37-52](file://src/components/AdminLessonPlans.jsx#L37-L52)
- [AdminLessonPlans.jsx:56-64](file://src/components/AdminLessonPlans.jsx#L56-L64)
- [AdminLessonPlans.jsx:140-152](file://src/components/AdminLessonPlans.jsx#L140-L152)

### Attendance Tracking
- Student and staff attendance: sign-in/out toggles, row-level security policies for read/write/update, and staff directory integration for adding/managing staff within the attendance taker.

Practical example: Teachers mark daily attendance; admins monitor staff attendance and manage staff records directly from the same interface.

**Section sources**
- [platform_attendance_rls_fix.sql:22-55](file://src/api/platform_attendance_rls_fix.sql#L22-L55)
- [AttendanceTaker.jsx:774-882](file://src/pages_components/AttendanceTaker.jsx#L774-L882)

### Advanced Features

#### Audit Logging
- Centralized audit logs page with filters (by person, action, table, date range) and drill-down into staff activity.
- Every critical action (student edit/delete, staff account changes, CBT question changes) is recorded with actor, target table, and details.

Practical example: An auditor filters logs by a specific staff member to review all changes made last week.

**Section sources**
- [AuditLogs.jsx:57-84](file://src/pages_components/AuditLogs.jsx#L57-L84)
- [AuditLogs.jsx:132-175](file://src/pages_components/AuditLogs.jsx#L132-L175)

#### Data Export/Import
- Export student rosters and payment records to Excel for offline analysis.
- Import CBT questions via JSON or DOCX templates to streamline question authoring.

Practical example: Finance team exports monthly payments to reconcile with bank statements; teachers import batched questions for upcoming tests.

**Section sources**
- [FullStudent.jsx:430-435](file://src/pages_components/FullStudent.jsx#L430-L435)
- [FullPayment.jsx:188-195](file://src/pages_components/FullPayment.jsx#L188-L195)
- [CbtQuestions.jsx:333-512](file://src/pages_components/CbtQuestions.jsx#L333-L512)

#### Email Notifications
- Centralized email service retrieves recipients from settings and sends notifications for key events (student updates/deletions, payments, CBT activities).
- Supports additional emails and configurable recipients.

Practical example: After a student’s information is updated or a CBT session completes, administrators receive detailed summaries automatically.

**Section sources**
- [emailNotificationService.js:24-56](file://src/api/emailNotificationService.js#L24-L56)
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)
- [FullStudent.jsx:304-338](file://src/pages_components/FullStudent.jsx#L304-L338)
- [FullPayment.jsx:135-147](file://src/pages_components/FullPayment.jsx#L135-L147)
- [CompletionExam.jsx:257-309](file://src/pages_components/CompletionExam.jsx#L257-L309)
- [EssayExam.jsx:231-282](file://src/pages_components/EssayExam.jsx#L231-L282)

## Dependency Analysis
Key dependencies and relationships:
- Frontend pages depend on Supabase client for data and storage.
- Email notifications rely on a shared service and server-side API route.
- Staff portal access and attendance policies are enforced via SQL-defined Row Level Security.
- CBT flows integrate NLP scoring utilities and local storage for resilience.

```mermaid
graph LR
FS["FullStudent.jsx"] --> SUP["Supabase Client"]
SA["StaffAccounts.jsx"] --> SUP
TF["TermlyFees.jsx"] --> SUP
FP["FullPayment.jsx"] --> SUP
RC["Receipt.jsx"] --> SUP
CBTQ["CbtQuestions.jsx"] --> SUP
CE["CompletionExam.jsx"] --> SUP
EE["EssayExam.jsx"] --> SUP
ALP["AdminLessonPlans.jsx"] --> SUP
AUD["AuditLogs.jsx"] --> SUP
ENS["emailNotificationService.js"] --> API["/api/send-email"]
CE --> NLP["nlpScorer"]
EE --> NLP
```

**Diagram sources**
- [FullStudent.jsx:1-10](file://src/pages_components/FullStudent.jsx#L1-L10)
- [StaffAccounts.jsx:1-10](file://src/pages_components/StaffAccounts.jsx#L1-L10)
- [TermlyFees.jsx:1-15](file://src/pages_components/TermlyFees.jsx#L1-L15)
- [FullPayment.jsx:1-25](file://src/pages_components/FullPayment.jsx#L1-L25)
- [Receipt.jsx:1-25](file://src/pages_components/Receipt.jsx#L1-L25)
- [CbtQuestions.jsx:1-15](file://src/pages_components/CbtQuestions.jsx#L1-L15)
- [CompletionExam.jsx:1-15](file://src/pages_components/CompletionExam.jsx#L1-L15)
- [EssayExam.jsx:1-15](file://src/pages_components/EssayExam.jsx#L1-L15)
- [AdminLessonPlans.jsx:1-15](file://src/components/AdminLessonPlans.jsx#L1-L15)
- [AuditLogs.jsx:1-15](file://src/pages_components/AuditLogs.jsx#L1-L15)
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)

**Section sources**
- [platform_attendance_rls_fix.sql:22-55](file://src/api/platform_attendance_rls_fix.sql#L22-L55)
- [platform_staff_portal_setup.sql:28-39](file://src/api/platform_staff_portal_setup.sql#L28-L39)

## Performance Considerations
- Parallel data fetching reduces load times on dashboard-style pages.
- LocalStorage auto-save improves resilience for CBT exams during connectivity issues.
- Filtering and pagination in audit logs prevent heavy queries.
- Export functions operate client-side for speed and convenience.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Email delivery: verify recipients configured in settings; check API response and logs for send-email endpoint errors.
- CBT results not saved: ensure purpose is not set to practice; confirm database write succeeded; review local storage state.
- Staff portal access: confirm Row Level Security policies are enabled and staff status is active.
- Audit logs empty: confirm actions are being logged and filters are not too restrictive.

**Section sources**
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)
- [CompletionExam.jsx:183-204](file://src/pages_components/CompletionExam.jsx#L183-L204)
- [platform_attendance_rls_fix.sql:22-55](file://src/api/platform_attendance_rls_fix.sql#L22-L55)
- [AuditLogs.jsx:57-84](file://src/pages_components/AuditLogs.jsx#L57-L84)

## Conclusion
The system provides a comprehensive suite for school operations: managing students and staff, handling finances, delivering robust CBT experiences, overseeing lesson plans, and communicating effectively. Advanced capabilities like audit logging, data export/import, and email notifications enhance accountability and efficiency. These features enable schools to streamline daily tasks, maintain accurate records, and focus on teaching and learning outcomes.

[No sources needed since this section summarizes without analyzing specific files]