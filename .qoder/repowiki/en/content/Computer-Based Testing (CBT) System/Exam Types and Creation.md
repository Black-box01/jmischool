# Exam Types and Creation

<cite>
**Referenced Files in This Document**
- [CBT_COMPLETION_ESSAY_GUIDE.md](file://CBT_COMPLETION_ESSAY_GUIDE.md)
- [CBT_COMPLETION_ESSAY_IMPLEMENTATION.md](file://CBT_COMPLETION_ESSAY_IMPLEMENTATION.md)
- [cbtTemplate.json](file://public/cbtTemplate.json)
- [completionTemplate.json](file://public/completionTemplate.json)
- [essayTemplate.json](file://public/essayTemplate.json)
- [nlpScorer.js](file://src/utils/nlpScorer.js)
- [CompletionExam.jsx](file://src/pages_components/CompletionExam.jsx)
- [EssayExam.jsx](file://src/pages_components/EssayExam.jsx)
- [page.jsx](file://app/exam/page.jsx)
- [ExamClient.jsx](file://app/exam/ExamClient.jsx)
- [CbtQuestions.jsx](file://src/pages_components/CbtQuestions.jsx)
- [QuizHome.jsx](file://src/pages_components/QuizHome.jsx)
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
This document explains the exam creation and execution system with a focus on three exam types:
- Objective multiple-choice questions
- Completion exercises (fill-in-the-blank) with expected answers and acceptable synonyms
- Essay assessments with NLP-based scoring

It covers exam configuration (duration, purpose classification, scheduling), student interface behavior (navigation, timer, submission), question templates, rendering engines, answer collection, security measures, and performance considerations for large-scale testing.

## Project Structure
The CBT system is implemented as a Next.js application with:
- Admin authoring UI to create and manage question sets across three session types
- Student-facing quiz home page to select subject, class, term, and session type
- Dynamic routing to render the appropriate exam component
- Client-side NLP evaluation for completion and essay answers
- Database tables for objective, completion, and essay questions, plus results storage

```mermaid
graph TB
subgraph "Admin Authoring"
A["CbtQuestions.jsx"]
end
subgraph "Student Entry"
B["QuizHome.jsx"]
C["app/exam/page.jsx"]
D["ExamClient.jsx"]
end
subgraph "Exam Interfaces"
E["QuizComponent (Objective)"]
F["CompletionExam.jsx"]
G["EssayExam.jsx"]
end
subgraph "Evaluation"
H["nlpScorer.js"]
end
subgraph "Data"
I["jmis_cbtQuestions"]
J["jmis_cbt_completion"]
K["jmis_cbt_essay"]
L["jmis_cbt_results"]
end
A --> I
A --> J
A --> K
B --> C
C --> D
D --> E
D --> F
D --> G
F --> H
G --> H
F --> L
G --> L
```

**Diagram sources**
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [QuizHome.jsx:107-136](file://src/pages_components/QuizHome.jsx#L107-L136)
- [page.jsx:9-11](file://app/exam/page.jsx#L9-L11)
- [ExamClient.jsx:22-44](file://app/exam/ExamClient.jsx#L22-L44)
- [CompletionExam.jsx:45-72](file://src/pages_components/CompletionExam.jsx#L45-L72)
- [EssayExam.jsx:43-65](file://src/pages_components/EssayExam.jsx#L43-L65)
- [nlpScorer.js:9-58](file://src/utils/nlpScorer.js#L9-L58)

**Section sources**
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [QuizHome.jsx:107-136](file://src/pages_components/QuizHome.jsx#L107-L136)
- [page.jsx:9-11](file://app/exam/page.jsx#L9-L11)
- [ExamClient.jsx:22-44](file://app/exam/ExamClient.jsx#L22-L44)

## Core Components
- Admin Question Manager: Creates, edits, deletes, and archives question sets for all three session types; supports JSON upload and manual entry; persists to separate tables per session type.
- Quiz Home: Presents subjects filtered by class, term, purpose, and session type; passes parameters to the exam router.
- Exam Router: Dynamically loads the correct exam component based on URL parameters.
- Objective Exam: Multiple-choice rendering and scoring engine.
- Completion Exam: Fill-in-the-blank input, auto-save, timer, NLP evaluation, email notifications.
- Essay Exam: Free-text input with word count, minimum word enforcement, weighted NLP scoring, email notifications.
- NLP Scorer: Compromise-based evaluation for completion and essay answers.

Key responsibilities:
- Configuration: duration (minutes), purpose (practice/test/midterm/exam), term/class/subject mapping.
- Security: admin password gating before exam start.
- Persistence: localStorage auto-save during exam; database persistence after submission (except practice).
- Evaluation: deterministic exact/synonym matching for completion; keyword + semantic similarity for essays.

**Section sources**
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [QuizHome.jsx:107-136](file://src/pages_components/QuizHome.jsx#L107-L136)
- [ExamClient.jsx:22-44](file://app/exam/ExamClient.jsx#L22-L44)
- [CompletionExam.jsx:149-181](file://src/pages_components/CompletionExam.jsx#L149-L181)
- [EssayExam.jsx:134-168](file://src/pages_components/EssayExam.jsx#L134-L168)
- [nlpScorer.js:9-58](file://src/utils/nlpScorer.js#L9-L58)

## Architecture Overview
The flow from authoring to taking an exam:

```mermaid
sequenceDiagram
participant Admin as "Admin (CbtQuestions.jsx)"
participant DB as "Supabase Tables"
participant Student as "Student (QuizHome.jsx)"
participant Router as "ExamRouter (ExamClient.jsx)"
participant Exam as "Exam Component"
participant NLP as "nlpScorer.js"
participant Email as "Email Service"
Admin->>DB : Insert/Update question set (by sessionType)
Student->>DB : Fetch subjects by sessionType
Student->>Router : Navigate /exam?sessionType=...
Router->>Exam : Render appropriate component
Exam->>DB : Load questions for subject/class
Exam->>NLP : Evaluate answers on submit
Exam->>DB : Save results (skip if purpose=practice)
Exam->>Email : Send notification with breakdown
```

**Diagram sources**
- [CbtQuestions.jsx:732-780](file://src/pages_components/CbtQuestions.jsx#L732-L780)
- [QuizHome.jsx:107-136](file://src/pages_components/QuizHome.jsx#L107-L136)
- [ExamClient.jsx:22-44](file://app/exam/ExamClient.jsx#L22-L44)
- [CompletionExam.jsx:149-181](file://src/pages_components/CompletionExam.jsx#L149-L181)
- [EssayExam.jsx:134-168](file://src/pages_components/EssayExam.jsx#L134-L168)

## Detailed Component Analysis

### Three Exam Types and Templates
- Objective (Multiple Choice): Uses standard options and a single correct answer. Template structure includes question text, options array, and correctAnswer field.
- Completion (Fill-in-the-Blank): Supports expectedAnswers, acceptableSynonyms, requiredKeywords, and points. Evaluation uses exact match, synonym match, semantic noun/verb comparison, and keyword presence.
- Essay (Free Text): Supports expectedAnswer, requiredKeywords, acceptableSynonyms keyed by terms, minWords, and points. Evaluation weights keywords (70%) and semantic similarity (30%).

```mermaid
flowchart TD
Start(["Question Upload"]) --> Type{"Session Type?"}
Type --> |Objective| Obj["cbtTemplate.json<br/>question, options, correctAnswer"]
Type --> |Completion| Comp["completionTemplate.json<br/>expectedAnswers, acceptableSynonyms,<br/>requiredKeywords, points"]
Type --> |Essay| Ess["essayTemplate.json<br/>expectedAnswer, requiredKeywords,<br/>acceptableSynonyms (map), minWords, points"]
Obj --> Store["Persist to jmis_cbtQuestions"]
Comp --> StoreComp["Persist to jmis_cbt_completion"]
Ess --> StoreEss["Persist to jmis_cbt_essay"]
```

**Diagram sources**
- [cbtTemplate.json:1-17](file://public/cbtTemplate.json#L1-L17)
- [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)
- [CbtQuestions.jsx:358-389](file://src/pages_components/CbtQuestions.jsx#L358-L389)

**Section sources**
- [cbtTemplate.json:1-17](file://public/cbtTemplate.json#L1-L17)
- [completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- [essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)
- [CBT_COMPLETION_ESSAY_GUIDE.md:16-129](file://CBT_COMPLETION_ESSAY_GUIDE.md#L16-L129)

### Exam Configuration Process
- Duration: Configured per question set (in minutes) and enforced via a client-side countdown that auto-submits when time expires.
- Purpose Classification: Values include practice, test, midterm, exam. Practice exams do not persist results to the database but still evaluate and display feedback.
- Scheduling Options: Term, class, and subject are used to filter available exams. Archived exams (older than two months) can be toggled for review.

```mermaid
flowchart TD
A["Author creates question set"] --> B["Set fields:<br/>subject, class, term, duration, purpose"]
B --> C{"Purpose = practice?"}
C --> |Yes| D["Save set; mark as practice"]
C --> |No| E["Save set; mark as assessment"]
D --> F["Student filters by term/class/purpose"]
E --> F
```

**Diagram sources**
- [CbtQuestions.jsx:732-780](file://src/pages_components/CbtQuestions.jsx#L732-L780)
- [QuizHome.jsx:196-226](file://src/pages_components/QuizHome.jsx#L196-L226)

**Section sources**
- [CbtQuestions.jsx:732-780](file://src/pages_components/CbtQuestions.jsx#L732-L780)
- [QuizHome.jsx:196-226](file://src/pages_components/QuizHome.jsx#L196-L226)

### Student Exam Interface
- Navigation: Previous/Next buttons and a numbered grid to jump between questions.
- Timer: Countdown displayed in HH:MM:SS; auto-submit triggers at zero.
- Submission Workflow:
  - Evaluate answers using NLP scorer
  - Prepare result payload (student ID lookup, percentage calculation)
  - Persist to database unless purpose is practice
  - Send email notification with detailed breakdown
  - Clear local progress and show results screen

```mermaid
sequenceDiagram
participant UI as "Exam UI"
participant NLP as "nlpScorer.js"
participant DB as "Supabase"
participant Mail as "Email Service"
UI->>UI : Validate inputs & collect answers
UI->>NLP : evaluateCompletion()/evaluateEssay()
NLP-->>UI : {score, feedback, details}
UI->>DB : prepareResultData() -> saveResultToDatabase()
alt purpose != practice
UI->>Mail : sendResultEmail()
end
UI->>UI : Show results & clear localStorage
```

**Diagram sources**
- [CompletionExam.jsx:149-181](file://src/pages_components/CompletionExam.jsx#L149-L181)
- [EssayExam.jsx:134-168](file://src/pages_components/EssayExam.jsx#L134-L168)
- [nlpScorer.js:9-58](file://src/utils/nlpScorer.js#L9-L58)

**Section sources**
- [CompletionExam.jsx:149-181](file://src/pages_components/CompletionExam.jsx#L149-L181)
- [EssayExam.jsx:134-168](file://src/pages_components/EssayExam.jsx#L134-L168)

### Question Rendering Engines
- Objective: Renders multiple-choice options and captures selection.
- Completion: Renders a single-line text input per question.
- Essay: Renders a multi-line textarea with live word count and minimum word requirement indicator.

Rendering logic is encapsulated within each exam component’s JSX and state handlers.

**Section sources**
- [CompletionExam.jsx:387-435](file://src/pages_components/CompletionExam.jsx#L387-L435)
- [EssayExam.jsx:343-386](file://src/pages_components/EssayExam.jsx#L343-L386)

### Answer Collection Mechanisms
- Auto-save: On every change, the current answers, question index, remaining time, and timestamp are persisted to localStorage under a unique examId.
- Restore: On load, the most recent incomplete session is restored if it matches the student and subject.
- Finalization: On submit, the session is marked complete in localStorage; data is cleared after successful database save.

```mermaid
flowchart TD
Change["Answer change event"] --> Save["saveToLocalStorage()"]
Save --> Local["localStorage.setItem(examId, data)"]
Load["On mount"] --> Find["Find matching keys"]
Find --> Restore{"Found incomplete session?"}
Restore --> |Yes| Apply["Apply saved answers/time/question"]
Restore --> |No| Init["Initialize defaults"]
Submit["Submit"] --> MarkComplete["Mark isComplete=true"]
MarkComplete --> Persist["Upload to DB (if not practice)"]
Persist --> Clear["Clear localStorage"]
```

**Diagram sources**
- [CompletionExam.jsx:100-147](file://src/pages_components/CompletionExam.jsx#L100-L147)
- [EssayExam.jsx:92-132](file://src/pages_components/EssayExam.jsx#L92-L132)

**Section sources**
- [CompletionExam.jsx:100-147](file://src/pages_components/CompletionExam.jsx#L100-L147)
- [EssayExam.jsx:92-132](file://src/pages_components/EssayExam.jsx#L92-L132)

### NLP-Based Scoring Engine
- Completion:
  - Exact match against expectedAnswers
  - Synonym match against acceptableSynonyms
  - Semantic match using nouns/verbs via Compromise
  - Keyword presence check against requiredKeywords
- Essay:
  - Word count validation against minWords
  - Keyword matching with synonyms (70% weight)
  - Semantic similarity between key concepts (30% weight)
  - Final score = (keywordScore × 0.7 + semanticScore × 0.3) × points

```mermaid
flowchart TD
In["Student Answer"] --> CheckEmpty{"Empty?"}
CheckEmpty --> |Yes| Zero["Return 0 score"]
CheckEmpty --> |No| Norm["Normalize text"]
Norm --> Type{"Exam Type?"}
Type --> |Completion| C1["Exact match expectedAnswers"]
C1 --> C2{"Matched?"}
C2 --> |Yes| COut["Correct, full points"]
C2 --> |No| C3["Synonym match acceptableSynonyms"]
C3 --> C4{"Matched?"}
C4 --> |Yes| COut
C4 --> |No| C5["Semantic noun/verb match"]
C5 --> C6{"Matched?"}
C6 --> |Yes| COut
C6 --> |No| C7["Keyword presence check"]
C7 --> C8{"All keywords present?"}
C8 --> |Yes| COut
C8 --> |No| Fail["Incorrect"]
Type --> |Essay| E1["Word count vs minWords"]
E1 --> E2["Keyword match with synonyms (70%)"]
E2 --> E3["Semantic similarity (30%)"]
E3 --> E4["Final = (kw*0.7 + sem*0.3)*points"]
```

**Diagram sources**
- [nlpScorer.js:9-58](file://src/utils/nlpScorer.js#L9-L58)
- [nlpScorer.js:66-153](file://src/utils/nlpScorer.js#L66-L153)

**Section sources**
- [nlpScorer.js:9-58](file://src/utils/nlpScorer.js#L9-L58)
- [nlpScorer.js:66-153](file://src/utils/nlpScorer.js#L66-L153)

### Security Measures and Anti-Cheating Features
- Admin Password Gate: Both completion and essay exams require entering an admin password stored in settings before unlocking the exam.
- Session Isolation: Each exam session uses a unique localStorage key derived from student identity and metadata to prevent cross-session leakage.
- Purpose-Based Persistence: Practice sessions do not persist results to the database, reducing sensitive data exposure.
- Audit Logging: Admin actions (add/update/delete) are logged with role and target table information.

```mermaid
stateDiagram-v2
[*] --> Locked
Locked --> Unlocked : "Enter correct admin password"
Unlocked --> Taking : "Start exam"
Taking --> Submitted : "Submit or time up"
Submitted --> Results : "Show results"
Results --> [*]
```

**Diagram sources**
- [CompletionExam.jsx:311-353](file://src/pages_components/CompletionExam.jsx#L311-L353)
- [EssayExam.jsx:284-311](file://src/pages_components/EssayExam.jsx#L284-L311)
- [CbtQuestions.jsx:773-780](file://src/pages_components/CbtQuestions.jsx#L773-L780)

**Section sources**
- [CompletionExam.jsx:311-353](file://src/pages_components/CompletionExam.jsx#L311-L353)
- [EssayExam.jsx:284-311](file://src/pages_components/EssayExam.jsx#L284-L311)
- [CbtQuestions.jsx:773-780](file://src/pages_components/CbtQuestions.jsx#L773-L780)

## Dependency Analysis
- Frontend Dependencies:
  - React/Next.js for UI and dynamic routing
  - Bootstrap for styling
  - react-toastify for user feedback
  - compromise for NLP processing
  - mammoth for DOCX parsing (admin authoring)
- Backend/Data Dependencies:
  - Supabase JS client for queries and storage
  - Separate tables per session type for scalability and indexing
  - Email service integration for notifications

```mermaid
graph LR
Pkg["package.json"] --> Deps["Dependencies"]
Deps --> NLP["compromise"]
Deps --> UI["react-bootstrap, react-toastify"]
Deps --> IO["mammoth, xlsx"]
App["App Code"] --> DB["Supabase"]
App --> Email["Email Service"]
```

**Diagram sources**
- [package.json:15-42](file://package.json#L15-L42)

**Section sources**
- [package.json:15-42](file://package.json#L15-L42)

## Performance Considerations
- Database Indexes: Dedicated indexes on subject, class, term, and purpose for both completion and essay tables improve query performance.
- Parallel Data Loading: Admin dashboard fetches all three tables concurrently to reduce load time.
- Client-Side NLP: Evaluations run in-browser using compromise, avoiding server round-trips for scoring.
- LocalStorage Efficiency: Answers are saved incrementally; only final results are sent to the database.
- Dynamic Imports: Exam components are dynamically imported to minimize initial bundle size.

Recommendations:
- Paginate or limit question sets for very large banks.
- Cache frequently accessed subjects on the client where appropriate.
- Monitor localStorage usage and consider IndexedDB for larger datasets.

**Section sources**
- [cbt_completion_essay_schema.sql:37-81](file://src/api/cbt_completion_essay_schema.sql#L37-L81)
- [CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [ExamClient.jsx:6-20](file://app/exam/ExamClient.jsx#L6-L20)

## Troubleshooting Guide
Common issues and resolutions:
- No questions appear for a session type:
  - Verify the selected session type matches the uploaded template and table.
  - Ensure subject, class, and term align with stored records.
- Incorrect scoring for completion:
  - Add more acceptableSynonyms or adjust requiredKeywords.
  - Confirm expectedAnswers cover common variations.
- Low essay scores:
  - Review expectedAnswer content and ensure it contains key concepts.
  - Expand acceptableSynonyms for critical terms.
  - Adjust minWords to match student level.
- Emails not received:
  - Check email service configuration and recipients list.
  - Verify admin email retrieval from settings.

Operational checks:
- Run database migration to create completion and essay tables.
- Install dependencies including compromise.
- Test admin upload flows for both completion and essay templates.
- Validate student flows for auto-save restoration and timer auto-submit.

**Section sources**
- [CBT_COMPLETION_ESSAY_GUIDE.md:303-328](file://CBT_COMPLETION_ESSAY_GUIDE.md#L303-L328)
- [CBT_COMPLETION_ESSAY_IMPLEMENTATION.md:178-222](file://CBT_COMPLETION_ESSAY_IMPLEMENTATION.md#L178-L222)

## Conclusion
The system provides a robust, extensible platform for administering three distinct exam types with strong support for authoring, secure delivery, intelligent evaluation, and comprehensive reporting. The separation of concerns across admin authoring, student navigation, dynamic routing, and NLP evaluation ensures maintainability and scalability. With indexed database schemas, client-side scoring, and configurable security gates, the solution is well-suited for large-scale testing scenarios while remaining accessible to educators and students alike.