# Data Structures and Validation Rules

<cite>
**Referenced Files in This Document**   
- [FINAL_cbt_tables.sql](file://src/api/FINAL_cbt_tables.sql)
- [cbt_completion_essay_schema.sql](file://src/api/cbt_completion_essay_schema.sql)
- [cbt_questions_add_term.sql](file://src/api/cbt_questions_add_term.sql)
- [cbt_questions_schema_update.sql](file://src/api/cbt_questions_schema_update.sql)
- [CbtQuestions.jsx](file://src/pages_components/CbtQuestions.jsx)
- [QuizComponent.jsx](file://src/pages_components/QuizComponent.jsx)
- [subjectUtils.js](file://src/utils/subjectUtils.js)
- [completionTemplate.json](file://public/completionTemplate.json)
- [essayTemplate.json](file://public/essayTemplate.json)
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
This document explains the question data structures and validation systems used by the CBT module. It covers:
- Database schema differences between objective questions, completion questions, and essay questions.
- Field definitions, data types, and relationships for each table.
- Validation rules for question text, answer options, correct answers, and metadata fields such as subject, class, term, duration, and purpose.
- Examples of valid and invalid data structures.
- Constraint enforcement and data integrity checks.
- The archiving mechanism based on update dates.
- The relationship between subjects and classes through the subject utilities.

The goal is to make these concepts accessible while preserving precise technical details for developers and administrators.

## Project Structure
The CBT system uses three primary database tables:
- Objective questions: `jmis_cbtQuestions`
- Completion questions: `jmis_cbt_completion`
- Essay questions: `jmis_cbt_essay`

The application layer reads from all three tables and normalizes them into a unified view with a session type field. Templates define the expected JSON structure for completion and essay questions. Subject and class mappings are provided by utility functions.

```mermaid
graph TB
subgraph "Database"
A["jmis_cbtQuestions<br/>Objective"]
B["jmis_cbt_completion<br/>Completion"]
C["jmis_cbt_essay<br/>Essay"]
end
subgraph "Application Layer"
D["CbtQuestions.jsx<br/>Admin UI"]
E["QuizComponent.jsx<br/>Student UI"]
F["subjectUtils.js<br/>Subject & Class Mappings"]
end
subgraph "Templates"
G["completionTemplate.json"]
H["essayTemplate.json"]
end
D --> A
D --> B
D --> C
E --> A
G --> D
H --> D
F --> D
F --> E
```

**Diagram sources**
- [FINAL_cbt_tables.sql:10-35](file://src/api/FINAL_cbt_tables.sql#L10-L35)
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [subjectUtils.js:190-391](file://src/utils/subjectUtils.js#L190-L391)
- [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)

**Section sources**
- [FINAL_cbt_tables.sql:10-35](file://src/api/FINAL_cbt_tables.sql#L10-L35)
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [subjectUtils.js:190-391](file://src/utils/subjectUtils.js#L190-L391)
- [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)

## Core Components
This section summarizes the core components involved in storing, validating, and presenting question data.

- Database schemas:
  - Objective questions: stored in `jmis_cbtQuestions`. Metadata includes subject, class, term, duration, purpose, and a JSONB column for questions.
  - Completion questions: stored in `jmis_cbt_completion`. Fields mirror objective metadata plus a JSONB column for completion questions.
  - Essay questions: stored in `jmis_cbt_essay`. Fields mirror completion metadata plus a JSONB column for essay questions.

- Application components:
  - Admin interface (`CbtQuestions.jsx`) fetches from all three tables, adds a session type label, and supports save/edit/delete operations per session type.
  - Student interface (`QuizComponent.jsx`) queries objective questions with filters for subject, class, purpose, and term.

- Subject utilities:
  - Provides canonical subject names, abbreviations, normalization, and per-class subject lists.

- Templates:
  - Define the expected JSON structure for completion and essay questions.

**Section sources**
- [FINAL_cbt_tables.sql:10-35](file://src/api/FINAL_cbt_tables.sql#L10-L35)
- [cbt_questions_add_term.sql:5-9](file://src/api/cbt_questions_add_term.sql#L5-L9)
- [cbt_questions_schema_update.sql:20-33](file://src/api/cbt_questions_schema_update.sql#L20-L33)
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [subjectUtils.js:190-391](file://src/utils/subjectUtils.js#L190-L391)
- [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)

## Architecture Overview
The architecture integrates admin authoring, student assessment, and shared subject/class utilities.

```mermaid
sequenceDiagram
participant Admin as "Admin (CbtQuestions.jsx)"
participant DB as "Supabase Tables"
participant Student as "Student (QuizComponent.jsx)"
participant Utils as "subjectUtils.js"
Admin->>DB : Save/Update/Delete Questions (by session type)
Admin->>Utils : Validate Subject/Class against schoolSubjects
Student->>DB : Query Questions (filters : subject, class, purpose, term)
Student->>Utils : Resolve Canonical Subjects/Classes
DB-->>Admin : Question Sets (with updated_at timestamps)
DB-->>Student : Matching Questions
```

**Diagram sources**
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [subjectUtils.js:190-391](file://src/utils/subjectUtils.js#L190-L391)

## Detailed Component Analysis

### Database Schema Differences

#### Objective Questions: jmis_cbtQuestions
- Purpose: Stores multiple-choice question sets.
- Key fields:
  - subject: Text
  - class: Text
  - term: Text (default empty string)
  - duration: Integer (minutes)
  - purpose: Text (default 'practice')
  - questions: JSONB (array of objective question objects)
  - image: Optional text
  - created_at: Timestamp with time zone
  - updated_at: Timestamp with time zone
- Constraints and indexes:
  - Term index added via migration.
  - Purpose constraint enforced via dynamic SQL migration.
  - Purpose index added for performance.

Validation rules derived from migrations and application usage:
- subject and class must be non-empty strings.
- term defaults to an empty string if not provided.
- duration must be a positive integer.
- purpose must be one of allowed values ('practice', 'test', 'exam').
- questions must be a valid JSONB array conforming to the objective question template.

Example valid structure (conceptual):
- subject: "Mathematics"
- class: "year7"
- term: "Term 1"
- duration: 45
- purpose: "test"
- questions: Array where each item has questionText and answerOptions; at least one option marked correct.

Example invalid structure (conceptual):
- subject: ""
- class: "unknown_class"
- term: null
- duration: -5
- purpose: "invalid_purpose"
- questions: Missing required fields or no correct answer.

**Section sources**
- [cbt_questions_add_term.sql:5-9](file://src/api/cbt_questions_add_term.sql#L5-L9)
- [cbt_questions_schema_update.sql:20-33](file://src/api/cbt_questions_schema_update.sql#L20-L33)
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)

#### Completion Questions: jmis_cbt_completion
- Purpose: Stores fill-in-the-blank question sets evaluated with NLP.
- Key fields:
  - id: UUID primary key
  - subject: Text (not null)
  - class: Text (not null)
  - term: Text (default empty string)
  - duration: Integer (not null)
  - purpose: Text (default 'practice')
  - questions: JSONB (array of completion question objects)
  - image: Optional text
  - created_at: Timestamp with time zone
  - updated_at: Timestamp with time zone
- Indexes:
  - subject, class, term, purpose indexes for performance.

Validation rules:
- subject and class must be present.
- duration must be a positive integer.
- purpose defaults to 'practice' if omitted.
- questions must match the completion template structure.

Completion question object fields:
- questionText: String
- expectedAnswers: Array of strings
- acceptableSynonyms: Array of strings
- requiredKeywords: Array of strings
- points: Number (default 1)

Example valid completion question (conceptual):
- questionText: "The capital of France is ______."
- expectedAnswers: ["Paris"]
- acceptableSynonyms: ["paris", "city of light"]
- requiredKeywords: ["paris"]
- points: 1

Example invalid completion question (conceptual):
- questionText: ""
- expectedAnswers: []
- acceptableSynonyms: null
- requiredKeywords: null
- points: -1

**Section sources**
- [FINAL_cbt_tables.sql:10-21](file://src/api/FINAL_cbt_tables.sql#L10-L21)
- [FINAL_cbt_tables.sql:38-46](file://src/api/FINAL_cbt_tables.sql#L38-L46)
- [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)

#### Essay Questions: jmis_cbt_essay
- Purpose: Stores free-text question sets evaluated with NLP.
- Key fields:
  - id: UUID primary key
  - subject: Text (not null)
  - class: Text (not null)
  - term: Text (default empty string)
  - duration: Integer (not null)
  - purpose: Text (default 'practice')
  - questions: JSONB (array of essay question objects)
  - image: Optional text
  - created_at: Timestamp with time zone
  - updated_at: Timestamp with time zone
- Indexes:
  - subject, class, term, purpose indexes for performance.

Validation rules:
- subject and class must be present.
- duration must be a positive integer.
- purpose defaults to 'practice' if omitted.
- questions must match the essay template structure.

Essay question object fields:
- questionText: String
- expectedAnswer: String
- requiredKeywords: Array of strings
- acceptableSynonyms: Object mapping keywords to arrays of synonyms
- minWords: Number (minimum word count)
- points: Number (maximum points)

Example valid essay question (conceptual):
- questionText: "Explain why photosynthesis is important for life on Earth."
- expectedAnswer: "Photosynthesis produces oxygen and glucose..."
- requiredKeywords: ["oxygen", "glucose", "plants", "sunlight"]
- acceptableSynonyms: {"oxygen": ["o2", "air"], ...}
- minWords: 60
- points: 10

Example invalid essay question (conceptual):
- questionText: ""
- expectedAnswer: null
- requiredKeywords: null
- acceptableSynonyms: null
- minWords: -10
- points: 0

**Section sources**
- [FINAL_cbt_tables.sql:24-35](file://src/api/FINAL_cbt_tables.sql#L24-L35)
- [FINAL_cbt_tables.sql:43-46](file://src/api/FINAL_cbt_tables.sql#L43-L46)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)

### Validation Rules and Data Integrity Checks

#### Metadata Validation
- subject: Must be a non-empty string. Canonicalization and abbreviation handling are provided by subject utilities.
- class: Must be a non-empty string. Validity can be checked against per-class subject lists.
- term: Defaults to an empty string if not provided. Used for filtering.
- duration: Must be a positive integer representing minutes.
- purpose: Must be one of allowed values ('practice', 'test', 'exam'). Enforced via migration constraints.

#### Question Text Validation
- questionText: Must be non-empty for all question types.
- For objective questions:
  - answerOptions: Array of objects with answerText and isCorrect.
  - At least one option must have isCorrect set to true.
- For completion questions:
  - expectedAnswers: Non-empty array of strings.
  - acceptableSynonyms: Array of strings.
  - requiredKeywords: Array of strings.
  - points: Positive number.
- For essay questions:
  - expectedAnswer: Non-empty string.
  - requiredKeywords: Non-empty array of strings.
  - acceptableSynonyms: Object mapping keywords to arrays of synonyms.
  - minWords: Non-negative integer.
  - points: Positive number.

#### Constraint Enforcement
- Database-level:
  - Purpose constraint enforced via dynamic SQL migration for objective questions.
  - Term column added with default value for objective questions.
  - Indexes on subject, class, term, purpose for performance.
- Application-level:
  - Admin UI validates inputs before saving.
  - Student UI filters questions by subject, class, purpose, and term.

**Section sources**
- [cbt_questions_schema_update.sql:20-33](file://src/api/cbt_questions_schema_update.sql#L20-L33)
- [cbt_questions_add_term.sql:5-9](file://src/api/cbt_questions_add_term.sql#L5-L9)
- [FINAL_cbt_tables.sql:38-46](file://src/api/FINAL_cbt_tables.sql#L38-L46)
- [CbtQuestions.jsx:896-927](file://src/pages_components/CbtQuestions.jsx#L896-L927)
- [QuizComponent.jsx:81-106](file://src/pages_components/QuizComponent.jsx#L81-L106)

### Archiving Mechanism Based on Update Dates
- Archiving rule: A question set is considered archived if its last update date is older than two months.
- Implementation:
  - The admin component computes whether a record is archived using updated_at or created_at fallback.
  - Archived items can be toggled in the UI.

```mermaid
flowchart TD
Start(["Load Question Set"]) --> GetUpdated["Read updated_at or created_at"]
GetUpdated --> ComputeThreshold["Compute two-month threshold"]
ComputeThreshold --> Compare{"Is updated_date < threshold?"}
Compare --> |Yes| MarkArchived["Mark as Archived"]
Compare --> |No| KeepActive["Keep Active"]
MarkArchived --> End(["Display with Archive Indicator"])
KeepActive --> End
```

**Diagram sources**
- [CbtQuestions.jsx:46-52](file://src/pages_components/CbtQuestions.jsx#L46-L52)

**Section sources**
- [CbtQuestions.jsx:46-52](file://src/pages_components/CbtQuestions.jsx#L46-L52)

### Relationship Between Subjects and Classes
- Subject utilities provide:
  - Canonical subject names and abbreviations.
  - Normalization functions to handle variations.
  - Per-class subject lists defining which subjects are valid for each class.
- Usage:
  - Admin UI uses these mappings to validate and normalize subject entries.
  - Student UI may use normalized subjects for consistent filtering.

```mermaid
classDiagram
class SubjectUtils {
+abbreviateSubject(subjectName)
+expandSubjectAbbreviation(abbr)
+normalizeSubjectName(subjectName)
+schoolSubjects
}
class SchoolSubjects {
+creche
+pre-nursery1
+nursery
+year1..year9
}
SubjectUtils --> SchoolSubjects : "provides per-class subject lists"
```

**Diagram sources**
- [subjectUtils.js:36-63](file://src/utils/subjectUtils.js#L36-L63)
- [subjectUtils.js:163-185](file://src/utils/subjectUtils.js#L163-L185)
- [subjectUtils.js:190-391](file://src/utils/subjectUtils.js#L190-L391)

**Section sources**
- [subjectUtils.js:36-63](file://src/utils/subjectUtils.js#L36-L63)
- [subjectUtils.js:163-185](file://src/utils/subjectUtils.js#L163-L185)
- [subjectUtils.js:190-391](file://src/utils/subjectUtils.js#L190-L391)

## Dependency Analysis
The following diagram shows dependencies among components and data sources.

```mermaid
graph LR
AdminUI["CbtQuestions.jsx"] --> DBObjective["jmis_cbtQuestions"]
AdminUI --> DBCpletion["jmis_cbt_completion"]
AdminUI --> DBEssay["jmis_cbt_essay"]
AdminUI --> Utils["subjectUtils.js"]
StudentUI["QuizComponent.jsx"] --> DBObjective
StudentUI --> Utils
Templates["completionTemplate.json / essayTemplate.json"] --> AdminUI
```

**Diagram sources**
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [subjectUtils.js:190-391](file://src/utils/subjectUtils.js#L190-L391)
- [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)

**Section sources**
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [subjectUtils.js:190-391](file://src/utils/subjectUtils.js#L190-L391)
- [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)

## Performance Considerations
- Indexes:
  - Completion and essay tables include indexes on subject, class, term, and purpose to optimize filtering.
  - Objective questions also benefit from term and purpose indexes via migrations.
- Query patterns:
  - Admin UI fetches all three tables in parallel and merges results.
  - Student UI applies ILIKE filters for subject, class, purpose, and term.

Recommendations:
- Ensure indexes exist for frequently filtered fields.
- Normalize subject and class values to reduce mismatches.
- Limit result sets by applying strict filters when possible.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- No questions found for a subject/class/purpose/term:
  - Verify that the filters match stored values exactly or use ILIKE behavior.
  - Check that the correct session type was selected during upload.
  - Confirm that the question set exists in the appropriate table.
- Answers not being marked correct:
  - For completion questions, ensure expectedAnswers and acceptableSynonyms include likely variations.
  - For essay questions, verify requiredKeywords and acceptableSynonyms are comprehensive.
- Questions not appearing in student view:
  - Confirm the correct Session Type is selected.
  - Ensure Subject, Class, and Term match exactly.
  - Refresh the page after uploading.

**Section sources**
- [CBT_COMPLETION_ESSAY_GUIDE.md:303-327](file://CBT_COMPLETION_ESSAY_GUIDE.md#L303-L327)
- [QuizComponent.jsx:121-126](file://src/pages_components/QuizComponent.jsx#L121-L126)

## Conclusion
The CBT system organizes question data across three tables tailored to objective, completion, and essay formats. Validation is enforced both at the database level (constraints and indexes) and in the application layer (input checks and templates). Archiving is driven by update timestamps, and subject/class relationships are standardized through utility functions. Following the documented validation rules and leveraging the provided templates ensures data integrity and reliable assessment experiences.

[No sources needed since this section summarizes without analyzing specific files]