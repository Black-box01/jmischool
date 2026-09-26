# Protected Routes Implementation

<cite>
**Referenced Files in This Document**
- [ProtectedRoute.jsx](file://src/components/ProtectedRoute.jsx)
- [UnauthorizedModal.jsx](file://src/components/UnauthorizedModal.jsx)
- [middleware.ts](file://middleware.ts)
- [authUtils.js](file://src/utils/authUtils.js)
- [serverAdminAuth.ts](file://src/utils/serverAdminAuth.ts)
- [admin-layout.tsx](file://app/admin-layout.tsx)
- [staff-accounts route.ts](file://app/api/staff-accounts/route.ts)
- [student-accounts route.ts](file://app/api/student-accounts/route.ts)
- [supabaseClient.js](file://src/supabaseClient.js)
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
This document explains how protected routes are implemented across the application, covering both client-side and server-side protection:

- Client-side route guards using a reusable component that checks authentication and user roles before rendering protected content.
- A Next.js middleware layer that identifies protected routes and can be extended to enforce session-based access at the edge.
- Server-side API endpoint security using Supabase service-role clients and bearer token validation for privileged operations.
- Shared role utilities for consistent permission checks across pages and components.
- Practical examples of protecting different types of routes, conditional rendering based on permissions, and handling unauthorized access scenarios.

## Project Structure
The protected routes implementation spans several layers:

- Client-side guard component and modal for unauthorized users.
- Next.js middleware for request interception.
- Role utility functions for consistent permission logic.
- Admin layout enforcing dashboard access rules.
- API route handlers with strict admin-only enforcement.

```mermaid
graph TB
subgraph "Client"
PR["ProtectedRoute.jsx"]
UM["UnauthorizedModal.jsx"]
AL["admin-layout.tsx"]
end
subgraph "Next.js Runtime"
MW["middleware.ts"]
end
subgraph "Server APIs"
SA["api/staff-accounts/route.ts"]
SU["api/student-accounts/route.ts"]
end
subgraph "Shared Utils"
AU["utils/authUtils.js"]
SAA["utils/serverAdminAuth.ts"]
SC["supabaseClient.js"]
end
PR --> SC
AL --> AU
AL --> UM
MW --> |intercepts| AL
SA --> SAA
SU --> SAA
SAA --> SC
```

**Diagram sources**
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [UnauthorizedModal.jsx:1-147](file://src/components/UnauthorizedModal.jsx#L1-L147)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [staff-accounts route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [student-accounts route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [staff-accounts route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [student-accounts route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Core Components
- ProtectedRoute (client-side): Validates current user, fetches authorization tables, checks required roles, and redirects if unauthorized.
- UnauthorizedModal (client-side): Presents an unauthenticated/unauthorized state with options to return home or log in.
- Middleware (server-side): Identifies protected routes; currently logs access and passes through, ready for session verification.
- Admin Layout (client-side): Enforces admin/secretary access to the admin dashboard and restricts secretary paths.
- Auth Utilities (shared): Centralized role checks and role fetching for consistent permission logic.
- Server Admin Auth (server-side): Validates bearer tokens and enforces admin/dev-only access for sensitive API endpoints.

**Section sources**
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [UnauthorizedModal.jsx:1-147](file://src/components/UnauthorizedModal.jsx#L1-L147)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

## Architecture Overview
The system uses layered protection:

- Client-side: Route-level guards render protected UI only after verifying identity and roles.
- Edge: Middleware intercepts requests to protected routes and can enforce session checks.
- Server-side: API endpoints validate caller identity via bearer tokens and require admin/dev privileges.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant MW as "Next.js Middleware"
participant Page as "Protected Page/Layout"
participant PR as "ProtectedRoute.jsx"
participant SB as "Supabase Client"
participant API as "API Endpoint"
participant SAA as "serverAdminAuth.ts"
Browser->>MW : Request /protected-route
MW-->>Page : Pass-through (log + allow)
Page->>PR : Render with allowedRoles
PR->>SB : Get current user
SB-->>PR : User object
PR->>SB : Fetch jmis_userauth/jmis_teacherauth
SB-->>PR : Authorization data
PR->>PR : Check roles vs allowedRoles
alt Authorized
PR-->>Page : Render children
else Unauthorized
PR->>Browser : Redirect to /login or /home
end
Browser->>API : POST /api/staff-accounts (Bearer token)
API->>SAA : requireAdminCaller(request)
SAA->>SB : Validate token + check roles
SB-->>SAA : User + role result
alt Admin/Dev
SAA-->>API : CallerCheck
API-->>Browser : Success response
else Not authorized
SAA-->>API : null
API-->>Browser : 401 Admin access required
end
```

**Diagram sources**
- [middleware.ts:1-40](file://middleware.ts#L1-L40)
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [staff-accounts route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [student-accounts route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)

## Detailed Component Analysis

### Client-Side Guard: ProtectedRoute
Responsibilities:
- Retrieve the current authenticated user from Supabase.
- Fetch authorization lists for admins and teachers.
- Compare the current user’s email against allowed roles.
- Redirect to login if not authenticated or to home if lacking required roles.
- Show a loading indicator while checking credentials.

Key behaviors:
- Uses Next Router when available, with fallback to window.location.
- Handles errors by redirecting to login after a short delay to show loading feedback.
- Renders children only after successful authorization.

```mermaid
flowchart TD
Start(["Render ProtectedRoute"]) --> GetUser["Get current user from Supabase"]
GetUser --> HasUser{"User exists?"}
HasUser --> |No| RedirectLogin["Redirect to /login"]
HasUser --> |Yes| FetchRoles["Fetch admin & teacher auth lists"]
FetchRoles --> ComputeRoles["Compute isAdmin/isTeacher"]
ComputeRoles --> Allowed{"Has required role?"}
Allowed --> |Yes| Render["Render children"]
Allowed --> |No| RedirectHome["Redirect to /home"]
RedirectLogin --> End(["Exit"])
RedirectHome --> End
Render --> End
```

**Diagram sources**
- [ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)

**Section sources**
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)

### Unauthorized Modal
Responsibilities:
- Display a clear message indicating lack of authorization.
- Provide actions to return home or sign out and navigate to login.
- Optionally link to a separate Staff Portal when configured.

Usage:
- Rendered by the admin layout when a user is not authorized to enter the admin dashboard.

**Section sources**
- [UnauthorizedModal.jsx:1-147](file://src/components/UnauthorizedModal.jsx#L1-L147)

### Next.js Middleware
Responsibilities:
- Define a list of protected routes.
- Detect whether the incoming request targets a protected route.
- Currently logs access and allows the request to proceed.

Extensibility:
- Add session verification here to enforce authentication at the edge before page rendering.

```mermaid
flowchart TD
Req["Incoming Request"] --> CheckList["Is path in protectedRoutes?"]
CheckList --> |Yes| LogAccess["Log protected route access"]
CheckList --> |No| Skip["Skip protection"]
LogAccess --> Allow["NextResponse.next()"]
Skip --> Allow
```

**Diagram sources**
- [middleware.ts:4-26](file://middleware.ts#L4-L26)

**Section sources**
- [middleware.ts:1-40](file://middleware.ts#L1-L40)

### Admin Layout Authorization
Responsibilities:
- Authenticate the current user and load role data via shared utilities.
- Restrict admin dashboard access to admins, developers, and secretaries.
- Enforce path restrictions for secretaries (read-only sections).
- Render UnauthorizedModal when access is denied.

```mermaid
flowchart TD
Load["Load admin layout"] --> GetUser["Get current user"]
GetUser --> Roles["fetchAuthRoles(supabase)"]
Roles --> Decide{"isAdmin || isSecretary?"}
Decide --> |No| ShowModal["Render UnauthorizedModal"]
Decide --> |Yes| PathCheck{"Secretary path allowed?"}
PathCheck --> |No| Redirect["Replace to /secretary"]
PathCheck --> |Yes| RenderLayout["Render sidebar + main content"]
```

**Diagram sources**
- [admin-layout.tsx:55-104](file://app/admin-layout.tsx#L55-L104)
- [admin-layout.tsx:124-127](file://app/admin-layout.tsx#L124-L127)
- [authUtils.js:15-35](file://src/utils/authUtils.js#L15-L35)

**Section sources**
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

### Server-Side API Protection
Responsibilities:
- Validate the caller using a Bearer token sent in the Authorization header.
- Resolve the user via Supabase and determine admin/dev status.
- Reject non-admin/dev callers with 401 responses.
- Use service-role client for privileged database operations.

Examples:
- Staff account provisioning requires admin/dev.
- Student account provisioning requires admin/dev.

```mermaid
sequenceDiagram
participant Client as "Admin UI"
participant API as "API Handler"
participant SAA as "requireAdminCaller"
participant SB as "Supabase Service Client"
Client->>API : POST with Authorization : Bearer <token>
API->>SAA : getCaller(request)
SAA->>SB : getUser(token)
SB-->>SAA : User object
SAA->>SB : Check jmis_userauth/devauth
SB-->>SAA : Role decision
alt Admin/Dev
SAA-->>API : CallerCheck
API-->>Client : Success JSON
else Unauthorized
SAA-->>API : null
API-->>Client : 401 Admin access required
end
```

**Diagram sources**
- [serverAdminAuth.ts:29-78](file://src/utils/serverAdminAuth.ts#L29-L78)
- [staff-accounts route.ts:10-15](file://app/api/staff-accounts/route.ts#L10-L15)
- [student-accounts route.ts:10-13](file://app/api/student-accounts/route.ts#L10-L13)

**Section sources**
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [staff-accounts route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [student-accounts route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)

### Shared Role Utilities
Responsibilities:
- Fetch role membership lists for admin, teacher, secretary, and developer roles.
- Provide helper functions for consistent permission checks across the app.
- Include built-in developer emails as a fallback.

Usage:
- Used by admin layout and other pages to compute permissions.

**Section sources**
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

## Dependency Analysis
```mermaid
graph LR
PR["ProtectedRoute.jsx"] --> SC["supabaseClient.js"]
AL["admin-layout.tsx"] --> AU["authUtils.js"]
AL --> UM["UnauthorizedModal.jsx"]
MW["middleware.ts"] --> |intercepts| AL
SA["api/staff-accounts/route.ts"] --> SAA["serverAdminAuth.ts"]
SU["api/student-accounts/route.ts"] --> SAA
SAA --> SC
```

**Diagram sources**
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)
- [staff-accounts route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [student-accounts route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

**Section sources**
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)
- [staff-accounts route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [student-accounts route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

## Performance Considerations
- Minimize redundant network calls:
  - Cache role lists where appropriate (e.g., memoize role checks or cache fetched role arrays per session).
  - Avoid repeated table queries inside tight loops; batch or deduplicate checks.
- Prefer early exits:
  - In middleware, perform quick checks and reject invalid sessions immediately.
  - In API handlers, validate tokens and roles before executing business logic.
- Reduce re-renders:
  - Keep authorization state minimal and stable; avoid unnecessary state updates.
- Error handling:
  - Fail fast with clear error codes and messages to prevent wasted work.
- Edge considerations:
  - Offload simple checks to middleware to reduce serverless function invocations.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:

- Users see a loading spinner indefinitely:
  - Ensure Supabase client is correctly initialized and environment variables are set.
  - Verify network requests to Supabase succeed and handle errors gracefully.
- Unauthorized modal appears unexpectedly:
  - Confirm the user has the required role in the authorization tables.
  - Check admin layout logic for path restrictions for secretaries.
- API returns 401 Admin access required:
  - Ensure the Authorization header includes a valid Bearer token.
  - Verify the caller’s email is present and matches admin/dev criteria.
- Redirects not working:
  - Confirm router availability and fallback behavior in client components.
  - For SSR contexts, ensure navigation occurs on the client side.

**Section sources**
- [ProtectedRoute.jsx:14-19](file://src/components/ProtectedRoute.jsx#L14-L19)
- [ProtectedRoute.jsx:66-85](file://src/components/ProtectedRoute.jsx#L66-L85)
- [UnauthorizedModal.jsx:17-35](file://src/components/UnauthorizedModal.jsx#L17-L35)
- [admin-layout.tsx:97-104](file://app/admin-layout.tsx#L97-L104)
- [serverAdminAuth.ts:31-40](file://src/utils/serverAdminAuth.ts#L31-L40)
- [staff-accounts route.ts:10-15](file://app/api/staff-accounts/route.ts#L10-L15)
- [student-accounts route.ts:10-13](file://app/api/student-accounts/route.ts#L10-L13)

## Conclusion
The protected routes implementation combines client-side guards, Next.js middleware, and server-side API enforcement to secure both UI and data layers:

- Use ProtectedRoute for fine-grained client-side role checks.
- Extend middleware to enforce session-based access at the edge.
- Apply serverAdminAuth helpers in API handlers to protect privileged operations.
- Centralize role logic with authUtils for consistency across the application.
- Handle unauthorized access clearly with dedicated modals and redirects.

By following these patterns, you can organize protected routes effectively, maintain strong security boundaries, and provide a smooth user experience under various permission scenarios.

[No sources needed since this section summarizes without analyzing specific files]