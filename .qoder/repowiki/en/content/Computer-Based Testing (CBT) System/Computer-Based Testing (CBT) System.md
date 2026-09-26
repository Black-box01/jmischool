# Computer-Based Testing (CBT) System

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [package.json](file://package.json)
- [src/pages_components/QuizHome.jsx](file://src/pages_components/QuizHome.jsx)
- [app/exam/page.jsx](file://app/exam/page.jsx)
- [src/pages_components/QuizComponent.jsx](file://src/pages_components/QuizComponent.jsx)
- [src/pages_components/CbtQuestions.jsx](file://src/pages_components/CbtQuestions.jsx)
- [src/pages_components/CompletionExam.jsx](file://src/pages_components/CompletionExam.jsx)
- [src/pages_components/EssayExam.jsx](file://src/pages_components/EssayExam.jsx)
- [src/utils/nlpScorer.js](file://src/utils/nlpScorer.js)
- [src/api/cbt_completion_essay_schema.sql](file://src/api/cbt_completion_essay_schema.sql)
- [public/completionTemplate.json](file://public/completionTemplate.json)
- [public/essayTemplate.json](file://public/essayTemplate.json)
- [ENHANCED_CBT_FEATURES.md](file://ENHANCED_CBT_FEATURES.md)
- [DETAILED_RESULTS_FEATURE.md](file://DETAILED_RESULTS_FEATURE.md)
- [CBT_COMPLETION_ESSAY_GUIDE.md](file://CBT_COMPLETION_ESSAY_GUIDE.md)
- [CBT_COMPLETION_ESSAY_IMPLEMENTATION.md](file://CBT_COMPLETION_ESSAY_IMPLEMENTATION.md)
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
This document explains the Computer-Based Testing (CBT) system with a focus on three exam types: objective questions, completion exercises, and essay assessments. It covers question management, exam creation, auto-grading algorithms using NLP, result processing, quiz architecture, rendering engines, answer validation, security measures, anti-cheating features, performance optimization for large-scale testing, scheduling via purpose filters, and analytics through detailed results. The content is designed to be accessible to educators while providing technical depth for customization.

## Project Structure
The CBT system is built as a Next.js application with client-side components for exams and admin tools, backed by Supabase for data storage and email notifications. Key areas include:
- Exam entry points and routing
- Admin question bank management
- Three exam types with dedicated UIs
- NLP-based scoring utilities
- Database schemas and templates for question sets
- Network resilience and detailed results features

```mermaid
graph TB
A["QuizHome.jsx<br/>Session type selector"] --> B["Exam page.jsx<br/>Routes to exam component"]
B --> C["QuizComponent.jsx<br/>Objective exam"]
B --> D["CompletionExam.jsx<br/>Completion exam"]
B --> E["EssayExam.jsx<br/>Essay exam"]
C --> F["nlpScorer.js<br/>NLP evaluation"]
D --> F
E --> F
C --> G["Supabase DB<br/>jmis_cbtResults"]
D --> G
E --> G
H["CbtQuestions.jsx<br/>Admin question bank"] --> I["Tables:<br/>jmis_cbtQuestions<br/>jmis_cbt_completion<br/>jmis_cbt_essay"]
I --> J["cbt_completion_essay_schema.sql<br/>Indexes & tables"]
```

**Diagram sources**
- [src/pages_components/QuizHome.jsx:107-136](file://src/pages_components/QuizHome.jsx#L107-L136)
- [app/exam/page.jsx:1-12](file://app/exam/page.jsx#L1-L12)
- [src/pages_components/QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [src/pages_components/CompletionExam.jsx:45-72](file://src/pages_components/CompletionExam.jsx#L45-L72)
- [src/pages_components/EssayExam.jsx:43-65](file://src/pages_components/EssayExam.jsx#L43-L65)
- [src/utils/nlpScorer.js:1-181](file://src/utils/nlpScorer.js#L1-L181)
- [src/pages_components/CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [src/api/cbt_completion_essay_schema.sql:1-95](file://src/api/cbt_completion_essay_schema.sql#L1-L95)

**Section sources**
- [README.md:1-37](file://README.md#L1-L37)
- [src/pages_components/QuizHome.jsx:107-136](file://src/pages_components/QuizHome.jsx#L107-L136)
- [app/exam/page.jsx:1-12](file://app/exam/page.jsx#L1-L12)
- [src/pages_components/CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [src/api/cbt_completion_essay_schema.sql:1-95](file://src/api/cbt_completion_essay_schema.sql#L1-L95)

## Core Components
- QuizHome: Entry point for students to select session type (objective, completion, essay), student details, subject, class, term, and purpose; routes to the appropriate exam.
- Objective Exam (QuizComponent): Renders multiple-choice questions, manages timer, local auto-save, network monitoring, submission, and detailed results review.
- Completion Exam (CompletionExam): Renders fill-in-the-blank inputs, evaluates answers via NLP, saves results, and sends email notifications.
- Essay Exam (EssayExam): Renders free-text essays, enforces minimum word count, evaluates via NLP with keyword and semantic scoring, saves results, and emails notifications.
- Admin Question Bank (CbtQuestions): Manages question sets across all three session types, supports JSON upload, manual entry, editing, deletion, and audit logging.
- NLP Scorer (nlpScorer.js): Provides evaluateCompletion and evaluateEssay functions using Compromise NLP for synonym acceptance, semantic matching, and keyword analysis.
- Database Schemas: SQL migration creating tables for completion and essay question sets with indexes for performance.

**Section sources**
- [src/pages_components/QuizHome.jsx:107-136](file://src/pages_components/QuizHome.jsx#L107-L136)
- [src/pages_components/QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [src/pages_components/CompletionExam.jsx:45-72](file://src/pages_components/CompletionExam.jsx#L45-L72)
- [src/pages_components/EssayExam.jsx:43-65](file://src/pages_components/EssayExam.jsx#L43-L65)
- [src/pages_components/CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [src/utils/nlpScorer.js:1-181](file://src/utils/nlpScorer.js#L1-L181)
- [src/api/cbt_completion_essay_schema.sql:1-95](file://src/api/cbt_completion_essay_schema.sql#L1-L95)

## Architecture Overview
The system follows a client-side exam flow with serverless database interactions:
- Students start from QuizHome, choose session type, and are routed to the corresponding exam component.
- Each exam component fetches questions from its respective table, renders UI, and handles user input.
- On submission, answers are evaluated locally using nlpScorer.js for completion and essay types; objective scoring uses predefined correct options.
- Results are saved to jmis_cbt_results and emailed to administrators.
- Admins manage question banks via CbtQuestions, which reads/writes to three separate tables based on session type.

```mermaid
sequenceDiagram
participant Student as "Student"
participant QuizHome as "QuizHome.jsx"
participant Router as "Exam page.jsx"
participant Exam as "Exam Component"
participant DB as "Supabase"
participant NLP as "nlpScorer.js"
participant Email as "Email Service"
Student->>QuizHome : Select session type, student info, subject
QuizHome->>Router : Navigate with search params
Router->>Exam : Render appropriate exam component
Exam->>DB : Fetch questions (by session type)
Exam->>Exam : Render UI, handle answers, timer
Exam->>NLP : Evaluate answers (completion/essay)
Exam->>DB : Save results to jmis_cbt_results
Exam->>Email : Send notification with breakdown
Exam-->>Student : Show score and feedback
```

**Diagram sources**
- [src/pages_components/QuizHome.jsx:151-176](file://src/pages_components/QuizHome.jsx#L151-L176)
- [app/exam/page.jsx:1-12](file://app/exam/page.jsx#L1-L12)
- [src/pages_components/CompletionExam.jsx:149-181](file://src/pages_components/CompletionExam.jsx#L149-L181)
- [src/pages_components/EssayExam.jsx:134-168](file://src/pages_components/EssayExam.jsx#L134-L168)
- [src/utils/nlpScorer.js:9-58](file://src/utils/nlpScorer.js#L9-L58)
- [src/utils/nlpScorer.js:66-153](file://src/utils/nlpScorer.js#L66-L153)

## Detailed Component Analysis

### Objective Questions (Multiple Choice)
- Rendering Engine: Displays question text and answer options; tracks selected option per question.
- Answer Validation: Marks correctness based on isCorrect flag in answerOptions.
- Auto-Save: Persists answers, score, current question, and time left to localStorage keyed by examId.
- Timer: Counts down and auto-submits when time expires.
- Security: Lock screen requires admin password; prevents leaving tab during exam.
- Network Monitoring: Checks connectivity and latency every 5 seconds; shows status indicator.
- Submission: Prepares result data, saves to database, sends email, clears local progress.
- Detailed Results: Categorizes correct, incorrect, unattempted; supports printing.

```mermaid
flowchart TD
Start(["Objective Exam Start"]) --> LoadQ["Load questions from jmis_cbtQuestions"]
LoadQ --> Render["Render options and track selection"]
Render --> SaveLocal{"Auto-save?"}
SaveLocal --> |Yes| LS["Save to localStorage"]
SaveLocal --> |No| Continue["Continue answering"]
LS --> Continue
Continue --> Submit{"Submit or Time Up?"}
Submit --> |Submit| Score["Calculate score from isCorrect flags"]
Submit --> |Time Up| Score
Score --> SaveDB["Save to jmis_cbt_results"]
SaveDB --> Email["Send email notification"]
Email --> Results["Show score and detailed results"]
Results --> End(["End"])
```

**Diagram sources**
- [src/pages_components/QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [src/pages_components/QuizComponent.jsx:261-279](file://src/pages_components/QuizComponent.jsx#L261-L279)
- [src/pages_components/QuizComponent.jsx:281-339](file://src/pages_components/QuizComponent.jsx#L281-L339)
- [src/pages_components/QuizComponent.jsx:353-366](file://src/pages_components/QuizComponent.jsx#L353-L366)
- [src/pages_components/QuizComponent.jsx:162-192](file://src/pages_components/QuizComponent.jsx#L162-L192)
- [DETAILED_RESULTS_FEATURE.md:1-306](file://DETAILED_RESULTS_FEATURE.md#L1-L306)

**Section sources**
- [src/pages_components/QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [src/pages_components/QuizComponent.jsx:261-279](file://src/pages_components/QuizComponent.jsx#L261-L279)
- [src/pages_components/QuizComponent.jsx:281-339](file://src/pages_components/QuizComponent.jsx#L281-L339)
- [src/pages_components/QuizComponent.jsx:353-366](file://src/pages_components/QuizComponent.jsx#L353-L366)
- [src/pages_components/QuizComponent.jsx:162-192](file://src/pages_components/QuizComponent.jsx#L162-L192)
- [DETAILED_RESULTS_FEATURE.md:1-306](file://DETAILED_RESULTS_FEATURE.md#L1-L306)

### Completion Exercises (Fill-in-the-Blank)
- Rendering Engine: Single-line text input per question; navigation grid; timer; lock screen.
- Answer Validation: Uses evaluateCompletion for exact match, synonym match, semantic similarity, and required keywords.
- Auto-Save: Persists answers and progress to localStorage.
- Submission: Evaluates all answers, calculates total score, saves to jmis_cbt_results, sends email with detailed breakdown.
- Feedback: Shows per-question feedback indicating match type.

```mermaid
flowchart TD
Start(["Completion Exam Start"]) --> LoadQ["Load questions from jmis_cbt_completion"]
LoadQ --> Render["Render input fields"]
Render --> Input["Type answers"]
Input --> SaveLS["Auto-save to localStorage"]
SaveLS --> Submit{"Submit?"}
Submit --> |Yes| Eval["evaluateCompletion per question"]
Eval --> Score["Sum scores"]
Score --> SaveDB["Save to jmis_cbt_results"]
SaveDB --> Email["Send email with breakdown"]
Email --> Results["Show results and feedback"]
Results --> End(["End"])
```

**Diagram sources**
- [src/pages_components/CompletionExam.jsx:45-72](file://src/pages_components/CompletionExam.jsx#L45-L72)
- [src/pages_components/CompletionExam.jsx:100-147](file://src/pages_components/CompletionExam.jsx#L100-L147)
- [src/pages_components/CompletionExam.jsx:149-181](file://src/pages_components/CompletionExam.jsx#L149-L181)
- [src/utils/nlpScorer.js:9-58](file://src/utils/nlpScorer.js#L9-L58)

**Section sources**
- [src/pages_components/CompletionExam.jsx:45-72](file://src/pages_components/CompletionExam.jsx#L45-L72)
- [src/pages_components/CompletionExam.jsx:100-147](file://src/pages_components/CompletionExam.jsx#L100-L147)
- [src/pages_components/CompletionExam.jsx:149-181](file://src/pages_components/CompletionExam.jsx#L149-L181)
- [src/utils/nlpScorer.js:9-58](file://src/utils/nlpScorer.js#L9-L58)

### Essay Assessments (Free Text)
- Rendering Engine: Multi-line textarea per question; displays minimum words and points; navigation grid; timer; lock screen.
- Answer Validation: Uses evaluateEssay to compute keyword matches (with synonyms), semantic similarity via nouns/verbs comparison, and final weighted score (70% keywords + 30% semantic).
- Word Count Enforcement: Tracks word count and warns if below minimum.
- Submission: Evaluates all essays, computes total score and percentage, saves to jmis_cbt_results, sends email with keyword match summary and feedback.

```mermaid
flowchart TD
Start(["Essay Exam Start"]) --> LoadQ["Load questions from jmis_cbt_essay"]
LoadQ --> Render["Render textareas with min words"]
Render --> Write["Write essays"]
Write --> SaveLS["Auto-save to localStorage"]
SaveLS --> Submit{"Submit?"}
Submit --> |Yes| Eval["evaluateEssay per question"]
Eval --> Score["Compute keyword + semantic scores"]
Score --> SaveDB["Save to jmis_cbt_results"]
SaveDB --> Email["Send email with breakdown"]
Email --> Results["Show scores and feedback"]
Results --> End(["End"])
```

**Diagram sources**
- [src/pages_components/EssayExam.jsx:43-65](file://src/pages_components/EssayExam.jsx#L43-L65)
- [src/pages_components/EssayExam.jsx:90-132](file://src/pages_components/EssayExam.jsx#L90-L132)
- [src/pages_components/EssayExam.jsx:134-168](file://src/pages_components/EssayExam.jsx#L134-L168)
- [src/utils/nlpScorer.js:66-153](file://src/utils/nlpScorer.js#L66-L153)

**Section sources**
- [src/pages_components/EssayExam.jsx:43-65](file://src/pages_components/EssayExam.jsx#L43-L65)
- [src/pages_components/EssayExam.jsx:90-132](file://src/pages_components/EssayExam.jsx#L90-L132)
- [src/pages_components/EssayExam.jsx:134-168](file://src/pages_components/EssayExam.jsx#L134-L168)
- [src/utils/nlpScorer.js:66-153](file://src/utils/nlpScorer.js#L66-L153)

### Question Bank Management
- Session Types: Supports objective, completion, and essay; stores each set in separate tables.
- Upload: Accepts JSON files structured per session type; parses into internal format; validates structure.
- Manual Entry: Allows adding/editing questions manually with metadata (subject, class, term, duration, purpose).
- Filtering: Filters by subject, class, term, purpose; supports archived view (older than 2 months).
- Audit: Logs actions (add, update, delete) with role resolution.
- Email Notifications: Sends updates on add/update/delete with detailed question summaries.

```mermaid
classDiagram
class CbtQuestions {
+fetchCbtQuestions()
+handleSaveQuestion()
+handleEditQuestion()
+handleDeleteQuestion()
+handleDocumentUpload()
}
class Tables {
+jmis_cbtQuestions
+jmis_cbt_completion
+jmis_cbt_essay
}
CbtQuestions --> Tables : "reads/writes by sessionType"
```

**Diagram sources**
- [src/pages_components/CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [src/pages_components/CbtQuestions.jsx:732-760](file://src/pages_components/CbtQuestions.jsx#L732-L760)
- [src/pages_components/CbtQuestions.jsx:528-608](file://src/pages_components/CbtQuestions.jsx#L528-L608)

**Section sources**
- [src/pages_components/CbtQuestions.jsx:119-149](file://src/pages_components/CbtQuestions.jsx#L119-L149)
- [src/pages_components/CbtQuestions.jsx:732-760](file://src/pages_components/CbtQuestions.jsx#L732-L760)
- [src/pages_components/CbtQuestions.jsx:528-608](file://src/pages_components/CbtQuestions.jsx#L528-L608)

### NLP Scoring Algorithms
- Completion Evaluation:
  - Exact match against expectedAnswers
  - Synonym match against acceptableSynonyms
  - Semantic similarity using nouns comparison via Compromise
  - Required keywords check
- Essay Evaluation:
  - Keyword matching with synonyms (70% weight)
  - Semantic similarity using nouns and verbs comparison (30% weight)
  - Minimum word count enforcement
  - Feedback generation based on percentage and metrics

```mermaid
flowchart TD
Start(["NLP Scoring"]) --> Type{"Exam Type?"}
Type --> |Completion| EvalComp["evaluateCompletion"]
Type --> |Essay| EvalEssay["evaluateEssay"]
EvalComp --> Exact["Exact match?"]
Exact --> |Yes| Correct["Mark correct"]
Exact --> |No| Syn["Synonym match?"]
Syn --> |Yes| Correct
Syn --> |No| Sem["Semantic noun match?"]
Sem --> |Yes| Correct
Sem --> |No| KW["Required keywords present?"]
KW --> |Yes| Correct
KW --> |No| Incorrect["Mark incorrect"]
EvalEssay --> KWMatch["Keyword matches with synonyms"]
KWMatch --> SemSem["Semantic concepts (nouns+verbs)"]
SemSem --> Final["Final = (keyword*0.7 + semantic*0.3) * points"]
Final --> Feedback["Generate feedback"]
```

**Diagram sources**
- [src/utils/nlpScorer.js:9-58](file://src/utils/nlpScorer.js#L9-L58)
- [src/utils/nlpScorer.js:66-153](file://src/utils/nlpScorer.js#L66-L153)

**Section sources**
- [src/utils/nlpScorer.js:9-58](file://src/utils/nlpScorer.js#L9-L58)
- [src/utils/nlpScorer.js:66-153](file://src/utils/nlpScorer.js#L66-L153)

### Result Processing and Analytics
- Objective: Categorizes questions into correct, incorrect, unattempted; supports printing detailed results.
- Completion/Essay: Saves per-question evaluations and overall scores; emails include detailed breakdowns.
- Analytics: Teachers can use detailed results to identify weak areas and track improvement over time.

**Section sources**
- [DETAILED_RESULTS_FEATURE.md:1-306](file://DETAILED_RESULTS_FEATURE.md#L1-L306)
- [src/pages_components/CompletionExam.jsx:257-309](file://src/pages_components/CompletionExam.jsx#L257-L309)
- [src/pages_components/EssayExam.jsx:231-282](file://src/pages_components/EssayExam.jsx#L231-L282)

## Dependency Analysis
- Frontend Dependencies:
  - React components for UI and state management
  - Bootstrap for styling
  - react-toastify for notifications
  - compromise library for NLP scoring
- Backend Integration:
  - Supabase client for database queries and storage
  - Email notification service for sending results
- Data Flow:
  - QuizHome selects session type and routes to exam components
  - Exam components fetch questions from specific tables
  - NLP scorer processes answers locally
  - Results saved to jmis_cbt_results and emailed

```mermaid
graph TB
A["QuizHome.jsx"] --> B["Exam page.jsx"]
B --> C["QuizComponent.jsx"]
B --> D["CompletionExam.jsx"]
B --> E["EssayExam.jsx"]
C --> F["nlpScorer.js"]
D --> F
E --> F
C --> G["Supabase Client"]
D --> G
E --> G
G --> H["Database Tables"]
C --> I["Email Notification Service"]
D --> I
E --> I
```

**Diagram sources**
- [src/pages_components/QuizHome.jsx:107-136](file://src/pages_components/QuizHome.jsx#L107-L136)
- [app/exam/page.jsx:1-12](file://app/exam/page.jsx#L1-L12)
- [src/pages_components/QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [src/pages_components/CompletionExam.jsx:45-72](file://src/pages_components/CompletionExam.jsx#L45-L72)
- [src/pages_components/EssayExam.jsx:43-65](file://src/pages_components/EssayExam.jsx#L43-L65)
- [src/utils/nlpScorer.js:1-181](file://src/utils/nlpScorer.js#L1-L181)

**Section sources**
- [package.json:1-200](file://package.json#L1-L200)
- [src/pages_components/QuizHome.jsx:107-136](file://src/pages_components/QuizHome.jsx#L107-L136)
- [src/pages_components/QuizComponent.jsx:60-143](file://src/pages_components/QuizComponent.jsx#L60-L143)
- [src/pages_components/CompletionExam.jsx:45-72](file://src/pages_components/CompletionExam.jsx#L45-L72)
- [src/pages_components/EssayExam.jsx:43-65](file://src/pages_components/EssayExam.jsx#L43-L65)
- [src/utils/nlpScorer.js:1-181](file://src/utils/nlpScorer.js#L1-L181)

## Performance Considerations
- Database Indexes: Created for subject, class, term, and purpose on completion and essay tables to optimize query performance.
- Local Storage: Auto-save reduces data loss and improves responsiveness; keys are unique per exam session.
- Network Monitoring: Real-time checks every 5 seconds; provides retry mechanisms and download capability for results when save fails.
- Efficient Rendering: Components render only necessary parts; navigation grids allow quick jumps between questions.
- Large-Scale Testing: Purpose filtering and archived views help manage active vs. historical exams; session type separation ensures targeted queries.

**Section sources**
- [src/api/cbt_completion_essay_schema.sql:37-81](file://src/api/cbt_completion_essay_schema.sql#L37-L81)
- [src/pages_components/QuizComponent.jsx:281-339](file://src/pages_components/QuizComponent.jsx#L281-L339)
- [ENHANCED_CBT_FEATURES.md:1-230](file://ENHANCED_CBT_FEATURES.md#L1-L230)
- [src/pages_components/QuizHome.jsx:196-234](file://src/pages_components/QuizHome.jsx#L196-L234)

## Troubleshooting Guide
- No Questions Found: Verify subject, class, term, and purpose filters; ensure questions exist in the correct table for the selected session type.
- NLP Scoring Issues: Check expectedAnswers, acceptableSynonyms, and requiredKeywords; adjust synonyms for better matching.
- Results Not Saving: Inspect network status; use retry mechanism; download results if needed; verify Supabase permissions.
- Email Failures: Confirm email service configuration; check recipients; review console logs for errors.
- Print Issues: Enable background graphics in print dialog; ensure browser allows popups for printing.

**Section sources**
- [CBT_COMPLETION_ESSAY_GUIDE.md:303-328](file://CBT_COMPLETION_ESSAY_GUIDE.md#L303-L328)
- [ENHANCED_CBT_FEATURES.md:159-175](file://ENHANCED_CBT_FEATURES.md#L159-L175)
- [DETAILED_RESULTS_FEATURE.md:239-249](file://DETAILED_RESULTS_FEATURE.md#L239-L249)

## Conclusion
The CBT system provides a robust platform for administering objective, completion, and essay exams with intelligent NLP-based grading, secure exam sessions, resilient network handling, and comprehensive analytics. Educators can easily create and manage question banks, schedule exams via purpose filters, and review detailed results to support student learning. Technical customization is supported through modular components, clear data flows, and scalable database design.

## Appendices

### Exam Templates
- Completion Template: Defines questionText, expectedAnswers, acceptableSynonyms, requiredKeywords, and points.
- Essay Template: Defines questionText, expectedAnswer, requiredKeywords, acceptableSynonyms (per keyword), minWords, and points.

**Section sources**
- [public/completionTemplate.json:1-24](file://public/completionTemplate.json#L1-L24)
- [public/essayTemplate.json:1-28](file://public/essayTemplate.json#L1-L28)

### Implementation Notes
- Migration Required: Run SQL script to create completion and essay tables before using new features.
- Dependencies: Ensure compromise library is installed for NLP functionality.
- Deployment: Follow implementation checklist for testing and verification.

**Section sources**
- [CBT_COMPLETION_ESSAY_IMPLEMENTATION.md:178-223](file://CBT_COMPLETION_ESSAY_IMPLEMENTATION.md#L178-L223)
- [CBT_COMPLETION_ESSAY_IMPLEMENTATION.md:225-268](file://CBT_COMPLETION_ESSAY_IMPLEMENTATION.md#L225-L268)