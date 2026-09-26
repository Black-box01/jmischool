# Question Management and Bank

<cite>
**Referenced Files in This Document**
- [CbtQuestions.jsx](file://src/pages_components/CbtQuestions.jsx)
- [FINAL_cbt_tables.sql](file://src/api/FINAL_cbt_tables.sql)
- [cbt_completion_essay_schema.sql](file://src/api/cbt_completion_essay_schema.sql)
- [cbt_questions_add_term.sql](file://src/api/cbt_questions_add_term.sql)
- [cbtTemplate.json](file://public/cbtTemplate.json)
- [completionTemplate.json](file://public/completionTemplate.json)
- [essayTemplate.json](file://public/essayTemplate.json)
- [CBT_COMPLETION_ESSAY_GUIDE.md](file://CBT_COMPLETION_ESSAY_GUIDE.md)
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
This document explains the CBT question management system that supports three session types:
- Objective assessments (multiple choice)
- Completion assessments (fill-in-the-blank)
- Essay assessments (free text)

It covers the question bank architecture, creation workflows (manual entry, JSON import, DOCX parsing), data structures, validation rules, storage across database tables, filtering and search, image upload, archiving behavior, and export to MS Word documents.

## Project Structure
The CBT question management feature is implemented as a Next.js page component backed by Supabase for authentication, database, and storage. The public directory contains JSON templates for each session type. SQL migration scripts define the database schema for completion and essay sessions and add term support for objective questions.

```mermaid
graph TB
UI["CbtQuestions.jsx<br/>Question Bank UI"] --> DB_OBJ["jmis_cbtQuestions<br/>Objective sets"]
UI --> DB_COMP["jmis_cbt_completion<br/>Completion sets"]
UI --> DB_ESS["jmis_cbt_essay<br/>Essay sets"]
UI --> STORAGE["Supabase Storage<br/>cbt bucket"]
UI --> TPL_JSON["Templates<br/>cbtTemplate.json<br/>completionTemplate.json<br/>essayTemplate.json"]
UI --> DOCX["DOCX Template<br/>CBT_Question.docx"]
```

**Diagram sources**
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [CbtQuestions.jsx:213-231](file://src/pages_components/CbtQuestions.jsx#L213-L231)
- [CbtQuestions.jsx:1017-1044](file://src/pages_components/CbtQuestions.jsx#L1017-L1044)
- [FINAL_cbt_tables.sql:9-35](file://src/api/FINAL_cbt_tables.sql#L9-L35)

**Section sources**
- [CbtQuestions.jsx:1-120](file://src/pages_components/CbtQuestions.jsx#L1-L120)
- [FINAL_cbt_tables.sql:1-50](file://src/api/FINAL_cbt_tables.sql#L1-L50)
- [cbt_completion_essay_schema.sql:1-95](file://src/api/cbt_completion_essay_schema.sql#L1-L95)
- [cbt_questions_add_term.sql:1-15](file://src/api/cbt_questions_add_term.sql#L1-L15)
- [cbtTemplate.json:1-17](file://public/cbtTemplate.json#L1-L17)
- [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)

## Core Components
- Question Bank UI and state management: loads all question sets from three tables, merges them with a sessionType field, and renders cards with filters and actions.
- Creation workflow: manual entry, JSON import, and DOCX parsing using mammoth.js.
- Data persistence: inserts or updates records into the appropriate table based on session type.
- Image handling: uploads images to Supabase storage and attaches a reference to the question set.
- Filtering and search: purpose, class, subject, term, session type, and archive toggle.
- Export: generates an MS Word .doc file from the current question set.

Key responsibilities are concentrated in the main component file.

**Section sources**
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [CbtQuestions.jsx:314-512](file://src/pages_components/CbtQuestions.jsx#L314-L512)
- [CbtQuestions.jsx:732-864](file://src/pages_components/CbtQuestions.jsx#L732-L864)
- [CbtQuestions.jsx:978-986](file://src/pages_components/CbtQuestions.jsx#L978-L986)
- [CbtQuestions.jsx:233-269](file://src/pages_components/CbtQuestions.jsx#L233-L269)

## Architecture Overview
The system uses a client-side React component that communicates directly with Supabase. It consolidates data from three separate tables into a unified view and applies client-side filters.

```mermaid
sequenceDiagram
participant User as "User"
participant UI as "CbtQuestions.jsx"
participant SB as "Supabase Client"
participant DB as "Database Tables"
participant Store as "Supabase Storage"
User->>UI : Open Question Bank
UI->>SB : Auth check + fetch roles
UI->>DB : SELECT * FROM jmis_cbtQuestions
UI->>DB : SELECT * FROM jmis_cbt_completion
UI->>DB : SELECT * FROM jmis_cbt_essay
DB-->>UI : All question sets
UI->>UI : Merge with sessionType and apply filters
User->>UI : Add/Edit/Delete/Export
UI->>Store : Upload image (optional)
UI->>DB : INSERT/UPDATE/DELETE per session type
UI-->>User : Toast notifications and updated list
```

**Diagram sources**
- [CbtQuestions.jsx:151-201](file://src/pages_components/CbtQuestions.jsx#L151-L201)
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [CbtQuestions.jsx:213-231](file://src/pages_components/CbtQuestions.jsx#L213-L231)
- [CbtQuestions.jsx:732-864](file://src/pages_components/CbtQuestions.jsx#L732-L864)

## Detailed Component Analysis

### Session Types and Data Structures
Each session type has a distinct question structure:

- Objective (multiple choice)
  - Fields: questionText, answerOptions[] where each option has answerText and isCorrect.
  - Example template fields: question, options[], correctAnswer.

- Completion (fill-in-the-blank)
  - Fields: questionText, expectedAnswers[], acceptableSynonyms[], requiredKeywords[], points.

- Essay (free text)
  - Fields: questionText, expectedAnswer, requiredKeywords[], acceptableSynonyms[], minWords, points.

These structures are normalized when importing JSON and used consistently in the UI and email notifications.

```mermaid
classDiagram
class ObjectiveQuestion {
+string questionText
+Option[] answerOptions
}
class Option {
+string answerText
+boolean isCorrect
}
class CompletionQuestion {
+string questionText
+string[] expectedAnswers
+string[] acceptableSynonyms
+string[] requiredKeywords
+number points
}
class EssayQuestion {
+string questionText
+string expectedAnswer
+string[] requiredKeywords
+string[] acceptableSynonyms
+number minWords
+number points
}
```

**Diagram sources**
- [CbtQuestions.jsx:361-389](file://src/pages_components/CbtQuestions.jsx#L361-L389)
- [CbtQuestions.jsx:896-927](file://src/pages_components/CbtQuestions.jsx#L896-L927)
- [cbtTemplate.json:1-17](file://public/cbtTemplate.json#L1-L17)
- [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)

**Section sources**
- [CbtQuestions.jsx:361-389](file://src/pages_components/CbtQuestions.jsx#L361-L389)
- [CbtQuestions.jsx:896-927](file://src/pages_components/CbtQuestions.jsx#L896-L927)
- [cbtTemplate.json:1-17](file://public/cbtTemplate.json#L1-L17)
- [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)

### Question Creation Workflow

#### Manual Entry
- Users select a session type, then fill in metadata (subject, class, term, duration, purpose) and build one or more questions according to the selected session type.
- For objective questions, users add options and mark exactly one correct answer.
- For completion and essay questions, users provide expected answers, keywords, synonyms, and scoring parameters.

```mermaid
flowchart TD
Start(["Open Add New"]) --> ChooseType["Select Session Type"]
ChooseType --> FillMeta["Fill Metadata<br/>Subject, Class, Term, Duration, Purpose"]
FillMeta --> BuildQs["Build Questions<br/>Per Session Type Rules"]
BuildQs --> Save["Save to Database"]
Save --> Notify["Audit Log + Email Notification"]
Notify --> End(["Refresh List"])
```

**Diagram sources**
- [CbtQuestions.jsx:314-331](file://src/pages_components/CbtQuestions.jsx#L314-L331)
- [CbtQuestions.jsx:1288-1599](file://src/pages_components/CbtQuestions.jsx#L1288-L1599)
- [CbtQuestions.jsx:732-864](file://src/pages_components/CbtQuestions.jsx#L732-L864)

**Section sources**
- [CbtQuestions.jsx:314-331](file://src/pages_components/CbtQuestions.jsx#L314-L331)
- [CbtQuestions.jsx:1288-1599](file://src/pages_components/CbtQuestions.jsx#L1288-L1599)
- [CbtQuestions.jsx:732-864](file://src/pages_components/CbtQuestions.jsx#L732-L864)

#### JSON Import
- Accepts JSON arrays tailored to the selected session type.
- Normalizes imported items into the internal question model.
- Validates that the uploaded file is an array and provides feedback if invalid.

```mermaid
flowchart TD
Start(["Upload JSON"]) --> Read["Read File Text"]
Read --> Parse["JSON.parse()"]
Parse --> Validate{"Array?"}
Validate --> |No| Error["Show error: Invalid format"]
Validate --> |Yes| Normalize["Normalize per session type"]
Normalize --> SetState["Set questionsData"]
SetState --> Modal["Open modal for review/edit"]
```

**Diagram sources**
- [CbtQuestions.jsx:344-391](file://src/pages_components/CbtQuestions.jsx#L344-L391)

**Section sources**
- [CbtQuestions.jsx:344-391](file://src/pages_components/CbtQuestions.jsx#L344-L391)

#### DOCX Parsing with mammoth.js
- Uses window.mammoth.extractRawText to parse DOCX files.
- Parses numbered questions, multiple-choice options, and answer lines.
- Marks correct answers when detected; otherwise leaves options unmarked for later editing.
- Validates at least two options per question.

```mermaid
flowchart TD
Start(["Upload DOCX"]) --> Extract["mammoth extractRawText"]
Extract --> Lines["Split into lines"]
Lines --> DetectQ["Detect numbered questions"]
DetectQ --> DetectOpts["Detect A-D options"]
DetectOpts --> DetectAns["Detect Answer line"]
DetectAns --> MarkCorrect["Mark correct option"]
MarkCorrect --> ValidateQs{"Valid questions?"}
ValidateQs --> |No| Error["Error: No valid questions"]
ValidateQs --> |Yes| SetState["Set questionsData"]
SetState --> WarnUnmarked["Warn if any unmarked answers"]
```

**Diagram sources**
- [CbtQuestions.jsx:392-498](file://src/pages_components/CbtQuestions.jsx#L392-L498)

**Section sources**
- [CbtQuestions.jsx:392-498](file://src/pages_components/CbtQuestions.jsx#L392-L498)

### Validation Rules
- JSON must be an array.
- DOCX must contain at least one question with at least two options.
- Objective questions require at least one marked correct answer for meaningful exports and grading.
- Completion and essay questions should include expected answers and keywords for effective evaluation.

**Section sources**
- [CbtQuestions.jsx:344-391](file://src/pages_components/CbtQuestions.jsx#L344-L391)
- [CbtQuestions.jsx:475-498](file://src/pages_components/CbtQuestions.jsx#L475-L498)

### Storage Mechanisms and Database Schema
The system stores question sets in three tables:
- jmis_cbtQuestions: Objective question sets
- jmis_cbt_completion: Completion question sets
- jmis_cbt_essay: Essay question sets

Common columns include id, subject, class, term, duration, purpose, questions (JSONB), image, created_at, updated_at. Indexes exist on subject, class, term, and purpose for performance.

```mermaid
erDiagram
JMISS_CBTQUESTIONS {
uuid id PK
text subject
text class
text term
integer duration
text purpose
jsonb questions
text image
timestamptz created_at
timestamptz updated_at
}
JMISS_CBTCOMPLETION {
uuid id PK
text subject
text class
text term
integer duration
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
integer duration
text purpose
jsonb questions
text image
timestamptz created_at
timestamptz updated_at
}
```

**Diagram sources**
- [FINAL_cbt_tables.sql:9-35](file://src/api/FINAL_cbt_tables.sql#L9-L35)
- [cbt_completion_essay_schema.sql:8-35](file://src/api/cbt_completion_essay_schema.sql#L8-L35)
- [cbt_questions_add_term.sql:1-15](file://src/api/cbt_questions_add_term.sql#L1-L15)

**Section sources**
- [FINAL_cbt_tables.sql:1-50](file://src/api/FINAL_cbt_tables.sql#L1-L50)
- [cbt_completion_essay_schema.sql:1-95](file://src/api/cbt_completion_essay_schema.sql#L1-L95)
- [cbt_questions_add_term.sql:1-15](file://src/api/cbt_questions_add_term.sql#L1-L15)

### Filtering and Search Capabilities
Users can filter question sets by:
- Purpose: practice, midterm, exam
- Class: predefined school classes
- Subject: substring match
- Term: First Term, Second Term, Third Term
- Session type: objective, completion, essay
- Archive status: current vs archived (based on update date)

```mermaid
flowchart TD
Filters["Filters:<br/>Purpose, Class, Subject, Term, Session Type"] --> Apply["Apply filters"]
Apply --> ArchiveToggle{"Show Archived?"}
ArchiveToggle --> |Yes| ShowArchived["Show sets older than 2 months"]
ArchiveToggle --> |No| ShowCurrent["Show current sets"]
ShowArchived --> Render["Render visible questions"]
ShowCurrent --> Render
```

**Diagram sources**
- [CbtQuestions.jsx:978-986](file://src/pages_components/CbtQuestions.jsx#L978-L986)
- [CbtQuestions.jsx:1053-1128](file://src/pages_components/CbtQuestions.jsx#L1053-L1128)

**Section sources**
- [CbtQuestions.jsx:978-986](file://src/pages_components/CbtQuestions.jsx#L978-L986)
- [CbtQuestions.jsx:1053-1128](file://src/pages_components/CbtQuestions.jsx#L1053-L1128)

### Image Upload Functionality
- Users can attach an image to a question set.
- Images are uploaded to the Supabase storage bucket named cbt.
- The stored filename is saved in the record’s image column and displayed via a base URL.

```mermaid
sequenceDiagram
participant User as "User"
participant UI as "CbtQuestions.jsx"
participant Store as "Supabase Storage"
participant DB as "Database"
User->>UI : Select image file
UI->>UI : FileReader preview
User->>UI : Save question set
UI->>Store : Upload file -> returns filename
UI->>DB : Insert/Update record with image filename
```

**Diagram sources**
- [CbtQuestions.jsx:213-231](file://src/pages_components/CbtQuestions.jsx#L213-L231)
- [CbtQuestions.jsx:866-876](file://src/pages_components/CbtQuestions.jsx#L866-L876)
- [CbtQuestions.jsx:743-755](file://src/pages_components/CbtQuestions.jsx#L743-L755)

**Section sources**
- [CbtQuestions.jsx:213-231](file://src/pages_components/CbtQuestions.jsx#L213-L231)
- [CbtQuestions.jsx:866-876](file://src/pages_components/CbtQuestions.jsx#L866-L876)
- [CbtQuestions.jsx:743-755](file://src/pages_components/CbtQuestions.jsx#L743-L755)

### Archiving Based on Update Dates
- A question set is considered archived if its updated_at (or created_at fallback) is older than two months.
- Developers can toggle between current and archived views and see counts.

```mermaid
flowchart TD
CheckDate["Check updated_at / created_at"] --> Compare{"Older than 2 months?"}
Compare --> |Yes| Archived["Mark as archived"]
Compare --> |No| Current["Mark as current"]
```

**Diagram sources**
- [CbtQuestions.jsx:46-52](file://src/pages_components/CbtQuestions.jsx#L46-L52)
- [CbtQuestions.jsx:1130-1146](file://src/pages_components/CbtQuestions.jsx#L1130-L1146)

**Section sources**
- [CbtQuestions.jsx:46-52](file://src/pages_components/CbtQuestions.jsx#L46-L52)
- [CbtQuestions.jsx:1130-1146](file://src/pages_components/CbtQuestions.jsx#L1130-L1146)

### Export to MS Word Documents
- Exports the current question set to a .doc file suitable for opening in MS Word.
- For objective questions, it lists options and marks the correct answer letter.

```mermaid
flowchart TD
Start(["Click Export DOC"]) --> BuildLines["Build lines:<br/>question, options, correct answer"]
BuildLines --> Blob["Create Blob application/msword"]
Blob --> Download["Trigger download link"]
Download --> Success["Toast success"]
```

**Diagram sources**
- [CbtQuestions.jsx:233-269](file://src/pages_components/CbtQuestions.jsx#L233-L269)

**Section sources**
- [CbtQuestions.jsx:233-269](file://src/pages_components/CbtQuestions.jsx#L233-L269)

## Dependency Analysis
- The UI depends on Supabase client for auth, database queries, and storage operations.
- Templates in public are referenced for download and import guidance.
- SQL migrations define the schema and indexes for efficient filtering.

```mermaid
graph LR
UI["CbtQuestions.jsx"] --> SUPABASE["Supabase Client"]
UI --> TPLS["Public Templates"]
SUPABASE --> DB["PostgreSQL Tables"]
SUPABASE --> STORE["Supabase Storage"]
```

**Diagram sources**
- [CbtQuestions.jsx:1-12](file://src/pages_components/CbtQuestions.jsx#L1-L12)
- [FINAL_cbt_tables.sql:1-50](file://src/api/FINAL_cbt_tables.sql#L1-L50)

**Section sources**
- [CbtQuestions.jsx:1-12](file://src/pages_components/CbtQuestions.jsx#L1-L12)
- [FINAL_cbt_tables.sql:1-50](file://src/api/FINAL_cbt_tables.sql#L1-L50)

## Performance Considerations
- Queries fetch all three tables in parallel to reduce load time.
- Database indexes on subject, class, term, and purpose improve filter performance.
- Client-side filtering avoids additional server requests but may increase render cost for large datasets.
- Image previews use FileReader for immediate feedback without extra network calls.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Unsupported file type during import: ensure you upload .json or .docx.
- No valid questions found after DOCX parsing: verify numbering, options, and answer lines.
- Unmarked correct answers in DOCX: edit the parsed questions to mark the correct option before saving.
- Email notifications failing: check email service configuration; failures do not block save operations.
- Not authorized: verify user credentials and role checks.

**Section sources**
- [CbtQuestions.jsx:494-496](file://src/pages_components/CbtQuestions.jsx#L494-L496)
- [CbtQuestions.jsx:482-498](file://src/pages_components/CbtQuestions.jsx#L482-L498)
- [CbtQuestions.jsx:1250-1286](file://src/pages_components/CbtQuestions.jsx#L1250-L1286)

## Conclusion
The CBT question management system provides a robust, multi-session-type question bank with flexible creation workflows, structured data models, and comprehensive filtering. It integrates with Supabase for secure storage and offers practical features like image attachments, archiving, and MS Word export. The design balances usability and performance while supporting both manual and bulk question ingestion.

[No sources needed since this section summarizes without analyzing specific files]