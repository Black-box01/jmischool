# Midterm Results Models

<cite>
**Referenced Files in This Document**
- [midterm_results_schema_update.sql](file://src/api/midterm_results_schema_update.sql)
- [midterm_results_add_columns.sql](file://src/api/midterm_results_add_columns.sql)
- [midterm_results_drop_columns.sql](file://src/api/midterm_results_drop_columns.sql)
- [page.jsx (Midterm Result Entry)](file://app/midterm_result/page.jsx)
- [page.jsx (Midterm Result Card Page)](file://app/midterm_resultcard/page.jsx)
- [Result.jsx](file://src/pages_components/Result.jsx)
- [MidtermResultCardComponent.tsx](file://src/pages_components/MidtermResultCardComponent.tsx)
- [subjectUtils.js](file://src/utils/subjectUtils.js)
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
This document describes the midterm results data model and its integration with the academic system. It covers:
- The midterm result structure stored in the jmis_result table
- Schema evolution through migrations (add, update, drop)
- Score mapping mechanisms for midterm vs full-term results
- Grade calculation algorithms for midterm and overall performance
- How midterm results relate to student records and other tables
- Example calculations and reporting queries

The goal is to provide a clear, code-backed reference for developers and administrators working with midterm results.

## Project Structure
Midterm results are implemented across UI routes, React components, utilities, and SQL migration scripts:
- Routes expose midterm entry and viewing pages
- The main result entry logic lives in a shared component that supports both midterm and full-term modes
- A dedicated card component renders midterm result cards
- Utilities normalize subject names and define school-specific subject sets
- SQL scripts evolve the database schema for midterm fields

```mermaid
graph TB
subgraph "Frontend"
MR_Entry["app/midterm_result/page.jsx"]
MR_CardPage["app/midterm_resultcard/page.jsx"]
ResultComp["src/pages_components/Result.jsx"]
MRCardComp["src/pages_components/MidtermResultCardComponent.tsx"]
Utils["src/utils/subjectUtils.js"]
end
subgraph "Database"
JmisResult["jmis_result"]
JmisStudent["jmis_student"]
JmisSettings["jmis_settings"]
JmisAttendance["jmis_attendance"]
end
MR_Entry --> ResultComp
MR_CardPage --> MRCardComp
ResultComp --> Utils
ResultComp --> JmisResult
ResultComp --> JmisStudent
ResultComp --> JmisSettings
ResultComp --> JmisAttendance
MRCardComp --> JmisResult
MRCardComp --> JmisStudent
MRCardComp --> JmisSettings
```

**Diagram sources**
- [page.jsx (Midterm Result Entry):1-26](file://app/midterm_result/page.jsx#L1-L26)
- [page.jsx (Midterm Result Card Page):1-24](file://app/midterm_resultcard/page.jsx#L1-L24)
- [Result.jsx:1-120](file://src/pages_components/Result.jsx#L1-L120)
- [MidtermResultCardComponent.tsx:1-120](file://src/pages_components/MidtermResultCardComponent.tsx#L1-L120)
- [subjectUtils.js:1-60](file://src/utils/subjectUtils.js#L1-L60)

**Section sources**
- [page.jsx (Midterm Result Entry):1-26](file://app/midterm_result/page.jsx#L1-L26)
- [page.jsx (Midterm Result Card Page):1-24](file://app/midterm_resultcard/page.jsx#L1-L24)
- [Result.jsx:1-120](file://src/pages_components/Result.jsx#L1-L120)
- [MidtermResultCardComponent.tsx:1-120](file://src/pages_components/MidtermResultCardComponent.tsx#L1-L120)
- [subjectUtils.js:1-60](file://src/utils/subjectUtils.js#L1-L60)

## Core Components
- Midterm entry route delegates to the shared Result component with purpose set to midterm.
- Midterm result card page renders a specialized card component for displaying midterm results.
- The shared Result component handles:
  - Fetching students, settings, attendance
  - Loading existing results from jmis_result
  - Calculating midterm scores, grades, and overall totals
  - Persisting midterm or full-term results
- MidtermResultCardComponent displays midterm results, including per-subject scores and overall metrics.
- subjectUtils provides subject normalization, abbreviations, and class-based subject lists.

Key responsibilities:
- Data loading and validation
- Score mapping between midterm and full-term formats
- Grading algorithms for midterm and overall
- Export and audit logging

**Section sources**
- [page.jsx (Midterm Result Entry):1-26](file://app/midterm_result/page.jsx#L1-L26)
- [page.jsx (Midterm Result Card Page):1-24](file://app/midterm_resultcard/page.jsx#L1-L24)
- [Result.jsx:1030-1229](file://src/pages_components/Result.jsx#L1030-L1229)
- [MidtermResultCardComponent.tsx:138-176](file://src/pages_components/MidtermResultCardComponent.tsx#L138-L176)
- [subjectUtils.js:103-185](file://src/utils/subjectUtils.js#L103-L185)

## Architecture Overview
The midterm results flow integrates UI, business logic, and database layers:

```mermaid
sequenceDiagram
participant Teacher as "Teacher UI"
participant Route as "Midterm Entry Route"
participant Comp as "Result.jsx"
participant DB as "Supabase (jmis_result)"
participant StudentDB as "Supabase (jmis_student)"
participant SettingsDB as "Supabase (jmis_settings)"
participant AttendanceDB as "Supabase (jmis_attendance)"
Teacher->>Route : Open midterm entry
Route->>Comp : Render with purpose='midterm'
Comp->>StudentDB : Load students (name, class, id)
Comp->>SettingsDB : Load session, term, schoolOpened
Comp->>AttendanceDB : Load attendance for selected term
Comp->>DB : Load existing result by studentId/class
Comp->>Comp : Normalize subjects, compute midterm grade
Comp->>DB : Insert or update midterm result
Comp-->>Teacher : Success feedback and preview
```

**Diagram sources**
- [page.jsx (Midterm Result Entry):1-26](file://app/midterm_result/page.jsx#L1-L26)
- [Result.jsx:316-413](file://src/pages_components/Result.jsx#L316-L413)
- [Result.jsx:569-667](file://src/pages_components/Result.jsx#L569-L667)
- [Result.jsx:1184-1331](file://src/pages_components/Result.jsx#L1184-L1331)

## Detailed Component Analysis

### Database Schema: jmis_result and Midterm Columns
The midterm feature extends jmis_result with JSONB columns for each term’s midterm subjects and overall objects. Migrations add, index, and backfill these fields; a separate script drops them if needed.

Columns added:
- Per-term midterm subject arrays:
  - term1midtermsubjects
  - term2midtermsubjects
  - term3midtermsubjects
- Per-term midterm overall objects:
  - overall1midterm
  - overall2midterm
  - overall3midterm

Indexes:
- GIN indexes on each term’s midterm subjects array for efficient querying.

Migration scripts:
- Add/update midterm columns and indexes
- Backfill defaults for existing rows
- Drop obsolete midterm columns and indexes

```mermaid
erDiagram
JMIS_RESULT {
uuid id PK
int student_id
string student_name
string student_class
jsonb term1_subjects
jsonb term2_subjects
jsonb term3_subjects
jsonb overall1st
jsonb overall2nd
jsonb overall3rd
jsonb term1_midterm_subjects
jsonb term2_midterm_subjects
jsonb term3_midterm_subjects
jsonb overall1_midterm
jsonb overall2_midterm
jsonb overall3_midterm
string token
}
JMIS_STUDENT {
uuid id PK
string name
string class
string token
}
JMIS_SETTINGS {
int id PK
string session
string term
int school_opened
}
JMIS_ATTENDANCE {
uuid id PK
string student_name
string class
date date
string term
}
JMIS_RESULT ||--|| JMIS_STUDENT : "student_id -> id"
JMIS_RESULT ||--o{ JMIS_ATTENDANCE : "by student_name + term"
JMIS_RESULT ||--|| JMIS_SETTINGS : "term context"
```

**Diagram sources**
- [midterm_results_add_columns.sql:5-14](file://src/api/midterm_results_add_columns.sql#L5-L14)
- [midterm_results_schema_update.sql:19-23](file://src/api/midterm_results_schema_update.sql#L19-L23)
- [midterm_results_drop_columns.sql:10-16](file://src/api/midterm_results_drop_columns.sql#L10-L16)

**Section sources**
- [midterm_results_add_columns.sql:1-41](file://src/api/midterm_results_add_columns.sql#L1-L41)
- [midterm_results_schema_update.sql:1-38](file://src/api/midterm_results_schema_update.sql#L1-L38)
- [midterm_results_drop_columns.sql:1-24](file://src/api/midterm_results_drop_columns.sql#L1-L24)

### Score Mapping Mechanisms
Midterm results use a simplified scoring model compared to full-term results:
- Full-term: test + project + examination = total; grade computed via determineGrade
- Midterm: single midtermScore mapped into the same subject record structure:
  - test field stores midtermScore for compatibility
  - project and examination are set to zero
  - total equals midtermScore
  - grade computed via calculateMidtermGrade

This mapping ensures consistent storage and rendering while supporting distinct grading thresholds for midterm.

```mermaid
flowchart TD
Start(["Start Upload"]) --> CheckPurpose{"Purpose == 'midterm'?"}
CheckPurpose --> |Yes| MapMidterm["Map midtermScore to test<br/>Set project=0, examination=0<br/>total = midtermScore"]
CheckPurpose --> |No| MapFullTerm["Compute total = test + project + examination"]
MapMidterm --> GradeMidterm["calculateMidtermGrade(midtermScore)"]
MapFullTerm --> GradeFullTerm["determineGrade(total)"]
GradeMidterm --> SaveRecord["Persist to jmis_result"]
GradeFullTerm --> SaveRecord
```

**Diagram sources**
- [Result.jsx:1218-1261](file://src/pages_components/Result.jsx#L1218-L1261)
- [Result.jsx:1046-1056](file://src/pages_components/Result.jsx#L1046-L1056)
- [Result.jsx:1034-1044](file://src/pages_components/Result.jsx#L1034-L1044)

**Section sources**
- [Result.jsx:1218-1261](file://src/pages_components/Result.jsx#L1218-L1261)
- [Result.jsx:1034-1056](file://src/pages_components/Result.jsx#L1034-L1056)

### Grade Calculation Algorithms
- Full-term overall grade:
  - Compute average across subjects using determineGrade thresholds
- Midterm overall grade:
  - Compute average across subjects using calculateMidtermGrade thresholds
- Subject-level remarks:
  - Predefined remarks based on grade; custom remarks supported

Thresholds:
- Full-term determineGrade:
  - A+: >= 96
  - A: >= 86
  - B+: >= 80
  - B: >= 70
  - C+: >= 66
  - C: >= 56
  - D: >= 46
  - E: < 46
- Midterm calculateMidtermGrade:
  - A+: >= 29
  - A: >= 26
  - B+: >= 24
  - B: >= 21
  - C+: >= 20
  - C: >= 17
  - D: >= 14
  - E: < 14

```mermaid
flowchart TD
A["Input: subject scores"] --> B["Compute average across subjects"]
B --> C{"Purpose == 'midterm'?"}
C --> |Yes| D["calculateMidtermGrade(average)"]
C --> |No| E["determineGrade(average)"]
D --> F["Overall grade"]
E --> F
```

**Diagram sources**
- [Result.jsx:1058-1076](file://src/pages_components/Result.jsx#L1058-L1076)
- [Result.jsx:1034-1056](file://src/pages_components/Result.jsx#L1034-L1056)

**Section sources**
- [Result.jsx:1058-1076](file://src/pages_components/Result.jsx#L1058-L1076)
- [Result.jsx:1034-1056](file://src/pages_components/Result.jsx#L1034-L1056)

### Integration with Broader Academic System
- Student records:
  - jmis_student provides student identity, class, and token used for result access
- Settings:
  - jmis_settings defines session, current term, and school opening days
- Attendance:
  - jmis_attendance feeds days present/absent prefill for the active term
- Result card:
  - MidtermResultCardComponent reads term subjects and overall metrics to render printable reports

```mermaid
graph LR
Students["jmis_student"] --> Results["jmis_result"]
Settings["jmis_settings"] --> Results
Attendance["jmis_attendance"] --> Results
Results --> Cards["MidtermResultCardComponent"]
```

**Diagram sources**
- [Result.jsx:316-413](file://src/pages_components/Result.jsx#L316-L413)
- [MidtermResultCardComponent.tsx:197-310](file://src/pages_components/MidtermResultCardComponent.tsx#L197-L310)

**Section sources**
- [Result.jsx:316-413](file://src/pages_components/Result.jsx#L316-L413)
- [MidtermResultCardComponent.tsx:197-310](file://src/pages_components/MidtermResultCardComponent.tsx#L197-L310)

### Evolution of the Schema Through Migrations
- Addition:
  - Adds midterm subject arrays and overall objects per term
  - Creates GIN indexes for performance
  - Backfills defaults for existing rows
- Update:
  - Uses dynamic table detection to apply changes safely
- Deletion:
  - Drops indexes and columns cleanly

Rationale:
- Separate midterm storage avoids overwriting full-term data
- JSONB allows flexible structures for subjects and overall metrics
- Indexes optimize queries on midterm subject arrays

**Section sources**
- [midterm_results_add_columns.sql:1-41](file://src/api/midterm_results_add_columns.sql#L1-L41)
- [midterm_results_schema_update.sql:1-38](file://src/api/midterm_results_schema_update.sql#L1-L38)
- [midterm_results_drop_columns.sql:1-24](file://src/api/midterm_results_drop_columns.sql#L1-L24)

### Examples of Result Calculations and Reporting Queries

Example calculations:
- Midterm subject record:
  - midtermScore = 28
  - test = 28 (mapped), project = 0, examination = 0
  - total = 28
  - grade = A (per calculateMidtermGrade thresholds)
- Full-term subject record:
  - test = 20, project = 8, examination = 25
  - total = 53
  - grade = C (per determineGrade thresholds)

Reporting queries (conceptual):
- List all midterm results for Term 1:
  - Select studentName, studentClass, term1midtermsubjects, overall1midterm from jmis_result where term1midtermsubjects is not empty
- Count students with midterm results per class:
  - Group by studentClass and count rows where any midterm subject has a non-zero score
- Export midterm results to spreadsheet:
  - Transform term1midtermsubjects into flat rows with subjectName, test (midtermScore), total, grade

Note: These are conceptual examples derived from the schema and component behavior; actual query syntax should match your database client.

**Section sources**
- [Result.jsx:1218-1261](file://src/pages_components/Result.jsx#L1218-L1261)
- [Result.jsx:1046-1056](file://src/pages_components/Result.jsx#L1046-L1056)
- [Result.jsx:1034-1044](file://src/pages_components/Result.jsx#L1034-L1044)

## Dependency Analysis
Components and their dependencies:
- app/midterm_result/page.jsx depends on src/pages_components/Result.jsx
- app/midterm_resultcard/page.jsx depends on src/pages_components/MidtermResultCardComponent.tsx
- Result.jsx depends on:
  - supabaseClient for DB access
  - subjectUtils for subject normalization and schoolSubjects
  - emailNotificationService and auditLog for notifications and auditing
- MidtermResultCardComponent depends on:
  - supabaseClient for DB access
  - subjectUtils for subject abbreviation

```mermaid
graph TB
MR_Entry["app/midterm_result/page.jsx"] --> ResultComp["src/pages_components/Result.jsx"]
MR_CardPage["app/midterm_resultcard/page.jsx"] --> MRCardComp["src/pages_components/MidtermResultCardComponent.tsx"]
ResultComp --> Utils["src/utils/subjectUtils.js"]
ResultComp --> Supabase["supabaseClient"]
MRCardComp --> Supabase
MRCardComp --> Utils
```

**Diagram sources**
- [page.jsx (Midterm Result Entry):1-26](file://app/midterm_result/page.jsx#L1-L26)
- [page.jsx (Midterm Result Card Page):1-24](file://app/midterm_resultcard/page.jsx#L1-L24)
- [Result.jsx:1-45](file://src/pages_components/Result.jsx#L1-L45)
- [MidtermResultCardComponent.tsx:1-12](file://src/pages_components/MidtermResultCardComponent.tsx#L1-L12)
- [subjectUtils.js:1-60](file://src/utils/subjectUtils.js#L1-L60)

**Section sources**
- [page.jsx (Midterm Result Entry):1-26](file://app/midterm_result/page.jsx#L1-L26)
- [page.jsx (Midterm Result Card Page):1-24](file://app/midterm_resultcard/page.jsx#L1-L24)
- [Result.jsx:1-45](file://src/pages_components/Result.jsx#L1-L45)
- [MidtermResultCardComponent.tsx:1-12](file://src/pages_components/MidtermResultCardComponent.tsx#L1-L12)
- [subjectUtils.js:1-60](file://src/utils/subjectUtils.js#L1-L60)

## Performance Considerations
- Use GIN indexes on midterm subject arrays to speed up searches and filters
- Avoid selecting entire JSONB payloads when only summary fields are needed
- Normalize subject names once during load to prevent repeated computations
- Limit attendance and settings queries to necessary terms and sessions

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing midterm columns:
  - Run the add-columns migration to ensure term1midtermsubjects, term2midtermsubjects, term3midtermsubjects, overall1midterm, overall2midterm, overall3midterm exist
- Incorrect midterm grades:
  - Verify calculateMidtermGrade thresholds and ensure midtermScore is correctly mapped to test
- No results displayed:
  - Confirm student token exists in jmis_student and matches the selected class
- Export anomalies:
  - Ensure exportTerm maps to the correct term key and midterm type selects midterm fields

**Section sources**
- [midterm_results_add_columns.sql:5-14](file://src/api/midterm_results_add_columns.sql#L5-L14)
- [Result.jsx:1218-1261](file://src/pages_components/Result.jsx#L1218-L1261)
- [Result.jsx:1046-1056](file://src/pages_components/Result.jsx#L1046-L1056)

## Conclusion
The midterm results model extends jmis_result with structured JSONB fields for midterm subjects and overall metrics, enabling parallel management of midterm and full-term results. The shared Result component centralizes score mapping and grading logic, while the MidtermResultCardComponent presents readable reports. Migrations provide safe schema evolution, and integrations with student, settings, and attendance tables ensure contextual accuracy. Following the guidelines here will help maintain consistency and reliability in midterm result processing.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Appendix A: Key Functions and Responsibilities
- determineGrade: Full-term grade thresholds
- calculateMidtermGrade: Midterm grade thresholds
- calculateTotal: Sum of test, project, examination
- uploadResults: Persists midterm or full-term results with appropriate mappings
- fetchStudentToken: Retrieves secure token for result access

**Section sources**
- [Result.jsx:1034-1056](file://src/pages_components/Result.jsx#L1034-L1056)
- [Result.jsx:1184-1331](file://src/pages_components/Result.jsx#L1184-L1331)

### Appendix B: Subject Normalization and Lists
- normalizeSubjectName: Canonicalizes subject names
- schoolSubjects: Class-specific default subject lists

**Section sources**
- [subjectUtils.js:103-185](file://src/utils/subjectUtils.js#L103-L185)
- [subjectUtils.js:190-392](file://src/utils/subjectUtils.js#L190-L392)