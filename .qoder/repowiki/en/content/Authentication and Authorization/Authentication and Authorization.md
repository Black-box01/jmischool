# Authentication and Authorization

<cite>
**Referenced Files in This Document**
- [ProtectedRoute.jsx](file://src/components/ProtectedRoute.jsx)
- [middleware.ts](file://middleware.ts)
- [authUtils.js](file://src/utils/authUtils.js)
- [serverAdminAuth.ts](file://src/utils/serverAdminAuth.ts)
- [page.tsx (login page)](file://app/login/page.tsx)
- [Login.jsx](file://src/pages_components/Login.jsx)
- [admin-layout.tsx](file://app/admin-layout.tsx)
- [AttendanceTaker.jsx](file://src/pages_components/AttendanceTaker.jsx)
- [SideNav.jsx](file://src/components/SideNav.jsx)
- [UnauthorizedModal.jsx](file://src/components/UnauthorizedModal.jsx)
- [route.ts (staff-accounts API)](file://app/api/staff-accounts/route.ts)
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
This document explains the authentication and authorization system for the application, focusing on multi-role access control for admin, teacher, secretary, and developer roles. It covers:
- The end-to-end authentication flow from login through role validation to protected route access.
- Client-side protection using the ProtectedRoute component.
- Server middleware behavior and Next.js route protection.
- Shared role utilities and server-only authorization helpers.
- Built-in developer account override mechanism.
- Examples of implementing role-based permissions and secure route protection.
- Security best practices, session management considerations, and debugging techniques.

## Project Structure
The authentication and authorization logic spans client components, layout guards, shared utilities, and server API routes:
- Client-side login and role checks live in the login page and its container.
- Route-level protection is implemented via a Next.js middleware file and a reusable ProtectedRoute component.
- Role resolution is centralized in shared utilities used by both client and server code.
- Admin dashboard layout enforces entry restrictions and secretary path scoping.
- Feature pages like Attendance use role helpers to gate UI and actions.
- Staff provisioning API uses server-only helpers with service-role access.

```mermaid
graph TB
subgraph "Client"
Login["Login Page<br/>app/login/page.tsx + src/pages_components/Login.jsx"]
ProtectedRoute["ProtectedRoute Component<br/>src/components/ProtectedRoute.jsx"]
AdminLayout["Admin Layout Guard<br/>app/admin-layout.tsx"]
SideNav["Sidebar Navigation<br/>src/components/SideNav.jsx"]
Attendance["Attendance Page<br/>src/pages_components/AttendanceTaker.jsx"]
end
subgraph "Shared"
AuthUtils["Role Utilities<br/>src/utils/authUtils.js"]
end
subgraph "Server"
Middleware["Next.js Middleware<br/>middleware.ts"]
StaffAPI["Staff Accounts API<br/>app/api/staff-accounts/route.ts"]
ServerAuth["Server Auth Helpers<br/>src/utils/serverAdminAuth.ts"]
end
Login --> AuthUtils
ProtectedRoute --> AuthUtils
AdminLayout --> AuthUtils
SideNav --> AuthUtils
Attendance --> AuthUtils
Middleware --> |Route gating| ProtectedRoute
StaffAPI --> ServerAuth
ServerAuth --> AuthUtils
```

**Diagram sources**
- [page.tsx (login page):1-8](file://app/login/page.tsx#L1-L8)
- [Login.jsx:1-102](file://src/pages_components/Login.jsx#L1-L102)
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [SideNav.jsx:1-530](file://src/components/SideNav.jsx#L1-L530)
- [AttendanceTaker.jsx:1-800](file://src/pages_components/AttendanceTaker.jsx#L1-L800)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)
- [route.ts (staff-accounts API):1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

**Section sources**
- [page.tsx (login page):1-8](file://app/login/page.tsx#L1-L8)
- [Login.jsx:1-102](file://src/pages_components/Login.jsx#L1-L102)
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [SideNav.jsx:1-530](file://src/components/SideNav.jsx#L1-L530)
- [AttendanceTaker.jsx:1-800](file://src/pages_components/AttendanceTaker.jsx#L1-L800)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)
- [route.ts (staff-accounts API):1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

## Core Components
- Login flow: Authenticates users via Supabase and validates roles before allowing access to the admin dashboard.
- ProtectedRoute: A client-side wrapper that verifies authentication and required roles before rendering protected content.
- Admin layout guard: Enforces dashboard entry rules and restricts secretary navigation paths.
- Role utilities: Centralized functions to fetch role lists and evaluate permissions for admin, teacher, secretary, and developer roles.
- Server auth helpers: Validate bearer tokens and enforce admin/developer-only access for privileged API endpoints.
- Sidebar navigation: Renders role-appropriate menu items based on resolved roles.
- Unauthorized modal: Presents an accessible fallback when users are not authorized to enter the admin panel.

Key responsibilities:
- Authentication: Supabase Auth integration and session handling.
- Authorization: Role evaluation against multiple tables and built-in developer overrides.
- Route protection: Middleware gating and component-level guards.
- Privileged operations: Service-role API calls for staff provisioning.

**Section sources**
- [Login.jsx:1-102](file://src/pages_components/Login.jsx#L1-L102)
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [SideNav.jsx:1-530](file://src/components/SideNav.jsx#L1-L530)
- [UnauthorizedModal.jsx:1-147](file://src/components/UnauthorizedModal.jsx#L1-L147)

## Architecture Overview
The system combines client-side and server-side checks:
- Client-side: Login validates roles; ProtectedRoute and AdminLayout protect routes; SideNav renders role-specific menus.
- Server-side: Middleware identifies protected routes; API routes validate bearer tokens and require admin/developer privileges using service-role.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant LoginUI as "Login UI"
participant Supabase as "Supabase Auth"
participant Roles as "Role Tables"
participant Router as "Next Router"
participant API as "Privileged API"
participant ServerAuth as "Server Auth Helpers"
Browser->>LoginUI : Open /login
LoginUI->>Supabase : Authenticate user
Supabase-->>LoginUI : Session + user metadata
LoginUI->>Roles : Fetch admin/teacher/dev/secretary emails
Roles-->>LoginUI : Role lists
LoginUI->>LoginUI : Evaluate allowed roles
alt Allowed
LoginUI->>Router : Navigate to /home or /secretary
else Not Allowed
LoginUI->>Supabase : Sign out
LoginUI->>Browser : Show error / redirect
end
Browser->>API : POST /api/staff-accounts with Bearer token
API->>ServerAuth : requireAdminCaller(request)
ServerAuth->>Supabase : getUser(token)
Supabase-->>ServerAuth : User object
ServerAuth->>Roles : Check admin/dev membership
Roles-->>ServerAuth : Result
ServerAuth-->>API : CallerCheck or null
API-->>Browser : Success or 401
```

**Diagram sources**
- [Login.jsx:1-102](file://src/pages_components/Login.jsx#L1-L102)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [route.ts (staff-accounts API):1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

## Detailed Component Analysis

### Login Flow and Role Validation
- The login page wraps a Supabase Auth UI and listens for sign-in events.
- On successful sign-in, it resolves roles using shared utilities and decides whether to allow access to the admin dashboard or secretary view.
- If the user is not allowed, the session is signed out and an error message is shown.

```mermaid
flowchart TD
Start(["User opens /login"]) --> Auth["Authenticate via Supabase"]
Auth --> Roles["Fetch role lists (admin/teacher/dev/secretary)"]
Roles --> Decision{"Allowed?"}
Decision --> |Yes| Redirect["Redirect to /home or /secretary"]
Decision --> |No| SignOut["Sign out and show error"]
Redirect --> End(["Access granted"])
SignOut --> End(["Access denied"])
```

**Diagram sources**
- [Login.jsx:1-102](file://src/pages_components/Login.jsx#L1-L102)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

**Section sources**
- [page.tsx (login page):1-8](file://app/login/page.tsx#L1-L8)
- [Login.jsx:1-102](file://src/pages_components/Login.jsx#L1-L102)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

### ProtectedRoute Component
- Wraps protected pages and ensures the current user is authenticated and has one of the allowed roles.
- If not authenticated, redirects to login; if roles do not match, redirects to home.
- Displays a loading indicator while verifying credentials.

```mermaid
flowchart TD
Enter(["Render ProtectedRoute"]) --> GetUser["Get current user"]
GetUser --> HasUser{"User exists?"}
HasUser --> |No| ToLogin["Redirect to /login"]
HasUser --> |Yes| FetchRoles["Fetch admin/teacher roles"]
FetchRoles --> CheckRole{"Has required role?"}
CheckRole --> |No| ToHome["Redirect to /home"]
CheckRole --> |Yes| Render["Render children"]
```

**Diagram sources**
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)

**Section sources**
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)

### Admin Layout Guard and Secretary Path Scoping
- The admin layout verifies the current user and loads role lists.
- Only admins (including developers) and secretaries are authorized to enter the dashboard.
- Secretaries are restricted to specific paths; other attempts are redirected to their read-only view.

```mermaid
flowchart TD
Load(["Load AdminLayout"]) --> GetSession["Get current user"]
GetSession --> LoadRoles["Load roles via fetchAuthRoles"]
LoadRoles --> Decide{"Admin or Secretary?"}
Decide --> |No| Deny["Show UnauthorizedModal"]
Decide --> |Yes| CheckPath{"Secretary path allowed?"}
CheckPath --> |No| RedirectSec["Replace with /secretary"]
CheckPath --> |Yes| Render["Render dashboard"]
```

**Diagram sources**
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [UnauthorizedModal.jsx:1-147](file://src/components/UnauthorizedModal.jsx#L1-L147)

**Section sources**
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [UnauthorizedModal.jsx:1-147](file://src/components/UnauthorizedModal.jsx#L1-L147)

### Role Utilities and Developer Override
- Shared utilities fetch role lists from multiple tables and provide helper functions for role checks.
- Developers have a built-in override: certain email addresses are always treated as developers even if the devauth table is missing.
- Functions include isAdmin, isTeacher, isSecretary, isDev, and composite checks such as canTakeAttendance and canManageStaffAttendance.

```mermaid
classDiagram
class AuthUtils {
+DEV_EMAILS : string[]
+fetchAuthRoles(supabase) Promise~object~
+isAdmin(email, adminEmails) boolean
+isTeacher(email, teacherEmails) boolean
+isSecretary(email, secretaryEmails) boolean
+isDev(email, devEmails) boolean
+canTakeAttendance(email, roles) boolean
+canManageStaffAttendance(email, roles) boolean
}
```

**Diagram sources**
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

**Section sources**
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

### Server-Side Authentication and Privileged APIs
- Server helpers create Supabase clients (anon and service-role), extract bearer tokens, and validate callers.
- requireAdminCaller enforces admin or developer-only access for sensitive endpoints.
- The staff accounts API uses these helpers to create portal logins and staff records securely.

```mermaid
sequenceDiagram
participant Client as "Admin UI"
participant API as "POST /api/staff-accounts"
participant ServerAuth as "requireAdminCaller"
participant Supabase as "Supabase Service Role"
Client->>API : Request with Authorization : Bearer <token>
API->>ServerAuth : getCaller()
ServerAuth->>Supabase : getUser(token)
Supabase-->>ServerAuth : User object
ServerAuth->>Supabase : Query jmis_userauth / devauth
Supabase-->>ServerAuth : Admin/dev status
ServerAuth-->>API : CallerCheck or null
API->>Supabase : Create auth user + staff record
Supabase-->>API : Created data
API-->>Client : Response with temp password
```

**Diagram sources**
- [route.ts (staff-accounts API):1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

**Section sources**
- [route.ts (staff-accounts API):1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

### Sidebar Navigation and Role-Based Menus
- The sidebar computes roles and conditionally renders menu items.
- Secretaries see only their read-only view and attendance viewing.
- Admins and developers see administrative features such as staff attendance, data tools, audit logs, and ID cards.

```mermaid
flowchart TD
Init(["Initialize SideNav"]) --> GetUser["Get current user"]
GetUser --> FetchRoles["Fetch role lists"]
FetchRoles --> Compute["Compute isAdmin/isDev/isSecretary"]
Compute --> Menu{"Render menu"}
Menu --> Sec["Secretary-only items"]
Menu --> Admin["Admin/Developer items"]
Menu --> General["General items for all"]
```

**Diagram sources**
- [SideNav.jsx:1-530](file://src/components/SideNav.jsx#L1-L530)

**Section sources**
- [SideNav.jsx:1-530](file://src/components/SideNav.jsx#L1-L530)

### Attendance Page Permissions
- The attendance page uses role helpers to determine write vs read-only access.
- Teachers, admins, and developers can perform check-ins/check-outs; secretaries can view attendance but cannot modify it.
- Additional tabs (e.g., staff directory) are visible only to admins and developers.

```mermaid
flowchart TD
Load(["Load AttendanceTaker"]) --> Roles["Resolve roles"]
Roles --> CanWrite{"Admin/Teacher/Developer?"}
CanWrite --> |Yes| WriteUI["Show write controls"]
CanWrite --> |No| ReadOnly{"Secretary?"}
ReadOnly --> |Yes| ViewOnly["Show read-only view"]
ReadOnly --> |No| Denied["Show access denied"]
```

**Diagram sources**
- [AttendanceTaker.jsx:1-800](file://src/pages_components/AttendanceTaker.jsx#L1-L800)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

**Section sources**
- [AttendanceTaker.jsx:1-800](file://src/pages_components/AttendanceTaker.jsx#L1-L800)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

## Dependency Analysis
- Client components depend on shared role utilities for consistent permission checks.
- Admin layout and sidebar rely on role utilities to gate navigation and render appropriate UI.
- Server API routes depend on server auth helpers which in turn query role tables.
- Middleware currently identifies protected routes and logs access; actual session verification is delegated to client-side guards and API-level checks.

```mermaid
graph LR
Login["Login.jsx"] --> AuthUtils["authUtils.js"]
ProtectedRoute["ProtectedRoute.jsx"] --> AuthUtils
AdminLayout["admin-layout.tsx"] --> AuthUtils
SideNav["SideNav.jsx"] --> AuthUtils
Attendance["AttendanceTaker.jsx"] --> AuthUtils
StaffAPI["staff-accounts/route.ts"] --> ServerAuth["serverAdminAuth.ts"]
ServerAuth --> AuthUtils
Middleware["middleware.ts"] --> ProtectedRoute
```

**Diagram sources**
- [Login.jsx:1-102](file://src/pages_components/Login.jsx#L1-L102)
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [SideNav.jsx:1-530](file://src/components/SideNav.jsx#L1-L530)
- [AttendanceTaker.jsx:1-800](file://src/pages_components/AttendanceTaker.jsx#L1-L800)
- [route.ts (staff-accounts API):1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)

**Section sources**
- [middleware.ts:1-40](file://middleware.ts#L1-L40)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

## Performance Considerations
- Batched role fetching: The shared utility uses parallel requests to minimize round-trips and tolerate missing tables gracefully.
- Conditional rendering: Role checks are performed once per component lifecycle where possible to avoid redundant queries.
- Error resilience: Missing tables (e.g., secretary or devauth) are handled without failing the entire flow.
- Avoiding heavy computations: Role checks are simple list lookups; keep new permission logic O(n) over small role arrays.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Users logged in but redirected to login:
  - Ensure Supabase session is active and getUser returns a user.
  - Verify role tables contain the user’s email and that case normalization is applied.
- Secretary cannot access expected routes:
  - Confirm secretary path scoping and that the user is recognized as secretary.
- Admin dashboard shows unauthorized:
  - Check admin/dev membership and ensure developer override applies if needed.
- API returns 401 for staff creation:
  - Verify Authorization header contains a valid bearer token and that the caller is admin/developer.
- Role checks inconsistent between pages:
  - Prefer using shared role helpers instead of inline checks to maintain consistency.

Security best practices:
- Never expose service-role keys to the browser; use them only in server handlers.
- Always validate bearer tokens server-side for privileged operations.
- Fail closed: deny access when role resolution fails or tables are unavailable.
- Log actionable errors for auditing and debugging without leaking sensitive details.

**Section sources**
- [Login.jsx:1-102](file://src/pages_components/Login.jsx#L1-L102)
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [route.ts (staff-accounts API):1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)

## Conclusion
The application implements a robust, layered authentication and authorization model:
- Client-side login validates roles and gates access to the admin dashboard and secretary view.
- ProtectedRoute and AdminLayout enforce route-level security.
- Shared role utilities centralize permission logic and support a built-in developer override.
- Server-side helpers secure privileged API endpoints using bearer tokens and service-role access.
- Role-based UI rendering in the sidebar and feature pages ensures users see only what they are permitted to use.

For future enhancements:
- Extend ProtectedRoute to support additional roles (e.g., secretary) consistently across the app.
- Add server-side middleware session verification alongside client-side guards.
- Introduce fine-grained permissions beyond roles where necessary.
- Enhance logging and monitoring for authentication and authorization events.

[No sources needed since this section summarizes without analyzing specific files]