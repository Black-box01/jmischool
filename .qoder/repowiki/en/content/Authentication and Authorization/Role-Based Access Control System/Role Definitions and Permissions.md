# Role Definitions and Permissions

<cite>
**Referenced Files in This Document**
- [authUtils.js](file://src/utils/authUtils.js)
- [admin-layout.tsx](file://app/admin-layout.tsx)
- [SecretaryView.jsx](file://src/pages_components/SecretaryView.jsx)
- [SideNav.jsx](file://src/components/SideNav.jsx)
- [ProtectedRoute.jsx](file://src/components/ProtectedRoute.jsx)
- [serverAdminAuth.ts](file://src/utils/serverAdminAuth.ts)
- [staff-accounts route.ts](file://app/api/staff-accounts/route.ts)
- [student-accounts route.ts](file://app/api/student-accounts/route.ts)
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
This document explains the role definitions and permission system used across the application. It covers the four core roles (admin, teacher, secretary, developer), their capabilities and access levels, and how role checks are implemented both on the client and server sides. It also documents the validation functions isAdmin, isTeacher, isSecretary, and isDev, including parameters, return values, and usage patterns throughout components and API routes. Finally, it provides best practices for implementing new role-specific features consistently.

## Project Structure
The role and permission logic spans several layers:
- Client-side utilities define shared helpers to fetch role lists and validate a user’s email against those lists.
- Layouts and navigation components gate UI access based on roles.
- Server-side middleware validates privileged API requests using service-role credentials and admin/dev checks.

```mermaid
graph TB
subgraph "Client"
AU["authUtils.js<br/>Role helpers"]
AL["admin-layout.tsx<br/>Layout authorization"]
SV["SecretaryView.jsx<br/>Read-only view"]
SN["SideNav.jsx<br/>Navigation gating"]
PR["ProtectedRoute.jsx<br/>Route guard"]
end
subgraph "Server"
SA["serverAdminAuth.ts<br/>Admin/dev caller check"]
SR1["staff-accounts route.ts"]
SR2["student-accounts route.ts"]
end
AU --> AL
AU --> SV
AU --> SN
PR --> AU
SA --> SR1
SA --> SR2
```

**Diagram sources**
- [authUtils.js:15-56](file://src/utils/authUtils.js#L15-L56)
- [admin-layout.tsx:55-93](file://app/admin-layout.tsx#L55-L93)
- [SecretaryView.jsx:23-36](file://src/pages_components/SecretaryView.jsx#L23-L36)
- [SideNav.jsx:160-177](file://src/components/SideNav.jsx#L160-L177)
- [ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)
- [serverAdminAuth.ts:49-78](file://src/utils/serverAdminAuth.ts#L49-L78)
- [staff-accounts route.ts:10-15](file://app/api/staff-accounts/route.ts#L10-L15)
- [student-accounts route.ts:10-13](file://app/api/student-accounts/route.ts#L10-L13)

**Section sources**
- [authUtils.js:1-56](file://src/utils/authUtils.js#L1-L56)
- [admin-layout.tsx:1-93](file://app/admin-layout.tsx#L1-L93)
- [SecretaryView.jsx:1-36](file://src/pages_components/SecretaryView.jsx#L1-L36)
- [SideNav.jsx:160-177](file://src/components/SideNav.jsx#L160-L177)
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [serverAdminAuth.ts:1-89](file://src/utils/serverAdminAuth.ts#L1-L89)
- [staff-accounts route.ts:1-73](file://app/api/staff-accounts/route.ts#L1-L73)
- [student-accounts route.ts:1-80](file://app/api/student-accounts/route.ts#L1-L80)

## Core Components
- Shared role helpers:
  - fetchAuthRoles: Loads admin, teacher, secretary, and developer email lists from Supabase tables and merges built-in developer emails.
  - isAdmin, isTeacher, isSecretary, isDev: Boolean validators that compare a normalized email against role lists.
  - canTakeAttendance, canManageStaffAttendance: Composite permissions for specific features.
- Layout and navigation:
  - Admin layout gates entry to the admin dashboard and restricts secretary paths.
  - Side navigation hides or shows menu items based on roles.
- Server-side privilege enforcement:
  - requireAdminCaller validates that the request comes from an admin or developer using service-role and token introspection.

Key responsibilities:
- Centralize role data fetching and normalization to avoid duplication.
- Provide clear boolean predicates for feature gating.
- Enforce strict server-side checks for sensitive operations.

**Section sources**
- [authUtils.js:15-56](file://src/utils/authUtils.js#L15-L56)
- [admin-layout.tsx:55-93](file://app/admin-layout.tsx#L55-L93)
- [SideNav.jsx:160-177](file://src/components/SideNav.jsx#L160-L177)
- [serverAdminAuth.ts:49-78](file://src/utils/serverAdminAuth.ts#L49-L78)

## Architecture Overview
The permission architecture combines client-side guards with server-side enforcement:

```mermaid
sequenceDiagram
participant UI as "UI Component"
participant AU as "authUtils.js"
participant DB as "Supabase Tables"
participant L as "admin-layout.tsx"
participant S as "SideNav.jsx"
participant API as "API Routes"
participant SA as "serverAdminAuth.ts"
UI->>AU : fetchAuthRoles()
AU->>DB : Read admin/teacher/dev/secretary emails
DB-->>AU : Role lists
AU-->>UI : Roles object
UI->>L : Check authorization
L->>AU : isAdmin()/isDev()/isSecretary()
AU-->>L : Boolean result
L-->>UI : Allow/Deny access
UI->>S : Render navigation
S->>AU : Role checks
AU-->>S : Boolean results
S-->>UI : Conditional menu items
UI->>API : Privileged request
API->>SA : requireAdminCaller()
SA->>DB : Validate admin/dev via tokens and tables
DB-->>SA : Validation result
SA-->>API : Caller context or null
API-->>UI : Success or 401
```

**Diagram sources**
- [authUtils.js:15-56](file://src/utils/authUtils.js#L15-L56)
- [admin-layout.tsx:55-93](file://app/admin-layout.tsx#L55-L93)
- [SideNav.jsx:160-177](file://src/components/SideNav.jsx#L160-L177)
- [serverAdminAuth.ts:49-78](file://src/utils/serverAdminAuth.ts#L49-L78)
- [staff-accounts route.ts:10-15](file://app/api/staff-accounts/route.ts#L10-L15)
- [student-accounts route.ts:10-13](file://app/api/student-accounts/route.ts#L10-L13)

## Detailed Component Analysis

### Role Definitions and Capabilities
- Admin:
  - Full access to administrative features.
  - Can manage staff and student accounts via protected APIs.
  - Allowed into the admin dashboard layout.
- Teacher:
  - Staff member who can sign in/out for attendance but cannot access administrative tooling.
  - Excluded from certain admin-only menus and pages.
- Secretary:
  - Read-only access to a dedicated directory view and limited attendance viewing.
  - Cannot edit records; restricted to specific allowed paths.
- Developer:
  - Treated as admin-equivalent for oversight purposes.
  - Includes hard-coded fallback emails plus entries from the devauth table.

Access rules summary:
- Admin dashboard: admins and developers only; secretary allowed only to specific read-only paths.
- Navigation: teachers see fewer options; secretaries see a minimal set.
- API provisioning: only admins or developers can create portal logins for staff or students.

**Section sources**
- [admin-layout.tsx:69-85](file://app/admin-layout.tsx#L69-L85)
- [SecretaryView.jsx:3-7](file://src/pages_components/SecretaryView.jsx#L3-L7)
- [SideNav.jsx:160-177](file://src/components/SideNav.jsx#L160-L177)
- [serverAdminAuth.ts:49-78](file://src/utils/serverAdminAuth.ts#L49-L78)

### Role Validation Functions
- fetchAuthRoles(supabase):
  - Parameters: supabase client instance.
  - Returns: Object with arrays adminEmails, teacherEmails, secretaryEmails, devEmails.
  - Behavior: Concurrently reads role tables; gracefully handles missing secretary table; merges built-in developer emails.
- isAdmin(email, adminEmails = []):
  - Parameters: email string, optional array of admin emails.
  - Returns: boolean indicating if email matches any admin entry.
- isTeacher(email, teacherEmails = []):
  - Parameters: email string, optional array of teacher emails.
  - Returns: boolean indicating if email matches any teacher entry.
- isSecretary(email, secretaryEmails = []):
  - Parameters: email string, optional array of secretary emails.
  - Returns: boolean indicating if email matches any secretary entry (case-insensitive).
- isDev(email, devEmails = []):
  - Parameters: email string, optional array of developer emails.
  - Returns: boolean true if email matches built-in developer list or provided devEmails (case-insensitive).
- canTakeAttendance(email, { adminEmails, teacherEmails, devEmails }):
  - Returns: boolean allowing attendance sign-in/out for admin, teacher, or developer.
- canManageStaffAttendance(email, { adminEmails, devEmails }):
  - Returns: boolean allowing staff attendance management for admin or developer only.

Implementation notes:
- All comparisons normalize emails to lowercase to ensure case-insensitive matching.
- Built-in developer emails are always considered when checking isDev.

**Section sources**
- [authUtils.js:15-56](file://src/utils/authUtils.js#L15-L56)

### Usage Patterns in Components and Routes

#### Admin Layout Authorization
- Fetches current user and role lists.
- Determines admin/dev status and secretary status.
- Allows entry to the admin dashboard only for admins or developers; secretary users are routed to read-only paths.

```mermaid
flowchart TD
Start(["Entry"]) --> GetUser["Get current user"]
GetUser --> HasUser{"User exists?"}
HasUser --> |No| Deny["Deny access"]
HasUser --> |Yes| LoadRoles["Load role lists"]
LoadRoles --> ComputeRoles["Compute admin/dev/secretary flags"]
ComputeRoles --> CheckPath{"Secretary path allowed?"}
CheckPath --> |Yes| Allow["Allow access"]
CheckPath --> |No| Redirect["Redirect to read-only view"]
Deny --> End(["Exit"])
Allow --> End
Redirect --> End
```

**Diagram sources**
- [admin-layout.tsx:55-93](file://app/admin-layout.tsx#L55-L93)

**Section sources**
- [admin-layout.tsx:55-93](file://app/admin-layout.tsx#L55-L93)

#### Secretary View
- Uses shared role helpers to confirm secretary status.
- Provides read-only access to student and staff directories without mutation capabilities.

```mermaid
sequenceDiagram
participant C as "SecretaryView.jsx"
participant AU as "authUtils.js"
participant DB as "Supabase"
C->>AU : fetchAuthRoles()
AU->>DB : Read role tables
DB-->>AU : Role lists
AU-->>C : Roles
C->>AU : isSecretary(email, secretaryEmails)
AU-->>C : Boolean
C-->>C : Render read-only content
```

**Diagram sources**
- [SecretaryView.jsx:23-36](file://src/pages_components/SecretaryView.jsx#L23-L36)
- [authUtils.js:44-48](file://src/utils/authUtils.js#L44-L48)

**Section sources**
- [SecretaryView.jsx:1-36](file://src/pages_components/SecretaryView.jsx#L1-L36)
- [authUtils.js:44-48](file://src/utils/authUtils.js#L44-L48)

#### Navigation Gating
- Hides administrative menu items from teachers.
- Presents a restricted menu for secretaries.
- Computes admin/dev/secretary flags to control visibility.

```mermaid
flowchart TD
Start(["Render Nav"]) --> ComputeFlags["Compute isTeacher/isAdmin/isDev/isSecretary"]
ComputeFlags --> IsSecretary{"Is secretary?"}
IsSecretary --> |Yes| ShowLimited["Show limited menu"]
IsSecretary --> |No| ShowFull["Show full menu minus teacher-only items"]
ShowLimited --> End(["Done"])
ShowFull --> End
```

**Diagram sources**
- [SideNav.jsx:160-177](file://src/components/SideNav.jsx#L160-L177)

**Section sources**
- [SideNav.jsx:160-177](file://src/components/SideNav.jsx#L160-L177)

#### Protected Route Guard
- A reusable component that verifies authentication and role membership before rendering children.
- Redirects unauthorized users to login or home.

```mermaid
sequenceDiagram
participant PR as "ProtectedRoute.jsx"
participant SB as "Supabase Auth"
participant DB as "Supabase Tables"
PR->>SB : Get current user
SB-->>PR : User or null
alt No user
PR-->>PR : Redirect to /login
else User exists
PR->>DB : Fetch admin/teacher lists
DB-->>PR : Lists
PR->>PR : Check allowedRoles
alt Authorized
PR-->>PR : Render children
else Unauthorized
PR-->>PR : Redirect to /home
end
end
```

**Diagram sources**
- [ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)

**Section sources**
- [ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)

#### Server-Side API Enforcement
- Staff and student account provisioning endpoints enforce admin/dev-only access.
- Uses requireAdminCaller to validate bearer tokens and role membership server-side.

```mermaid
sequenceDiagram
participant Client as "Client App"
participant API as "API Route"
participant SA as "serverAdminAuth.ts"
participant DB as "Supabase"
Client->>API : POST with Authorization Bearer
API->>SA : requireAdminCaller(request)
SA->>DB : Validate token + check admin/dev
DB-->>SA : Result
SA-->>API : Caller context or null
alt Admin/Dev
API->>DB : Perform privileged operation
DB-->>API : Success
API-->>Client : 200 OK
else Not authorized
API-->>Client : 401 Unauthorized
end
```

**Diagram sources**
- [serverAdminAuth.ts:49-78](file://src/utils/serverAdminAuth.ts#L49-L78)
- [staff-accounts route.ts:10-15](file://app/api/staff-accounts/route.ts#L10-L15)
- [student-accounts route.ts:10-13](file://app/api/student-accounts/route.ts#L10-L13)

**Section sources**
- [serverAdminAuth.ts:49-78](file://src/utils/serverAdminAuth.ts#L49-L78)
- [staff-accounts route.ts:10-15](file://app/api/staff-accounts/route.ts#L10-L15)
- [student-accounts route.ts:10-13](file://app/api/student-accounts/route.ts#L10-L13)

## Dependency Analysis
- Client-side dependencies:
  - authUtils.js is imported by admin-layout.tsx, SecretaryView.jsx, and referenced indirectly through navigation gating.
  - ProtectedRoute.jsx performs its own role queries but aligns with the same role tables.
- Server-side dependencies:
  - API routes depend on serverAdminAuth.ts for privileged access checks.
  - Both staff and student account routes use requireAdminCaller to ensure only admins or developers can provision accounts.

```mermaid
graph LR
AU["authUtils.js"] --> AL["admin-layout.tsx"]
AU --> SV["SecretaryView.jsx"]
PR["ProtectedRoute.jsx"] --> AU
SA["serverAdminAuth.ts"] --> SR1["staff-accounts route.ts"]
SA --> SR2["student-accounts route.ts"]
```

**Diagram sources**
- [authUtils.js:15-56](file://src/utils/authUtils.js#L15-L56)
- [admin-layout.tsx:55-93](file://app/admin-layout.tsx#L55-L93)
- [SecretaryView.jsx:23-36](file://src/pages_components/SecretaryView.jsx#L23-L36)
- [ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)
- [serverAdminAuth.ts:49-78](file://src/utils/serverAdminAuth.ts#L49-L78)
- [staff-accounts route.ts:10-15](file://app/api/staff-accounts/route.ts#L10-L15)
- [student-accounts route.ts:10-13](file://app/api/student-accounts/route.ts#L10-L13)

**Section sources**
- [authUtils.js:15-56](file://src/utils/authUtils.js#L15-L56)
- [admin-layout.tsx:55-93](file://app/admin-layout.tsx#L55-L93)
- [SecretaryView.jsx:23-36](file://src/pages_components/SecretaryView.jsx#L23-L36)
- [ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)
- [serverAdminAuth.ts:49-78](file://src/utils/serverAdminAuth.ts#L49-L78)
- [staff-accounts route.ts:10-15](file://app/api/staff-accounts/route.ts#L10-L15)
- [student-accounts route.ts:10-13](file://app/api/student-accounts/route.ts#L10-L13)

## Performance Considerations
- Batched role loading:
  - fetchAuthRoles uses concurrent requests to minimize latency when reading multiple role tables.
- Case-insensitive checks:
  - Normalization ensures consistent matching without repeated transformations at call sites.
- Graceful degradation:
  - Missing secretary table does not block initialization; failures resolve to empty lists.
- Avoid redundant queries:
  - Prefer centralized role fetching in layouts and pass derived booleans down to components rather than re-querying per component.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Secretary table missing:
  - The secretary role table may not exist until migrations run; fetchAuthRoles tolerates this and returns an empty list.
- Case sensitivity mismatches:
  - Ensure emails are normalized; all validators perform lowercase comparison.
- Unauthorized API calls:
  - If requireAdminCaller returns null, verify the Authorization header contains a valid bearer token and that the caller is listed as admin or developer.
- Navigation not updating:
  - Confirm that role state is computed after roles are loaded and that components receive updated props.

**Section sources**
- [authUtils.js:15-35](file://src/utils/authUtils.js#L15-L35)
- [serverAdminAuth.ts:49-78](file://src/utils/serverAdminAuth.ts#L49-L78)

## Conclusion
The application implements a clear, layered permission model:
- Four core roles with distinct capabilities: admin, teacher, secretary, developer.
- Centralized role validation functions provide consistent checks across client components.
- Layouts and navigation enforce UI-level restrictions.
- Server-side middleware enforces strict access for sensitive operations.
Adopting these patterns ensures secure, maintainable feature development with consistent permission checks throughout the codebase.

[No sources needed since this section summarizes without analyzing specific files]