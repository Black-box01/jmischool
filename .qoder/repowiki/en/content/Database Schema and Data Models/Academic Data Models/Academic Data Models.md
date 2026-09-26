# Academic Data Models

<cite>
**Referenced Files in This Document**
- [FINAL_cbt_tables.sql](file://src/api/FINAL_cbt_tables.sql)
- [cbt_completion_essay_schema.sql](file://src/api/cbt_completion_essay_schema.sql)
- [cbt_questions_add_term.sql](file://src/api/cbt_questions_add_term.sql)
- [cbt_questions_schema_update.sql](file://src/api/cbt_questions_schema_update.sql)
- [cbt_score_mapping.sql](file://src/api/cbt_score_mapping.sql)
- [midterm_results_add_columns.sql](file://src/api/midterm_results_add_columns.sql)
- [midterm_results_schema_update.sql](file://src/api/midterm_results_schema_update.sql)
- [platform_student_portal_setup.sql](file://src/api/platform_student_portal_setup.sql)
- [Result.jsx](file://src/pages_components/Result.jsx)
- [ResultCardComponent.tsx](file://src/pages_components/ResultCardComponent.tsx)
- [Setting.jsx](file://src/pages_components/Setting.jsx)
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
This document describes the academic data models for student records, exam results, computer-based test (CBT) questions, and midterm results. It explains how students relate to classes, terms, sessions, and performance tracking; how CBT question storage is structured; how scores are calculated and archived; and how midterm results are modeled and computed. It also includes database schema diagrams, retention policies, and query optimization strategies for result reporting.

## Project Structure
The academic data model spans several SQL migration scripts and application components:
- CBT question storage and indexing
- Result storage and midterm extensions
- Student portal linkage
- UI-driven result entry, calculation, and session archiving

```mermaid
graph TB
subgraph "Academic Entities"
STUD["jmis_student"]
CLASS["class (label)"]
TERM["term (1st/2nd/3rd)"]
SESSION["academic_session"]
end
subgraph "Results"
RESULT["jmis_result<br/>JSONB subjects per term"]
HISTORY["jmis_result_history"]
end
subgraph "CBT Questions"
QMAIN["jmis_cbtQuestions"]
QCMP["jmis_cbtCompletion"]
QESS["jmis_cbtEssay"]
end
STUD --> RESULT
CLASS --> RESULT
TERM --> RESULT
SESSION --> RESULT
RESULT --> HISTORY
QMAIN --> RESULT
QCMP --> RESULT
QESS --> RESULT
```

**Diagram sources**
- [platform_student_portal_setup.sql:14-26](file://src/api/platform_student_portal_setup.sql#L14-L26)
- [midterm_results_add_columns.sql:5-19](file://src/api/midterm_results_add_columns.sql#L5-L19)
- [FINAL_cbt_tables.sql:10-21](file://src/api/FINAL_cbt_tables.sql#L10-L21)
- [cbt_completion_essay_schema.sql:8-35](file://src/api/cbt_completion_essay_schema.sql#L8-L35)
- [cbt_questions_add_term.sql:5-9](file://src/api/cbt_questions_add_term.sql#L5-L9)

**Section sources**
- [platform_student_portal_setup.sql:14-26](file://src/api/platform_student_portal_setup.sql#L14-L26)
- [midterm_results_add_columns.sql:5-19](file://src/api/midterm_results_add_columns.sql#L5-L19)
- [FINAL_cbt_tables.sql:10-21](file://src/api/FINAL_cbt_tables.sql#L10-L21)
- [cbt_completion_essay_schema.sql:8-35](file://src/api/cbt_completion_essay_schema.sql#L8-L35)
- [cbt_questions_add_term.sql:5-9](file://src/api/cbt_questions_add_term.sql#L5-L9)

## Core Components
- Students: Live student records with optional portal linkage and status.
- Results: Per-student, per-class, per-term subject arrays stored as JSONB, plus overall summaries.
- Midterms: Additional JSONB arrays and overall objects per term for midterm results.
- CBT Questions: Question banks for completion and essay types, plus a legacy questions table with purpose and term metadata.
- Session Archival: Historical archiving of results into jmis_result_history when starting a new academic session.

Key responsibilities:
- Store and normalize subject names across terms.
- Map CBT purposes to result fields (midterm vs final).
- Compute midterm totals and display normalized subject labels.
- Archive current results to history and optionally promote students between sessions.

**Section sources**
- [platform_student_portal_setup.sql:14-26](file://src/api/platform_student_portal_setup.sql#L14-L26)
- [cbt_score_mapping.sql:1-22](file://src/api/cbt_score_mapping.sql#L1-L22)
- [midterm_results_add_columns.sql:5-19](file://src/api/midterm_results_add_columns.sql#L5-L19)
- [Result.jsx:662-693](file://src/pages_components/Result.jsx#L662-L693)
- [ResultCardComponent.tsx:247-276](file://src/pages_components/ResultCardComponent.tsx#L247-L276)
- [Setting.jsx:645-657](file://src/pages_components/Setting.jsx#L645-L657)

## Architecture Overview
The system combines relational tables with JSONB structures to support flexible academic reporting:
- Students are linked to Supabase auth via an optional user ID.
- Results store per-term subject arrays and overall summaries as JSONB.
- Midterms extend results with dedicated JSONB columns per term.
- CBT questions are stored in specialized tables and/or a legacy questions table with purpose and term attributes.
- Application logic normalizes subject names, computes midterm totals, and archives results on session change.

```mermaid
sequenceDiagram
participant Admin as "Admin UI"
participant App as "Result.jsx"
participant DB as "PostgreSQL"
participant History as "jmis_result_history"
Admin->>App : Save midterm/full-term results
App->>DB : Upsert jmis_result (JSONB subjects + midterms)
Note over App,DB : Normalize subject names,<br/>map CBT purpose to fields
Admin->>App : Start New Session
App->>DB : Copy rows to History
App->>DB : Delete source rows after successful copy
DB-->>History : Archived academic records
```

**Diagram sources**
- [Result.jsx:662-693](file://src/pages_components/Result.jsx#L662-L693)
- [Setting.jsx:645-657](file://src/pages_components/Setting.jsx#L645-L657)
- [cbt_score_mapping.sql:15-19](file://src/api/cbt_score_mapping.sql#L15-L19)

## Detailed Component Analysis

### Student Records
- Purpose: Maintain core student identity and portal access.
- Key attributes:
  - Student identifier and name
  - Class label
  - Optional auth_user_id linking to platform authentication
  - Portal status and profile fields (email, address, first_login flag)
- Indexes:
  - On auth_user_id, email (lowercased), and token for fast lookups.

```mermaid
erDiagram
JMISS_STUDENT {
bigint id PK
text name
text class
uuid auth_user_id
text portal_status
text email
text address
boolean first_login
}
```

**Diagram sources**
- [platform_student_portal_setup.sql:14-26](file://src/api/platform_student_portal_setup.sql#L14-L26)

**Section sources**
- [platform_student_portal_setup.sql:14-26](file://src/api/platform_student_portal_setup.sql#L14-L26)

### Results and Academic Performance Tracking
- Storage model:
  - Per-term subject arrays: term1Subjects, term2Subjects, term3Subjects (JSONB).
  - Each subject object includes fields such as subjectName, note, homework, ca1, exam, remark.
  - Overall summaries per term stored as JSONB objects.
- Midterm extension:
  - Dedicated JSONB arrays per term: term1midtermsubjects, term2midtermsubjects, term3midtermsubjects.
  - Overall midterm summaries: overall1midterm, overall2midterm, overall3midterm.
- Normalization and deduplication:
  - Subject names are normalized before saving or reading to ensure consistency.
  - Duplicate entries are merged; entries with actual scores take precedence.

```mermaid
flowchart TD
Start(["Save Result"]) --> ReadTerm["Read selected term subjects"]
ReadTerm --> Normalize["Normalize subject names"]
Normalize --> Dedupe["Deduplicate by canonical name"]
Dedupe --> ScoreCheck{"Has real score?"}
ScoreCheck --> |Yes| Keep["Keep entry"]
ScoreCheck --> |No| Drop["Drop empty entry"]
Keep --> Persist["Persist JSONB array"]
Drop --> Persist
Persist --> End(["Done"])
```

**Diagram sources**
- [Result.jsx:662-693](file://src/pages_components/Result.jsx#L662-L693)

**Section sources**
- [cbt_score_mapping.sql:1-22](file://src/api/cbt_score_mapping.sql#L1-L22)
- [midterm_results_add_columns.sql:5-19](file://src/api/midterm_results_add_columns.sql#L5-L19)
- [midterm_results_schema_update.sql:19-28](file://src/api/midterm_results_schema_update.sql#L19-L28)
- [Result.jsx:662-693](file://src/pages_components/Result.jsx#L662-L693)

### CBT Question Storage Schema
- Legacy questions table:
  - jmis_cbtQuestions with purpose and term attributes for filtering and classification.
- Completion and essay question banks:
  - jmis_cbtCompletion and jmis_cbtEssay store JSONB arrays of questions.
  - Attributes include subject, class, term, duration, purpose, image, timestamps.
- Indexing:
  - Indexes on subject, class, term, and purpose for efficient retrieval.

```mermaid
erDiagram
JMISS_CBTQUESTIONS {
uuid id PK
text subject
text class
text term
text purpose
}
JMISS_CBTCOMPLETION {
uuid id PK
text subject
text class
text term
int duration
text purpose
jsonb questions
text image
timestamptz created_at
timestamptz updated_at
}
JMISS_CBTESSAY {
uuid id PK
text subject
text class
text term
int duration
text purpose
jsonb questions
text image
timestamptz created_at
timestamptz updated_at
}
```

**Diagram sources**
- [cbt_questions_add_term.sql:5-9](file://src/api/cbt_questions_add_term.sql#L5-L9)
- [cbt_questions_schema_update.sql:20-36](file://src/api/cbt_questions_schema_update.sql#L20-L36)
- [FINAL_cbt_tables.sql:10-21](file://src/api/FINAL_cbt_tables.sql#L10-L21)
- [cbt_completion_essay_schema.sql:8-35](file://src/api/cbt_completion_essay_schema.sql#L8-L35)

**Section sources**
- [cbt_questions_add_term.sql:5-9](file://src/api/cbt_questions_add_term.sql#L5-L9)
- [cbt_questions_schema_update.sql:20-36](file://src/api/cbt_questions_schema_update.sql#L20-L36)
- [FINAL_cbt_tables.sql:10-21](file://src/api/FINAL_cbt_tables.sql#L10-L21)
- [cbt_completion_essay_schema.sql:8-35](file://src/api/cbt_completion_essay_schema.sql#L8-L35)

### CBT Score Mapping and Result Calculation
- Mapping rules:
  - purpose='practice' -> no database write (practice only).
  - purpose='midterm' -> stores in ca1 field within the subject object.
  - purpose='exam' -> stores in exam field within the subject object.
- Display and aggregation:
  - Midterm totals are computed by summing test scores from normalized subject results.
  - Subject names are formatted for display (e.g., ICT, CRS).

```mermaid
flowchart TD
Submit(["Student submits CBT"]) --> CheckPurpose{"purpose"}
CheckPurpose --> |practice| Skip["Skip save"]
CheckPurpose --> |midterm| WriteCA1["Write ca1 in subject object"]
CheckPurpose --> |exam| WriteExam["Write exam in subject object"]
WriteCA1 --> Persist["Persist to jmis_result"]
WriteExam --> Persist
Persist --> Render["Render results<br/>normalize & format names"]
Skip --> End(["Done"])
Render --> End
```

**Diagram sources**
- [cbt_score_mapping.sql:15-19](file://src/api/cbt_score_mapping.sql#L15-L19)
- [ResultCardComponent.tsx:247-276](file://src/pages_components/ResultCardComponent.tsx#L247-L276)

**Section sources**
- [cbt_score_mapping.sql:1-22](file://src/api/cbt_score_mapping.sql#L1-L22)
- [ResultCardComponent.tsx:247-276](file://src/pages_components/ResultCardComponent.tsx#L247-L276)

### Midterm Results Structure, Score Mapping, and Grade Calculations
- Structure:
  - Per-term midterm subject arrays: term1midtermsubjects, term2midtermsubjects, term3midtermsubjects (JSONB).
  - Per-term overall midterm summaries: overall1midterm, overall2midterm, overall3midterm (JSONB).
- Score mapping:
  - Midterm scores are represented by the test field within each subject object.
- Grade calculations:
  - Midterm total is computed by summing test values across subjects for the selected term.
  - Subject names are normalized and displayed using consistent abbreviations.

```mermaid
flowchart TD
LoadMidterm["Load midterm subjects"] --> NormalizeNames["Normalize subject names"]
NormalizeNames --> SumTest["Sum test scores"]
SumTest --> ComputeOverall["Compute overall summary"]
ComputeOverall --> Store["Store JSONB overall"]
Store --> Display["Display normalized labels"]
```

**Diagram sources**
- [midterm_results_add_columns.sql:5-19](file://src/api/midterm_results_add_columns.sql#L5-L19)
- [ResultCardComponent.tsx:247-276](file://src/pages_components/ResultCardComponent.tsx#L247-L276)

**Section sources**
- [midterm_results_add_columns.sql:5-19](file://src/api/midterm_results_add_columns.sql#L5-L19)
- [midterm_results_schema_update.sql:19-28](file://src/api/midterm_results_schema_update.sql#L19-L28)
- [ResultCardComponent.tsx:247-276](file://src/pages_components/ResultCardComponent.tsx#L247-L276)

### Historical Result Archiving Through jmis_result_history
- Policy:
  - When starting a new academic session, all current results are copied to jmis_result_history.
  - Source rows are deleted only after the inserted count matches the source count.
- Optional promotion:
  - The session start flow can promote every student to the next class (with SS3 held back).

```mermaid
sequenceDiagram
participant Admin as "Admin UI"
participant Setting as "Setting.jsx"
participant DB as "PostgreSQL"
Admin->>Setting : Click "Start New Session"
Setting->>DB : Copy jmis_result to jmis_result_history
DB-->>Setting : Inserted count
Setting->>DB : Compare counts
alt Counts match
Setting->>DB : Delete source rows
DB-->>Setting : Success
else Counts mismatch
Setting-->>Admin : Error / Retry
end
```

**Diagram sources**
- [Setting.jsx:645-657](file://src/pages_components/Setting.jsx#L645-L657)
- [Setting.jsx:297-316](file://src/pages_components/Setting.jsx#L297-L316)

**Section sources**
- [Setting.jsx:645-657](file://src/pages_components/Setting.jsx#L645-L657)
- [Setting.jsx:297-316](file://src/pages_components/Setting.jsx#L297-L316)

## Dependency Analysis
- Students depend on:
  - Class labels and term/session context for result scoping.
- Results depend on:
  - Student identity and class/term/session metadata.
  - CBT question banks for generating tests and mapping scores.
- Midterms depend on:
  - Existing result structure and add-on JSONB columns.
- CBT questions depend on:
  - Purpose and term attributes for filtering and classification.

```mermaid
graph LR
STUD["jmis_student"] --> RES["jmis_result"]
CLASS["class"] --> RES
TERM["term"] --> RES
SESSION["academic_session"] --> RES
QUEST["jmis_cbtQuestions"] --> RES
QCMP["jmis_cbtCompletion"] --> RES
QESS["jmis_cbtEssay"] --> RES
RES --> HIST["jmis_result_history"]
```

**Diagram sources**
- [platform_student_portal_setup.sql:14-26](file://src/api/platform_student_portal_setup.sql#L14-L26)
- [midterm_results_add_columns.sql:5-19](file://src/api/midterm_results_add_columns.sql#L5-L19)
- [FINAL_cbt_tables.sql:10-21](file://src/api/FINAL_cbt_tables.sql#L10-L21)
- [cbt_completion_essay_schema.sql:8-35](file://src/api/cbt_completion_essay_schema.sql#L8-L35)
- [cbt_questions_add_term.sql:5-9](file://src/api/cbt_questions_add_term.sql#L5-L9)

**Section sources**
- [platform_student_portal_setup.sql:14-26](file://src/api/platform_student_portal_setup.sql#L14-L26)
- [midterm_results_add_columns.sql:5-19](file://src/api/midterm_results_add_columns.sql#L5-L19)
- [FINAL_cbt_tables.sql:10-21](file://src/api/FINAL_cbt_tables.sql#L10-L21)
- [cbt_completion_essay_schema.sql:8-35](file://src/api/cbt_completion_essay_schema.sql#L8-L35)
- [cbt_questions_add_term.sql:5-9](file://src/api/cbt_questions_add_term.sql#L5-L9)

## Performance Considerations
- Use GIN indexes on JSONB midterm subject arrays to accelerate queries that filter or search within midterm results.
- Leverage existing indexes on CBT question tables (subject, class, term, purpose) to optimize question retrieval.
- Normalize subject names at write time to avoid repeated normalization during reads.
- Avoid scanning entire JSONB arrays when possible; prefer targeted queries where supported by your client library.
- For large result sets, paginate reads and limit returned fields to those needed for the report.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Missing midterm columns:
  - Ensure midterm JSONB columns and indexes exist; run the add-columns script if absent.
- Incorrect CBT score placement:
  - Verify purpose values map correctly to ca1 (midterm) or exam (final).
- Subject name inconsistencies:
  - Confirm normalization is applied consistently across writes and reads.
- Session archival failures:
  - Check inserted vs source row counts; retry only after ensuring counts match.

**Section sources**
- [midterm_results_add_columns.sql:5-19](file://src/api/midterm_results_add_columns.sql#L5-L19)
- [cbt_score_mapping.sql:15-19](file://src/api/cbt_score_mapping.sql#L15-L19)
- [Result.jsx:662-693](file://src/pages_components/Result.jsx#L662-L693)
- [Setting.jsx:297-316](file://src/pages_components/Setting.jsx#L297-L316)

## Conclusion
The academic data model centers on flexible JSONB storage for results and midterm summaries, complemented by indexed CBT question banks and robust session archival. Normalizing subject names and mapping CBT purposes ensures consistent scoring and reporting. With appropriate indexes and careful query design, result reporting remains performant even as academic records grow.

[No sources needed since this section summarizes without analyzing specific files]