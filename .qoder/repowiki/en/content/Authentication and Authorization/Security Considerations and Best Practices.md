# Security Considerations and Best Practices

<cite>
**Referenced Files in This Document**
- [middleware.ts](file://middleware.ts)
- [ProtectedRoute.jsx](file://src/components/ProtectedRoute.jsx)
- [authUtils.js](file://src/utils/authUtils.js)
- [serverAdminAuth.ts](file://src/utils/serverAdminAuth.ts)
- [supabaseClient.js](file://src/supabaseClient.js)
- [Login.jsx](file://src/pages_components/Login.jsx)
- [page.tsx](file://app/login/page.tsx)
- [route.ts (staff-accounts)](file://app/api/staff-accounts/route.ts)
- [route.ts (student-accounts)](file://app/api/student-accounts/route.ts)
- [route.ts (send-email)](file://app/api/send-email/route.ts)
- [auditLog.js](file://src/api/auditLog.js)
- [AuditLogs.jsx](file://src/pages_components/AuditLogs.jsx)
- [UnauthorizedModal.jsx](file://src/components/UnauthorizedModal.jsx)
- [SECURITY_ACTION_REQUIRED.md](file://SECURITY_ACTION_REQUIRED.md)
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
This document provides comprehensive security guidance for the authentication and authorization system in this Next.js application. It covers secure handling of credentials, session tokens, role validation, input sanitization, output encoding, API endpoint protection, sensitive data protection, error handling, monitoring, logging, auditing, environment variable security, database connections, third-party integrations, and testing approaches to assess vulnerabilities.

## Project Structure
The application uses a layered approach:
- Middleware for route-level gating
- Client-side protected routes and role checks
- Server-side admin-only API endpoints with token validation
- Supabase client configuration for public and service roles
- Audit logging utilities and UI for reviewing actions

```mermaid
graph TB
subgraph "Browser"
MR["Next.js Middleware"]
PR["ProtectedRoute.jsx"]
L["Login.jsx"]
end
subgraph "Serverless Functions"
SA["staff-accounts/route.ts"]
STA["student-accounts/route.ts"]
SE["send-email/route.ts"]
end
subgraph "Supabase"
AUTH["Auth Service"]
DB["Database Tables"]
end
MR --> PR
PR --> L
L --> AUTH
PR --> AUTH
SA --> AUTH
STA --> AUTH
SA --> DB
STA --> DB
SE --> DB
```

**Diagram sources**
- [middleware.ts:4-25](file://middleware.ts#L4-L25)
- [ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)
- [Login.jsx:34-78](file://src/pages_components/Login.jsx#L34-L78)
- [route.ts (staff-accounts):10-72](file://app/api/staff-accounts/route.ts#L10-L72)
- [route.ts (student-accounts):8-79](file://app/api/student-accounts/route.ts#L8-L79)
- [route.ts (send-email):49-121](file://app/api/send-email/route.ts#L49-L121)

**Section sources**
- [middleware.ts:4-25](file://middleware.ts#L4-L25)
- [ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)
- [Login.jsx:34-78](file://src/pages_components/Login.jsx#L34-L78)
- [route.ts (staff-accounts):10-72](file://app/api/staff-accounts/route.ts#L10-L72)
- [route.ts (student-accounts):8-79](file://app/api/student-accounts/route.ts#L8-L79)
- [route.ts (send-email):49-121](file://app/api/send-email/route.ts#L49-L121)

## Core Components
- Role helpers and developer fallbacks for flexible access control
- Server-side caller identification using bearer tokens and Supabase auth
- Admin-only provisioning endpoints that create portal logins securely
- Email sending endpoint guarded by environment variables and input validation
- Audit logging utility that records administrative actions without blocking user flows

Key responsibilities:
- Enforce least privilege on server endpoints
- Validate and sanitize inputs before processing
- Use service-role keys only on the server
- Log actions for auditability while excluding developer accounts intentionally

**Section sources**
- [authUtils.js:15-57](file://src/utils/authUtils.js#L15-L57)
- [serverAdminAuth.ts:13-89](file://src/utils/serverAdminAuth.ts#L13-L89)
- [route.ts (staff-accounts):10-72](file://app/api/staff-accounts/route.ts#L10-L72)
- [route.ts (student-accounts):8-79](file://app/api/student-accounts/route.ts#L8-L79)
- [route.ts (send-email):49-121](file://app/api/send-email/route.ts#L49-L121)
- [auditLog.js:1-42](file://src/api/auditLog.js#L1-L42)

## Architecture Overview
Authentication and authorization flow spans client and server:
- Client middleware marks protected routes; client components enforce login and role checks
- Login component validates post-sign-in roles and redirects appropriately
- Server endpoints validate bearer tokens and require admin privileges
- Database interactions use appropriate clients (anon vs service-role) based on context

```mermaid
sequenceDiagram
participant U as "User"
participant B as "Browser"
participant M as "Middleware"
participant P as "ProtectedRoute.jsx"
participant L as "Login.jsx"
participant S as "Server Endpoints"
participant A as "Supabase Auth"
participant D as "Database"
U->>B : Navigate to protected page
B->>M : Request
M-->>B : Continue (placeholder check)
B->>P : Render ProtectedRoute
P->>A : Get current user
alt Not authenticated
P-->>U : Redirect to /login
else Authenticated
P->>D : Fetch role tables
P-->>U : Allow or redirect based on roles
end
U->>L : Sign in
L->>A : Authenticate
L->>D : Fetch roles
L-->>U : Redirect to allowed dashboard
U->>S : POST staff/student account (Bearer token)
S->>A : Verify token via getUser(token)
S->>D : Create/update records (service-role)
S-->>U : Response with temp password or errors
```

**Diagram sources**
- [middleware.ts:4-25](file://middleware.ts#L4-L25)
- [ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)
- [Login.jsx:34-78](file://src/pages_components/Login.jsx#L34-L78)
- [serverAdminAuth.ts:29-78](file://src/utils/serverAdminAuth.ts#L29-L78)
- [route.ts (staff-accounts):10-72](file://app/api/staff-accounts/route.ts#L10-L72)
- [route.ts (student-accounts):8-79](file://app/api/student-accounts/route.ts#L8-L79)

## Detailed Component Analysis

### Authentication Flow and Role Checks
- The login component listens for sign-in events, resolves roles from multiple tables, and enforces access to admin or secretary dashboards. Non-authorized users are signed out and redirected.
- ProtectedRoute ensures pages render only for authenticated users with required roles, otherwise redirecting to login or home.

Security considerations:
- Fail closed: if role resolution fails, sign out and redirect to login
- Normalize emails for case-insensitive matching
- Avoid exposing sensitive details in error messages

```mermaid
flowchart TD
Start(["Sign-in Event"]) --> FetchRoles["Fetch roles from tables"]
FetchRoles --> Allowed{"Allowed role?"}
Allowed --> |Yes| Redirect["Redirect to allowed dashboard"]
Allowed --> |No| SignOut["Sign out user"]
SignOut --> Notify["Notify user and redirect"]
Redirect --> End(["Done"])
Notify --> End
```

**Diagram sources**
- [Login.jsx:34-78](file://src/pages_components/Login.jsx#L34-L78)
- [authUtils.js:15-57](file://src/utils/authUtils.js#L15-L57)

**Section sources**
- [Login.jsx:34-78](file://src/pages_components/Login.jsx#L34-L78)
- [ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)
- [authUtils.js:15-57](file://src/utils/authUtils.js#L15-L57)

### Server-Side Admin-Only Provisioning
- Staff and student account endpoints require an Authorization header with a valid bearer token.
- Caller identity is resolved server-side using Supabase’s getUser(token). Only admins or developers can proceed.
- Temporary passwords are generated cryptographically and returned once to the admin UI.
- Duplicate email checks prevent conflicts; orphaned auth users are cleaned up on failure.

```mermaid
sequenceDiagram
participant C as "Client"
participant E as "Endpoint"
participant V as "Token Validator"
participant DB as "Database"
C->>E : POST {email, ...} with Bearer token
E->>V : getCaller(request)
V-->>E : User or null
alt Unauthorized
E-->>C : 401 Admin access required
else Authorized
E->>DB : Check duplicates and constraints
E->>DB : Create auth user + record
E-->>C : {tempPassword, created record}
end
```

**Diagram sources**
- [serverAdminAuth.ts:29-78](file://src/utils/serverAdminAuth.ts#L29-L78)
- [route.ts (staff-accounts):10-72](file://app/api/staff-accounts/route.ts#L10-L72)
- [route.ts (student-accounts):8-79](file://app/api/student-accounts/route.ts#L8-L79)

**Section sources**
- [route.ts (staff-accounts):10-72](file://app/api/staff-accounts/route.ts#L10-L72)
- [route.ts (student-accounts):8-79](file://app/api/student-accounts/route.ts#L8-L79)
- [serverAdminAuth.ts:29-78](file://src/utils/serverAdminAuth.ts#L29-L78)

### Email Sending Endpoint Security
- Validates required fields and environment configuration before sending.
- Uses SMTP credentials from environment variables only on the server.
- Returns generic error messages to avoid leaking internal details.

```mermaid
flowchart TD
Req(["POST /api/send-email"]) --> Validate["Validate subject/message"]
Validate --> Config{"Env configured?"}
Config --> |No| ErrCfg["Return 500 config error"]
Config --> |Yes| Send["Send via SMTP"]
Send --> Ok["Return success with messageId"]
ErrCfg --> End(["End"])
Ok --> End
```

**Diagram sources**
- [route.ts (send-email):49-121](file://app/api/send-email/route.ts#L49-L121)

**Section sources**
- [route.ts (send-email):49-121](file://app/api/send-email/route.ts#L49-L121)

### Audit Logging and Review
- Audit helper logs administrative actions in a fire-and-forget manner to avoid impacting user experience.
- Developer accounts are excluded from audit logs intentionally.
- UI allows filtering and paginating audit entries for administrators.

```mermaid
classDiagram
class AuditHelper {
+logAction(supabase, entry) void
}
class AuditUI {
+loadLogs(filters) void
+renderTable(logs) void
}
AuditUI --> AuditHelper : "reads jmis_auditlogs"
```

**Diagram sources**
- [auditLog.js:1-42](file://src/api/auditLog.js#L1-L42)
- [AuditLogs.jsx:67-180](file://src/pages_components/AuditLogs.jsx#L67-L180)

**Section sources**
- [auditLog.js:1-42](file://src/api/auditLog.js#L1-L42)
- [AuditLogs.jsx:67-180](file://src/pages_components/AuditLogs.jsx#L67-L180)

### Environment and Client Configuration
- Public Supabase client is initialized with NEXT_PUBLIC_* variables for browser usage.
- Server-side service client uses SUPABASE_SERVICE_ROLE_KEY exclusively on the server.
- Email transport uses GMAIL_USER and GMAIL_APP_PASSWORD from environment variables.

Security notes:
- Never expose service-role keys to the browser
- Validate presence of required env vars before use
- Centralize client creation to reduce duplication

**Section sources**
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [serverAdminAuth.ts:13-27](file://src/utils/serverAdminAuth.ts#L13-L27)
- [route.ts (send-email):6-16](file://app/api/send-email/route.ts#L6-L16)

## Dependency Analysis
- Client components depend on Supabase client for auth state and role queries
- Server endpoints depend on server-side token validation and service-role client
- Audit logging depends on Supabase write operations but is decoupled from critical paths
- Middleware currently lists protected routes but does not enforce auth; enforcement relies on client components

```mermaid
graph LR
PR["ProtectedRoute.jsx"] --> SC["supabaseClient.js"]
L["Login.jsx"] --> AU["authUtils.js"]
L --> SC
SA["staff-accounts/route.ts"] --> SSA["serverAdminAuth.ts"]
STA["student-accounts/route.ts"] --> SSA
SE["send-email/route.ts"] --> ENV["Environment Variables"]
AL["auditLog.js"] --> UI["AuditLogs.jsx"]
```

**Diagram sources**
- [ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [Login.jsx:34-78](file://src/pages_components/Login.jsx#L34-L78)
- [authUtils.js:15-57](file://src/utils/authUtils.js#L15-L57)
- [route.ts (staff-accounts):10-72](file://app/api/staff-accounts/route.ts#L10-L72)
- [route.ts (student-accounts):8-79](file://app/api/student-accounts/route.ts#L8-L79)
- [route.ts (send-email):49-121](file://app/api/send-email/route.ts#L49-L121)
- [auditLog.js:1-42](file://src/api/auditLog.js#L1-L42)
- [AuditLogs.jsx:67-180](file://src/pages_components/AuditLogs.jsx#L67-L180)

**Section sources**
- [middleware.ts:4-25](file://middleware.ts#L4-L25)
- [ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)
- [serverAdminAuth.ts:29-78](file://src/utils/serverAdminAuth.ts#L29-L78)

## Performance Considerations
- Prefer server-side role checks for privileged operations to minimize client trust assumptions
- Use batched or parallel queries where safe (e.g., fetching multiple role tables concurrently)
- Keep audit logging non-blocking to avoid latency impact on user flows
- Minimize network calls in hot paths; cache role sets when appropriate

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and mitigations:
- Missing environment variables for email: endpoint returns a clear 500 error indicating configuration is required
- Token validation failures: server endpoints return 401 when no valid bearer token is provided
- Role resolution errors: client signs out users and prompts re-login to fail closed
- Duplicate emails: endpoints return 409 with descriptive messages to guide remediation

Operational tips:
- Monitor server logs for errors and audit failures
- Use audit logs UI to investigate unauthorized attempts or anomalies
- Ensure service-role key is present and correctly scoped

**Section sources**
- [route.ts (send-email):64-71](file://app/api/send-email/route.ts#L64-L71)
- [route.ts (staff-accounts):10-22](file://app/api/staff-accounts/route.ts#L10-L22)
- [route.ts (student-accounts):8-19](file://app/api/student-accounts/route.ts#L8-L19)
- [Login.jsx:62-67](file://src/pages_components/Login.jsx#L62-L67)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

## Conclusion
The application implements a multi-layered security model combining client-side protections, server-side token validation, strict role checks, and audit logging. To strengthen security further:
- Implement server-side middleware enforcement for protected routes
- Add rate limiting and request throttling on sensitive endpoints
- Integrate CSRF protections for state-changing requests
- Apply input validation libraries and output encoding consistently
- Enable secret scanning and pre-commit hooks to prevent credential leaks
- Regularly rotate secrets and review permissions

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Secure Coding Patterns Checklist
- Input validation: validate types, lengths, formats on both client and server
- Output encoding: encode data before rendering to prevent XSS
- Least privilege: grant minimal necessary permissions to clients and services
- Error handling: return generic errors to clients; log detailed errors server-side
- Secrets management: store all secrets in environment variables; never commit them
- Session tokens: validate tokens server-side; do not rely solely on client state

[No sources needed since this section provides general guidance]

### Vulnerability Assessment Techniques
- Static analysis: integrate lint rules and secret scanners in CI
- Dynamic testing: test endpoints with invalid tokens, payloads, and edge cases
- Penetration testing: simulate unauthorized access and escalation attempts
- Dependency audits: regularly update dependencies and monitor advisories

[No sources needed since this section provides general guidance]

### Credential Exposure Incident Reference
- A prior incident documented steps to revoke compromised credentials, update environment variables, clean Git history, and implement preventive measures such as pre-commit hooks and secret scanning.

**Section sources**
- [SECURITY_ACTION_REQUIRED.md:1-393](file://SECURITY_ACTION_REQUIRED.md#L1-L393)