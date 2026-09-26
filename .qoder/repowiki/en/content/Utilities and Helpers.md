# Utilities and Helpers

<cite>
**Referenced Files in This Document**
- [authUtils.js](file://src/utils/authUtils.js)
- [serverAdminAuth.ts](file://src/utils/serverAdminAuth.ts)
- [dateUtils.js](file://src/utils/dateUtils.js)
- [subjectUtils.js](file://src/utils/subjectUtils.js)
- [nlpScorer.js](file://src/utils/nlpScorer.js)
- [chatApi.js](file://src/utils/chatApi.js)
- [lessonPlanApi.js](file://src/utils/lessonPlanApi.js)
- [theme.js](file://src/utils/theme.js)
- [Home.jsx](file://src/pages_components/Home.jsx)
- [AttendanceTaker.jsx](file://src/pages_components/AttendanceTaker.jsx)
- [StaffAttendance.jsx](file://src/pages_components/StaffAttendance.jsx)
- [CompletionExam.jsx](file://src/pages_components/CompletionExam.jsx)
- [EssayExam.jsx](file://src/pages_components/EssayExam.jsx)
- [Result.jsx](file://src/pages_components/Result.jsx)
- [MidtermResultCardComponent.tsx](file://src/pages_components/MidtermResultCardComponent.tsx)
- [ResultCardComponent.tsx](file://src/pages_components/ResultCardComponent.tsx)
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
This document provides comprehensive documentation for the application’s utility functions and helper modules. It focuses on:
- Authentication utilities for role validation, permission checking, and security enforcement
- Date and time utilities for formatting and safe date calculations
- Subject management utilities for academic course organization, grade remarks, and curriculum mapping
- NLP scoring system for essay evaluation, text analysis algorithms, and automated assessment features
- Additional helpers used across the app (chat data layer, lesson plan API, theme toggling)

The goal is to make these utilities understandable for both technical and non-technical users, with clear usage examples, parameter specifications, return formats, error handling patterns, performance considerations, and guidelines for extending them consistently.

## Project Structure
The utilities live under src/utils and are consumed by pages and components throughout the app. The key files are:
- Authentication: authUtils.js (client-side roles), serverAdminAuth.ts (server-side privileged access)
- Date/time: dateUtils.js
- Subjects and grading: subjectUtils.js
- NLP scoring: nlpScorer.js
- Data-layer helpers: chatApi.js, lessonPlanApi.js
- UI helpers: theme.js

```mermaid
graph TB
subgraph "Utilities"
A["authUtils.js"]
B["serverAdminAuth.ts"]
C["dateUtils.js"]
D["subjectUtils.js"]
E["nlpScorer.js"]
F["chatApi.js"]
G["lessonPlanApi.js"]
H["theme.js"]
end
subgraph "Pages/Components"
P1["Home.jsx"]
P2["AttendanceTaker.jsx"]
P3["StaffAttendance.jsx"]
P4["CompletionExam.jsx"]
P5["EssayExam.jsx"]
P6["Result.jsx"]
P7["MidtermResultCardComponent.tsx"]
P8["ResultCardComponent.tsx"]
end
A --> P2
A --> P3
A --> P6
B --> P6
C --> P1
C --> P3
D --> P4
D --> P5
D --> P6
D --> P7
D --> P8
E --> P4
E --> P5
F --> P4
F --> P5
G --> P6
H --> P1
```

**Diagram sources**
- [authUtils.js:15-56](file://src/utils/authUtils.js#L15-L56)
- [serverAdminAuth.ts:13-78](file://src/utils/serverAdminAuth.ts#L13-L78)
- [dateUtils.js:6-11](file://src/utils/dateUtils.js#L6-L11)
- [subjectUtils.js:37-101](file://src/utils/subjectUtils.js#L37-L101)
- [nlpScorer.js:9-153](file://src/utils/nlpScorer.js#L9-L153)
- [chatApi.js:17-127](file://src/utils/chatApi.js#L17-L127)
- [lessonPlanApi.js:12-126](file://src/utils/lessonPlanApi.js#L12-L126)
- [theme.js:8-53](file://src/utils/theme.js#L8-L53)
- [Home.jsx:22-22](file://src/pages_components/Home.jsx#L22-L22)
- [AttendanceTaker.jsx:8-8](file://src/pages_components/AttendanceTaker.jsx#L8-L8)
- [StaffAttendance.jsx:21-22](file://src/pages_components/StaffAttendance.jsx#L21-L22)
- [CompletionExam.jsx:11-12](file://src/pages_components/CompletionExam.jsx#L11-L12)
- [EssayExam.jsx:11-11](file://src/pages_components/EssayExam.jsx#L11-L11)
- [Result.jsx:6-6](file://src/pages_components/Result.jsx#L6-L6)
- [MidtermResultCardComponent.tsx:11-11](file://src/pages_components/MidtermResultCardComponent.tsx#L11-L11)
- [ResultCardComponent.tsx:12-12](file://src/pages_components/ResultCardComponent.tsx#L12-L12)

**Section sources**
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [dateUtils.js:1-12](file://src/utils/dateUtils.js#L1-L12)
- [subjectUtils.js:1-392](file://src/utils/subjectUtils.js#L1-L392)
- [nlpScorer.js:1-181](file://src/utils/nlpScorer.js#L1-L181)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [lessonPlanApi.js:1-127](file://src/utils/lessonPlanApi.js#L1-L127)
- [theme.js:1-54](file://src/utils/theme.js#L1-L54)

## Core Components
This section summarizes each utility module’s purpose, main exports, parameters, return values, and integration points.

### Authentication Utilities
- Client-side role helpers: fetchAuthRoles, isAdmin, isTeacher, isSecretary, isDev, canTakeAttendance, canManageStaffAttendance
- Server-side privileged access: anonClient, serviceClient, getCaller, requireAdminCaller, generateTempPassword

Key behaviors:
- Role lists are fetched from multiple tables; failures are handled gracefully using Promise.allSettled
- Developer accounts have a built-in fallback list and full privileges
- Attendance permissions differentiate between taking attendance and managing staff attendance

**Section sources**
- [authUtils.js:15-56](file://src/utils/authUtils.js#L15-L56)
- [serverAdminAuth.ts:13-78](file://src/utils/serverAdminAuth.ts#L13-L78)

### Date and Time Utilities
- endOfMonth(ym): Returns the last calendar day of a given “YYYY-MM” as “YYYY-MM-DD”, avoiding invalid dates like “2026-09-31”

Usage:
- Used by attendance queries to safely compute month boundaries

**Section sources**
- [dateUtils.js:6-11](file://src/utils/dateUtils.js#L6-L11)
- [Home.jsx:22-22](file://src/pages_components/Home.jsx#L22-L22)
- [StaffAttendance.jsx:21-22](file://src/pages_components/StaffAttendance.jsx#L21-L22)

### Subject Management Utilities
- Abbreviation and expansion: abbreviateSubject, expandSubjectAbbreviation
- Remarks: STANDARD_REMARKS, GRADE_REMARKS, getStandardRemarks, isStandardRemark
- Normalization: normalizeSubjectName
- Curriculum mapping: schoolSubjects per class level

Integration:
- Used across result views, exam builders, and student record displays

**Section sources**
- [subjectUtils.js:37-101](file://src/utils/subjectUtils.js#L37-L101)
- [subjectUtils.js:164-185](file://src/utils/subjectUtils.js#L164-L185)
- [subjectUtils.js:190-391](file://src/utils/subjectUtils.js#L190-L391)
- [Result.jsx:6-6](file://src/pages_components/Result.jsx#L6-L6)
- [MidtermResultCardComponent.tsx:11-11](file://src/pages_components/MidtermResultCardComponent.tsx#L11-L11)
- [ResultCardComponent.tsx:12-12](file://src/pages_components/ResultCardComponent.tsx#L12-L12)

### NLP Scoring System
- evaluateCompletion(studentAnswer, question): Evaluates fill-in-the-blank answers with exact match, synonym acceptance, semantic similarity, and keyword checks
- evaluateEssay(studentAnswer, question): Scores essays using keyword matching (70%) and semantic similarity (30%), word count constraints, and feedback generation

Parameters:
- studentAnswer: string
- question: object with expectedAnswers/expectedAnswer, acceptableSynonyms, requiredKeywords, minWords, points

Return formats:
- Completion: { isCorrect, score, feedback }
- Essay: { score, maxScore, percentage, feedback, keywordMatches, wordCount, meetsMinWords }

**Section sources**
- [nlpScorer.js:9-58](file://src/utils/nlpScorer.js#L9-L58)
- [nlpScorer.js:66-153](file://src/utils/nlpScorer.js#L66-L153)
- [CompletionExam.jsx:11-11](file://src/pages_components/CompletionExam.jsx#L11-L11)
- [EssayExam.jsx:11-11](file://src/pages_components/EssayExam.jsx#L11-L11)

### Additional Helpers
- Chat data layer: openConversation, listConversations, getMessages, sendMessage, editMessage, deleteMessage, uploadAttachment, findClassTeachers, fmtSize, pairKey
- Lesson plan API: emptyPlan, defaultSteps, normalize, listPlans, getPlan, savePlan, deletePlan, setReview
- Theme helpers: getStoredTheme, getSystemTheme, getEffectiveTheme, applyTheme, toggleTheme

**Section sources**
- [chatApi.js:17-152](file://src/utils/chatApi.js#L17-L152)
- [lessonPlanApi.js:12-126](file://src/utils/lessonPlanApi.js#L12-L126)
- [theme.js:8-53](file://src/utils/theme.js#L8-L53)

## Architecture Overview
The utilities form a layered support system:
- Security layer: client-side role checks and server-side privileged operations
- Data layer: Supabase-backed APIs for chat and lesson plans
- Domain logic: subjects, grades, and NLP-based assessments
- Presentation helpers: date calculations and theme toggling

```mermaid
sequenceDiagram
participant UI as "Page/Component"
participant AuthC as "authUtils.js"
participant AuthS as "serverAdminAuth.ts"
participant DB as "Supabase"
participant NLP as "nlpScorer.js"
participant Subj as "subjectUtils.js"
UI->>AuthC : fetchAuthRoles()
AuthC->>DB : query role tables
DB-->>AuthC : role lists
AuthC-->>UI : adminEmails, teacherEmails, secretaryEmails, devEmails
UI->>AuthS : requireAdminCaller(request)
AuthS->>DB : validate token + check jmis_userauth/devauth
DB-->>AuthS : user + role status
AuthS-->>UI : CallerCheck or null
UI->>NLP : evaluateEssay(answer, question)
NLP-->>UI : {score, percentage, feedback, ...}
UI->>Subj : abbreviateSubject(name) / normalizeSubjectName(name)
Subj-->>UI : normalized/abbreviated name
```

**Diagram sources**
- [authUtils.js:15-56](file://src/utils/authUtils.js#L15-L56)
- [serverAdminAuth.ts:31-78](file://src/utils/serverAdminAuth.ts#L31-L78)
- [nlpScorer.js:66-153](file://src/utils/nlpScorer.js#L66-L153)
- [subjectUtils.js:37-101](file://src/utils/subjectUtils.js#L37-L101)

## Detailed Component Analysis

### Authentication Utilities
Responsibilities:
- Fetch role lists from multiple tables and merge developer fallbacks
- Provide boolean checks for admin, teacher, secretary, developer
- Enforce attendance-related permissions

Key functions:
- fetchAuthRoles(supabase): returns role email sets
- isAdmin(email, adminEmails)
- isTeacher(email, teacherEmails)
- isSecretary(email, secretaryEmails)
- isDev(email, devEmails)
- canTakeAttendance(email, roles)
- canManageStaffAttendance(email, roles)

Error handling:
- Uses Promise.allSettled to tolerate missing tables or errors during role fetching
- Case-insensitive comparisons for emails

Security notes:
- Built-in developer emails always grant developer privileges
- Attendance management is restricted to admin and developer only

```mermaid
flowchart TD
Start(["Call fetchAuthRoles"]) --> QueryAll["Query role tables<br/>admin, teacher, secretary, dev"]
QueryAll --> Unwrap["Unwrap results<br/>tolerate failures"]
Unwrap --> MergeDev["Merge built-in developer emails<br/>dedupe + lowercase"]
MergeDev --> ReturnRoles["Return role email sets"]
ReturnRoles --> CheckRole{"Check specific role?"}
CheckRole --> |Yes| BooleanFn["Boolean function returns true/false"]
CheckRole --> |No| End(["Done"])
```

**Diagram sources**
- [authUtils.js:15-56](file://src/utils/authUtils.js#L15-L56)

**Section sources**
- [authUtils.js:15-56](file://src/utils/authUtils.js#L15-L56)

### Server Admin Authentication
Responsibilities:
- Create Supabase clients (anon/service)
- Validate bearer tokens server-side
- Require admin or developer access for sensitive routes
- Generate secure temporary passwords

Key functions:
- anonClient(), serviceClient()
- getCaller(request): resolves User from Authorization header
- requireAdminCaller(request): enforces admin/dev access
- generateTempPassword(): creates unguessable one-time password

Error handling:
- Throws if SUPABASE_SERVICE_ROLE_KEY is missing
- Silently ignores optional devauth table lookup failures

```mermaid
sequenceDiagram
participant Route as "API Route"
participant Svc as "serverAdminAuth.ts"
participant SB as "Supabase"
Route->>Svc : requireAdminCaller(request)
Svc->>Svc : getCaller(request)
Svc->>SB : getUser(token)
SB-->>Svc : User or null
alt Not admin/dev
Svc-->>Route : null
else Admin/dev
Svc-->>Route : CallerCheck(user, email, isAdmin, isDev)
end
```

**Diagram sources**
- [serverAdminAuth.ts:31-78](file://src/utils/serverAdminAuth.ts#L31-L78)

**Section sources**
- [serverAdminAuth.ts:13-88](file://src/utils/serverAdminAuth.ts#L13-L88)

### Date and Time Utilities
Responsibilities:
- Compute the last day of a month safely for SQL queries

Function:
- endOfMonth(ym): returns “YYYY-MM-DD” for the last day of the month

Edge cases:
- Invalid inputs fall back to “YYYY-MM-31” but callers should guard input

```mermaid
flowchart TD
Start(["endOfMonth(ym)"]) --> Parse["Parse y into year, m into month"]
Parse --> Valid{"y and m valid?<br/>m in 1..12"}
Valid --> |No| Fallback["Return 'YYYY-MM-31'"]
Valid --> |Yes| LastDay["Compute last day via Date(y,m,0).getDate()"]
LastDay --> Format["Format as 'YYYY-MM-DD'"]
Fallback --> End(["Return"])
Format --> End
```

**Diagram sources**
- [dateUtils.js:6-11](file://src/utils/dateUtils.js#L6-L11)

**Section sources**
- [dateUtils.js:6-11](file://src/utils/dateUtils.js#L6-L11)

### Subject Management Utilities
Responsibilities:
- Normalize and abbreviate subject names
- Map grades to standard remarks
- Provide curriculum mappings per class level

Key functions:
- abbreviateSubject(subjectName)
- expandSubjectAbbreviation(abbr)
- getStandardRemarks(grade)
- isStandardRemark(remark)
- normalizeSubjectName(subjectName)
- schoolSubjects[classLevel]

Data structures:
- SUBJECT_ABBREVIATIONS: canonical subject names to abbreviations
- ABBREVIATION_TO_FULL: reverse mapping
- SUBJECT_NORMALIZATION_MAP: handles common variations
- STANDARD_REMARKS, GRADE_REMARKS: predefined remarks and grade-to-remarks mapping

Complexity:
- Most operations are O(1) dictionary lookups; normalization includes lowercasing and trimming

```mermaid
classDiagram
class SubjectUtils {
+abbreviateSubject(subjectName) string
+expandSubjectAbbreviation(abbr) string
+getStandardRemarks(grade) string[]
+isStandardRemark(remark) bool
+normalizeSubjectName(subjectName) string
+schoolSubjects map
}
```

**Diagram sources**
- [subjectUtils.js:37-101](file://src/utils/subjectUtils.js#L37-L101)
- [subjectUtils.js:164-185](file://src/utils/subjectUtils.js#L164-L185)
- [subjectUtils.js:190-391](file://src/utils/subjectUtils.js#L190-L391)

**Section sources**
- [subjectUtils.js:37-101](file://src/utils/subjectUtils.js#L37-L101)
- [subjectUtils.js:164-185](file://src/utils/subjectUtils.js#L164-L185)
- [subjectUtils.js:190-391](file://src/utils/subjectUtils.js#L190-L391)

### NLP Scoring System
Responsibilities:
- Evaluate completion questions with exact/synonym/semantic/keyword matching
- Score essays using weighted keyword and semantic similarity, plus word count constraints
- Generate human-readable feedback

Algorithms:
- Completion:
  - Exact match against expectedAnswers
  - Synonym acceptance
  - Semantic noun overlap via Compromise
  - Required keywords must all be present
- Essay:
  - Keyword matching with synonyms (70% weight)
  - Semantic similarity over nouns and verbs (30% weight)
  - Word count validation against minWords
  - Feedback composition based on thresholds

Return formats:
- Completion: { isCorrect, score, feedback }
- Essay: { score, maxScore, percentage, feedback, keywordMatches, wordCount, meetsMinWords }

```mermaid
flowchart TD
Start(["evaluateEssay(studentAnswer, question)"]) --> Empty{"Empty answer?"}
Empty --> |Yes| ReturnEmpty["Return zero score and feedback"]
Empty --> |No| Normalize["Normalize text"]
Normalize --> WordCount["Count words and check minWords"]
WordCount --> Keywords["Match required keywords (+synonyms)"]
Keywords --> Semantic["Semantic similarity (nouns+verbs)"]
Semantic --> FinalScore["Weighted final score (70% keywords, 30% semantic)"]
FinalScore --> Feedback["Generate feedback"]
Feedback --> ReturnResult["Return score, percentage, details"]
```

**Diagram sources**
- [nlpScorer.js:66-153](file://src/utils/nlpScorer.js#L66-L153)

**Section sources**
- [nlpScorer.js:9-58](file://src/utils/nlpScorer.js#L9-L58)
- [nlpScorer.js:66-153](file://src/utils/nlpScorer.js#L66-L153)

### Additional Helpers

#### Chat Data Layer
Responsibilities:
- Manage conversations and messages between students/parents and school staff
- Handle attachments with size limits and public URLs
- Discover class teachers by assignments or fallback columns

Key functions:
- openConversation(c), listConversations(filter), getMessages(conversationId)
- sendMessage(...), editMessage(id, body), deleteMessage(id)
- uploadAttachment(conversationId, file)
- findClassTeachers(className), fmtSize(bytes), pairKey(...)

Error handling:
- Throws database/storage errors
- Handles concurrent conversation creation race conditions

**Section sources**
- [chatApi.js:17-152](file://src/utils/chatApi.js#L17-L152)

#### Lesson Plan API
Responsibilities:
- CRUD operations for lesson plans
- Normalize steps arrays and manage review statuses

Key functions:
- emptyPlan(), defaultSteps(), normalize(row)
- listPlans(), getPlan(id), savePlan(form, options), deletePlan(id), setReview(id, status, reviewer)

Error handling:
- Throws database errors on failures

**Section sources**
- [lessonPlanApi.js:12-126](file://src/utils/lessonPlanApi.js#L12-L126)

#### Theme Helpers
Responsibilities:
- Persist and toggle dark/light theme
- Respect OS preference when no explicit choice exists

Key functions:
- getStoredTheme(), getSystemTheme(), getEffectiveTheme()
- applyTheme(theme), toggleTheme()

Error handling:
- Gracefully handles SSR and storage unavailability

**Section sources**
- [theme.js:8-53](file://src/utils/theme.js#L8-L53)

## Dependency Analysis
Utility dependencies and relationships:
- authUtils.js depends on Supabase tables for role lists
- serverAdminAuth.ts depends on Supabase for token validation and role checks
- nlpScorer.js depends on compromise library for NLP
- subjectUtils.js is self-contained with static mappings
- dateUtils.js is self-contained
- chatApi.js and lessonPlanApi.js depend on Supabase client
- theme.js depends on DOM and localStorage

```mermaid
graph LR
Auth["authUtils.js"] --> Supa["Supabase Tables"]
SrvAuth["serverAdminAuth.ts"] --> Supa
NLP["nlpScorer.js"] --> Lib["compromise"]
Chat["chatApi.js"] --> Supa
Plans["lessonPlanApi.js"] --> Supa
Subj["subjectUtils.js"] --> App["Consumers"]
DateU["dateUtils.js"] --> App
Theme["theme.js"] --> DOM["DOM/localStorage"]
```

**Diagram sources**
- [authUtils.js:15-23](file://src/utils/authUtils.js#L15-L23)
- [serverAdminAuth.ts:20-27](file://src/utils/serverAdminAuth.ts#L20-L27)
- [nlpScorer.js:1-1](file://src/utils/nlpScorer.js#L1-L1)
- [chatApi.js:11-11](file://src/utils/chatApi.js#L11-L11)
- [lessonPlanApi.js:6-6](file://src/utils/lessonPlanApi.js#L6-L6)

**Section sources**
- [authUtils.js:15-23](file://src/utils/authUtils.js#L15-L23)
- [serverAdminAuth.ts:20-27](file://src/utils/serverAdminAuth.ts#L20-L27)
- [nlpScorer.js:1-1](file://src/utils/nlpScorer.js#L1-L1)
- [chatApi.js:11-11](file://src/utils/chatApi.js#L11-L11)
- [lessonPlanApi.js:6-6](file://src/utils/lessonPlanApi.js#L6-L6)

## Performance Considerations
- Authentication role fetching uses Promise.allSettled to avoid blocking on missing tables; consider caching role lists at session start to reduce repeated queries
- NLP scoring runs on the client; for large essays, debounce or limit processing frequency to avoid UI lag
- Subject normalization and abbreviation are O(1) dictionary lookups; keep mappings centralized and version-controlled
- Chat attachment uploads enforce a 2 MB limit; ensure client-side validation before upload to reduce network overhead
- Lesson plan normalization parses JSON strings defensively; batch updates where possible to minimize round-trips
- Theme toggling writes to localStorage; avoid frequent toggles in tight loops

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing role tables: fetchAuthRoles tolerates failures; verify migrations run and tables exist
- Service role key not configured: serverAdminAuth throws an error if SUPABASE_SERVICE_ROLE_KEY is absent; configure environment variables
- Token validation failures: ensure Authorization header contains a valid bearer token; check getCaller implementation
- Invalid month boundaries: use endOfMonth to prevent out-of-range dates in SQL queries
- Subject mismatches: use normalizeSubjectName to handle variations and abbreviations before display or comparison
- NLP scoring inconsistencies: ensure expectedAnswers and requiredKeywords are well-defined; adjust acceptableSynonyms to improve recall
- Chat attachment errors: confirm bucket permissions and MIME types; verify file size below 2 MB
- Lesson plan parsing errors: normalize ensures steps array validity; inspect raw rows for malformed JSON

**Section sources**
- [authUtils.js:15-23](file://src/utils/authUtils.js#L15-L23)
- [serverAdminAuth.ts:20-27](file://src/utils/serverAdminAuth.ts#L20-L27)
- [dateUtils.js:6-11](file://src/utils/dateUtils.js#L6-L11)
- [subjectUtils.js:164-185](file://src/utils/subjectUtils.js#L164-L185)
- [nlpScorer.js:9-58](file://src/utils/nlpScorer.js#L9-L58)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)
- [lessonPlanApi.js:49-56](file://src/utils/lessonPlanApi.js#L49-L56)

## Conclusion
The utilities provide a robust foundation for authentication, date handling, subject management, NLP-based assessment, and domain-specific data layers. They emphasize safety (graceful error handling, input normalization), clarity (explicit return formats), and extensibility (centralized mappings and helpers). Following the guidelines here will help maintain consistency and reliability as the application evolves.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Usage Examples and Integration Points
- Authentication:
  - Use fetchAuthRoles in page initialization to populate role-based UI controls
  - Use canTakeAttendance and canManageStaffAttendance to gate attendance features
- Date utilities:
  - Pass “YYYY-MM” to endOfMonth when building attendance filters
- Subject utilities:
  - Normalize subject names before rendering or comparing
  - Use schoolSubjects to build dropdowns per class level
- NLP scoring:
  - Call evaluateCompletion for fill-in-the-blank questions
  - Call evaluateEssay for free-text responses; display feedback and scores
- Chat and lesson plans:
  - Use chatApi functions for messaging workflows
  - Use lessonPlanApi for CRUD operations and review status changes
- Theme:
  - Toggle theme via toggleTheme; persist choice with applyTheme

**Section sources**
- [authUtils.js:15-56](file://src/utils/authUtils.js#L15-L56)
- [dateUtils.js:6-11](file://src/utils/dateUtils.js#L6-L11)
- [subjectUtils.js:37-101](file://src/utils/subjectUtils.js#L37-L101)
- [subjectUtils.js:190-391](file://src/utils/subjectUtils.js#L190-L391)
- [nlpScorer.js:9-58](file://src/utils/nlpScorer.js#L9-L58)
- [nlpScorer.js:66-153](file://src/utils/nlpScorer.js#L66-L153)
- [chatApi.js:17-152](file://src/utils/chatApi.js#L17-L152)
- [lessonPlanApi.js:12-126](file://src/utils/lessonPlanApi.js#L12-L126)
- [theme.js:8-53](file://src/utils/theme.js#L8-L53)

### Guidelines for Extending Utilities
- Keep role checks centralized; add new roles by updating fetchAuthRoles and corresponding boolean helpers
- Maintain subject mappings in subjectUtils; prefer normalization over ad-hoc string handling
- Extend NLP scoring by adding new question types while preserving consistent return shapes
- Centralize Supabase interactions in dedicated API helpers to avoid scattered queries
- Ensure all utilities handle edge cases (empty inputs, missing keys, invalid formats) and throw descriptive errors where appropriate

[No sources needed since this section provides general guidance]