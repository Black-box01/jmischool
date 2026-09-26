# Question Creation and Import Methods

<cite>
**Referenced Files in This Document**
- [CbtQuestions.jsx](file://src/pages_components/CbtQuestions.jsx)
- [cbtTemplate.json](file://public/cbtTemplate.json)
- [completionTemplate.json](file://public/completionTemplate.json)
- [essayTemplate.json](file://public/essayTemplate.json)
- [cbt_completion_essay_schema.sql](file://src/api/cbt_completion_essay_schema.sql)
- [package.json](file://package.json)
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
This document explains how questions are created and imported for the CBT system, covering three primary methods:
- Manual entry through the form interface
- JSON file import with schema validation
- DOCX document parsing using mammoth.js

It also details the question data structure transformation for each session type (objective, completion, essay), file upload and validation rules, error handling mechanisms, template usage, and image integration with Supabase storage.

## Project Structure
The question creation and import functionality is implemented primarily in a single React component that orchestrates UI, state, file processing, and persistence to Supabase. Templates for JSON imports are provided as static files under public. Database schemas define separate tables for objective, completion, and essay sessions.

```mermaid
graph TB
subgraph "Frontend"
UI["CbtQuestions.jsx<br/>Form, Upload, Validation"]
Templates["Public Templates<br/>cbtTemplate.json<br/>completionTemplate.json<br/>essayTemplate.json"]
end
subgraph "Backend / Storage"
DB["Supabase Tables<br/>jmis_cbtQuestions<br/>jmis_cbtCompletion<br/>jmis_cbtEssay"]
Store["Supabase Storage Bucket 'cbt'"]
end
UI --> DB
UI --> Store
UI --> Templates
```

**Diagram sources**
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [CbtQuestions.jsx:213-231](file://src/pages_components/CbtQuestions.jsx#L213-L231)
- [cbt_completion_essay_schema.sql:8-35](file://src/api/cbt_completion_essay_schema.sql#L8-L35)

**Section sources**
- [CbtQuestions.jsx:1-100](file://src/pages_components/CbtQuestions.jsx#L1-L100)
- [cbt_completion_essay_schema.sql:1-35](file://src/api/cbt_completion_essay_schema.sql#L1-L35)

## Core Components
- Session types: objective, completion, essay
- Data persistence:
  - Objective: jmis_cbtQuestions
  - Completion: jmis_cbtCompletion
  - Essay: jmis_cbtEssay
- File processing:
  - JSON import with per-session-type transformation
  - DOCX parsing via mammoth.js
- Image handling:
  - Upload to Supabase storage bucket cbt
  - Store image filename reference in question set metadata

Key responsibilities:
- Form-driven creation and editing of question sets
- File upload and format validation
- Template-based scaffolding for consistent structures
- Error handling and user feedback via toast notifications
- Audit logging and email notifications on create/update/delete

**Section sources**
- [CbtQuestions.jsx:54-59](file://src/pages_components/CbtQuestions.jsx#L54-L59)
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [CbtQuestions.jsx:213-231](file://src/pages_components/CbtQuestions.jsx#L213-L231)

## Architecture Overview
The following sequence diagram shows the complete flow from user action to persisted data and optional image storage.

```mermaid
sequenceDiagram
participant User as "User"
participant UI as "CbtQuestions.jsx"
participant FS as "File System"
participant Mammoth as "mammoth.js"
participant SB as "Supabase DB"
participant ST as "Supabase Storage"
User->>UI : Select Session Type + Add New
UI->>FS : Open file picker (.json or .docx)
alt JSON Import
FS-->>UI : File content
UI->>UI : Validate array + transform by session type
else DOCX Import
FS-->>UI : ArrayBuffer
UI->>Mammoth : extractRawText()
Mammoth-->>UI : Raw text
UI->>UI : Parse lines into questions
end
UI->>ST : uploadImage(file) (optional)
ST-->>UI : fileName
UI->>SB : Insert question set (target table by session type)
SB-->>UI : Success
UI-->>User : Toast success + refresh list
```

**Diagram sources**
- [CbtQuestions.jsx:333-512](file://src/pages_components/CbtQuestions.jsx#L333-L512)
- [CbtQuestions.jsx:732-770](file://src/pages_components/CbtQuestions.jsx#L732-L770)
- [CbtQuestions.jsx:213-231](file://src/pages_components/CbtQuestions.jsx#L213-L231)

## Detailed Component Analysis

### Manual Entry Through the Form Interface
- The modal supports creating/editing question sets across all session types.
- Fields include subject, class, term, duration, purpose, and an optional cover image.
- Per session type, the question editor renders specific fields:
  - Objective: question text and answerOptions array; one option marked correct
  - Completion: expectedAnswers, acceptableSynonyms, requiredKeywords, points
  - Essay: expectedAnswer, requiredKeywords, acceptableSynonyms, minWords, points

Data structure transformation:
- When adding a new question manually, the component initializes a default object based on the selected session type.
- On save, the entire questions array is stored in the corresponding table’s JSONB column.

Validation and UX:
- Radio selection ensures only one correct option per objective question.
- Comma-separated inputs are split into arrays for synonyms and keywords.
- Toast messages provide immediate feedback on errors and successes.

Error handling:
- Network or database errors are caught and surfaced to the user.
- Missing or invalid data leads to informative toasts without crashing the UI.

**Section sources**
- [CbtQuestions.jsx:878-945](file://src/pages_components/CbtQuestions.jsx#L878-L945)
- [CbtQuestions.jsx:1289-1599](file://src/pages_components/CbtQuestions.jsx#L1289-L1599)
- [CbtQuestions.jsx:732-770](file://src/pages_components/CbtQuestions.jsx#L732-L770)

### JSON File Import with Schema Validation
Supported templates:
- Objective: cbtTemplate.json
- Completion: completionTemplate.json
- Essay: essayTemplate.json

Validation rules:
- The uploaded file must be valid JSON and parseable.
- The top-level value must be an array.
- Each item is transformed according to the selected session type:
  - Objective: maps question/options/correctAnswer to questionText/answerOptions/isCorrect
  - Completion: maps questionText/expectedAnswers/acceptableSynonyms/requiredKeywords/points
  - Essay: maps questionText/expectedAnswer/requiredKeywords/acceptableSynonyms/minWords/points

Processing steps:
- Read file as text and parse JSON.
- Validate array structure.
- Map items to internal representation.
- Set state for review/edit before saving.

Error handling:
- Non-array JSON throws an error and displays a toast.
- Unsupported file types are rejected.

Examples of valid JSON schemas:
- Objective example: see [cbtTemplate.json](file://public/cbtTemplate.json)
- Completion example: see [completionTemplate.json](file://public/completionTemplate.json)
- Essay example: see [essayTemplate.json](file://public/essayTemplate.json)

**Section sources**
- [CbtQuestions.jsx:333-391](file://src/pages_components/CbtQuestions.jsx#L333-L391)
- [cbtTemplate.json:1-17](file://public/cbtTemplate.json#L1-L17)
- [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)

### DOCX Document Parsing Using mammoth.js
Parsing approach:
- Uses mammoth.js to extract raw text from DOCX files.
- Parses text line-by-line to identify:
  - Questions: lines starting with a number followed by a period
  - Options: lines starting with A., B., C., D. or (A), (B), (C), (D)
  - Correct answer: lines matching “Answer: X” or “Answer X” where X is A-D

Transformation:
- Constructs answerOptions array with answerText and isCorrect flags.
- Removes temporary properties used during parsing.
- Validates at least two options per question.

Error handling:
- If no valid questions are found, an error is thrown and shown to the user.
- Warnings indicate if any questions lack a marked correct answer.

Notes:
- mammoth is included as a dependency but the client-side code uses window.mammoth. Ensure the library is available in the browser environment.

**Section sources**
- [CbtQuestions.jsx:392-496](file://src/pages_components/CbtQuestions.jsx#L392-L496)
- [package.json:27](file://package.json#L27)

### Question Data Structures by Session Type
Objective (Multiple Choice):
- questionText: string
- answerOptions: array of { answerText: string, isCorrect: boolean }

Completion (Fill-in-the-Blank):
- questionText: string
- expectedAnswers: array of strings
- acceptableSynonyms: array of strings
- requiredKeywords: array of strings
- points: number

Essay (Free Text):
- questionText: string
- expectedAnswer: string
- requiredKeywords: array of strings
- acceptableSynonyms: array of strings
- minWords: number
- points: number

Persistence:
- Objective sets stored in jmis_cbtQuestions.questions JSONB
- Completion sets stored in jmis_cbtCompletion.questions JSONB
- Essay sets stored in jmis_cbtEssay.questions JSONB

**Section sources**
- [CbtQuestions.jsx:896-927](file://src/pages_components/CbtQuestions.jsx#L896-L927)
- [cbt_completion_essay_schema.sql:8-35](file://src/api/cbt_completion_essay_schema.sql#L8-L35)

### File Upload Process and Format Validation Rules
- Accepted formats:
  - JSON: application/json
  - DOCX: application/vnd.openxmlformats-officedocument.wordprocessingml.document
- JSON validation:
  - Must parse successfully
  - Must be an array
- DOCX validation:
  - Must contain at least one question with at least two options
- Errors:
  - Invalid JSON structure: explicit error message
  - Unsupported file type: explicit error message
  - No valid questions in DOCX: explicit error message

**Section sources**
- [CbtQuestions.jsx:343-396](file://src/pages_components/CbtQuestions.jsx#L343-L396)
- [CbtQuestions.jsx:475-496](file://src/pages_components/CbtQuestions.jsx#L475-L496)

### Template System for Standardized Formats
- JSON templates:
  - Downloadable directly from the UI based on selected session type
  - Provide consistent field names and examples for each question type
- DOCX template:
  - Available for objective questions to standardize numbering, options, and answer marking

Usage:
- Users can download the appropriate template, fill it out, and re-upload to pre-populate the editor.

**Section sources**
- [CbtQuestions.jsx:1017-1045](file://src/pages_components/CbtQuestions.jsx#L1017-L1045)
- [cbtTemplate.json:1-17](file://public/cbtTemplate.json#L1-L17)
- [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)

### Image Upload Integration with Supabase Storage
Flow:
- User selects an image in the modal.
- The image is read as a data URL for preview.
- On save, the file is uploaded to the Supabase storage bucket named “cbt”.
- The returned filename is stored in the question set’s image field.
- The UI displays the image using a base URL plus the stored filename.

Error handling:
- Upload errors are caught and displayed via toast.
- Image display includes fallback behavior if loading fails.

**Section sources**
- [CbtQuestions.jsx:213-231](file://src/pages_components/CbtQuestions.jsx#L213-L231)
- [CbtQuestions.jsx:866-876](file://src/pages_components/CbtQuestions.jsx#L866-L876)
- [CbtQuestions.jsx:1209-1218](file://src/pages_components/CbtQuestions.jsx#L1209-L1218)

## Dependency Analysis
External dependencies relevant to question creation/import:
- mammoth: Used for DOCX text extraction in the browser
- Supabase JS client: Used for database queries and storage uploads
- react-toastify: Provides user feedback for success/error states

```mermaid
graph LR
App["CbtQuestions.jsx"] --> Mammoth["mammoth (browser)"]
App --> SupabaseDB["Supabase DB"]
App --> SupabaseStore["Supabase Storage"]
App --> Toast["react-toastify"]
```

**Diagram sources**
- [package.json:27](file://package.json#L27)
- [CbtQuestions.jsx:392-396](file://src/pages_components/CbtQuestions.jsx#L392-L396)
- [CbtQuestions.jsx:213-231](file://src/pages_components/CbtQuestions.jsx#L213-L231)

**Section sources**
- [package.json:15-41](file://package.json#L15-L41)
- [CbtQuestions.jsx:392-396](file://src/pages_components/CbtQuestions.jsx#L392-L396)

## Performance Considerations
- Parallel fetching: The component fetches auth and question data in parallel to reduce load time.
- Client-side parsing: DOCX parsing happens in the browser; large documents may impact performance.
- Image previews: Data URLs are used for previews; consider limiting image size to avoid heavy payloads.
- Filtering and rendering: Visible questions are computed once per render cycle to minimize re-renders.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- JSON import fails:
  - Ensure the file is valid JSON and the root element is an array.
  - Verify field names match the expected schema for the selected session type.
- DOCX parsing returns no questions:
  - Ensure questions start with a number followed by a period.
  - Ensure options are formatted as A., B., C., D. or (A), (B), (C), (D).
  - Mark the correct answer using “Answer: X” or “Answer X”.
- Image upload errors:
  - Check network connectivity and permissions for the “cbt” storage bucket.
  - Confirm the file is a supported image format.
- Save errors:
  - Review toast messages for specifics.
  - Verify required fields (subject, class, duration) are filled.

**Section sources**
- [CbtQuestions.jsx:343-396](file://src/pages_components/CbtQuestions.jsx#L343-L396)
- [CbtQuestions.jsx:392-496](file://src/pages_components/CbtQuestions.jsx#L392-L496)
- [CbtQuestions.jsx:213-231](file://src/pages_components/CbtQuestions.jsx#L213-L231)

## Conclusion
The CBT question creation and import system provides flexible workflows for educators to build objective, completion, and essay question sets. It supports manual entry, standardized JSON templates, and DOCX parsing via mammoth.js. Robust validation, clear error messaging, and Supabase-backed persistence ensure reliable operation. Images integrate seamlessly through Supabase storage, enhancing the presentation of question sets.

[No sources needed since this section summarizes without analyzing specific files]