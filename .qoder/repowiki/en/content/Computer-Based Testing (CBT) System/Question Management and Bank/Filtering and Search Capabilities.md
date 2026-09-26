# Filtering and Search Capabilities

<cite>
**Referenced Files in This Document**
- [CbtQuestions.jsx](file://src/pages_components/CbtQuestions.jsx)
- [page.jsx](file://app/CBTQuestions/page.jsx)
- [CbtQuestions.css](file://src/styles/CbtQuestions.css)
- [cbt_questions_add_term.sql](file://src/api/cbt_questions_add_term.sql)
- [cbt_questions_schema_update.sql](file://src/api/cbt_questions_schema_update.sql)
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
This document explains the advanced filtering and search capabilities for the CBT Question Bank. It covers:
- Multi-criteria filtering by session type, subject, class, term, and purpose
- Real-time search behavior and query optimization strategies
- Performance considerations for large question sets
- Complex filter combinations, result sorting options, and archived questions toggle
- UI components for filters, search input handling, and result display customization
- Filtering logic across different session types and partial match/case-insensitive search behavior

## Project Structure
The CBT Question Bank is implemented as a Next.js client component rendered through a page wrapper. The core logic, state, and rendering live in a single React component with associated styles.

```mermaid
graph TB
A["Next.js Page<br/>app/CBTQuestions/page.jsx"] --> B["Client Component<br/>src/pages_components/CbtQuestions.jsx"]
B --> C["Supabase Client<br/>Fetches from multiple tables"]
B --> D["UI Styles<br/>src/styles/CbtQuestions.css"]
B --> E["Database Schema Migrations<br/>src/api/*.sql"]
```

**Diagram sources**
- [page.jsx:1-24](file://app/CBTQuestions/page.jsx#L1-L24)
- [CbtQuestions.jsx:1-33](file://src/pages_components/CbtQuestions.jsx#L1-L33)
- [CbtQuestions.css:1-20](file://src/styles/CbtQuestions.css#L1-L20)
- [cbt_questions_add_term.sql:1-16](file://src/api/cbt_questions_add_term.sql#L1-L16)

**Section sources**
- [page.jsx:1-24](file://app/CBTQuestions/page.jsx#L1-L24)
- [CbtQuestions.jsx:1-33](file://src/pages_components/CbtQuestions.jsx#L1-L33)

## Core Components
- Session Type Management: Objective, Completion, Essay
- Filters: Purpose, Class, Subject (text), Term, Session Type
- Archive Toggle: Show current vs archived question sets
- Data Fetching: Aggregates data from three Supabase tables into one unified list
- Rendering: Grid-based card layout with metadata and actions

Key responsibilities:
- Maintain filter states and compute visible results
- Normalize records to include sessionType
- Provide UI controls for all filters and archive toggle
- Render cards with session-type chips and metadata

**Section sources**
- [CbtQuestions.jsx:54-59](file://src/pages_components/CbtQuestions.jsx#L54-L59)
- [CbtQuestions.jsx:84-91](file://src/pages_components/CbtQuestions.jsx#L84-L91)
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [CbtQuestions.jsx:978-986](file://src/pages_components/CbtQuestions.jsx#L978-L986)

## Architecture Overview
The system fetches question sets from three separate tables, normalizes them with a sessionType field, and then applies client-side filters to produce the visible set.

```mermaid
sequenceDiagram
participant UI as "Filter Controls"
participant Comp as "CbtQuestions.jsx"
participant SB as "Supabase Client"
participant DB as "Tables : objective/completion/essay"
UI->>Comp : User changes any filter or search text
Comp->>Comp : Compute visibleQuestions using filters
Note over Comp : Purpose, Class, Subject (partial, case-insensitive), Term, Session Type, Archived toggle
UI-->>Comp : Clear filters requested
Comp->>Comp : Reset all filter states
UI->>Comp : Toggle "Show Archive"
Comp->>Comp : Recompute visibleQuestions with archive condition
Comp->>SB : fetchCbtQuestions() on initial load / after mutations
SB->>DB : SELECT * FROM jmis_cbtQuestions
SB->>DB : SELECT * FROM jmis_cbt_completion
SB->>DB : SELECT * FROM jmis_cbt_essay
DB-->>SB : Rows
SB-->>Comp : Combined array with sessionType
Comp->>Comp : Set cbtQuestions and recompute visibleQuestions
```

**Diagram sources**
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [CbtQuestions.jsx:978-986](file://src/pages_components/CbtQuestions.jsx#L978-L986)
- [CbtQuestions.jsx:1054-1128](file://src/pages_components/CbtQuestions.jsx#L1054-L1128)

## Detailed Component Analysis

### Multi-Criteria Filtering System
The component maintains independent filter states for:
- Purpose: Exact match against stored purpose values
- Class: Exact match against stored class values
- Subject: Partial match, case-insensitive substring search
- Term: Exact match against stored term values
- Session Type: Exact match against normalized sessionType
- Archive Toggle: Shows only archived or only current sets based on recency

Filter evaluation order and behavior:
- If a filter value is empty, that criterion is ignored
- Subject uses a case-insensitive includes check
- Other filters use exact equality
- Archive toggle applies an additional boolean condition

```mermaid
flowchart TD
Start(["Start render"]) --> CheckPurpose{"purposeFilter set?"}
CheckPurpose --> |Yes| MatchPurpose["q.purpose === purposeFilter"]
CheckPurpose --> |No| CheckClass
MatchPurpose --> |No| Exclude["Exclude q"]
MatchPurpose --> |Yes| CheckClass
CheckClass["classFilter set?"] --> |Yes| MatchClass["q.class === classFilter"]
CheckClass --> |No| CheckSubject
MatchClass --> |No| Exclude
MatchClass --> |Yes| CheckSubject
CheckSubject["subjectFilter set?"] --> |Yes| MatchSubject["q.subject.toLowerCase().includes(subjectFilter.toLowerCase())"]
CheckSubject --> |No| CheckTerm
MatchSubject --> |No| Exclude
MatchSubject --> |Yes| CheckTerm
CheckTerm["termFilter set?"] --> |Yes| MatchTerm["q.term === termFilter"]
CheckTerm --> |No| CheckSessionType
MatchTerm --> |No| Exclude
MatchTerm --> |Yes| CheckSessionType
CheckSessionType["sessionTypeFilter set?"] --> |Yes| MatchSession["q.sessionType === sessionTypeFilter"]
CheckSessionType --> |No| CheckArchive
MatchSession --> |No| Exclude
MatchSession --> |Yes| CheckArchive
CheckArchive["showArchived?"] --> |Yes| IsArchived["isArchivedSet(q)"]
CheckArchive --> |No| NotArchived["!isArchivedSet(q)"]
IsArchived --> Include["Include q"]
NotArchived --> Include
Exclude --> End(["End"])
Include --> End
```

**Diagram sources**
- [CbtQuestions.jsx:978-986](file://src/pages_components/CbtQuestions.jsx#L978-L986)

**Section sources**
- [CbtQuestions.jsx:978-986](file://src/pages_components/CbtQuestions.jsx#L978-L986)

### Real-Time Search Implementation
- The subject filter is bound to a text input and updates state on change
- visibleQuestions is recomputed on every render whenever any filter state changes
- No debounce is applied; filtering runs synchronously during render

Implications:
- Instant feedback as users type
- For very large datasets, this can cause frequent re-renders and CPU usage spikes
- Recommended optimization: add debounced search input and memoized filter computation

**Section sources**
- [CbtQuestions.jsx:1106-1114](file://src/pages_components/CbtQuestions.jsx#L1106-L1114)
- [CbtQuestions.jsx:978-986](file://src/pages_components/CbtQuestions.jsx#L978-L986)

### Query Optimization Strategies
Current approach:
- All rows are fetched from three tables and combined client-side
- Filtering is performed entirely in memory

Optimization opportunities:
- Server-side filtering via Supabase queries with where clauses for purpose, class, term, sessionType
- Pagination or virtualization for large lists
- Debounce user input before recomputing visibleResults
- Memoize derived arrays using useMemo to avoid unnecessary recalculations
- Add database indexes for frequently filtered columns (already present for term)

**Section sources**
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [cbt_questions_add_term.sql:4-9](file://src/api/cbt_questions_add_term.sql#L4-L9)

### Performance Considerations for Large Question Sets
- Fetching all rows at once may be heavy if the dataset grows significantly
- Client-side filtering on large arrays increases memory pressure and re-render cost
- Suggested improvements:
  - Paginate results server-side
  - Use virtual scrolling for long lists
  - Debounce search input
  - Precompute and cache derived data structures
  - Leverage database indexes for exact-match filters (purpose, term)

[No sources needed since this section provides general guidance]

### Examples of Complex Filter Combinations
- Show only “Objective” session type, “Exam” purpose, “Year 5”, “First Term”
- Show “Completion” session type, “Midterm” purpose, “Nursery 2”, “Second Term”
- Show “Essay” session type, “Practice” purpose, “Year 8”, “Third Term”
- Combine any subset of these filters; empty filters act as wildcards

These combinations are supported by the filter logic described above.

**Section sources**
- [CbtQuestions.jsx:1054-1128](file://src/pages_components/CbtQuestions.jsx#L1054-L1128)
- [CbtQuestions.jsx:978-986](file://src/pages_components/CbtQuestions.jsx#L978-L986)

### Search Result Sorting Options
- Current implementation does not provide explicit sorting controls
- Results are displayed in the order they appear in visibleQuestions
- To implement sorting:
  - Add a sort selector (e.g., by subject, class, duration, date)
  - Sort visibleQuestions before rendering
  - Persist sort preference in state or local storage

[No sources needed since this section proposes enhancements without analyzing specific files]

### Archived Questions Toggle Feature
- Archive determination is based on updated_at or created_at timestamps
- Items older than two months are considered archived
- Developers-only toggle allows viewing archived vs current sets
- The archive count is computed and shown alongside totals

```mermaid
flowchart TD
Q["Question record"] --> TS["Compute updatedDate from updated_at or created_at"]
TS --> TwoMonthsAgo["Compute twoMonthsAgo"]
TwoMonthsAgo --> Compare{"updatedDate < twoMonthsAgo?"}
Compare --> |Yes| Archived["Mark as archived"]
Compare --> |No| Current["Mark as current"]
```

**Diagram sources**
- [CbtQuestions.jsx:46-52](file://src/pages_components/CbtQuestions.jsx#L46-L52)

**Section sources**
- [CbtQuestions.jsx:46-52](file://src/pages_components/CbtQuestions.jsx#L46-L52)
- [CbtQuestions.jsx:1130-1146](file://src/pages_components/CbtQuestions.jsx#L1130-L1146)

### Filtering Logic for Different Session Types
- Records are fetched from three tables: objective, completion, essay
- Each record is augmented with a sessionType field
- Filters can target sessionType directly
- Display shows a session-type chip per card

```mermaid
classDiagram
class QuestionRecord {
+string id
+string subject
+string class
+string term
+string purpose
+number duration
+array questions
+string image
+datetime created_at
+datetime updated_at
+string sessionType
}
class SessionTypes {
+objective
+completion
+essay
}
QuestionRecord --> SessionTypes : "normalized"
```

**Diagram sources**
- [CbtQuestions.jsx:121-144](file://src/pages_components/CbtQuestions.jsx#L121-L144)
- [CbtQuestions.jsx:54-59](file://src/pages_components/CbtQuestions.jsx#L54-L59)

**Section sources**
- [CbtQuestions.jsx:121-144](file://src/pages_components/CbtQuestions.jsx#L121-L144)
- [CbtQuestions.jsx:54-59](file://src/pages_components/CbtQuestions.jsx#L54-L59)

### Partial Matches and Case-Insensitive Searches
- Subject filter performs a case-insensitive substring match
- Other filters (purpose, class, term, sessionType) perform exact matches
- Empty filter values are treated as wildcards

**Section sources**
- [CbtQuestions.jsx:978-986](file://src/pages_components/CbtQuestions.jsx#L978-L986)

### UI Components for Filter Controls, Search Input Handling, and Result Display Customization
- Filters toolbar:
  - Dropdowns for purpose, class, term, session type
  - Text input for subject search with icon
  - Clear filters button resets all filter states
- Archive row (developer-only):
  - Displays total, showing count, and archived count
  - Toggle button switches between archived and current views
- Result grid:
  - Responsive grid of cards
  - Session-type chips and optional archive badge
  - Metadata badges for class, purpose, duration, and question count
  - Action buttons for edit, export, delete

Styling highlights:
- Theme-aware CSS variables for light/dark modes
- Consistent spacing, shadows, and hover effects
- Accessible form controls with aria-labels

**Section sources**
- [CbtQuestions.jsx:1054-1128](file://src/pages_components/CbtQuestions.jsx#L1054-L1128)
- [CbtQuestions.jsx:1130-1146](file://src/pages_components/CbtQuestions.jsx#L1130-L1146)
- [CbtQuestions.jsx:1197-1247](file://src/pages_components/CbtQuestions.jsx#L1197-L1247)
- [CbtQuestions.css:204-249](file://src/styles/CbtQuestions.css#L204-L249)
- [CbtQuestions.css:275-407](file://src/styles/CbtQuestions.css#L275-L407)
- [CbtQuestions.css:646-705](file://src/styles/CbtQuestions.css#L646-L705)

## Dependency Analysis
- Component dependencies:
  - Supabase client for data access
  - React Bootstrap for UI primitives
  - react-icons for icons
  - Email notification service and audit logging utilities
- Data flow:
  - Initial load triggers parallel fetches from three tables
  - State updates trigger re-computation of visibleQuestions
  - Mutations (add/edit/delete) refresh the list

```mermaid
graph LR
Comp["CbtQuestions.jsx"] --> Supa["supabaseClient.js"]
Comp --> Email["emailNotificationService.js"]
Comp --> Audit["auditLog.js"]
Comp --> Subjects["subjectUtils.js"]
Comp --> Styles["CbtQuestions.css"]
```

**Diagram sources**
- [CbtQuestions.jsx:1-11](file://src/pages_components/CbtQuestions.jsx#L1-L11)
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)

**Section sources**
- [CbtQuestions.jsx:1-11](file://src/pages_components/CbtQuestions.jsx#L1-L11)
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)

## Performance Considerations
- Avoid fetching all rows when not necessary; consider server-side filtering and pagination
- Debounce search input to reduce re-renders
- Memoize derived arrays and computations
- Use database indexes for exact-match filters (term index exists)
- Virtualize long lists to improve rendering performance

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- No results after applying filters:
  - Verify filter values match stored data exactly (except subject)
  - Ensure the correct session type is selected
  - Confirm archive toggle is set appropriately
- Slow typing response:
  - Implement debounce for subject search
  - Move filtering to server-side queries
- Missing term filter results:
  - Ensure the term column exists and is indexed
- Incorrect archive status:
  - Check updated_at or created_at timestamps
- Styling inconsistencies in dark mode:
  - Ensure theme attributes are applied correctly

**Section sources**
- [CbtQuestions.jsx:978-986](file://src/pages_components/CbtQuestions.jsx#L978-L986)
- [cbt_questions_add_term.sql:4-9](file://src/api/cbt_questions_add_term.sql#L4-L9)
- [CbtQuestions.css:646-705](file://src/styles/CbtQuestions.css#L646-L705)

## Conclusion
The CBT Question Bank provides a robust multi-criteria filtering system with real-time search, session-type normalization, and an archive toggle. While the current implementation is straightforward and effective for moderate datasets, scaling to larger question sets will benefit from server-side filtering, pagination, debounced search, and memoization. The UI is well-structured and theme-aware, offering clear visual cues for session types and metadata.

[No sources needed since this section summarizes without analyzing specific files]