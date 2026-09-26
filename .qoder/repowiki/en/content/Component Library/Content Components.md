# Content Components

<cite>
**Referenced Files in This Document**
- [About.jsx](file://src/components/About.jsx)
- [Contact.jsx](file://src/components/Contact.jsx)
- [Hero.jsx](file://src/components/Hero.jsx)
- [LessonPlanDoc.jsx](file://src/components/LessonPlanDoc.jsx)
- [AdminLessonPlans.jsx](file://src/components/AdminLessonPlans.jsx)
- [lessonPlanApi.js](file://src/utils/lessonPlanApi.js)
- [supabaseClient.js](file://src/supabaseClient.js)
- [herostyles.css](file://src/styles/herostyles.css)
- [Contact.css](file://src/styles/Contact.css)
- [LessonPlanDoc.css](file://src/styles/LessonPlanDoc.css)
- [AdminPages.css](file://src/styles/AdminPages.css)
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
This document explains the content and business logic components that power the school’s public-facing pages and administrative workflows: About, Contact, Hero, LessonPlanDoc, and AdminLessonPlans. It covers form handling, validation, submission flows, visual presentation, animations, responsive design, document rendering, file handling, and administrative review processes. It also includes usage examples for data flow and user interaction patterns, plus best practices for content management, secure file handling, and performance optimization for large documents.

## Project Structure
The relevant code is organized into React components under src/components, shared utilities under src/utils, styles under src/styles, and a Supabase client under src. The key relationships are:
- Public content components (About, Contact, Hero) fetch settings from Supabase to render dynamic content.
- LessonPlanDoc renders a print-ready lesson plan document based on normalized data.
- AdminLessonPlans lists, filters, reviews, and previews lesson plans using shared API helpers.
- lessonPlanApi.js provides CRUD operations and normalization for lesson plans.
- supabaseClient.js configures the Supabase client with environment variables.

```mermaid
graph TB
subgraph "Public Pages"
A["About.jsx"]
B["Contact.jsx"]
C["Hero.jsx"]
end
subgraph "Document & Admin"
D["LessonPlanDoc.jsx"]
E["AdminLessonPlans.jsx"]
end
subgraph "Utilities"
F["lessonPlanApi.js"]
G["supabaseClient.js"]
end
subgraph "Styles"
H["herostyles.css"]
I["Contact.css"]
J["LessonPlanDoc.css"]
K["AdminPages.css"]
end
A --> G
B --> G
C --> G
E --> F
E --> D
E --> G
D --> J
C --> H
B --> I
E --> K
```

**Diagram sources**
- [About.jsx:1-84](file://src/components/About.jsx#L1-L84)
- [Contact.jsx:1-166](file://src/components/Contact.jsx#L1-L166)
- [Hero.jsx:1-76](file://src/components/Hero.jsx#L1-L76)
- [LessonPlanDoc.jsx:1-148](file://src/components/LessonPlanDoc.jsx#L1-L148)
- [AdminLessonPlans.jsx:1-157](file://src/components/AdminLessonPlans.jsx#L1-L157)
- [lessonPlanApi.js:1-127](file://src/utils/lessonPlanApi.js#L1-L127)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [herostyles.css:1-51](file://src/styles/herostyles.css#L1-L51)
- [Contact.css:1-147](file://src/styles/Contact.css#L1-L147)
- [LessonPlanDoc.css:1-213](file://src/styles/LessonPlanDoc.css#L1-L213)
- [AdminPages.css:1-800](file://src/styles/AdminPages.css#L1-L800)

**Section sources**
- [About.jsx:1-84](file://src/components/About.jsx#L1-L84)
- [Contact.jsx:1-166](file://src/components/Contact.jsx#L1-L166)
- [Hero.jsx:1-76](file://src/components/Hero.jsx#L1-L76)
- [LessonPlanDoc.jsx:1-148](file://src/components/LessonPlanDoc.jsx#L1-L148)
- [AdminLessonPlans.jsx:1-157](file://src/components/AdminLessonPlans.jsx#L1-L157)
- [lessonPlanApi.js:1-127](file://src/utils/lessonPlanApi.js#L1-L127)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [herostyles.css:1-51](file://src/styles/herostyles.css#L1-L51)
- [Contact.css:1-147](file://src/styles/Contact.css#L1-L147)
- [LessonPlanDoc.css:1-213](file://src/styles/LessonPlanDoc.css#L1-L213)
- [AdminPages.css:1-800](file://src/styles/AdminPages.css#L1-L800)

## Core Components
- About: Renders dynamic mission and highlights by fetching settings from Supabase.
- Contact: Provides a contact form that sends messages via EmailJS and displays success/error feedback.
- Hero: Displays a Bootstrap carousel of images and captions fetched from Supabase settings.
- LessonPlanDoc: Renders a professional, print-ready lesson plan document with school branding.
- AdminLessonPlans: Lists, filters, reviews, and previews lesson plans; integrates with lessonPlanApi for data operations.

**Section sources**
- [About.jsx:1-84](file://src/components/About.jsx#L1-L84)
- [Contact.jsx:1-166](file://src/components/Contact.jsx#L1-L166)
- [Hero.jsx:1-76](file://src/components/Hero.jsx#L1-L76)
- [LessonPlanDoc.jsx:1-148](file://src/components/LessonPlanDoc.jsx#L1-L148)
- [AdminLessonPlans.jsx:1-157](file://src/components/AdminLessonPlans.jsx#L1-L157)

## Architecture Overview
The system uses a client-side React architecture with Supabase as the backend. Public components read content from a settings table, while administrative features manage structured lesson plan records. Data normalization ensures consistent shapes between forms, APIs, and print templates.

```mermaid
sequenceDiagram
participant User as "User"
participant Contact as "Contact.jsx"
participant EmailJS as "EmailJS"
participant Supabase as "Supabase Client"
participant Settings as "jmis_settings"
User->>Contact : Fill form and submit
Contact->>Contact : Validate inputs (HTML required)
Contact->>EmailJS : Send message via service/template/publicKey
EmailJS-->>Contact : Response status
Contact->>Contact : Show success or error message
Note over Contact,Settings : Contact also reads contact info from jmis_settings
```

**Diagram sources**
- [Contact.jsx:1-166](file://src/components/Contact.jsx#L1-L166)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Detailed Component Analysis

### About Component
Purpose:
- Fetches site settings from Supabase and renders mission text, highlights, and closing statement.

Data Flow:
- On mount, About queries jmis_settings and stores the result in state.
- It then renders aboutContent.text, aboutContent.details, and aboutContent.text2 if present.

Validation:
- No client-side validation; relies on server-side configuration and safe rendering.

Error Handling:
- Logs errors when fetching settings; gracefully handles missing fields with optional chaining.

Responsive Design:
- Uses CSS classes defined in About.css (not included here).

Usage Example:
- Render <About /> within a page layout to display dynamic school information.

**Section sources**
- [About.jsx:1-84](file://src/components/About.jsx#L1-L84)

### Contact Component
Purpose:
- Presents contact details and a form to send messages via EmailJS.

Form Handling:
- Controlled inputs for name, email, and message.
- Prevents default form submission and sets submitting state.

Validation:
- HTML5 required attributes enforce basic validation.
- Additional validation can be added before calling EmailJS.

Submission Workflow:
- Calls EmailJS.send with serviceId, templateId, publicKey, and templateParams.
- On success, clears the form and shows a success message.
- On failure, logs the error and displays an error message.

Security Considerations:
- ServiceId, templateId, and publicKey are embedded in the client; ensure they are scoped appropriately and consider rotating keys.
- Avoid exposing sensitive secrets; prefer server-side email sending for production.

Responsive Design:
- Styled via Contact.css with accessible focus states and clear button feedback.

Usage Example:
- Render <Contact /> to provide a “Get in Touch” section with live feedback.

```mermaid
flowchart TD
Start(["Submit Form"]) --> Validate["Validate Inputs (HTML required)"]
Validate --> Valid{"Valid?"}
Valid --> |No| Stop["Stop (browser validation)"]
Valid --> |Yes| Send["Call EmailJS.send()"]
Send --> Status{"Status 200?"}
Status --> |Yes| Success["Show success message<br/>Reset form"]
Status --> |No| Error["Show error message"]
Success --> End(["Done"])
Error --> End
```

**Diagram sources**
- [Contact.jsx:48-88](file://src/components/Contact.jsx#L48-L88)

**Section sources**
- [Contact.jsx:1-166](file://src/components/Contact.jsx#L1-L166)
- [Contact.css:1-147](file://src/styles/Contact.css#L1-L147)

### Hero Component
Purpose:
- Displays a Bootstrap carousel of images and captions sourced from Supabase settings.

Visual Presentation:
- Uses react-bootstrap Carousel with auto-interval and pause behavior.
- Each slide maps to heroContent entries, showing image and caption.

Animation Effects:
- Carousel transitions are handled by Bootstrap; styling customizes indicators and captions.

Responsive Design:
- Images scale to viewport width; media queries adjust indicator spacing on smaller screens.

Data Flow:
- Fetches jmis_settings.single() and renders heroContent array items.

Usage Example:
- Render <Hero /> at the top of the homepage to showcase featured visuals.

```mermaid
sequenceDiagram
participant User as "User"
participant Hero as "Hero.jsx"
participant Supabase as "Supabase Client"
participant Settings as "jmis_settings"
User->>Hero : Load page
Hero->>Supabase : select('*').single()
Supabase-->>Hero : settings object
Hero->>Hero : Map heroContent to Carousel slides
Hero-->>User : Render carousel with images and captions
```

**Diagram sources**
- [Hero.jsx:1-76](file://src/components/Hero.jsx#L1-L76)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [Hero.jsx:1-76](file://src/components/Hero.jsx#L1-L76)
- [herostyles.css:1-51](file://src/styles/herostyles.css#L1-L51)

### LessonPlanDoc Component
Purpose:
- Renders a print-ready lesson plan document mirroring the school’s paper form.

Rendering Logic:
- Accepts a normalized plan object and optional school branding.
- Displays header, metadata grid, lesson structure steps, evaluation/homework, and sign-off sections.

Print Behavior:
- Uses id="lp-print" and @media print rules to isolate the document during printing.

Data Normalization:
- Expects steps as an array of objects with step/time/teacher/student fields.

Usage Example:
- Pass a normalized plan row from lessonPlanApi.normalize to render a printable document.

```mermaid
classDiagram
class LessonPlanDoc {
+plan : Object
+school : Object
+render() JSX
}
class PlanRow {
+subject : string
+class : string
+topic : string
+sub_topic : string
+term : string
+week : number
+lesson_no : number
+duration : string
+age : string
+academic_session : string
+objectives : string
+prior_knowledge : string
+resources : string
+possible_problems : string
+steps : Step[]
+evaluation : string
+homework : string
+teacher_name : string
+head_teacher : string
+lesson_date : string
}
class Step {
+step : string
+time : string
+teacher : string
+student : string
}
LessonPlanDoc --> PlanRow : "renders"
PlanRow --> Step : "contains"
```

**Diagram sources**
- [LessonPlanDoc.jsx:1-148](file://src/components/LessonPlanDoc.jsx#L1-L148)
- [lessonPlanApi.js:48-56](file://src/utils/lessonPlanApi.js#L48-L56)

**Section sources**
- [LessonPlanDoc.jsx:1-148](file://src/components/LessonPlanDoc.jsx#L1-L148)
- [LessonPlanDoc.css:1-213](file://src/styles/LessonPlanDoc.css#L1-L213)

### AdminLessonPlans Component
Purpose:
- Provides an administrative interface to list, filter, review, and preview lesson plans.

Features:
- Loads plans via lessonPlanApi.listPlans().
- Filters by class and review status; supports free-text search.
- Updates review status via setReview(), updating local state and showing toast notifications.
- Opens a full-screen overlay to preview and print a plan using LessonPlanDoc.

Data Flow:
- Initializes current user email via supabase.auth.getUser().
- Maintains rows, loading, filters, and preview state.

Administrative Workflow:
- Select a plan → Preview → Print/Save as PDF → Close.
- Change status dropdown per row → Update via API → Reflect changes immediately.

```mermaid
sequenceDiagram
participant Admin as "AdminUser"
participant AdminLP as "AdminLessonPlans.jsx"
participant API as "lessonPlanApi.js"
participant DB as "Supabase jmis_lesson_plans"
participant Doc as "LessonPlanDoc.jsx"
Admin->>AdminLP : Open page
AdminLP->>API : listPlans()
API->>DB : SELECT * ORDER BY updated_at DESC LIMIT 500
DB-->>API : Rows
API-->>AdminLP : Normalized rows
Admin->>AdminLP : Filter/Search
Admin->>AdminLP : Change status
AdminLP->>API : setReview(id, status, reviewer)
API->>DB : UPDATE review_status, reviewed_by
DB-->>API : Updated row
API-->>AdminLP : Updated row
Admin->>AdminLP : Preview plan
AdminLP->>Doc : Render plan in overlay
Admin->>Doc : Print / Save as PDF
```

**Diagram sources**
- [AdminLessonPlans.jsx:1-157](file://src/components/AdminLessonPlans.jsx#L1-L157)
- [lessonPlanApi.js:58-126](file://src/utils/lessonPlanApi.js#L58-L126)
- [LessonPlanDoc.jsx:1-148](file://src/components/LessonPlanDoc.jsx#L1-L148)

**Section sources**
- [AdminLessonPlans.jsx:1-157](file://src/components/AdminLessonPlans.jsx#L1-L157)
- [lessonPlanApi.js:1-127](file://src/utils/lessonPlanApi.js#L1-L127)
- [AdminPages.css:1-800](file://src/styles/AdminPages.css#L1-L800)

## Dependency Analysis
- About, Contact, and Hero depend on supabaseClient.js to fetch settings.
- AdminLessonPlans depends on lessonPlanApi.js for data operations and LessonPlanDoc for rendering.
- Styles are modular and component-specific, ensuring separation of concerns.

```mermaid
graph LR
Supabase["supabaseClient.js"] --> About["About.jsx"]
Supabase --> Contact["Contact.jsx"]
Supabase --> Hero["Hero.jsx"]
API["lessonPlanApi.js"] --> AdminLP["AdminLessonPlans.jsx"]
AdminLP --> Doc["LessonPlanDoc.jsx"]
```

**Diagram sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [About.jsx:1-84](file://src/components/About.jsx#L1-L84)
- [Contact.jsx:1-166](file://src/components/Contact.jsx#L1-L166)
- [Hero.jsx:1-76](file://src/components/Hero.jsx#L1-L76)
- [lessonPlanApi.js:1-127](file://src/utils/lessonPlanApi.js#L1-L127)
- [AdminLessonPlans.jsx:1-157](file://src/components/AdminLessonPlans.jsx#L1-L157)
- [LessonPlanDoc.jsx:1-148](file://src/components/LessonPlanDoc.jsx#L1-L148)

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [About.jsx:1-84](file://src/components/About.jsx#L1-L84)
- [Contact.jsx:1-166](file://src/components/Contact.jsx#L1-L166)
- [Hero.jsx:1-76](file://src/components/Hero.jsx#L1-L76)
- [lessonPlanApi.js:1-127](file://src/utils/lessonPlanApi.js#L1-L127)
- [AdminLessonPlans.jsx:1-157](file://src/components/AdminLessonPlans.jsx#L1-L157)
- [LessonPlanDoc.jsx:1-148](file://src/components/LessonPlanDoc.jsx#L1-L148)

## Performance Considerations
- Settings Fetching:
  - Cache settings locally (e.g., localStorage or context) to avoid repeated network calls across components.
  - Use single-row selects where possible (already used in About and Hero).
- Large Documents:
  - Defer heavy rendering until needed (preview overlay already isolates document rendering).
  - Limit initial dataset size (listPlans limits to 500 rows).
- Image Optimization:
  - Serve optimized images via CDN; use appropriate formats and sizes.
- Print Performance:
  - Ensure only necessary elements are visible during print (@media print rules are already applied).

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common Issues:
- Settings Not Loading:
  - Verify Supabase URL and anon key in environment variables.
  - Check network requests and console errors when fetching jmis_settings.
- EmailJS Failures:
  - Confirm serviceId, templateId, and publicKey are correct.
  - Inspect browser console for EmailJS errors and CORS issues.
- Lesson Plan Review Errors:
  - Ensure user is authenticated and has permission to update review_status.
  - Validate that setReview receives valid status values from REVIEW_STATUSES.

Debugging Tips:
- Log state changes in AdminLessonPlans to track filtering and updates.
- Use browser DevTools to inspect Supabase queries and responses.
- Test print output in different browsers to ensure consistent formatting.

**Section sources**
- [Contact.jsx:48-88](file://src/components/Contact.jsx#L48-L88)
- [AdminLessonPlans.jsx:32-52](file://src/components/AdminLessonPlans.jsx#L32-L52)
- [lessonPlanApi.js:118-126](file://src/utils/lessonPlanApi.js#L118-L126)

## Conclusion
The content components provide a robust foundation for displaying dynamic school information, handling user inquiries, showcasing visual content, and managing lesson plans through an administrative workflow. By leveraging Supabase for data persistence, EmailJS for messaging, and well-structured React components with modular styles, the application achieves clarity, maintainability, and scalability. Following the outlined best practices for security, performance, and user experience will further strengthen the system.

[No sources needed since this section summarizes without analyzing specific files]