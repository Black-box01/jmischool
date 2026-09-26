# Auto-Grading and Scoring System

<cite>
**Referenced Files in This Document**
- [nlpScorer.js](file://src/utils/nlpScorer.js)
- [CompletionExam.jsx](file://src/pages_components/CompletionExam.jsx)
- [EssayExam.jsx](file://src/pages_components/EssayExam.jsx)
- [cbtTemplate.json](file://public/cbtTemplate.json)
- [completionTemplate.json](file://public/completionTemplate.json)
- [essayTemplate.json](file://public/essayTemplate.json)
- [CbtQuestions.jsx](file://src/pages_components/CbtQuestions.jsx)
- [cbt_completion_essay_schema.sql](file://src/api/cbt_completion_essay_schema.sql)
- [cbt_score_mapping.sql](file://src/api/cbt_score_mapping.sql)
- [QuizComponent.jsx](file://src/pages_components/QuizComponent.jsx)
- [CBT_COMPLETION_ESSAY_GUIDE.md](file://CBT_COMPLETION_ESSAY_GUIDE.md)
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
10. Appendices

## Introduction
This document explains the automated grading and scoring system for objective, completion, and essay assessments. It covers:
- Objective question auto-grading with exact matching
- Completion exercises with fuzzy matching via NLP and synonym recognition
- Essay assessments using keyword matching and semantic similarity scoring
- Scoring rubrics, point allocation, and grade calculation methods
- NLP scorer implementation details (text analysis, keyword matching, semantic similarity, quality metrics)
- Examples of scoring configurations and tolerance levels
- Manual review workflows, score adjustments, and grade reconciliation processes

## Project Structure
The auto-grading system spans UI components, utilities, templates, and database schemas:
- UI components handle exam flows, submission, and result display
- The NLP utility evaluates completion and essay answers
- Templates define question structures and scoring parameters
- Database schemas store questions and results
- Admin interfaces manage question sets and session types

```mermaid
graph TB
subgraph "Student Interface"
Q["QuizComponent.jsx"]
CE["CompletionExam.jsx"]
EE["EssayExam.jsx"]
end
subgraph "Admin Interface"
CQ["CbtQuestions.jsx"]
end
subgraph "Scoring Engine"
NLP["nlpScorer.js"]
end
subgraph "Data"
T1["cbtTemplate.json"]
T2["completionTemplate.json"]
T3["essayTemplate.json"]
DB1["jmis_cbtQuestions"]
DB2["jmis_cbtCompletion"]
DB3["jmis_cbtEssay"]
DBR["jmis_cbt_results"]
end
Q --> DB1
CE --> DB2
EE --> DB3
CQ --> DB1
CQ --> DB2
CQ --> DB3
CE --> NLP
EE --> NLP
CE --> DBR
EE --> DBR
```

**Diagram sources**
- [QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [CompletionExam.jsx:45-72](file://src/pages_components/CompletionExam.jsx#L45-L72)
- [EssayExam.jsx:43-65](file://src/pages_components/EssayExam.jsx#L43-L65)
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [nlpScorer.js:9-58](file://src/utils/nlpScorer.js#L9-L58)
- [nlpScorer.js:66-153](file://src/utils/nlpScorer.js#L66-L153)
- [cbt_completion_essay_schema.sql:8-35](file://src/api/cbt_completion_essay_schema.sql#L8-L35)

**Section sources**
- [QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [CompletionExam.jsx:45-72](file://src/pages_components/CompletionExam.jsx#L45-L72)
- [EssayExam.jsx:43-65](file://src/pages_components/EssayExam.jsx#L43-L65)
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [cbt_completion_essay_schema.sql:8-35](file://src/api/cbt_completion_essay_schema.sql#L8-L35)

## Core Components
- Objective assessment: Multiple-choice questions stored in a dedicated table; correct answer is marked per option during authoring.
- Completion assessment: Fill-in-the-blank questions evaluated by exact match, synonym match, semantic similarity, and required keywords.
- Essay assessment: Free-text answers scored by keyword coverage and semantic similarity to an expected answer, with minimum word count enforcement.
- NLP scorer: Centralized utility providing evaluateCompletion and evaluateEssay functions.
- Exam UIs: Student-facing components that fetch questions, collect answers, run scoring, persist results, and send notifications.
- Admin interface: Authoring tool to create, edit, upload, and export question sets across session types.

**Section sources**
- [nlpScorer.js:9-58](file://src/utils/nlpScorer.js#L9-L58)
- [nlpScorer.js:66-153](file://src/utils/nlpScorer.js#L66-L153)
- [CompletionExam.jsx:149-181](file://src/pages_components/CompletionExam.jsx#L149-L181)
- [EssayExam.jsx:134-168](file://src/pages_components/EssayExam.jsx#L134-L168)
- [CbtQuestions.jsx:314-512](file://src/pages_components/CbtQuestions.jsx#L314-L512)

## Architecture Overview
End-to-end flow from student submission to persisted results and notifications:

```mermaid
sequenceDiagram
participant S as "Student"
participant CE as "CompletionExam.jsx"
participant EE as "EssayExam.jsx"
participant N as "nlpScorer.js"
participant DB as "Supabase"
participant EM as "Email Service"
S->>CE : Submit completion answers
CE->>N : evaluateCompletion(answer, question)
N-->>CE : {isCorrect, score, feedback}
CE->>DB : Insert jmis_cbt_results
CE->>EM : Send completion result email
S->>EE : Submit essay answers
EE->>N : evaluateEssay(answer, question)
N-->>EE : {score, maxScore, percentage, feedback, ...}
EE->>DB : Insert jmis_cbt_results
EE->>EM : Send essay result email
```

**Diagram sources**
- [CompletionExam.jsx:149-181](file://src/pages_components/CompletionExam.jsx#L149-L181)
- [EssayExam.jsx:134-168](file://src/pages_components/EssayExam.jsx#L134-L168)
- [nlpScorer.js:9-58](file://src/utils/nlpScorer.js#L9-L58)
- [nlpScorer.js:66-153](file://src/utils/nlpScorer.js#L66-L153)

## Detailed Component Analysis

### Objective Assessment (Multiple Choice)
- Storage: Questions are stored with options where one option is marked correct.
- Grading: Exact match against the marked correct option.
- Administration: Authors can manually mark the correct option or import from JSON/DOCX formats.

Key behaviors:
- Fetches objective questions by subject/class/purpose/term filters
- Presents options and records selections
- Computes score based on exact matches

**Section sources**
- [QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [CbtQuestions.jsx:361-389](file://src/pages_components/CbtQuestions.jsx#L361-L389)
- [cbtTemplate.json:1-17](file://public/cbtTemplate.json#L1-L17)

### Completion Assessment (Fill-in-the-Blank)
- Evaluation pipeline:
  1) Exact match against expectedAnswers
  2) Exact match against acceptableSynonyms
  3) Semantic similarity using Compromise NLP (noun/verb overlap)
  4) Required keywords presence check
- Points: Per-question points defined in question metadata
- Feedback: Human-readable reason for correctness

```mermaid
flowchart TD
Start(["Start evaluateCompletion"]) --> Normalize["Normalize answer"]
Normalize --> Exact{"Exact match<br/>expectedAnswers?"}
Exact -- Yes --> MarkCorrect1["Mark correct<br/>points=question.points"]
Exact -- No --> Synonym{"Exact match<br/>acceptableSynonyms?"}
Synonym -- Yes --> MarkCorrect2["Mark correct<br/>points=question.points"]
Synonym -- No --> NLP["Extract nouns/verbs<br/>from student & expected"]
NLP --> Semantic{"Any noun/verb overlap?"}
Semantic -- Yes --> MarkCorrect3["Mark correct<br/>points=question.points"]
Semantic -- No --> Keywords{"All requiredKeywords present?"}
Keywords -- Yes --> MarkCorrect4["Mark correct<br/>points=question.points"]
Keywords -- No --> Incorrect["Mark incorrect<br/>score=0"]
MarkCorrect1 --> End(["Return result"])
MarkCorrect2 --> End
MarkCorrect3 --> End
MarkCorrect4 --> End
Incorrect --> End
```

**Diagram sources**
- [nlpScorer.js:9-58](file://src/utils/nlpScorer.js#L9-L58)

**Section sources**
- [nlpScorer.js:9-58](file://src/utils/nlpScorer.js#L9-L58)
- [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- [CompletionExam.jsx:149-181](file://src/pages_components/CompletionExam.jsx#L149-L181)

### Essay Assessment (Free Text)
- Evaluation pipeline:
  - Word count validation against minWords
  - Keyword matching with synonyms (per-keyword mapping)
  - Semantic similarity using Compromise NLP comparing key concepts (nouns + verbs) between student answer and expectedAnswer
  - Weighted scoring: 70% keyword coverage + 30% semantic similarity
  - Final score scaled by question points
- Output includes detailed feedback, keyword match map, word count, and whether minimum words were met

```mermaid
flowchart TD
EStart(["Start evaluateEssay"]) --> CheckEmpty{"Empty answer?"}
CheckEmpty -- Yes --> ReturnZero["score=0<br/>maxScore=points<br/>percentage=0<br/>feedback='No answer provided'"]
CheckEmpty -- No --> NormalizeE["Normalize answer"]
NormalizeE --> WordCount["Compute wordCount<br/>meetsMinWords = wordCount >= minWords"]
WordCount --> Keywords["For each requiredKeyword:<br/>check keyword or synonyms"]
Keywords --> KeywordScore["keywordScore = matched/total (or 1 if none)"]
KeywordScore --> Semantics["Extract nouns+verbs from student & expectedAnswer"]
Semantics --> ConceptMatch["conceptMatches = overlap count"]
ConceptMatch --> SemanticScore["semanticScore = conceptMatches/totalConcepts (or 0)"]
SemanticScore --> Final["finalScore = (keywordScore*0.7 + semanticScore*0.3) * points"]
Final --> Percent["percentage = (finalScore/points)*100"]
Percent --> Feedback["Generate human feedback"]
Feedback --> EReturn(["Return {score,maxScore,percentage,feedback,...}"])
```

**Diagram sources**
- [nlpScorer.js:66-153](file://src/utils/nlpScorer.js#L66-L153)

**Section sources**
- [nlpScorer.js:66-153](file://src/utils/nlpScorer.js#L66-L153)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)
- [EssayExam.jsx:134-168](file://src/pages_components/EssayExam.jsx#L134-L168)

### Admin Question Management
- Supports three session types: objective, completion, essay
- Allows manual entry, JSON upload, and DOCX parsing for objective questions
- Persists to appropriate tables based on session type
- Provides export functionality and audit logging

```mermaid
sequenceDiagram
participant A as "Admin"
participant UI as "CbtQuestions.jsx"
participant DB as "Supabase"
A->>UI : Upload JSON/DOCX or enter manually
UI->>UI : Parse/format based on sessionType
UI->>DB : Insert into jmis_cbtQuestions / jmis_cbtCompletion / jmis_cbtEssay
DB-->>UI : Confirm insert
UI->>A : Success notification
```

**Diagram sources**
- [CbtQuestions.jsx:314-512](file://src/pages_components/CbtQuestions.jsx#L314-L512)
- [CbtQuestions.jsx:732-780](file://src/pages_components/CbtQuestions.jsx#L732-L780)

**Section sources**
- [CbtQuestions.jsx:314-512](file://src/pages_components/CbtQuestions.jsx#L314-L512)
- [CbtQuestions.jsx:732-780](file://src/pages_components/CbtQuestions.jsx#L732-L780)

## Dependency Analysis
- QuizComponent depends on Supabase to fetch objective questions and persists results
- CompletionExam and EssayExam depend on nlpScorer for evaluation and on Supabase for persistence and settings retrieval
- CbtQuestions orchestrates question authoring and routing to the correct database tables
- Templates define the structure of question data used by both admin and student flows

```mermaid
graph LR
Quiz["QuizComponent.jsx"] --> |reads/writes| DBQ["jmis_cbtQuestions"]
Comp["CompletionExam.jsx"] --> |evaluates| NLP["nlpScorer.js"]
Essay["EssayExam.jsx"] --> |evaluates| NLP
Comp --> |reads/writes| DBC["jmis_cbtCompletion"]
Essay --> |reads/writes| DBE["jmis_cbtEssay"]
Comp --> |persists| DBR["jmis_cbt_results"]
Essay --> |persists| DBR
Admin["CbtQuestions.jsx"] --> |writes| DBQ
Admin --> |writes| DBC
Admin --> |writes| DBE
```

**Diagram sources**
- [QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [CompletionExam.jsx:45-72](file://src/pages_components/CompletionExam.jsx#L45-L72)
- [EssayExam.jsx:43-65](file://src/pages_components/EssayExam.jsx#L43-L65)
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [cbt_completion_essay_schema.sql:8-35](file://src/api/cbt_completion_essay_schema.sql#L8-L35)

**Section sources**
- [QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [CompletionExam.jsx:45-72](file://src/pages_components/CompletionExam.jsx#L45-L72)
- [EssayExam.jsx:43-65](file://src/pages_components/EssayExam.jsx#L43-L65)
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [cbt_completion_essay_schema.sql:8-35](file://src/api/cbt_completion_essay_schema.sql#L8-L35)

## Performance Considerations
- NLP processing uses lightweight tokenization and part-of-speech extraction via Compromise; keep expected answers concise to reduce overhead
- Avoid overly large expectedAnswer texts for essays to minimize comparison cost
- Use indexes on subject/class/term/purpose fields for faster question retrieval (already created in schema)
- Batch operations where possible; avoid repeated network calls inside tight loops
- For high-volume exams, consider caching frequently accessed question sets at the client level after initial load

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Completion answers not marked correct:
  - Ensure expectedAnswers include common variations
  - Add acceptableSynonyms for alternate phrasing
  - Verify requiredKeywords are not too restrictive
- Essay scores seem low:
  - Review requiredKeywords and add synonyms
  - Adjust minWords to be age-appropriate
  - Improve expectedAnswer to capture core concepts
- Questions not appearing for students:
  - Confirm Session Type selection matches the intended table
  - Verify Subject, Class, Term match exactly
  - Refresh page and re-check uploads

**Section sources**
- [CBT_COMPLETION_ESSAY_GUIDE.md:303-328](file://CBT_COMPLETION_ESSAY_GUIDE.md#L303-L328)

## Conclusion
The system provides robust auto-grading for multiple choice, completion, and essay questions. Completion answers benefit from layered matching (exact, synonym, semantic, keywords), while essays use a weighted combination of keyword coverage and semantic similarity. Administrators can author and manage questions through a flexible interface, and results are persisted with detailed breakdowns and notifications.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Scoring Rubrics and Point Allocation
- Objective: Each question has a single correct option; full points awarded for exact match
- Completion: Full points per question when any matching criterion is satisfied; points configurable per question
- Essay: Scored out of configured points using:
  - Keyword coverage (70%)
  - Semantic similarity (30%)
  - Minimum word count enforced via feedback and meetsMinWords flag

**Section sources**
- [nlpScorer.js:66-153](file://src/utils/nlpScorer.js#L66-L153)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)

### NLP Scorer Implementation Details
- Text normalization: Lowercasing and trimming
- Tokenization and POS tagging via Compromise
- Noun/verb extraction for semantic overlap
- Keyword presence checks with synonym support
- Quality metrics: word count, meetsMinWords, keywordMatches map

**Section sources**
- [nlpScorer.js:9-58](file://src/utils/nlpScorer.js#L9-L58)
- [nlpScorer.js:66-153](file://src/utils/nlpScorer.js#L66-L153)

### Example Scoring Configurations and Tolerance Levels
- Completion:
  - expectedAnswers: ["Paris"]
  - acceptableSynonyms: ["paris", "city of light"]
  - requiredKeywords: ["paris"]
  - points: 1
- Essay:
  - expectedAnswer: model answer containing key concepts
  - requiredKeywords: ["evaporation", "condensation", "precipitation"]
  - acceptableSynonyms: per-keyword mappings
  - minWords: 50–60 depending on grade level
  - points: 10

**Section sources**
- [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)

### Grade Calculation Methods
- Objective: Sum of correct answers × points per question
- Completion: Sum of per-question points for matched answers
- Essay: Sum of per-question final scores computed by weighted formula

Grade storage:
- Purpose-driven mapping: midterm → ca1 field; exam → exam field in results
- Practice purpose does not persist to results

**Section sources**
- [cbt_score_mapping.sql:1-23](file://src/api/cbt_score_mapping.sql#L1-L23)

### Manual Review Workflows, Score Adjustments, and Grade Reconciliation
- Results are stored with detailed breakdowns including per-question feedback and keyword matches, enabling manual review
- Administrators can inspect examResults and answers to reconcile grades
- Email notifications provide a complete record for auditing and verification
- For adjustments, update the stored results or associated fields per institutional policy

**Section sources**
- [CompletionExam.jsx:257-309](file://src/pages_components/CompletionExam.jsx#L257-L309)
- [EssayExam.jsx:231-282](file://src/pages_components/EssayExam.jsx#L231-L282)
- [cbt_score_mapping.sql:1-23](file://src/api/cbt_score_mapping.sql#L1-L23)