# Result Processing and Analytics

<cite>
**Referenced Files in This Document**
- [Result.jsx](file://src/pages_components/Result.jsx)
- [ResultCardComponent.tsx](file://src/pages_components/ResultCardComponent.tsx)
- [QuizComponent.jsx](file://src/pages_components/QuizComponent.jsx)
- [subjectUtils.js](file://src/utils/subjectUtils.js)
- [emailNotificationService.js](file://src/api/emailNotificationService.js)
- [FINAL_cbt_tables.sql](file://src/api/FINAL_cbt_tables.sql)
- [cbt_score_mapping.sql](file://src/api/cbt_score_mapping.sql)
- [feature_expansion_setup.sql](file://src/api/feature_expansion_setup.sql)
- [midterm_results_schema_update.sql](file://src/api/midterm_results_schema_update.sql)
- [platform_student_portal_setup.sql](file://src/api/platform_student_portal_setup.sql)
- [GraphComponent.jsx](file://src/components/GraphComponent.jsx)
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
This document explains the result processing and analytics capabilities of the system. It covers how scores are aggregated across question types, how overall grades are computed, and how performance reports are generated. It also documents the analytics dashboard with visual charts, statistical summaries, and trend analysis; the result storage schema and historical tracking; real-time updates; grade notifications; and integration points with the broader school management system for academic records.

## Project Structure
The result processing spans UI components (result entry, preview, and reporting), quiz execution and scoring, utilities for subjects and remarks, email notifications, and database schemas that store results, history, and CBT content.

```mermaid
graph TB
subgraph "UI"
R["Result.jsx"]
RC["ResultCardComponent.tsx"]
QZ["QuizComponent.jsx"]
GC["GraphComponent.jsx"]
end
subgraph "Utilities"
SU["subjectUtils.js"]
end
subgraph "Services"
EN["emailNotificationService.js"]
end
subgraph "Database"
JRES["jmis_result"]
JHIS["jmis_result_history"]
JSTU["jmis_student"]
JSET["jmis_settings"]
JCBTQ["jmis_cbtQuestions"]
JCMP["jmis_cbt_completion"]
JESS["jmis_cbt_essay"]
end
R --> JRES
R --> JHIS
R --> JSTU
R --> JSET
RC --> JRES
QZ --> JCBTQ
QZ --> JRES
QZ --> EN
GC --> JRES
GC --> JSTU
SU --> R
SU --> RC
```

**Diagram sources**
- [Result.jsx:1-120](file://src/pages_components/Result.jsx#L1-L120)
- [ResultCardComponent.tsx:1-120](file://src/pages_components/ResultCardComponent.tsx#L1-L120)
- [QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [subjectUtils.js:163-185](file://src/utils/subjectUtils.js#L163-L185)
- [emailNotificationService.js:70-120](file://src/api/emailNotificationService.js#L70-L120)
- [FINAL_cbt_tables.sql:9-46](file://src/api/FINAL_cbt_tables.sql#L9-L46)
- [feature_expansion_setup.sql:89-101](file://src/api/feature_expansion_setup.sql#L89-L101)
- [platform_student_portal_setup.sql:14-26](file://src/api/platform_student_portal_setup.sql#L14-L26)

**Section sources**
- [Result.jsx:1-120](file://src/pages_components/Result.jsx#L1-L120)
- [QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [subjectUtils.js:163-185](file://src/utils/subjectUtils.js#L163-L185)
- [emailNotificationService.js:70-120](file://src/api/emailNotificationService.js#L70-L120)
- [FINAL_cbt_tables.sql:9-46](file://src/api/FINAL_cbt_tables.sql#L9-L46)
- [feature_expansion_setup.sql:89-101](file://src/api/feature_expansion_setup.sql#L89-L101)
- [platform_student_portal_setup.sql:14-26](file://src/api/platform_student_portal_setup.sql#L14-L26)

## Core Components
- Result entry and aggregation: The main result component loads student data, merges default subjects, computes per-subject totals, determines grades, and prepares overall metrics for each term. It also provides class-level completion statistics and export to Excel.
- Result card rendering: Displays normalized subject names, applies grading tables for full-term and midterm, and shows overall metrics and behavioral domains.
- Quiz execution and scoring: Loads questions by subject/class/purpose/term, auto-saves progress, handles offline resilience, uploads results, and triggers email notifications.
- Utilities: Normalizes subject names, maps abbreviations, and provides standard remarks and grade-to-remark mappings.
- Notifications: Sends emails via a server route using configured recipients from settings.
- Database schemas: Store live results, archived history, CBT questions, and completion/essay sessions.

**Section sources**
- [Result.jsx:238-310](file://src/pages_components/Result.jsx#L238-L310)
- [Result.jsx:569-800](file://src/pages_components/Result.jsx#L569-L800)
- [ResultCardComponent.tsx:170-200](file://src/pages_components/ResultCardComponent.tsx#L170-L200)
- [ResultCardComponent.tsx:420-519](file://src/pages_components/ResultCardComponent.tsx#L420-L519)
- [QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [QuizComponent.jsx:978-1117](file://src/pages_components/QuizComponent.jsx#L978-L1117)
- [subjectUtils.js:163-185](file://src/utils/subjectUtils.js#L163-L185)
- [emailNotificationService.js:70-120](file://src/api/emailNotificationService.js#L70-L120)
- [FINAL_cbt_tables.sql:9-46](file://src/api/FINAL_cbt_tables.sql#L9-L46)
- [feature_expansion_setup.sql:89-101](file://src/api/feature_expansion_setup.sql#L89-L101)

## Architecture Overview
The system follows a client-driven flow with server-side persistence and optional email notifications.

```mermaid
sequenceDiagram
participant Student as "Student"
participant Quiz as "QuizComponent.jsx"
participant DB as "Supabase"
participant Email as "emailNotificationService.js"
participant Admin as "Admin/Teacher"
participant Results as "Result.jsx / ResultCardComponent.tsx"
Student->>Quiz : Start exam (subject/class/term/purpose)
Quiz->>DB : Load questions (jmis_cbtQuestions or CBT tables)
Quiz-->>Student : Present questions
Student->>Quiz : Submit answers
Quiz->>DB : Save results (jmis_result)
Quiz->>Email : Send notification (admin/recipients)
Admin->>Results : View/enter results (per term)
Results->>DB : Read jmis_result, jmis_result_history
Results-->>Admin : Charts, stats, export
```

**Diagram sources**
- [QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [QuizComponent.jsx:978-1117](file://src/pages_components/QuizComponent.jsx#L978-L1117)
- [emailNotificationService.js:70-120](file://src/api/emailNotificationService.js#L70-L120)
- [Result.jsx:569-800](file://src/pages_components/Result.jsx#L569-L800)
- [feature_expansion_setup.sql:89-101](file://src/api/feature_expansion_setup.sql#L89-L101)

## Detailed Component Analysis

### Result Calculation Engine
- Per-subject totals: For full-term, total is computed as test + project + examination. For midterm, only test/project fields are used.
- Grading: Uses primary/secondary thresholds for full-term and separate thresholds for midterm. Grades map to predefined remarks.
- Overall metrics: Aggregates per-subject totals to compute average and overall grade; stores behavioral domain values and remarks.
- Subject normalization: Ensures consistent subject names across entries and defaults.

```mermaid
flowchart TD
Start(["Start"]) --> Load["Load subjects and existing scores"]
Load --> ComputeTotal{"Term type?"}
ComputeTotal --> |Full-term| FT["Total = Test + Project + Examination"]
ComputeTotal --> |Midterm| MT["Total = Test + Project"]
FT --> GradeFT["Determine grade (primary/secondary thresholds)"]
MT --> GradeMT["Determine grade (midterm thresholds)"]
GradeFT --> Aggregate["Aggregate per-subject totals"]
GradeMT --> Aggregate
Aggregate --> Overall["Compute average and overall grade"]
Overall --> Remarks["Map grade to remarks"]
Remarks --> End(["End"])
```

**Diagram sources**
- [Result.jsx:2299-2330](file://src/pages_components/Result.jsx#L2299-L2330)
- [ResultCardComponent.tsx:420-519](file://src/pages_components/ResultCardComponent.tsx#L420-L519)
- [subjectUtils.js:81-96](file://src/utils/subjectUtils.js#L81-L96)

**Section sources**
- [Result.jsx:2299-2330](file://src/pages_components/Result.jsx#L2299-L2330)
- [ResultCardComponent.tsx:420-519](file://src/pages_components/ResultCardComponent.tsx#L420-L519)
- [subjectUtils.js:81-96](file://src/utils/subjectUtils.js#L81-L96)

### Analytics Dashboard
- Class completion chart: Shows recorded vs not recorded results per class for the selected term and purpose.
- Per-student progress: Displays individual completion percentages within a class.
- Additional dashboards: General admin graphs (e.g., payments, revenue trends) demonstrate reusable charting patterns.

```mermaid
graph LR
A["Class Stats<br/>Result.jsx"] --> B["Bar Chart<br/>Recorded vs Not Recorded"]
A --> C["Per-Student Progress Bars"]
D["Admin Graphs<br/>GraphComponent.jsx"] --> E["Pie/Line/Doughnut Charts"]
```

**Diagram sources**
- [Result.jsx:440-567](file://src/pages_components/Result.jsx#L440-L567)
- [GraphComponent.jsx:109-211](file://src/components/GraphComponent.jsx#L109-L211)

**Section sources**
- [Result.jsx:440-567](file://src/pages_components/Result.jsx#L440-L567)
- [GraphComponent.jsx:109-211](file://src/components/GraphComponent.jsx#L109-L211)

### Score Distribution and Trend Analysis
- Score distribution: Derived from per-subject totals and grades across students/classes to visualize performance spread.
- Trends: Historical comparisons can be made using archived results and session metadata.

```mermaid
flowchart TD
S["Subjects & Scores"] --> D1["Distribution by Grade"]
S --> T1["Term-over-Term Averages"]
D1 --> V["Visualizations"]
T1 --> V
```

[No sources needed since this diagram shows conceptual workflow, not actual code structure]

### Individual Student Progress Tracking
- Attendance integration: Auto-populates days present/absent based on attendance records for the current term.
- Behavioral domains: Stores punctuality, neatness, honesty, cooperation, leadership, and more for holistic tracking.
- Preview and print/export: Generates printable cards and downloadable spreadsheets.

**Section sources**
- [Result.jsx:372-413](file://src/pages_components/Result.jsx#L372-L413)
- [Result.jsx:747-791](file://src/pages_components/Result.jsx#L747-L791)
- [Result.jsx:238-310](file://src/pages_components/Result.jsx#L238-L310)

### Real-Time Updates and Offline Resilience
- Network monitoring: Periodically checks connectivity and quality.
- Local persistence: Auto-saves answers to localStorage; retries saving when connection improves; supports retry actions.
- Pending results: If all attempts fail, keeps a pending result for later upload.

**Section sources**
- [QuizComponent.jsx:162-192](file://src/pages_components/QuizComponent.jsx#L162-L192)
- [QuizComponent.jsx:1044-1117](file://src/pages_components/QuizComponent.jsx#L1044-L1117)

### Grade Notifications
- Email service: Retrieves configured recipients from settings and sends notifications upon successful result save.
- Integration points: Called after upload success; includes subject and message details.

**Section sources**
- [QuizComponent.jsx:978-1117](file://src/pages_components/QuizComponent.jsx#L978-L1117)
- [emailNotificationService.js:24-120](file://src/api/emailNotificationService.js#L24-L120)

### Integration with School Management System
- Student portal linkage: Adds authentication and profile fields to student records for portal access.
- Cross-module references: Results reference student IDs and classes; attendance and settings influence result computation and display.

**Section sources**
- [platform_student_portal_setup.sql:14-26](file://src/api/platform_student_portal_setup.sql#L14-L26)
- [Result.jsx:316-340](file://src/pages_components/Result.jsx#L316-L340)

## Dependency Analysis
- UI to data: Result and ResultCard depend on Supabase queries to jmis_result and related tables; they use subject normalization utilities.
- Quiz to storage: QuizComponent reads questions from CBT tables and writes results to jmis_result; it uses emailNotificationService for alerts.
- Services: Email service depends on jmis_settings for recipients.
- Schemas: Feature expansion adds result history and session tracking; midterm schema update ensures consistent JSONB arrays and indexes.

```mermaid
graph TB
R["Result.jsx"] --> SU["subjectUtils.js"]
R --> JRES["jmis_result"]
R --> JHIS["jmis_result_history"]
QZ["QuizComponent.jsx"] --> JCBTQ["jmis_cbtQuestions"]
QZ --> JRES
QZ --> EN["emailNotificationService.js"]
EN --> JSET["jmis_settings"]
GC["GraphComponent.jsx"] --> JRES
GC --> JSTU["jmis_student"]
```

**Diagram sources**
- [Result.jsx:1-120](file://src/pages_components/Result.jsx#L1-L120)
- [QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [emailNotificationService.js:24-120](file://src/api/emailNotificationService.js#L24-L120)
- [GraphComponent.jsx:109-211](file://src/components/GraphComponent.jsx#L109-L211)
- [feature_expansion_setup.sql:89-101](file://src/api/feature_expansion_setup.sql#L89-L101)

**Section sources**
- [Result.jsx:1-120](file://src/pages_components/Result.jsx#L1-L120)
- [QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [emailNotificationService.js:24-120](file://src/api/emailNotificationService.js#L24-L120)
- [GraphComponent.jsx:109-211](file://src/components/GraphComponent.jsx#L109-L211)
- [feature_expansion_setup.sql:89-101](file://src/api/feature_expansion_setup.sql#L89-L101)

## Performance Considerations
- Query optimization: Use targeted selects and filters (by studentId, class, term) to reduce payload size.
- Indexes: Ensure GIN indexes on JSONB arrays for midterm subjects and other frequently queried fields.
- Client-side caching: Leverage localStorage for auto-save and resume; minimize redundant network calls.
- Chart rendering: Keep datasets minimal; reuse chart configurations; avoid heavy re-renders.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- No questions found: Verify subject/class/purpose/term filters match database entries; check logs for query parameters.
- Email not sending: Confirm recipients configured in settings; inspect API response and error messages.
- Export failures: Validate data presence and handle empty datasets gracefully.
- Offline saves: Retry mechanism should persist locally; ensure localStorage is available and not blocked.

**Section sources**
- [QuizComponent.jsx:121-143](file://src/pages_components/QuizComponent.jsx#L121-L143)
- [emailNotificationService.js:70-120](file://src/api/emailNotificationService.js#L70-L120)
- [Result.jsx:238-310](file://src/pages_components/Result.jsx#L238-L310)

## Conclusion
The result processing pipeline integrates quiz execution, score aggregation, grading, and reporting with robust storage and historical tracking. Analytics dashboards provide visibility into class completion and performance distributions. Notifications keep stakeholders informed, while offline resilience ensures continuity. The system is designed to integrate seamlessly with the broader school management ecosystem through shared entities and consistent schemas.

## Appendices

### Result Storage Schema and Historical Tracking
- Live results: Stored in jmis_result with per-term subject arrays and overall metrics.
- History: Archived copies stored in jmis_result_history with timestamps and session identifiers.
- CBT content: Questions stored in dedicated tables for completion and essay exams with indexing for fast retrieval.

**Section sources**
- [feature_expansion_setup.sql:89-101](file://src/api/feature_expansion_setup.sql#L89-L101)
- [FINAL_cbt_tables.sql:9-46](file://src/api/FINAL_cbt_tables.sql#L9-L46)
- [cbt_score_mapping.sql:1-23](file://src/api/cbt_score_mapping.sql#L1-L23)
- [midterm_results_schema_update.sql:26-38](file://src/api/midterm_results_schema_update.sql#L26-L38)

### Example Reports and Analyses
- Report generation: Export per-term results to Excel with subject breakdowns, totals, grades, and remarks.
- Score distribution: Visualize grade distribution across classes using bar charts.
- Individual progress: Track attendance and behavioral domains alongside academic scores.

**Section sources**
- [Result.jsx:238-310](file://src/pages_components/Result.jsx#L238-L310)
- [Result.jsx:440-567](file://src/pages_components/Result.jsx#L440-L567)
- [Result.jsx:372-413](file://src/pages_components/Result.jsx#L372-L413)