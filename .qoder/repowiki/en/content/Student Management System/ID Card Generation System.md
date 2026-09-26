# ID Card Generation System

<cite>
**Referenced Files in This Document**
- [page.jsx](file://app/idcards/page.jsx)
- [IdCards.jsx](file://src/pages_components/IdCards.jsx)
- [AttendanceTaker.jsx](file://src/pages_components/AttendanceTaker.jsx)
- [supabaseClient.js](file://src/supabaseClient.js)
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
This document explains the student ID card generation system, including template-based card creation, branding and layout customization, integration with student profiles for automatic data population, printing capabilities, batch generation, QR code usage with the attendance system, security considerations, and operational guidance for common tasks such as customizing layouts and generating cards for new cohorts.

The system is implemented as a client-side Next.js feature that:
- Loads students from the database
- Generates QR codes per student
- Renders front/back card templates
- Exports PDFs using html2canvas and jsPDF
- Integrates with an attendance module that scans the same QR format to record check-ins/check-outs

## Project Structure
The ID card feature is exposed via a Next.js route and a React component:
- Route entry point: app/idcards/page.jsx
- Feature implementation: src/pages_components/IdCards.jsx
- Attendance integration (QR scanning): src/pages_components/AttendanceTaker.jsx
- Database client: src/supabaseClient.js

```mermaid
graph TB
A["Next.js Route<br/>app/idcards/page.jsx"] --> B["ID Cards UI<br/>src/pages_components/IdCards.jsx"]
B --> C["Supabase Client<br/>src/supabaseClient.js"]
B --> D["Student Data<br/>jmis_student"]
B --> E["School Settings<br/>jmis_settings"]
B --> F["QR Codes<br/>qrcode library"]
B --> G["PDF Export<br/>html2canvas + jsPDF"]
H["Attendance Scanner<br/>src/pages_components/AttendanceTaker.jsx"] --> I["QR Payload Parser"]
I --> J["Mark Student Present<br/>jmis_attendance"]
```

**Diagram sources**
- [page.jsx:1-25](file://app/idcards/page.jsx#L1-L25)
- [IdCards.jsx:1-394](file://src/pages_components/IdCards.jsx#L1-L394)
- [AttendanceTaker.jsx:30-45](file://src/pages_components/AttendanceTaker.jsx#L30-L45)
- [AttendanceTaker.jsx:168-247](file://src/pages_components/AttendanceTaker.jsx#L168-L247)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [page.jsx:1-25](file://app/idcards/page.jsx#L1-L25)
- [IdCards.jsx:1-394](file://src/pages_components/IdCards.jsx#L1-L394)
- [AttendanceTaker.jsx:1-200](file://src/pages_components/AttendanceTaker.jsx#L1-L200)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Core Components
- ID Cards page wrapper: Disables server-side rendering for the feature and renders the client component.
- IdCards component: Handles authentication, role checks, student loading, QR generation, card preview, selection, and PDF export.
- AttendanceTaker component: Scans QR codes on ID cards and records attendance.

Key responsibilities:
- Template rendering: Front and back card layouts with school branding and student details.
- Data integration: Fetches student records and school settings; resolves passport images from storage.
- QR generation: Encodes student identity into scannable QR codes.
- Printing: Converts rendered DOM nodes to high-resolution images and composes a PDF.

**Section sources**
- [page.jsx:1-25](file://app/idcards/page.jsx#L1-L25)
- [IdCards.jsx:57-113](file://src/pages_components/IdCards.jsx#L57-L113)
- [IdCards.jsx:115-157](file://src/pages_components/IdCards.jsx#L115-L157)
- [IdCards.jsx:165-213](file://src/pages_components/IdCards.jsx#L165-L213)
- [IdCards.jsx:216-250](file://src/pages_components/IdCards.jsx#L216-L250)
- [AttendanceTaker.jsx:283-328](file://src/pages_components/AttendanceTaker.jsx#L283-L328)

## Architecture Overview
The ID card flow connects user actions to data retrieval, QR generation, and PDF export. The attendance scanner consumes the same QR payload format to verify and mark attendance.

```mermaid
sequenceDiagram
participant Admin as "Admin/Dev User"
participant Route as "Next.js Route<br/>app/idcards/page.jsx"
participant UI as "IdCards.jsx"
participant DB as "Supabase (jmis_student, jmis_settings)"
participant QR as "qrcode"
participant PDF as "html2canvas + jsPDF"
participant Att as "AttendanceTaker.jsx"
Admin->>Route : Open /idcards
Route-->>UI : Render client component
UI->>DB : Load roles, settings, students
UI->>QR : Generate QR per student {sid,name,class}
UI->>UI : Render front/back templates
Admin->>UI : Select one or many cards
UI->>PDF : Capture DOM nodes at scale=3
PDF-->>Admin : Download PDF file(s)
Note over Att,UI : QR payload format is JSON {sid,name,class}
Att->>Att : Scan QR code
Att->>DB : Verify student by name+class
Att->>DB : Record attendance (check-in/out)
```

**Diagram sources**
- [page.jsx:1-25](file://app/idcards/page.jsx#L1-L25)
- [IdCards.jsx:115-157](file://src/pages_components/IdCards.jsx#L115-L157)
- [IdCards.jsx:216-250](file://src/pages_components/IdCards.jsx#L216-L250)
- [AttendanceTaker.jsx:283-328](file://src/pages_components/AttendanceTaker.jsx#L283-L328)
- [AttendanceTaker.jsx:168-247](file://src/pages_components/AttendanceTaker.jsx#L168-L247)

## Detailed Component Analysis

### ID Cards Page Wrapper
- Disables SSR to avoid browser-only dependencies during initial render.
- Dynamically imports the heavy client component.
- Provides a minimal shell that returns the IdCards component once mounted.

Security and access:
- The actual permission gating occurs inside the IdCards component, allowing only administrators or developers.

**Section sources**
- [page.jsx:1-25](file://app/idcards/page.jsx#L1-L25)

### IdCards Component
Responsibilities:
- Authentication and role checks
- Loading school settings and paginated student list
- Generating QR codes per student
- Rendering front/back card templates
- Selection and batch operations
- PDF export

Template and branding:
- Fixed CR-80 dimensions: 54mm width × 85.6mm height.
- Front header includes school logo, school name, and “STUDENT ID CARD” label.
- Body includes student photo, name, gender, and QR code.
- Back includes school contact info (from settings), student name/class, return message, and footer branding.

Data integration:
- Students are fetched from jmis_student with fields id, name, class, sex, passport.
- Passport images are resolved via Supabase Storage public URLs.
- School settings include session and contact content (address, phone, email).

QR generation:
- Uses qrcode library to generate a Data URL for each student.
- Payload: JSON object containing sid, name, class.
- QR size: 1000px with margin to ensure scannability at printed size.

Printing:
- Uses html2canvas to capture DOM nodes at scale=3 for high-quality output.
- Uses jsPDF to create a portrait PDF sized exactly to CR-80 dimensions.
- Each card side becomes a separate page; single-card exports use a filename based on the student’s sanitized name; batch exports use a generic name.

Selection and search:
- Supports selecting individual cards or all loaded cards.
- Client-side search filters by student name across currently loaded pages.

Preview:
- Modal shows full-size front/back for a selected student and allows exporting just that card.

Error handling:
- Toast notifications for failures in loading students, QR generation, and PDF export.
- Graceful fallbacks when passport images are missing.

```mermaid
flowchart TD
Start(["Open ID Cards"]) --> Auth["Load user & roles"]
Auth --> Allowed{"Allowed?"}
Allowed --> |No| Deny["Show access denied"]
Allowed --> |Yes| LoadData["Load settings + students"]
LoadData --> GenQR["Generate QR codes per student"]
GenQR --> Render["Render front/back templates"]
Render --> Actions{"User Action"}
Actions --> |Select/Preview| Preview["Preview modal"]
Actions --> |Export| Capture["Capture DOM at scale=3"]
Capture --> Compose["Compose PDF pages"]
Compose --> Save["Download PDF"]
Preview --> Save
```

**Diagram sources**
- [IdCards.jsx:57-113](file://src/pages_components/IdCards.jsx#L57-L113)
- [IdCards.jsx:115-157](file://src/pages_components/IdCards.jsx#L115-L157)
- [IdCards.jsx:165-213](file://src/pages_components/IdCards.jsx#L165-L213)
- [IdCards.jsx:216-250](file://src/pages_components/IdCards.jsx#L216-L250)

**Section sources**
- [IdCards.jsx:57-113](file://src/pages_components/IdCards.jsx#L57-L113)
- [IdCards.jsx:115-157](file://src/pages_components/IdCards.jsx#L115-L157)
- [IdCards.jsx:165-213](file://src/pages_components/IdCards.jsx#L165-L213)
- [IdCards.jsx:216-250](file://src/pages_components/IdCards.jsx#L216-L250)
- [IdCards.jsx:252-394](file://src/pages_components/IdCards.jsx#L252-L394)

### Attendance Integration (QR Scanning)
The attendance module reads the same QR payload format produced by the ID card generator:
- Parses JSON payloads like {sid,name,class}.
- Validates the student exists by matching name and class.
- Records attendance using a shared function that supports check-in, sign-out, and re-check-in logic.

```mermaid
sequenceDiagram
participant Scanner as "Camera Scanner"
participant Att as "AttendanceTaker.jsx"
participant Parser as "parseQrPayload"
participant DB as "Supabase (jmis_student, jmis_attendance)"
Scanner->>Att : Decoded QR text
Att->>Parser : Parse payload
Parser-->>Att : {sid,name,class}
Att->>DB : Verify student by name+class
DB-->>Att : Matched student
Att->>DB : Mark present/sign-out/re-check-in
DB-->>Att : Updated attendance row
```

**Diagram sources**
- [AttendanceTaker.jsx:30-45](file://src/pages_components/AttendanceTaker.jsx#L30-L45)
- [AttendanceTaker.jsx:283-328](file://src/pages_components/AttendanceTaker.jsx#L283-L328)
- [AttendanceTaker.jsx:168-247](file://src/pages_components/AttendanceTaker.jsx#L168-L247)

**Section sources**
- [AttendanceTaker.jsx:30-45](file://src/pages_components/AttendanceTaker.jsx#L30-L45)
- [AttendanceTaker.jsx:283-328](file://src/pages_components/AttendanceTaker.jsx#L283-L328)
- [AttendanceTaker.jsx:168-247](file://src/pages_components/AttendanceTaker.jsx#L168-L247)

## Dependency Analysis
- Next.js route depends on dynamic import of the client component.
- IdCards component depends on:
  - Supabase client for auth, student data, settings, and storage URLs
  - qrcode library for QR generation
  - html2canvas and jsPDF for PDF export
  - react-bootstrap for UI components
- AttendanceTaker depends on:
  - html5-qrcode for camera-based QR scanning
  - Supabase client for verification and attendance updates

```mermaid
graph LR
Route["app/idcards/page.jsx"] --> UI["src/pages_components/IdCards.jsx"]
UI --> SB["src/supabaseClient.js"]
UI --> QR["qrcode"]
UI --> HC["html2canvas"]
UI --> JP["jsPDF"]
Att["src/pages_components/AttendanceTaker.jsx"] --> HQ["html5-qrcode"]
Att --> SB
```

**Diagram sources**
- [page.jsx:1-25](file://app/idcards/page.jsx#L1-L25)
- [IdCards.jsx:1-394](file://src/pages_components/IdCards.jsx#L1-L394)
- [AttendanceTaker.jsx:283-328](file://src/pages_components/AttendanceTaker.jsx#L283-L328)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [page.jsx:1-25](file://app/idcards/page.jsx#L1-L25)
- [IdCards.jsx:1-394](file://src/pages_components/IdCards.jsx#L1-L394)
- [AttendanceTaker.jsx:283-328](file://src/pages_components/AttendanceTaker.jsx#L283-L328)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Performance Considerations
- Pagination: Students are loaded in batches of 100 to reduce memory pressure and improve initial load time.
- QR generation: Parallelized per page load; consider debouncing if adding more rows dynamically.
- PDF export: Uses scale=3 for high resolution; large batches will increase processing time and memory usage. Prefer exporting smaller groups or single cards for better responsiveness.
- Image handling: Passport images are fetched via public URLs; ensure CORS is configured correctly to avoid canvas tainting.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Access denied: Ensure the logged-in user has admin or developer privileges. The ID cards page restricts access to these roles.
- QR not scanning: Confirm the QR payload matches the expected format {sid,name,class}. The scanner also accepts pipe-separated values but prefers JSON.
- Camera unavailable: Use manual check-in if HTTPS or camera permissions are not available.
- Missing passport image: The system falls back to a default placeholder; verify storage configuration and public URL resolution.
- PDF generation failure: Check browser console for errors; ensure html2canvas and jsPDF can load successfully and that images are accessible without CORS issues.

Operational tips:
- Batch generation: Use “Select All” or select specific cards before downloading. Single-card exports name files after the student’s sanitized name.
- Search: Use the built-in search to filter students by name across currently loaded pages.
- Preview: Click a card to open the full-size preview and export a single card quickly.

**Section sources**
- [IdCards.jsx:77-80](file://src/pages_components/IdCards.jsx#L77-L80)
- [IdCards.jsx:115-157](file://src/pages_components/IdCards.jsx#L115-L157)
- [IdCards.jsx:216-250](file://src/pages_components/IdCards.jsx#L216-L250)
- [AttendanceTaker.jsx:283-328](file://src/pages_components/AttendanceTaker.jsx#L283-L328)

## Conclusion
The ID card generation system provides a robust, template-driven workflow for producing professional student ID cards with integrated QR codes that power the attendance system. It supports brand-consistent layouts, automated population of student information, batch operations, and high-quality PDF export. Administrators and developers can customize branding elements and control access through role checks. For best results, ensure proper CORS configuration for images, maintain consistent QR payload formats, and leverage pagination and selective exports to optimize performance.

[No sources needed since this section summarizes without analyzing specific files]