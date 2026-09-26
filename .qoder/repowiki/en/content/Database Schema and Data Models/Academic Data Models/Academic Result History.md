# Academic Result History

<cite>
**Referenced Files in This Document**
- [feature_expansion_setup.sql](file://src/api/feature_expansion_setup.sql)
- [Setting.jsx](file://src/pages_components/Setting.jsx)
- [Result.jsx](file://src/pages_components/Result.jsx)
- [NavbarWeb.jsx](file://src/components/NavbarWeb.jsx)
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
This document explains the `jmis_result_history` table and its role as an archive for historical academic results. It covers:
- What the history table stores and how it relates to the active result table.
- How data is migrated from active results into history during academic session transitions.
- How current operations remain fast by keeping only current-term results live.
- How historical results are preserved and made available for viewing without affecting normal write paths.
- Data integrity safeguards, auditability, and reporting implications across academic periods.

## Project Structure
The history feature spans database schema setup and client-side workflows:
- Database schema: defines the history table and indexes.
- Admin workflow: archives current results and optionally promotes students when starting a new academic session.
- Read paths: teacher result entry and public result lookup fall back to archived data when no live record exists.

```mermaid
graph TB
subgraph "Database"
Live["Live Results<br/>jmis_result"]
History["History Archive<br/>jmis_result_history"]
Settings["School Settings<br/>jmis_settings"]
Students["Students<br/>jmis_student"]
end
subgraph "Admin UI"
SettingsPage["Settings Page<br/>Start New Session"]
end
subgraph "Teacher UI"
ResultPage["Result Entry Page"]
end
subgraph "Public UI"
Navbar["Student Result Lookup<br/>Navbar Web"]
end
SettingsPage --> |Archive rows| History
SettingsPage --> |Promote students| Students
SettingsPage --> |Update session| Settings
ResultPage --> |Read current term| Live
ResultPage --> |Fallback if missing| History
Navbar --> |Read current term| Live
Navbar --> |Fallback if missing| History
```

**Diagram sources**
- [feature_expansion_setup.sql:88-101](file://src/api/feature_expansion_setup.sql#L88-L101)
- [Setting.jsx:312-416](file://src/pages_components/Setting.jsx#L312-L416)
- [Result.jsx:628-652](file://src/pages_components/Result.jsx#L628-L652)
- [NavbarWeb.jsx:135-161](file://src/components/NavbarWeb.jsx#L135-L161)

**Section sources**
- [feature_expansion_setup.sql:88-101](file://src/api/feature_expansion_setup.sql#L88-L101)
- [Setting.jsx:312-416](file://src/pages_components/Setting.jsx#L312-L416)
- [Result.jsx:628-652](file://src/pages_components/Result.jsx#L628-L652)
- [NavbarWeb.jsx:135-161](file://src/components/NavbarWeb.jsx#L135-L161)

## Core Components
- `jmis_result_history`: An archive table mirroring the live result schema plus archival metadata.
- `archiveResultsToHistory`: Paged migration function that copies all live results into history before clearing the live table.
- Session start flow: Archives results, optionally promotes students, updates settings, and records session history.
- Read fallbacks: Teacher result entry and public result lookup query live first, then fall back to the most recent archived row when needed.

Key responsibilities:
- Preserve exact historical result snapshots per session.
- Keep the live result table small for performance.
- Provide safe, auditable session transitions.
- Allow historical result viewing without changing live data.

**Section sources**
- [feature_expansion_setup.sql:88-101](file://src/api/feature_expansion_setup.sql#L88-L101)
- [Setting.jsx:312-416](file://src/pages_components/Setting.jsx#L312-L416)
- [Result.jsx:628-652](file://src/pages_components/Result.jsx#L628-L652)
- [NavbarWeb.jsx:135-161](file://src/components/NavbarWeb.jsx#L135-L161)

## Architecture Overview
The system separates current-term writes from historical reads:
- Writes go to `jmis_result`.
- At session boundaries, `jmis_result` is copied to `jmis_result_history`, then cleared.
- Reads prefer `jmis_result`; if absent, they read the latest archived row from `jmis_result_history`.

```mermaid
sequenceDiagram
participant Admin as "Admin (Settings)"
participant DB as "Supabase"
participant Live as "jmis_result"
participant History as "jmis_result_history"
participant Audit as "Audit Logs"
Admin->>DB : Start New Session
DB->>Live : Paginate rows
DB->>History : Insert chunks with archived_session
DB-->>Admin : Verify inserted count == source count
DB->>Live : Delete all rows after verified copy
DB->>Audit : Log results_archive
DB->>DB : Update jmis_settings.session_history
DB-->>Admin : Success with counts
```

**Diagram sources**
- [Setting.jsx:312-416](file://src/pages_components/Setting.jsx#L312-L416)

## Detailed Component Analysis

### Data Model: `jmis_result_history`
- Mirrors `jmis_result` exactly using a schema copy mechanism so raw JSONB structures remain unchanged.
- Adds archival metadata:
  - `archived_at`: Timestamp when the row was archived.
  - `archived_session`: The academic session label associated with the archived result.
- Includes indexes on commonly filtered columns to support efficient historical queries:
  - Index on student identifier.
  - Index on class.

```mermaid
erDiagram
JMIS_RESULT {
uuid id PK
text studentName
text studentClass
jsonb term1Subjects
jsonb term2Subjects
jsonb term3Subjects
jsonb overall1st
jsonb overall2nd
jsonb overall3rd
text token
}
JMIS_RESULT_HISTORY {
uuid id PK
text studentName
text studentClass
jsonb term1Subjects
jsonb term2Subjects
jsonb term3Subjects
jsonb overall1st
jsonb overall2nd
jsonb overall3rd
text token
timestamptz archived_at
text archived_session
}
JMIS_RESULT ||--o{ JMIS_RESULT_HISTORY : "archived snapshot"
```

**Diagram sources**
- [feature_expansion_setup.sql:88-101](file://src/api/feature_expansion_setup.sql#L88-L101)

**Section sources**
- [feature_expansion_setup.sql:88-101](file://src/api/feature_expansion_setup.sql#L88-L101)

### Migration Process: From Active Results to History
The admin “Start New Session” workflow performs a safe, paged migration:
- Paginates `jmis_result` in batches.
- Copies each batch to `jmis_result_history`, dropping the live primary key so history gets fresh keys.
- Attaches the current session label to `archived_session`.
- Verifies that the number of inserted rows equals the number of source rows.
- Only after successful verification deletes all rows from `jmis_result`.
- Logs the operation and appends session history to `jmis_settings`.

```mermaid
flowchart TD
Start(["Start New Session"]) --> LoadSource["Paginate jmis_result"]
LoadSource --> CopyChunk["Copy chunk to jmis_result_history<br/>drop id, set archived_session"]
CopyChunk --> Verify{"Inserted count == Source count?"}
Verify --> |No| Abort["Abort and throw error<br/>Nothing deleted"]
Verify --> |Yes| MoreRows{"More rows?"}
MoreRows --> |Yes| LoadSource
MoreRows --> |No| ClearLive["Delete all rows from jmis_result"]
ClearLive --> Audit["Log action and update session_history"]
Audit --> Done(["Session started"])
```

**Diagram sources**
- [Setting.jsx:312-416](file://src/pages_components/Setting.jsx#L312-L416)

**Section sources**
- [Setting.jsx:312-416](file://src/pages_components/Setting.jsx#L312-L416)

### Read Paths and Fallback to History
Two main read paths use the history table as a fallback:

1. Teacher result entry:
   - Queries `jmis_result` for the selected student and class.
   - If none found, queries `jmis_result_history` for the most recent archived row for that student.
   - Loads the archived row into the editor without modifying history.

2. Public student result lookup:
   - Queries `jmis_result` by student name and access PIN.
   - On not found, queries `jmis_result_history` for the most recent match.
   - Displays the archived result with a user-facing notice.

```mermaid
sequenceDiagram
participant User as "User"
participant Client as "Client App"
participant Live as "jmis_result"
participant History as "jmis_result_history"
User->>Client : Request result
Client->>Live : Query by student + term + token
alt Found in live
Live-->>Client : Live result
else Not found
Client->>History : Query by student + token, newest first
History-->>Client : Archived result
end
Client-->>User : Display result
```

**Diagram sources**
- [Result.jsx:628-652](file://src/pages_components/Result.jsx#L628-L652)
- [NavbarWeb.jsx:135-161](file://src/components/NavbarWeb.jsx#L135-L161)

**Section sources**
- [Result.jsx:628-652](file://src/pages_components/Result.jsx#L628-L652)
- [NavbarWeb.jsx:135-161](file://src/components/NavbarWeb.jsx#L135-L161)

### Data Retention Policy and Archival Strategy
- Retention model:
  - All completed results are retained indefinitely in `jmis_result_history`.
  - Only the current academic session’s results remain in `jmis_result`.
- Archival strategy:
  - Full-copy archival at session boundary.
  - Raw JSONB payloads are preserved unchanged.
  - Each archived row carries `archived_at` and `archived_session` for traceability.
- Operational policy:
  - Do not modify history directly through normal application flows.
  - Use the “Start New Session” workflow to transition sessions safely.
  - Back up data before running session transitions.

**Section sources**
- [feature_expansion_setup.sql:88-101](file://src/api/feature_expansion_setup.sql#L88-L101)
- [Setting.jsx:312-416](file://src/pages_components/Setting.jsx#L312-L416)

### Relationship With Current Result Tables
- `jmis_result` holds the current term’s results for active editing and reporting.
- `jmis_result_history` holds immutable snapshots of prior sessions.
- Reading logic prefers live data; history is used only as a fallback or for historical review.
- Student promotion affects future terms but does not alter archived results.

**Section sources**
- [Result.jsx:628-652](file://src/pages_components/Result.jsx#L628-L652)
- [NavbarWeb.jsx:135-161](file://src/components/NavbarWeb.jsx#L135-L161)
- [Setting.jsx:344-360](file://src/pages_components/Setting.jsx#L344-L360)

## Dependency Analysis
The history feature depends on several components:

```mermaid
graph LR
Schema["feature_expansion_setup.sql"]
SettingsUI["Setting.jsx"]
ResultUI["Result.jsx"]
PublicUI["NavbarWeb.jsx"]
Schema --> SettingsUI
Schema --> ResultUI
Schema --> PublicUI
SettingsUI --> ResultUI
SettingsUI --> PublicUI
```

- Schema defines the archive table and indexes.
- Settings UI orchestrates archival and session changes.
- Result UI uses history as a read-only fallback.
- Public UI uses history as a read-only fallback.

**Diagram sources**
- [feature_expansion_setup.sql:88-101](file://src/api/feature_expansion_setup.sql#L88-L101)
- [Setting.jsx:312-416](file://src/pages_components/Setting.jsx#L312-L416)
- [Result.jsx:628-652](file://src/pages_components/Result.jsx#L628-L652)
- [NavbarWeb.jsx:135-161](file://src/components/NavbarWeb.jsx#L135-L161)

**Section sources**
- [feature_expansion_setup.sql:88-101](file://src/api/feature_expansion_setup.sql#L88-L101)
- [Setting.jsx:312-416](file://src/pages_components/Setting.jsx#L312-L416)
- [Result.jsx:628-652](file://src/pages_components/Result.jsx#L628-L652)
- [NavbarWeb.jsx:135-161](file://src/components/NavbarWeb.jsx#L135-L161)

## Performance Considerations
- Live table size reduction:
  - Archiving clears `jmis_result`, keeping it small for fast writes and current-term queries.
- Indexing:
  - History includes indexes on student and class fields to support common historical lookups.
- Pagination:
  - Archival uses pagination to avoid large memory spikes and long-running transactions.
- Read path efficiency:
  - Live-first reads minimize unnecessary history scans.
  - History fallbacks limit results to the most recent archived row.

Recommendations:
- Monitor history table growth and consider partitioning by `archived_session` if historical queries become slow.
- Add additional indexes on frequently filtered historical fields such as `token` if public lookups become a bottleneck.
- Avoid ad-hoc full-table scans on history; always filter by student/session where possible.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Archive verification failure:
  - Cause: Inserted row count did not match source count.
  - Effect: No rows were deleted from `jmis_result`.
  - Action: Investigate insert errors, retry archival, and verify data consistency.
- Missing live result while editing:
  - Behavior: System loads the most recent archived result for the student.
  - Action: Confirm the correct session and term; editing will create a new live row rather than overwrite history.
- Public result lookup returns archived result:
  - Behavior: System shows an archived result with a notice.
  - Action: Ensure the student name and access PIN are correct; confirm whether the result belongs to a past session.
- Session history not updated:
  - Check `jmis_settings.session_history` for entries recording previous session, end time, and archived row count.

Operational checks:
- Verify that `jmis_result_history` contains expected rows after session start.
- Confirm that `jmis_result` is empty after a successful archival run.
- Review audit logs for `results_archive` actions.

**Section sources**
- [Setting.jsx:312-416](file://src/pages_components/Setting.jsx#L312-L416)
- [Result.jsx:628-652](file://src/pages_components/Result.jsx#L628-L652)
- [NavbarWeb.jsx:135-161](file://src/components/NavbarWeb.jsx#L135-L161)

## Conclusion
The `jmis_result_history` table provides a robust, auditable archive of academic results. By copying live results into history at session boundaries and clearing the live table, the system preserves historical accuracy while maintaining strong performance for current operations. Read paths gracefully fall back to archived data, ensuring continuity for teachers and students across academic periods. Proper use of the “Start New Session” workflow ensures data integrity, supports reporting across terms, and keeps the active result table optimized for day-to-day school operations.

[No sources needed since this section summarizes without analyzing specific files]