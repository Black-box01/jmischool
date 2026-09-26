# CBT Question Models

<cite>
**Referenced Files in This Document**
- [FINAL_cbt_tables.sql](file://src/api/FINAL_cbt_tables.sql)
- [cbt_completion_essay_schema.sql](file://src/api/cbt_completion_essay_schema.sql)
- [cbt_completion_essay_schema_SIMPLE.sql](file://src/api/cbt_completion_essay_schema_SIMPLE.sql)
- [cbt_questions_add_term.sql](file://src/api/cbt_questions_add_term.sql)
- [cbt_questions_schema_update.sql](file://src/api/cbt_questions_schema_update.sql)
- [completionTemplate.json](file://public/completionTemplate.json)
- [essayTemplate.json](file://public/essayTemplate.json)
- [cbtTemplate.json](file://public/cbtTemplate.json)
- [CbtQuestions.jsx](file://src/pages_components/CbtQuestions.jsx)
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
This document describes the data model for Computer-Based Test (CBT) question storage, focusing on the completion and essay question tables. It explains the JSONB structures used to store different question types, defines academic metadata fields such as subject, class, term, duration, purpose, and image, and documents indexing strategies that optimize retrieval by academic criteria. It also provides examples of question JSON structures and query patterns for retrieving questions filtered by subject, class, term, and purpose.

## Project Structure
The CBT question data is persisted in PostgreSQL via Supabase migrations. The relevant schema definitions are located under the API scripts directory, while example question templates are stored in the public assets folder. Frontend components reference these templates and interact with the database through standard Supabase operations.

```mermaid
graph TB
subgraph "Frontend"
UI["CbtQuestions.jsx"]
end
subgraph "Public Templates"
OBJ["cbtTemplate.json<br/>Objective questions"]
COMP["completionTemplate.json<br/>Completion questions"]
ESS["essayTemplate.json<br/>Essay questions"]
end
subgraph "Database Schema"
TBL_COMP["jmis_cbt_completion"]
TBL_ESS["jmis_cbt_essay"]
IDX_COMP["Indexes: subject,class,term,purpose"]
IDX_ESS["Indexes: subject,class,term,purpose"]
end
UI --> |Uploads/Queries| TBL_COMP
UI --> |Uploads/Queries| TBL_ESS
UI --> |Uses| OBJ
UI --> |Uses| COMP
UI --> |Uses| ESS
TBL_COMP --> IDX_COMP
TBL_ESS --> IDX_ESS
```

**Diagram sources**
- [FINAL_cbt_tables.sql:10-35](file://src/api/FINAL_cbt_tables.sql#L10-L35)
- [cbt_completion_essay_schema.sql:8-35](file://src/api/cbt_completion_essay_schema.sql#L8-L35)
- [cbt_completion_essay_schema_SIMPLE.sql:14-41](file://src/api/cbt_completion_essay_schema_SIMPLE.sql#L14-L41)
- [cbtTemplate.json:1-17](file://public/cbtTemplate.json#L1-L17)
- [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)
- [CbtQuestions.jsx:675-737](file://src/pages_components/CbtQuestions.jsx#L675-L737)

**Section sources**
- [FINAL_cbt_tables.sql:1-49](file://src/api/FINAL_cbt_tables.sql#L1-L49)
- [cbt_completion_essay_schema.sql:1-95](file://src/api/cbt_completion_essay_schema.sql#L1-L95)
- [cbt_completion_essay_schema_SIMPLE.sql:1-66](file://src/api/cbt_completion_essay_schema_SIMPLE.sql#L1-L66)
- [cbt_questions_add_term.sql:1-15](file://src/api/cbt_questions_add_term.sql#L1-L15)
- [cbt_questions_schema_update.sql:1-42](file://src/api/cbt_questions_schema_update.sql#L1-L42)
- [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)
- [cbtTemplate.json:1-17](file://public/cbtTemplate.json#L1-L17)
- [CbtQuestions.jsx:675-737](file://src/pages_components/CbtQuestions.jsx#L675-L737)

## Core Components
This section details the two primary tables for storing completion and essay questions, their columns, constraints, and indexes.

### jmis_cbt_completion
- Purpose: Stores completion-type questions (fill-in-the-blank).
- Columns:
  - id: Primary key, UUID generated automatically.
  - subject: Text field identifying the academic subject.
  - class: Text field identifying the academic class or grade level.
  - term: Optional text field for academic term filtering; defaults to an empty string.
  - duration: Integer representing test duration in minutes.
  - purpose: Text field indicating exam purpose; default value is practice.
  - questions: JSONB array containing completion question objects.
  - image: Optional text field for image metadata or URL.
  - created_at: Timestamp with time zone, auto-set on creation.
  - updated_at: Timestamp with time zone, auto-set on update.

### jmis_cbt_essay
- Purpose: Stores essay-type questions (free-text answers).
- Columns:
  - id: Primary key, UUID generated automatically.
  - subject: Text field identifying the academic subject.
  - class: Text field identifying the academic class or grade level.
  - term: Optional text field for academic term filtering; defaults to an empty string.
  - duration: Integer representing test duration in minutes.
  - purpose: Text field indicating exam purpose; default value is practice.
  - questions: JSONB array containing essay question objects.
  - image: Optional text field for image metadata or URL.
  - created_at: Timestamp with time zone, auto-set on creation.
  - updated_at: Timestamp with time zone, auto-set on update.

**Section sources**
- [FINAL_cbt_tables.sql:10-35](file://src/api/FINAL_cbt_tables.sql#L10-L35)
- [cbt_completion_essay_schema.sql:8-35](file://src/api/cbt_completion_essay_schema.sql#L8-L35)
- [cbt_completion_essay_schema_SIMPLE.sql:14-41](file://src/api/cbt_completion_essay_schema_SIMPLE.sql#L14-L41)

## Architecture Overview
The CBT system separates question storage by type to support distinct evaluation logic:
- Objective questions use a separate table (not covered here), with JSONB arrays holding multiple-choice items.
- Completion questions use jmis_cbt_completion, with JSONB arrays holding fill-in-the-blank items.
- Essay questions use jmis_cbt_essay, with JSONB arrays holding free-text prompts and scoring guidance.

```mermaid
classDiagram
class JmisCbtCompletion {
+uuid id
+text subject
+text class
+text term
+integer duration
+text purpose
+jsonb questions
+text image
+timestamp created_at
+timestamp updated_at
}
class JmisCbtEssay {
+uuid id
+text subject
+text class
+text term
+integer duration
+text purpose
+jsonb questions
+text image
+timestamp created_at
+timestamp updated_at
}
class Indexes {
+subject
+class
+term
+purpose
}
JmisCbtCompletion --> Indexes : "indexed"
JmisCbtEssay --> Indexes : "indexed"
```

**Diagram sources**
- [FINAL_cbt_tables.sql:10-46](file://src/api/FINAL_cbt_tables.sql#L10-L46)
- [cbt_completion_essay_schema.sql:8-80](file://src/api/cbt_completion_essay_schema.sql#L8-L80)
- [cbt_completion_essay_schema_SIMPLE.sql:14-57](file://src/api/cbt_completion_essay_schema_SIMPLE.sql#L14-L57)

## Detailed Component Analysis

### JSONB Structures for Question Types

#### Objective Questions (Reference)
- Template file: cbtTemplate.json
- Structure: Array of objects with fields for question text, options, and correct answer.
- Use case: Multiple-choice questions evaluated deterministically.

#### Completion Questions
- Template file: completionTemplate.json
- Structure: Array of objects with fields including:
  - questionText: Prompt with a blank placeholder.
  - expectedAnswers: Array of exact acceptable answers.
  - acceptableSynonyms: Alternative acceptable answers.
  - requiredKeywords: Key terms that must appear in the student’s response.
  - points: Points awarded for a correct answer.
- Evaluation: Uses compromise NLP to accept synonyms and semantic variations.

#### Essay Questions
- Template file: essayTemplate.json
- Structure: Array of objects with fields including:
  - questionText: Free-response prompt.
  - expectedAnswer: Reference answer for semantic comparison.
  - requiredKeywords: Essential concepts to include.
  - acceptableSynonyms: Mapping from keywords to alternative terms.
  - minWords: Minimum word count requirement.
  - points: Points awarded based on scoring rules.
- Evaluation: Uses compromise NLP to score responses against expected content and keyword coverage.

```mermaid
flowchart TD
Start(["Question Upload"]) --> Type{"Question Type?"}
Type --> |Objective| Obj["Store in objective table<br/>JSONB: question, options, correctAnswer"]
Type --> |Completion| Comp["Store in jmis_cbt_completion<br/>JSONB: questionText, expectedAnswers,<br/>acceptableSynonyms, requiredKeywords, points"]
Type --> |Essay| Ess["Store in jmis_cbt_essay<br/>JSONB: questionText, expectedAnswer,<br/>requiredKeywords, acceptableSynonyms,<br/>minWords, points"]
Obj --> Metadata["Attach metadata:<br/>subject, class, term, duration, purpose, image"]
Comp --> Metadata
Ess --> Metadata
Metadata --> Indexes["Create indexes on subject,class,term,purpose"]
Indexes --> End(["Ready for Retrieval"])
```

**Diagram sources**
- [cbtTemplate.json:1-17](file://public/cbtTemplate.json#L1-L17)
- [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)
- [FINAL_cbt_tables.sql:10-46](file://src/api/FINAL_cbt_tables.sql#L10-L46)

**Section sources**
- [cbtTemplate.json:1-17](file://public/cbtTemplate.json#L1-L17)
- [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)

### Field Definitions and Academic Entities

- subject: Identifies the academic subject (e.g., Mathematics, Science). Used for filtering and grouping questions by curriculum area.
- class: Identifies the academic class or grade level (e.g., Year 5, Grade 10). Enables targeting questions to specific cohorts.
- term: Optional academic term (e.g., Term 1, Term 2). Supports semester-based organization and filtering.
- duration: Integer minutes allocated for the test session.
- purpose: Enumerated-like text values indicating the intent of the test set (e.g., practice, test, midterm, exam). Helps differentiate assessment modes.
- image: Optional text field for image metadata or URL associated with the question set.

Relationship to academic entities:
- These fields act as foreign keys conceptually, linking questions to subjects and classes within the school’s academic structure. While not enforced via relational constraints in these tables, they provide consistent filtering and reporting dimensions.

**Section sources**
- [FINAL_cbt_tables.sql:10-35](file://src/api/FINAL_cbt_tables.sql#L10-L35)
- [cbt_completion_essay_schema.sql:8-35](file://src/api/cbt_completion_essay_schema.sql#L8-L35)
- [cbt_completion_essay_schema_SIMPLE.sql:14-41](file://src/api/cbt_completion_essay_schema_SIMPLE.sql#L14-L41)

### Indexing Strategy for Performance Optimization

Indexes are defined on both completion and essay tables to accelerate queries filtered by academic criteria:
- subject index: Optimizes retrieval by subject.
- class index: Optimizes retrieval by class.
- term index: Optimizes retrieval by term.
- purpose index: Optimizes retrieval by purpose.

These indexes reduce full table scans and improve performance when filtering or joining with academic entities.

```mermaid
flowchart TD
QStart(["Query by Criteria"]) --> FilterSubject["Filter by subject"]
QStart --> FilterClass["Filter by class"]
QStart --> FilterTerm["Filter by term"]
QStart --> FilterPurpose["Filter by purpose"]
FilterSubject --> UseIdxSub["Use idx_*_subject"]
FilterClass --> UseIdxCls["Use idx_*_class"]
FilterTerm --> UseIdxTerm["Use idx_*_term"]
FilterPurpose --> UseIdxPurp["Use idx_*_purpose"]
UseIdxSub --> QEnd(["Fast Results"])
UseIdxCls --> QEnd
UseIdxTerm --> QEnd
UseIdxPurp --> QEnd
```

**Diagram sources**
- [FINAL_cbt_tables.sql:38-46](file://src/api/FINAL_cbt_tables.sql#L38-L46)
- [cbt_completion_essay_schema.sql:42-80](file://src/api/cbt_completion_essay_schema.sql#L42-L80)
- [cbt_completion_essay_schema_SIMPLE.sql:48-57](file://src/api/cbt_completion_essay_schema_SIMPLE.sql#L48-L57)

**Section sources**
- [FINAL_cbt_tables.sql:38-46](file://src/api/FINAL_cbt_tables.sql#L38-L46)
- [cbt_completion_essay_schema.sql:42-80](file://src/api/cbt_completion_essay_schema.sql#L42-L80)
- [cbt_completion_essay_schema_SIMPLE.sql:48-57](file://src/api/cbt_completion_essay_schema_SIMPLE.sql#L48-L57)

### Example Question JSON Structures

#### Completion Question Example
- File path: [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- Fields:
  - questionText
  - expectedAnswers
  - acceptableSynonyms
  - requiredKeywords
  - points

#### Essay Question Example
- File path: [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)
- Fields:
  - questionText
  - expectedAnswer
  - requiredKeywords
  - acceptableSynonyms (keyword-to-synonym mapping)
  - minWords
  - points

#### Objective Question Example (Reference)
- File path: [cbtTemplate.json:1-17](file://public/cbtTemplate.json#L1-L17)
- Fields:
  - question
  - options
  - correctAnswer

**Section sources**
- [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)
- [cbtTemplate.json:1-17](file://public/cbtTemplate.json#L1-L17)

### Query Patterns for Retrieving Questions by Academic Criteria

Recommended SQL patterns using indexed columns:

- Retrieve completion questions by subject and class:
  - SELECT * FROM jmis_cbt_completion WHERE subject = 'Mathematics' AND class = 'Year 5';

- Retrieve essay questions by term and purpose:
  - SELECT * FROM jmis_cbt_essay WHERE term = 'Term 1' AND purpose = 'exam';

- Retrieve completion questions by purpose only:
  - SELECT * FROM jmis_cbt_completion WHERE purpose = 'practice';

- Retrieve essay questions by class and term:
  - SELECT * FROM jmis_cbt_essay WHERE class = 'Grade 10' AND term = 'Term 2';

These queries leverage the indexes on subject, class, term, and purpose for efficient execution.

**Section sources**
- [FINAL_cbt_tables.sql:38-46](file://src/api/FINAL_cbt_tables.sql#L38-L46)
- [cbt_completion_essay_schema.sql:42-80](file://src/api/cbt_completion_essay_schema.sql#L42-L80)
- [cbt_completion_essay_schema_SIMPLE.sql:48-57](file://src/api/cbt_completion_essay_schema_SIMPLE.sql#L48-L57)

## Dependency Analysis
The frontend component CbtQuestions.jsx orchestrates question management workflows, including saving and updating questions across different session types. It references academic metadata fields (subject, class, term, duration, purpose) and interacts with the database to persist changes.

```mermaid
sequenceDiagram
participant Admin as "Admin User"
participant UI as "CbtQuestions.jsx"
participant DB as "PostgreSQL (Supabase)"
participant Email as "Email Notification Service"
Admin->>UI : Update question metadata
UI->>UI : Validate inputs (subject, class, term, duration, purpose)
UI->>DB : Save/Update row in target table (completion/essay)
DB-->>UI : Persisted record ID
UI->>Email : Send notification with updated metadata
Email-->>UI : Success/Failure status
UI-->>Admin : Confirmation toast
```

**Diagram sources**
- [CbtQuestions.jsx:675-737](file://src/pages_components/CbtQuestions.jsx#L675-L737)

**Section sources**
- [CbtQuestions.jsx:675-737](file://src/pages_components/CbtQuestions.jsx#L675-L737)

## Performance Considerations
- Index usage: Queries filtering by subject, class, term, or purpose will benefit from the defined indexes, reducing scan costs.
- JSONB size: Large question arrays increase row size; consider pagination or splitting large sets into multiple rows if necessary.
- Metadata normalization: If frequent joins with subjects/classes are needed, consider normalized tables with foreign keys to further optimize analytics and reporting.
- Term handling: Since term defaults to an empty string, ensure consistent population to avoid null-like behavior in filters.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Questions not appearing in student view:
  - Verify the correct session type is selected during upload.
  - Ensure subject, class, and term match exactly what students filter by.
  - Confirm questions were uploaded to the correct table (completion vs essay).
- Student answers not being marked correct:
  - Check expectedAnswers or acceptableSynonyms for completion questions.
  - For essays, verify requiredKeywords and acceptableSynonyms mappings.
  - Adjust minWords if requirements are too restrictive.
- Slow queries:
  - Confirm indexes exist on subject, class, term, and purpose.
  - Avoid overly broad filters without indexes.

**Section sources**
- [CbtQuestions.jsx:675-737](file://src/pages_components/CbtQuestions.jsx#L675-L737)
- [cbt_completion_essay_schema.sql:42-80](file://src/api/cbt_completion_essay_schema.sql#L42-L80)
- [cbt_completion_essay_schema_SIMPLE.sql:48-57](file://src/api/cbt_completion_essay_schema_SIMPLE.sql#L48-L57)

## Conclusion
The CBT question storage model uses dedicated tables for completion and essay questions, each with a structured JSONB payload tailored to its evaluation method. Academic metadata fields (subject, class, term, duration, purpose) enable precise filtering and reporting, supported by indexes that optimize query performance. By following the provided JSON templates and query patterns, administrators can efficiently manage and retrieve questions aligned with academic criteria.

[No sources needed since this section summarizes without analyzing specific files]