# Lesson Plan Management

<cite>
**Referenced Files in This Document**
- [page.jsx](file://app/lesson_plans/page.jsx)
- [AdminLessonPlans.jsx](file://src/components/AdminLessonPlans.jsx)
- [LessonPlanDoc.jsx](file://src/components/LessonPlanDoc.jsx)
- [lessonPlanApi.js](file://src/utils/lessonPlanApi.js)
- [jmis_lesson_plan_builder_setup.sql](file://src/api/jmis_lesson_plan_builder_setup.sql)
- [LessonPlanDoc.css](file://src/styles/LessonPlanDoc.css)
- [SideNav.jsx](file://src/components/SideNav.jsx)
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
This document explains the lesson plan management system used by teachers and administrators. It covers how lesson plans are created, reviewed, printed, and stored; how templates standardize lesson formats; and how the system integrates with the broader academic management interface. The goal is to make the system understandable for teachers and administrators while providing enough technical detail for customization.

Key capabilities:
- Teacher workflow: create and submit structured lesson plans aligned to a standardized paper template.
- Administrative review: filter, preview, approve or request revision, and print approved plans.
- Template system: consistent fields and lesson structure rows across all plans.
- Document generation: print-ready A4 layout mirroring the school’s paper form.
- Integration: accessible from the main navigation under Academics.

## Project Structure
The lesson plan feature spans routing, UI components, data utilities, styles, and database schema migration:
- Routing entry point for the admin review page.
- Admin dashboard component for filtering, reviewing, and printing.
- Shared API utility for reading, writing, and normalizing lesson plans.
- Print-ready document renderer.
- CSS for professional A4 print output.
- Database migration adding structured template fields.
- Navigation integration into the application sidebar.

```mermaid
graph TB
Nav["Sidebar Navigation<br/>SideNav.jsx"] --> Route["Route Entry<br/>app/lesson_plans/page.jsx"]
Route --> Admin["Admin Review UI<br/>src/components/AdminLessonPlans.jsx"]
Admin --> Doc["Print Renderer<br/>src/components/LessonPlanDoc.jsx"]
Admin --> API["Data Layer<br/>src/utils/lessonPlanApi.js"]
API --> DB["Supabase Table<br/>jmis_lesson_plans"]
DB --> Migration["Schema Migration<br/>src/api/jmis_lesson_plan_builder_setup.sql"]
Doc --> Styles["Print Styles<br/>src/styles/LessonPlanDoc.css"]
```

**Diagram sources**
- [SideNav.jsx:386-386](file://src/components/SideNav.jsx#L386-L386)
- [page.jsx:7-23](file://app/lesson_plans/page.jsx#L7-L23)
- [AdminLessonPlans.jsx:1-156](file://src/components/AdminLessonPlans.jsx#L1-L156)
- [LessonPlanDoc.jsx:1-147](file://src/components/LessonPlanDoc.jsx#L1-L147)
- [lessonPlanApi.js:1-127](file://src/utils/lessonPlanApi.js#L1-L127)
- [jmis_lesson_plan_builder_setup.sql:1-43](file://src/api/jmis_lesson_plan_builder_setup.sql#L1-L43)
- [LessonPlanDoc.css:1-213](file://src/styles/LessonPlanDoc.css#L1-L213)

**Section sources**
- [SideNav.jsx:386-386](file://src/components/SideNav.jsx#L386-L386)
- [page.jsx:7-23](file://app/lesson_plans/page.jsx#L7-L23)

## Core Components
- AdminLessonPlans: Admin dashboard for listing, filtering, reviewing, and printing lesson plans.
- LessonPlanDoc: Presentational component that renders a print-ready A4 lesson plan document.
- lessonPlanApi: Shared data layer for listing, retrieving, saving, and updating lesson plans, including normalization and status updates.
- jmis_lesson_plan_builder_setup.sql: Non-destructive migration that adds structured template columns to the existing table.
- LessonPlanDoc.css: Professional A4 print stylesheet with overlay controls and print-only rules.
- SideNav.jsx: Adds “Lesson Plans” link under Academics.

Responsibilities:
- Data access and normalization: lessonPlanApi.js
- Admin operations (list, filter, update status): AdminLessonPlans.jsx
- Document rendering and print behavior: LessonPlanDoc.jsx + LessonPlanDoc.css
- Schema evolution: jmis_lesson_plan_builder_setup.sql
- Navigation: SideNav.jsx

**Section sources**
- [AdminLessonPlans.jsx:1-156](file://src/components/AdminLessonPlans.jsx#L1-L156)
- [LessonPlanDoc.jsx:1-147](file://src/components/LessonPlanDoc.jsx#L1-L147)
- [lessonPlanApi.js:1-127](file://src/utils/lessonPlanApi.js#L1-L127)
- [jmis_lesson_plan_builder_setup.sql:1-43](file://src/api/jmis_lesson_plan_builder_setup.sql#L1-L43)
- [LessonPlanDoc.css:1-213](file://src/styles/LessonPlanDoc.css#L1-L213)
- [SideNav.jsx:386-386](file://src/components/SideNav.jsx#L386-L386)

## Architecture Overview
The system follows a client-side React architecture backed by Supabase. Teachers author lesson plans using a shared data model; administrators review them via a dedicated dashboard and can generate print-ready documents.

```mermaid
sequenceDiagram
participant User as "Administrator"
participant UI as "AdminLessonPlans.jsx"
participant API as "lessonPlanApi.js"
participant DB as "Supabase jmis_lesson_plans"
participant Render as "LessonPlanDoc.jsx"
User->>UI : Open Lesson Plans
UI->>API : listPlans()
API->>DB : SELECT * ORDER BY updated_at DESC LIMIT 500
DB-->>API : Rows
API-->>UI : Normalized plans
UI->>User : Show filtered table
User->>UI : Change status (approve/reviewed/revision)
UI->>API : setReview(id, status, reviewer)
API->>DB : UPDATE review_status, reviewed_by
DB-->>API : Updated row
API-->>UI : Updated plan
User->>UI : Preview plan
UI->>Render : Render LessonPlanDoc(plan)
User->>UI : Print / Save as PDF
UI->>UI : window.print()
```

**Diagram sources**
- [AdminLessonPlans.jsx:37-52](file://src/components/AdminLessonPlans.jsx#L37-L52)
- [AdminLessonPlans.jsx:140-151](file://src/components/AdminLessonPlans.jsx#L140-L151)
- [lessonPlanApi.js:58-66](file://src/utils/lessonPlanApi.js#L58-L66)
- [lessonPlanApi.js:118-126](file://src/utils/lessonPlanApi.js#L118-L126)
- [LessonPlanDoc.jsx:23-29](file://src/components/LessonPlanDoc.jsx#L23-L29)

## Detailed Component Analysis

### Admin Lesson Plans Dashboard
The admin dashboard provides:
- Listing of submitted lesson plans sorted by most recently updated.
- Filtering by class and review status.
- Inline status changes (pending, reviewed, approved, revision).
- Preview and print functionality for any plan.

Key behaviors:
- Loads plans via listPlans and maps normalized rows to the table.
- Maintains local filters and computes visible rows efficiently.
- Updates review status through setReview and reflects changes immediately.
- Opens a full-screen overlay to render LessonPlanDoc for preview/print.

```mermaid
flowchart TD
Start(["Open Lesson Plans"]) --> Load["Load plans via listPlans()"]
Load --> Filter["Apply class/status/search filters"]
Filter --> Table["Render table with status badges"]
Table --> Action{"Action?"}
Action --> |Change Status| Update["setReview(id, status, reviewer)"]
Update --> Refresh["Update local row state"]
Action --> |Preview| Overlay["Open overlay with LessonPlanDoc"]
Overlay --> Print["window.print()"]
Print --> Close["Close overlay"]
```

**Diagram sources**
- [AdminLessonPlans.jsx:37-52](file://src/components/AdminLessonPlans.jsx#L37-L52)
- [AdminLessonPlans.jsx:54-64](file://src/components/AdminLessonPlans.jsx#L54-L64)
- [AdminLessonPlans.jsx:140-151](file://src/components/AdminLessonPlans.jsx#L140-L151)

**Section sources**
- [AdminLessonPlans.jsx:1-156](file://src/components/AdminLessonPlans.jsx#L1-L156)

### Lesson Plan Document Renderer
LessonPlanDoc renders a professional, print-ready A4 document that mirrors the school’s paper LESSON PLAN form. It accepts a normalized plan object and optional branding.

Highlights:
- Header with school name, location, and logo placeholders.
- Structured metadata grid (subject, class, topic, term, week, lesson number, duration, age, session).
- Pedagogic fields (objectives, prior knowledge, resources, possible problems).
- Lesson Structure table with step/activity, time, teacher activities, student activities.
- Evaluation and homework sections.
- Sign-off area for teacher, head teacher, and sign/date.

Print behavior:
- Uses id="lp-print" to isolate printable content.
- CSS hides everything except the document during print.
- Ensures A4 portrait layout and repeatable table headers across pages.

```mermaid
classDiagram
class LessonPlanDoc {
+plan : Object
+school : Object
+render() JSX
}
class AdminLessonPlans {
+preview : Object
+setPreview(plan) void
+print() void
}
AdminLessonPlans --> LessonPlanDoc : "renders"
```

**Diagram sources**
- [LessonPlanDoc.jsx:23-147](file://src/components/LessonPlanDoc.jsx#L23-L147)
- [AdminLessonPlans.jsx:140-151](file://src/components/AdminLessonPlans.jsx#L140-L151)

**Section sources**
- [LessonPlanDoc.jsx:1-147](file://src/components/LessonPlanDoc.jsx#L1-L147)
- [LessonPlanDoc.css:1-213](file://src/styles/LessonPlanDoc.css#L1-L213)

### Data Layer and Template System
The data layer defines the canonical lesson plan shape, default steps, normalization logic, and CRUD operations against the Supabase table.

Template system:
- emptyPlan returns a blank plan with all required fields.
- defaultSteps scaffolds the Lesson Structure with Lead-in and activity rows.
- normalize ensures steps are always an array of objects with consistent keys.
- savePlan supports both insert (new plan) and update (editing), setting initial review_status to pending and recording submitted_by when creating.
- setReview updates review_status and recorded reviewer.

Database schema:
- Migration adds structured fields to support the paper template without breaking existing records.
- Steps are stored as JSONB array with step/time/teacher/student per row.
- Index on updated_at optimizes listing performance.

```mermaid
flowchart TD
Form["Teacher/Admin Form"] --> Normalize["normalize(row)"]
Normalize --> Save["savePlan(form, { editing, authorEmail })"]
Save --> Insert{"New or Edit?"}
Insert --> |New| Create["INSERT with review_status=pending, submitted_by=authorEmail"]
Insert --> |Edit| Update["UPDATE by id"]
Create --> Result["Return normalized plan"]
Update --> Result
Result --> List["listPlans() -> map(normalize)"]
```

**Diagram sources**
- [lessonPlanApi.js:11-56](file://src/utils/lessonPlanApi.js#L11-L56)
- [lessonPlanApi.js:76-110](file://src/utils/lessonPlanApi.js#L76-L110)
- [lessonPlanApi.js:58-66](file://src/utils/lessonPlanApi.js#L58-L66)
- [jmis_lesson_plan_builder_setup.sql:20-43](file://src/api/jmis_lesson_plan_builder_setup.sql#L20-L43)

**Section sources**
- [lessonPlanApi.js:1-127](file://src/utils/lessonPlanApi.js#L1-L127)
- [jmis_lesson_plan_builder_setup.sql:1-43](file://src/api/jmis_lesson_plan_builder_setup.sql#L1-L43)

### Navigation Integration
The “Lesson Plans” link appears under the Academics section in the sidebar, enabling quick access to the admin review page.

**Section sources**
- [SideNav.jsx:386-386](file://src/components/SideNav.jsx#L386-L386)

## Dependency Analysis
High-level dependencies:
- app/lesson_plans/page.jsx dynamically imports AdminLessonPlans to avoid SSR issues.
- AdminLessonPlans depends on lessonPlanApi for data operations and LessonPlanDoc for rendering.
- lessonPlanApi depends on Supabase client and the jmis_lesson_plans table.
- LessonPlanDoc depends on LessonPlanDoc.css for print styling.
- Sidebar links to the route.

```mermaid
graph LR
Page["app/lesson_plans/page.jsx"] --> Admin["src/components/AdminLessonPlans.jsx"]
Admin --> API["src/utils/lessonPlanApi.js"]
Admin --> Doc["src/components/LessonPlanDoc.jsx"]
Doc --> CSS["src/styles/LessonPlanDoc.css"]
API --> DB["Supabase jmis_lesson_plans"]
DB --> SQL["src/api/jmis_lesson_plan_builder_setup.sql"]
Nav["src/components/SideNav.jsx"] --> Page
```

**Diagram sources**
- [page.jsx:7-23](file://app/lesson_plans/page.jsx#L7-L23)
- [AdminLessonPlans.jsx:1-156](file://src/components/AdminLessonPlans.jsx#L1-L156)
- [lessonPlanApi.js:1-127](file://src/utils/lessonPlanApi.js#L1-L127)
- [LessonPlanDoc.jsx:1-147](file://src/components/LessonPlanDoc.jsx#L1-L147)
- [LessonPlanDoc.css:1-213](file://src/styles/LessonPlanDoc.css#L1-L213)
- [jmis_lesson_plan_builder_setup.sql:1-43](file://src/api/jmis_lesson_plan_builder_setup.sql#L1-L43)
- [SideNav.jsx:386-386](file://src/components/SideNav.jsx#L386-L386)

**Section sources**
- [page.jsx:7-23](file://app/lesson_plans/page.jsx#L7-L23)
- [AdminLessonPlans.jsx:1-156](file://src/components/AdminLessonPlans.jsx#L1-L156)
- [lessonPlanApi.js:1-127](file://src/utils/lessonPlanApi.js#L1-L127)
- [LessonPlanDoc.jsx:1-147](file://src/components/LessonPlanDoc.jsx#L1-L147)
- [LessonPlanDoc.css:1-213](file://src/styles/LessonPlanDoc.css#L1-L213)
- [jmis_lesson_plan_builder_setup.sql:1-43](file://src/api/jmis_lesson_plan_builder_setup.sql#L1-L43)
- [SideNav.jsx:386-386](file://src/components/SideNav.jsx#L386-L386)

## Performance Considerations
- Client-side filtering: AdminLessonPlans computes visible rows using useMemo based on search, class, and status filters. This avoids extra network calls but processes all loaded rows locally.
- Pagination limit: listPlans uses a fixed limit of 500 rows. For very large datasets, consider server-side pagination or additional filters.
- Sorting: Results are ordered by updated_at descending, which leverages the index added by the migration.
- Print rendering: LessonPlanDoc is lightweight and purely presentational; heavy computations should remain outside the render path.

Recommendations:
- Add server-side filtering and pagination if the dataset grows beyond hundreds of plans.
- Cache frequently accessed plans in local state or a lightweight store to reduce re-renders.
- Debounce search input to minimize unnecessary re-computations.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Cannot load lesson plans:
  - Check Supabase connectivity and permissions for jmis_lesson_plans.
  - Verify that the migration has been applied so all expected columns exist.
- Status not updating:
  - Ensure the reviewer email is available and setReview is called with valid parameters.
  - Confirm RLS policies allow updates to review_status and reviewed_by.
- Print layout incorrect:
  - Ensure the element with id="lp-print" wraps the document.
  - Confirm LessonPlanDoc.css is imported and @media print rules are active.
- Missing fields in document:
  - Validate that the plan object includes required fields (e.g., subject, class, topic, objectives, steps).
  - Use normalize to ensure steps are properly shaped before rendering.

Operational tips:
- Use the preview overlay to validate formatting before printing.
- Keep the default steps scaffold to maintain consistency across plans.

**Section sources**
- [AdminLessonPlans.jsx:37-52](file://src/components/AdminLessonPlans.jsx#L37-L52)
- [lessonPlanApi.js:48-56](file://src/utils/lessonPlanApi.js#L48-L56)
- [LessonPlanDoc.css:185-212](file://src/styles/LessonPlanDoc.css#L185-L212)

## Conclusion
The lesson plan management system provides a robust, template-driven workflow for teachers and administrators. Administrators can efficiently review, approve, and print standardized lesson plans, while the data layer ensures consistent structure and reliable persistence. The print renderer aligns digital outputs with the school’s paper format, ensuring clarity and professionalism. With clear separation of concerns and straightforward APIs, the system is well-suited for further customization and integration with other academic features.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Data Model Summary
- Table: jmis_lesson_plans
- Key fields include class, subject, academic_session, term, week, topic, sub_topic, lesson_no, duration, age, lesson_date, objectives, prior_knowledge, resources, possible_problems, steps (JSONB), evaluation, homework, teacher_name, head_teacher, review_status, submitted_by, reviewed_by, updated_at.
- Steps array contains objects with step, time, teacher, student.

**Section sources**
- [jmis_lesson_plan_builder_setup.sql:20-43](file://src/api/jmis_lesson_plan_builder_setup.sql#L20-L43)
- [lessonPlanApi.js:11-56](file://src/utils/lessonPlanApi.js#L11-L56)

### Review Workflow States
- pending: Initial submission state.
- reviewed: Reviewed but not yet approved.
- approved: Accepted for use.
- revision: Requires changes before approval.

**Section sources**
- [lessonPlanApi.js:8-9](file://src/utils/lessonPlanApi.js#L8-L9)
- [AdminLessonPlans.jsx:19-19](file://src/components/AdminLessonPlans.jsx#L19-L19)