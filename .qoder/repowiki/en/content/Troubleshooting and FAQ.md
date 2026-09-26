# Troubleshooting and FAQ

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [middleware.ts](file://middleware.ts)
- [supabaseClient.js](file://src/supabaseClient.js)
- [login/page.tsx](file://app/login/page.tsx)
- [Login.jsx](file://src/pages_components/Login.jsx)
- [ProtectedRoute.jsx](file://src/components/ProtectedRoute.jsx)
- [authUtils.js](file://src/utils/authUtils.js)
- [api/send-email/route.ts](file://app/api/send-email/route.ts)
- [emailNotificationService.js](file://src/api/emailNotificationService.js)
- [emailService.js](file://src/api/emailService.js)
- [emailServiceGmail.js](file://src/api/emailServiceGmail.js)
- [health/route.ts](file://app/api/health/route.ts)
- [CompletionExam.jsx](file://src/pages_components/CompletionExam.jsx)
- [CbtQuestions.jsx](file://src/pages_components/CbtQuestions.jsx)
- [cbt_score_mapping.sql](file://src/api/cbt_score_mapping.sql)
- [SECURITY_ACTION_REQUIRED.md](file://SECURITY_ACTION_REQUIRED.md)
- [FIX_GMAIL_AUTH_ERROR.md](file://FIX_GMAIL_AUTH_ERROR.md)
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
This document provides comprehensive troubleshooting and FAQ guidance for the JMI School Management System. It focuses on authentication, email service configuration (including Gmail), database connectivity, API endpoints, CBT exam processing, result calculations, performance optimization, security, data integrity, and compliance. Each section includes step-by-step resolution guides, diagnostic techniques, and escalation procedures.

## Project Structure
The system is a Next.js application with:
- Client-side authentication via Supabase Auth UI
- Server-side API routes for health checks and email delivery
- Email notification orchestration through a client service that calls the server API
- Role-based access control utilities and protected route components
- CBT exam flows with result persistence and optional email notifications

```mermaid
graph TB
subgraph "Frontend"
Login["Login Page"]
ProtectedRoute["ProtectedRoute Component"]
CompletionExam["CompletionExam Component"]
QuizComponent["QuizComponent (CBT)"]
end
subgraph "Next.js API Routes"
SendEmailAPI["/api/send-email"]
HealthAPI["/api/health"]
end
subgraph "External Services"
Supabase["Supabase (Auth + Database)"]
GmailSMTP["Gmail SMTP"]
end
Login --> Supabase
ProtectedRoute --> Supabase
CompletionExam --> Supabase
QuizComponent --> Supabase
CompletionExam --> SendEmailAPI
SendEmailAPI --> Supabase
SendEmailAPI --> GmailSMTP
HealthAPI --> Supabase
```

**Diagram sources**
- [Login.jsx:34-78](file://src/pages_components/Login.jsx#L34-L78)
- [ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)
- [CompletionExam.jsx:235-255](file://src/pages_components/CompletionExam.jsx#L235-L255)
- [api/send-email/route.ts:49-121](file://app/api/send-email/route.ts#L49-L121)
- [api/health/route.ts:1-9](file://app/api/health/route.ts#L1-L9)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [package.json:1-56](file://package.json#L1-L56)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)

## Core Components
- Authentication and Authorization
  - Supabase Auth UI integration and role checks
  - Role helpers for admin, teacher, secretary, developer
  - Protected route enforcement
- Email Service
  - Next.js API route for sending emails via Gmail SMTP
  - Notification service orchestrating recipients and payload
- Database Connectivity
  - Supabase client initialization
  - Queries for settings, auth tables, and CBT results
- CBT Exam Flow
  - Question retrieval, scoring, result persistence, and email notifications

Key responsibilities:
- Login page handles sign-in events, role validation, and redirection
- ProtectedRoute enforces access to restricted pages
- Email API validates inputs, resolves recipients, and sends via Gmail
- Notification service fetches recipients from settings and calls the email API
- Supabase client centralizes environment-driven configuration

**Section sources**
- [Login.jsx:34-78](file://src/pages_components/Login.jsx#L34-L78)
- [ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)
- [authUtils.js:15-57](file://src/utils/authUtils.js#L15-L57)
- [api/send-email/route.ts:49-121](file://app/api/send-email/route.ts#L49-L121)
- [emailNotificationService.js:24-121](file://src/api/emailNotificationService.js#L24-L121)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Architecture Overview
The authentication flow uses Supabase Auth UI; after sign-in, roles are fetched and users are redirected based on permissions. The CBT exam saves results to the database and optionally triggers email notifications via the Next.js API, which authenticates with Gmail SMTP.

```mermaid
sequenceDiagram
participant User as "User"
participant Login as "Login Page"
participant Supabase as "Supabase Auth"
participant Roles as "Role Helpers"
participant API as "/api/send-email"
participant DB as "Supabase DB"
participant SMTP as "Gmail SMTP"
User->>Login : Sign in via Google
Login->>Supabase : onAuthStateChange(SIGNED_IN)
Supabase-->>Login : session.user
Login->>Roles : fetchAuthRoles()
Roles-->>Login : {adminEmails, devEmails, secretaryEmails}
Login->>Login : Determine allowed role
Login-->>User : Redirect to /home or /secretary
Note over Login,DB : CBT exam completion
Login->>DB : Save result (jmis_cbt_results)
Login->>API : POST send-email
API->>DB : Get admin email (jmis_settings)
API->>SMTP : Send email
SMTP-->>API : messageId
API-->>Login : Success response
```

**Diagram sources**
- [Login.jsx:34-78](file://src/pages_components/Login.jsx#L34-L78)
- [authUtils.js:15-57](file://src/utils/authUtils.js#L15-L57)
- [CompletionExam.jsx:235-255](file://src/pages_components/CompletionExam.jsx#L235-L255)
- [api/send-email/route.ts:24-46](file://app/api/send-email/route.ts#L24-L46)
- [api/send-email/route.ts:94-121](file://app/api/send-email/route.ts#L94-L121)

## Detailed Component Analysis

### Authentication and Authorization
Symptoms:
- Login succeeds but user is redirected unexpectedly
- Access denied to protected pages
- Secretary or teacher cannot access intended areas

Root causes:
- Missing or incorrect role entries in authorization tables
- Incorrect email normalization or case sensitivity
- Router availability issues during redirects

Resolution steps:
- Verify user email matches entries in jmis_userauth, jmis_teacherauth, jmis_secretaryauth, and devauth
- Ensure role helper functions receive correct role lists
- Confirm router is available before redirecting; fallback to window.location if needed
- Check middleware matcher does not interfere with protected routes

Diagnostics:
- Inspect console logs around role checks and redirection
- Validate Supabase queries for auth tables
- Test with known developer/admin emails

```mermaid
flowchart TD
Start(["Sign-In Event"]) --> FetchRoles["Fetch roles from Supabase"]
FetchRoles --> CheckAdmin{"Is admin or developer?"}
CheckAdmin --> |Yes| GoHome["Redirect to /home"]
CheckAdmin --> |No| CheckSecretary{"Is secretary?"}
CheckSecretary --> |Yes| GoSecretary["Redirect to /secretary"]
CheckSecretary --> |No| SignOut["Sign out and show message"]
GoHome --> End(["Done"])
GoSecretary --> End
SignOut --> End
```

**Diagram sources**
- [Login.jsx:34-78](file://src/pages_components/Login.jsx#L34-L78)
- [authUtils.js:15-57](file://src/utils/authUtils.js#L15-L57)

**Section sources**
- [Login.jsx:34-78](file://src/pages_components/Login.jsx#L34-L78)
- [ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)
- [authUtils.js:15-57](file://src/utils/authUtils.js#L15-L57)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)

### Email Service Configuration (Gmail)
Symptoms:
- “Invalid login” or “Username and Password not accepted” errors
- Emails not sent despite successful API call
- No recipients configured error

Root causes:
- Missing or incorrect GMAIL_USER and GMAIL_APP_PASSWORD environment variables
- Using regular password instead of App Password
- Admin email not configured in jmis_settings when no explicit recipients provided

Resolution steps:
- Generate a Gmail App Password and set GMAIL_USER and GMAIL_APP_PASSWORD
- Restart the development server to load environment variables
- Configure admin email in jmis_settings or pass explicit recipients
- Verify SMTP port and host settings (smtp.gmail.com:587)

Diagnostics:
- Call GET /api/send-email to confirm API is running
- Call GET /api/health to verify system status
- Review server logs for credential validation and SMTP errors

```mermaid
flowchart TD
Start(["POST /api/send-email"]) --> Validate["Validate subject/message"]
Validate --> EnvCheck{"GMAIL_USER & GMAIL_APP_PASSWORD set?"}
EnvCheck --> |No| ErrEnv["Return 500: credentials missing"]
EnvCheck --> |Yes| ResolveRecipients["Resolve recipients or get admin email"]
ResolveRecipients --> RecipientsOK{"Recipients found?"}
RecipientsOK --> |No| ErrRecipients["Return 500: no recipients"]
RecipientsOK --> |Yes| SendMail["Send via Gmail SMTP"]
SendMail --> Success["Return messageId"]
ErrEnv --> End(["Done"])
ErrRecipients --> End
Success --> End
```

**Diagram sources**
- [api/send-email/route.ts:49-121](file://app/api/send-email/route.ts#L49-L121)
- [emailNotificationService.js:24-121](file://src/api/emailNotificationService.js#L24-L121)

**Section sources**
- [api/send-email/route.ts:49-121](file://app/api/send-email/route.ts#L49-L121)
- [emailNotificationService.js:24-121](file://src/api/emailNotificationService.js#L24-L121)
- [FIX_GMAIL_AUTH_ERROR.md:1-232](file://FIX_GMAIL_AUTH_ERROR.md#L1-L232)

### Database Connection Issues
Symptoms:
- Supabase queries fail or return null
- Settings not loading
- Keep-alive script errors

Root causes:
- Incorrect NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY
- Network or project pause issues
- RLS policies blocking reads/writes

Resolution steps:
- Verify Supabase environment variables in .env.local and deployment settings
- Ensure project is active and not paused
- Check Row Level Security policies for affected tables
- Use health endpoint and Supabase dashboard logs to diagnose

Diagnostics:
- Inspect supabaseClient initialization
- Run keep-alive script to ensure project stays warm
- Query jmis_settings and auth tables directly

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [keepAlive.js:1-24](file://src/keepAlive.js#L1-L24)
- [api/health/route.ts:1-9](file://app/api/health/route.ts#L1-L9)

### API Endpoint Errors
Symptoms:
- 400 Bad Request for missing fields
- 500 Internal Server Error for unconfigured services
- Unexpected responses from email API

Root causes:
- Missing required fields (subject, message)
- Environment variables not set
- Recipients not configured

Resolution steps:
- Validate request payloads before calling API
- Ensure environment variables are present
- Provide explicit recipients or configure admin email

Diagnostics:
- Use GET /api/send-email and GET /api/health
- Inspect server logs for detailed error messages

**Section sources**
- [api/send-email/route.ts:49-121](file://app/api/send-email/route.ts#L49-L121)
- [api/health/route.ts:1-9](file://app/api/health/route.ts#L1-L9)

### Third-Party Service Integration Problems
Symptoms:
- Email delivery failures
- External service timeouts

Root causes:
- Gmail SMTP misconfiguration
- Rate limiting or account restrictions
- Network/firewall blocks

Resolution steps:
- Regenerate App Password and update environment variables
- Monitor rate limits and retry with backoff
- Verify network allows outbound SMTP traffic

**Section sources**
- [api/send-email/route.ts:49-121](file://app/api/send-email/route.ts#L49-L121)
- [FIX_GMAIL_AUTH_ERROR.md:1-232](file://FIX_GMAIL_AUTH_ERROR.md#L1-L232)

### CBT System Debugging
Symptoms:
- Questions not loading
- Results not saving
- Result calculation discrepancies

Root causes:
- Incorrect query parameters (subject, class, purpose, term)
- Database permission issues
- Score mapping inconsistencies between midterm and exam purposes

Resolution steps:
- Validate search parameters and normalize case-insensitive matching
- Ensure student exists in jmis_student
- Verify jmis_result table permissions and schema alignment
- Follow score mapping rules: practice not saved; midterm stored in ca1; exam stored in exam

Diagnostics:
- Inspect console logs for query details and warnings
- Check database records for jmis_cbt_results and jmis_result

```mermaid
flowchart TD
Start(["Load CBT Questions"]) --> BuildQuery["Build query with subject/class/purpose/term"]
BuildQuery --> Execute["Execute Supabase query"]
Execute --> Found{"Questions found?"}
Found --> |No| Warn["Log warning with params"]
Found --> |Yes| Render["Render questions"]
Render --> Submit["Submit answers"]
Submit --> SaveResult["Save result to jmis_cbt_results"]
SaveResult --> MapScore["Map score to jmis_result (ca1/exam)"]
MapScore --> Notify["Optional: send email notification"]
Notify --> End(["Done"])
Warn --> End
```

**Diagram sources**
- [CbtQuestions.jsx:675-702](file://src/pages_components/CbtQuestions.jsx#L675-L702)
- [CompletionExam.jsx:235-255](file://src/pages_components/CompletionExam.jsx#L235-L255)
- [cbt_score_mapping.sql:1-22](file://src/api/cbt_score_mapping.sql#L1-L22)

**Section sources**
- [CompletionExam.jsx:235-255](file://src/pages_components/CompletionExam.jsx#L235-L255)
- [CbtQuestions.jsx:675-702](file://src/pages_components/CbtQuestions.jsx#L675-L702)
- [cbt_score_mapping.sql:1-22](file://src/api/cbt_score_mapping.sql#L1-L22)

### Result Calculation Problems
Symptoms:
- Incorrect percentage or total scores
- Midterm vs exam confusion

Root causes:
- Misinterpretation of purpose field
- Inconsistent storage fields (ca1 vs exam)

Resolution steps:
- Enforce purpose mapping: midterm -> ca1, exam -> exam
- Validate question counts and answer correctness logic
- Re-calculate percentages consistently

**Section sources**
- [cbt_score_mapping.sql:1-22](file://src/api/cbt_score_mapping.sql#L1-L22)

## Dependency Analysis
Key dependencies:
- @supabase/supabase-js for database and auth
- nodemailer for SMTP email delivery
- react-toastify for user feedback
- next for routing and API routes

```mermaid
graph LR
App["Next.js App"] --> SupabaseJS["@supabase/supabase-js"]
App --> Nodemailer["nodemailer"]
App --> ReactToastify["react-toastify"]
App --> Bootstrap["bootstrap"]
App --> ChartJS["chart.js"]
```

**Diagram sources**
- [package.json:15-41](file://package.json#L15-L41)

**Section sources**
- [package.json:15-41](file://package.json#L15-L41)

## Performance Considerations
- Minimize redundant Supabase queries by batching where possible
- Cache frequently accessed settings (e.g., admin email) at runtime
- Avoid heavy operations in render paths; move to server-side API routes
- Monitor network conditions and implement retries with exponential backoff for critical operations like result saving
- Profile slow queries using Supabase dashboard and add appropriate indexes

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

### Authentication Problems
- Login fails or redirects unexpectedly
  - Verify Supabase Auth provider configuration
  - Check role entries in jmis_userauth, jmis_teacherauth, jmis_secretaryauth, devauth
  - Ensure role helper functions receive correct role lists
  - Confirm router availability and fallback behavior
- Permission errors on protected pages
  - Validate ProtectedRoute allowedRoles and current user metadata
  - Check Supabase RLS policies for auth tables
- Session management issues
  - Ensure onAuthStateChange listener is properly subscribed and unsubscribed
  - Handle SIGNED_OUT events to avoid infinite loops

**Section sources**
- [Login.jsx:34-78](file://src/pages_components/Login.jsx#L34-L78)
- [ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)
- [authUtils.js:15-57](file://src/utils/authUtils.js#L15-L57)

### Email Service Configuration Problems
- Gmail authentication errors
  - Generate App Password and set GMAIL_USER and GMAIL_APP_PASSWORD
  - Restart server to load environment variables
  - Verify SMTP host/port and secure flag
- Notification delivery failures
  - Ensure recipients are configured (explicit or admin email)
  - Validate request payload (subject, message)
  - Check server logs for SMTP errors

**Section sources**
- [api/send-email/route.ts:49-121](file://app/api/send-email/route.ts#L49-L121)
- [emailNotificationService.js:24-121](file://src/api/emailNotificationService.js#L24-L121)
- [FIX_GMAIL_AUTH_ERROR.md:1-232](file://FIX_GMAIL_AUTH_ERROR.md#L1-L232)

### Database Connection Issues
- Supabase connection errors
  - Verify NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
  - Ensure project is active and not paused
  - Check RLS policies for affected tables
- Keep-alive failures
  - Inspect keepAlive script and network connectivity

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [keepAlive.js:1-24](file://src/keepAlive.js#L1-L24)

### API Endpoint Errors
- 400 Bad Request
  - Validate required fields (subject, message)
- 500 Internal Server Error
  - Check environment variables for email service
  - Ensure recipients are configured

**Section sources**
- [api/send-email/route.ts:49-121](file://app/api/send-email/route.ts#L49-L121)

### CBT System Issues
- Questions not loading
  - Validate query parameters and case-insensitive matching
  - Inspect console logs for warnings about missing questions
- Results not saving
  - Verify jmis_cbt_results insert success
  - Check jmis_result permissions and schema alignment
- Result calculation problems
  - Enforce purpose mapping (midterm -> ca1, exam -> exam)
  - Validate answer correctness and scoring logic

**Section sources**
- [CbtQuestions.jsx:675-702](file://src/pages_components/CbtQuestions.jsx#L675-L702)
- [CompletionExam.jsx:235-255](file://src/pages_components/CompletionExam.jsx#L235-L255)
- [cbt_score_mapping.sql:1-22](file://src/api/cbt_score_mapping.sql#L1-L22)

### Security Vulnerabilities and Data Integrity
- Exposed credentials
  - Immediately revoke compromised Gmail App Password
  - Update Vercel environment variables
  - Remove sensitive files from Git history
  - Implement pre-commit hooks and secret scanning
- Data integrity concerns
  - Validate all inputs before writes
  - Enforce consistent purpose mapping for scores
  - Audit RLS policies and table permissions

**Section sources**
- [SECURITY_ACTION_REQUIRED.md:1-393](file://SECURITY_ACTION_REQUIRED.md#L1-L393)

### Compliance-Related Concerns
- Protect personal data in emails and logs
- Ensure consent and retention policies align with school regulations
- Regularly audit access logs and email usage

[No sources needed since this section provides general guidance]

### Step-by-Step Resolution Guides
- Fix Gmail authentication error
  - Create .env.local with GMAIL_USER and GMAIL_APP_PASSWORD
  - Restart development server
  - Test email via CBT submission and check logs
- Resolve role access issues
  - Add user email to appropriate auth tables
  - Verify role helper functions and ProtectedRoute logic
- Recover from failed result save
  - Encourage students to download results
  - Manually enter scores into jmis_result if necessary

**Section sources**
- [FIX_GMAIL_AUTH_ERROR.md:1-232](file://FIX_GMAIL_AUTH_ERROR.md#L1-L232)
- [CompletionExam.jsx:235-255](file://src/pages_components/CompletionExam.jsx#L235-L255)

### Diagnostic Tools Usage
- Health check endpoint
  - GET /api/health to verify system status
- Email API diagnostics
  - GET /api/send-email to confirm API is running
  - POST /api/send-email with minimal payload to test SMTP
- Console and server logs
  - Inspect browser console for frontend errors
  - Review server logs for SMTP and Supabase errors

**Section sources**
- [api/health/route.ts:1-9](file://app/api/health/route.ts#L1-L9)
- [api/send-email/route.ts:18-21](file://app/api/send-email/route.ts#L18-L21)

### Escalation Procedures
- If email delivery persists failing after credential verification
  - Contact Gmail support and review account security activity
- If Supabase queries continue to fail
  - Review RLS policies and project status; engage Supabase support
- If security incident suspected
  - Follow immediate actions in SECURITY_ACTION_REQUIRED.md and notify stakeholders

**Section sources**
- [SECURITY_ACTION_REQUIRED.md:1-393](file://SECURITY_ACTION_REQUIRED.md#L1-L393)

## Conclusion
This guide consolidates common issues and resolutions across authentication, email services, database connectivity, API endpoints, and CBT exam processing. By following the diagnostic steps and resolution procedures outlined here, most operational issues can be resolved efficiently. For complex or security-sensitive problems, adhere to the escalation procedures and maintain strict credential hygiene.

## Appendices

### Quick Reference: Environment Variables
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- GMAIL_USER
- GMAIL_APP_PASSWORD

**Section sources**
- [FIX_GMAIL_AUTH_ERROR.md:49-61](file://FIX_GMAIL_AUTH_ERROR.md#L49-L61)