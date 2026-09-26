# Custom Role Implementation Patterns

<cite>
**Referenced Files in This Document**
- [authUtils.js](file://src/utils/authUtils.js)
- [serverAdminAuth.ts](file://src/utils/serverAdminAuth.ts)
- [admin-layout.tsx](file://app/admin-layout.tsx)
- [ProtectedRoute.jsx](file://src/components/ProtectedRoute.jsx)
- [middleware.ts](file://middleware.ts)
- [platform_staff_management_setup.sql](file://src/api/platform_staff_management_setup.sql)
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
This document explains how to extend the application’s permission system with custom roles beyond the existing four-tier model: admin, teacher, secretary, and developer. It covers adding new role tables, creating validation helpers, integrating roles into client-side layouts and protected routes, updating server-side API authorization, modifying the database schema, and maintaining backward compatibility. It also provides testing strategies and troubleshooting guidance for common issues when extending the permission system.

The current implementation uses:
- Client-side role fetching and checks via shared utilities.
- A Next.js App Router layout that gates access to administrative sections.
- A legacy page-level ProtectedRoute component.
- Server-side helpers for privileged API routes.
- Database tables that store authorized emails per role.

## Project Structure
The permission system spans several layers:
- Shared role utilities for client-side logic.
- Server-only authorization helpers for API routes.
- Layouts and components that gate UI access.
- Database setup scripts that define role tables.
- Middleware placeholders for future route-level protection.

```mermaid
graph TB
subgraph "Client"
AdminLayout["Admin Layout<br/>app/admin-layout.tsx"]
ProtectedRoute["ProtectedRoute<br/>src/components/ProtectedRoute.jsx"]
AuthUtils["Role Helpers<br/>src/utils/authUtils.js"]
end
subgraph "Server"
ServerAuth["Server Auth Helpers<br/>src/utils/serverAdminAuth.ts"]
Middleware["Next Middleware<br/>middleware.ts"]
end
subgraph "Database"
Tables["Role Tables<br/>src/api/platform_staff_management_setup.sql"]
end
AdminLayout --> AuthUtils
ProtectedRoute --> AuthUtils
AdminLayout --> Tables
ProtectedRoute --> Tables
ServerAuth --> Tables
Middleware -.-> AdminLayout
```

**Diagram sources**
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)
- [platform_staff_management_setup.sql:1-94](file://src/api/platform_staff_management_setup.sql#L1-L94)

**Section sources**
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)
- [platform_staff_management_setup.sql:1-94](file://src/api/platform_staff_management_setup.sql#L1-L94)

## Core Components
- Role helper utilities provide functions to fetch role email lists and evaluate permissions.
- The admin layout enforces entry to administrative areas based on roles.
- The legacy ProtectedRoute component guards individual pages by checking user roles against Supabase tables.
- Server-side helpers validate callers for privileged API endpoints using Supabase tokens and service/anon clients.
- Database setup scripts define role tables and staff-related structures.

Key responsibilities:
- Fetching role data from multiple tables concurrently and tolerating missing tables.
- Normalizing emails for case-insensitive comparisons.
- Providing boolean helpers for each role and composite permissions.
- Enforcing UI access at layout and component levels.
- Validating server-side requests with bearer tokens and role checks.

**Section sources**
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [platform_staff_management_setup.sql:1-94](file://src/api/platform_staff_management_setup.sql#L1-L94)

## Architecture Overview
The permission architecture follows a layered approach:
- Client-side:
  - Layouts and components call shared role helpers to determine visibility and access.
  - Role data is fetched from Supabase tables and cached locally within the component lifecycle.
- Server-side:
  - API routes extract bearer tokens, validate users, and check roles before executing privileged operations.
- Database:
  - Role tables store authorized emails; new roles require new tables or columns.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant Layout as "Admin Layout"
participant Utils as "Role Helpers"
participant DB as "Supabase"
participant API as "Privileged API Route"
participant ServerAuth as "Server Auth Helpers"
Browser->>Layout : Load admin area
Layout->>Utils : fetchAuthRoles()
Utils->>DB : Query role tables (admin, teacher, dev, secretary)
DB-->>Utils : Email lists
Utils-->>Layout : Roles object
Layout->>Layout : Evaluate isAdmin/isSecretary/isDev
Layout-->>Browser : Render or deny access
Browser->>API : Request with Authorization Bearer token
API->>ServerAuth : requireAdminCaller()
ServerAuth->>DB : Validate token + check role tables
DB-->>ServerAuth : User + role status
ServerAuth-->>API : CallerCheck or null
API-->>Browser : Authorized response or error
```

**Diagram sources**
- [admin-layout.tsx:55-95](file://app/admin-layout.tsx#L55-L95)
- [authUtils.js:15-36](file://src/utils/authUtils.js#L15-L36)
- [serverAdminAuth.ts:31-78](file://src/utils/serverAdminAuth.ts#L31-L78)

## Detailed Component Analysis

### Role Helper Utilities
The role helper module centralizes role fetching and permission evaluation:
- Concurrently queries role tables using Promise.allSettled to tolerate missing tables.
- Returns normalized email lists for admin, teacher, secretary, and developer roles.
- Provides boolean helpers: isAdmin, isTeacher, isSecretary, isDev.
- Offers composite permissions like canTakeAttendance and canManageStaffAttendance.

Extending this module:
- Add a new function to fetch additional role tables.
- Normalize and merge new role email lists into the returned object.
- Implement new boolean helpers and composite permissions.

```mermaid
flowchart TD
Start(["fetchAuthRoles"]) --> QueryAll["Query all role tables<br/>admin, teacher, dev, secretary"]
QueryAll --> Unwrap["Unwrap results safely"]
Unwrap --> BuildObject["Build roles object<br/>with normalized email lists"]
BuildObject --> Return(["Return roles"])
```

**Diagram sources**
- [authUtils.js:15-36](file://src/utils/authUtils.js#L15-L36)

**Section sources**
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

### Admin Layout Authorization
The admin layout gates access to administrative routes:
- Retrieves the current user from Supabase auth.
- Calls fetchAuthRoles to obtain role email lists.
- Evaluates whether the user is an admin, secretary, or developer.
- Redirects secretaries away from unauthorized paths.
- Renders an unauthorized modal if not authorized.

Extending this layout:
- Integrate new role checks alongside existing ones.
- Update allowed path lists for new roles.
- Pass new role flags to navigation components.

```mermaid
flowchart TD
Entry(["Load Admin Layout"]) --> GetUser["Get current user"]
GetUser --> HasUser{"User exists?"}
HasUser --> |No| Deny["Deny access"]
HasUser --> |Yes| FetchRoles["Fetch role email lists"]
FetchRoles --> Evaluate["Evaluate isAdmin / isSecretary / isDev"]
Evaluate --> SecretaryPath{"Secretary path allowed?"}
SecretaryPath --> |No| Redirect["Redirect to read-only view"]
SecretaryPath --> |Yes| Render["Render admin content"]
Deny --> End(["Exit"])
Redirect --> End
Render --> End
```

**Diagram sources**
- [admin-layout.tsx:55-104](file://app/admin-layout.tsx#L55-L104)

**Section sources**
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)

### Legacy ProtectedRoute Component
The ProtectedRoute component protects individual pages:
- Gets the current user and role data from Supabase.
- Checks if the user has required roles (admin, teacher).
- Redirects unauthorized users to home or login.

Extending this component:
- Add support for new roles in the allowedRoles array.
- Replace inline role checks with shared helpers from authUtils.
- Ensure consistent behavior with the admin layout.

```mermaid
flowchart TD
Start(["ProtectedRoute mount"]) --> GetSession["Get Supabase session"]
GetSession --> HasSession{"Session exists?"}
HasSession --> |No| Login["Redirect to login"]
HasSession --> |Yes| FetchRoles["Fetch role tables"]
FetchRoles --> CheckRoles["Check allowedRoles"]
CheckRoles --> Allowed{"Allowed?"}
Allowed --> |No| Home["Redirect to home"]
Allowed --> |Yes| Render["Render children"]
```

**Diagram sources**
- [ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)

**Section sources**
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)

### Server-Side Authorization Helpers
Server-side helpers secure privileged API routes:
- Extract bearer tokens from request headers.
- Validate tokens using Supabase auth.getUser.
- Determine caller identity and role status (admin, developer).
- Provide a CallerCheck interface for downstream handlers.

Extending this module:
- Add new role checks alongside existing ones.
- Integrate new role tables into the caller resolution flow.
- Maintain synchronization with client-side DEV_EMAILS constants.

```mermaid
classDiagram
class ServerAuth {
+anonClient()
+serviceClient()
+getCaller(request)
+requireAdminCaller(request)
+generateTempPassword()
}
class SupabaseClient {
+auth.getUser(token)
+from(table).select()
}
ServerAuth --> SupabaseClient : "uses"
```

**Diagram sources**
- [serverAdminAuth.ts:13-27](file://src/utils/serverAdminAuth.ts#L13-L27)
- [serverAdminAuth.ts:31-78](file://src/utils/serverAdminAuth.ts#L31-L78)

**Section sources**
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

### Database Schema for Roles
The database setup script defines role-related tables:
- jmis_secretaryauth stores secretary emails.
- Staff profile and assignment tables support broader platform features.

Adding a new role:
- Create a dedicated table for the new role’s authorized emails.
- Follow the existing pattern: id, email unique, created_at timestamp.
- Ensure the table name matches the code references.

```mermaid
erDiagram
JMIS_SECRETARYAUTH {
bigint id PK
text email UK
timestamptz created_at
}
JMIS_STAFF {
uuid id PK
text staff_no UK
text designation
text department
text email
uuid auth_user_id
}
JMIS_STAFF_ASSIGNMENTS {
uuid id PK
uuid staff_id FK
text class
text subject
text assignment_type
text academic_session
timestamptz created_at
}
JMIS_STAFF ||--o{ JMIS_STAFF_ASSIGNMENTS : "has assignments"
```

**Diagram sources**
- [platform_staff_management_setup.sql:61-83](file://src/api/platform_staff_management_setup.sql#L61-L83)

**Section sources**
- [platform_staff_management_setup.sql:1-94](file://src/api/platform_staff_management_setup.sql#L1-L94)

### Middleware Placeholder
The middleware file currently lists protected routes but does not enforce authentication. It serves as a placeholder for future route-level protection.

Extending middleware:
- Integrate Supabase session verification.
- Apply role-based checks based on the current user’s roles.
- Redirect unauthorized users appropriately.

```mermaid
flowchart TD
Request["Incoming Request"] --> Match["Match protected routes"]
Match --> IsProtected{"Is protected?"}
IsProtected --> |No| Next["Continue"]
IsProtected --> |Yes| Verify["Verify session and roles"]
Verify --> Allowed{"Authorized?"}
Allowed --> |No| Redirect["Redirect to login/home"]
Allowed --> |Yes| Next
```

**Diagram sources**
- [middleware.ts:4-26](file://middleware.ts#L4-L26)

**Section sources**
- [middleware.ts:1-40](file://middleware.ts#L1-L40)

## Dependency Analysis
The permission system exhibits clear separation of concerns:
- Client-side components depend on shared role utilities.
- Layouts orchestrate role evaluation and UI gating.
- Server-side helpers encapsulate privileged API authorization.
- Database tables provide the source of truth for role membership.

```mermaid
graph LR
AdminLayout["Admin Layout"] --> AuthUtils["Role Helpers"]
ProtectedRoute["ProtectedRoute"] --> AuthUtils
AuthUtils --> DB["Supabase Role Tables"]
ServerAuth["Server Auth Helpers"] --> DB
Middleware["Middleware"] -.-> AdminLayout
```

**Diagram sources**
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)

**Section sources**
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)

## Performance Considerations
- Use concurrent queries for role tables to reduce latency.
- Cache role lists in component state during a session to avoid repeated network calls.
- Normalize emails once and reuse normalized values for comparisons.
- Avoid heavy computations in render loops; compute role flags in effects.
- On the server, prefer service-role client for privileged operations and anon client for public reads where appropriate.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing role tables:
  - Ensure SQL migrations are executed to create role tables.
  - The role fetching logic tolerates missing tables; verify table existence and names.
- Case sensitivity:
  - Always normalize emails to lowercase before comparison.
- Developer fallback:
  - Confirm hard-coded developer emails match server-side constants.
- Unauthorized access:
  - Check layout and component-level role checks.
  - Verify bearer token presence and validity for API routes.
- Navigation mismatches:
  - Update allowed path lists for new roles.
  - Ensure navigation components receive updated role flags.

**Section sources**
- [authUtils.js:15-36](file://src/utils/authUtils.js#L15-L36)
- [admin-layout.tsx:69-104](file://app/admin-layout.tsx#L69-L104)
- [serverAdminAuth.ts:31-78](file://src/utils/serverAdminAuth.ts#L31-L78)

## Conclusion
Extending the permission system involves coordinated changes across client utilities, layouts, server helpers, and database schemas. By following established patterns—concurrent role fetching, normalized email comparisons, centralized helpers, and explicit role tables—you can add new roles while preserving backward compatibility. Test both client-side gating and server-side authorization, and maintain synchronization between client and server role definitions.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Step-by-Step Guide: Adding a New Role
1. Define the role table:
   - Create a table storing authorized emails for the new role.
   - Include id, email unique, and created_at timestamp.
2. Update role fetching:
   - Extend fetchAuthRoles to query the new table.
   - Add the new email list to the returned roles object.
3. Implement validation helpers:
   - Add a boolean helper for the new role.
   - Update composite permissions if needed.
4. Integrate into UI:
   - Update admin layout to recognize the new role.
   - Adjust allowed paths and navigation flags.
5. Secure API routes:
   - Extend server-side caller checks to include the new role.
6. Test thoroughly:
   - Verify client-side gating and server-side authorization.
   - Ensure backward compatibility with existing roles.

**Section sources**
- [platform_staff_management_setup.sql:75-83](file://src/api/platform_staff_management_setup.sql#L75-L83)
- [authUtils.js:15-36](file://src/utils/authUtils.js#L15-L36)
- [admin-layout.tsx:69-104](file://app/admin-layout.tsx#L69-L104)
- [serverAdminAuth.ts:49-78](file://src/utils/serverAdminAuth.ts#L49-L78)