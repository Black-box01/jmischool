# Role-Based Access Control System

<cite>
**Referenced Files in This Document**
- [authUtils.js](file://src/utils/authUtils.js)
- [admin-layout.tsx](file://app/admin-layout.tsx)
- [platform_staff_management_setup.sql](file://src/api/platform_staff_management_setup.sql)
- [SecretaryView.jsx](file://src/pages_components/SecretaryView.jsx)
- [SideNav.jsx](file://src/components/SideNav.jsx)
- [ProtectedRoute.jsx](file://src/components/ProtectedRoute.jsx)
- [BottomNav.jsx](file://src/components/BottomNav.jsx)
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
This document explains the role-based access control system used by the application. It covers the four-tier permission model for admin, teacher, secretary, and developer roles; the built-in role validation functions; the developer account override mechanism; database tables used for role management; how roles are fetched and cached; and security considerations for enforcing permissions.

The system is designed so that:
- Admins have full dashboard access.
- Developers always have elevated access through a hard-coded fallback list.
- Teachers are scoped to their own features and are explicitly excluded from the main admin dashboard.
- Secretaries receive read-only access to specific routes.

## Project Structure
The role-based access control logic is primarily implemented in shared utilities and consumed by layout components and feature pages. The key files are:

- Shared role helpers and developer override list: `src/utils/authUtils.js`
- Admin dashboard authorization flow: `app/admin-layout.tsx`
- Secretary read-only view usage: `src/pages_components/SecretaryView.jsx`
- Navigation rendering based on roles: `src/components/SideNav.jsx`, `src/components/BottomNav.jsx`
- Legacy route protection using inline role checks: `src/components/ProtectedRoute.jsx`
- Database schema for secretary role: `src/api/platform_staff_management_setup.sql`

```mermaid
graph TB
AuthUtils["Role Helpers<br/>src/utils/authUtils.js"]
AdminLayout["Admin Dashboard Layout<br/>app/admin-layout.tsx"]
SecretaryView["Secretary Read-Only View<br/>src/pages_components/SecretaryView.jsx"]
SideNav["Sidebar Navigation<br/>src/components/SideNav.jsx"]
BottomNav["Bottom Navigation<br/>src/components/BottomNav.jsx"]
ProtectedRoute["Legacy Route Protection<br/>src/components/ProtectedRoute.jsx"]
DBSetup["Database Setup<br/>src/api/platform_staff_management_setup.sql"]
AdminLayout --> AuthUtils
SecretaryView --> AuthUtils
SideNav --> AuthUtils
BottomNav --> AdminLayout
ProtectedRoute --> DBSetup
DBSetup --> SecretaryView
```

**Diagram sources**
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [admin-layout.tsx:55-95](file://app/admin-layout.tsx#L55-L95)
- [SecretaryView.jsx:23-36](file://src/pages_components/SecretaryView.jsx#L23-L36)
- [SideNav.jsx:119-126](file://src/components/SideNav.jsx#L119-L126)
- [BottomNav.jsx:7-40](file://src/components/BottomNav.jsx#L7-L40)
- [ProtectedRoute.jsx:41-62](file://src/components/ProtectedRoute.jsx#L41-L62)
- [platform_staff_management_setup.sql:76-83](file://src/api/platform_staff_management_setup.sql#L76-L83)

**Section sources**
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [admin-layout.tsx:55-95](file://app/admin-layout.tsx#L55-L95)
- [SecretaryView.jsx:23-36](file://src/pages_components/SecretaryView.jsx#L23-L36)
- [SideNav.jsx:119-126](file://src/components/SideNav.jsx#L119-L126)
- [BottomNav.jsx:7-40](file://src/components/BottomNav.jsx#L7-L40)
- [ProtectedRoute.jsx:41-62](file://src/components/ProtectedRoute.jsx#L41-L62)
- [platform_staff_management_setup.sql:76-83](file://src/api/platform_staff_management_setup.sql#L76-L83)

## Core Components
The core of the role-based access control system is the shared utility module that defines:
- A hard-coded developer email override list.
- A function to fetch role lists from multiple database tables.
- Validation helpers for each role.
- Composite permission helpers for common workflows.

Key responsibilities:
- Normalize emails case-insensitively where needed.
- Tolerate missing or failing tables during role fetching.
- Merge hard-coded developer accounts with database-provided developer accounts.
- Provide simple boolean checks for admin, teacher, secretary, and developer.

```mermaid
flowchart TD
Start(["Start"]) --> FetchRoles["Fetch role lists from tables<br/>jmis_userauth, jmis_teacherauth, devauth, jmis_secretaryauth"]
FetchRoles --> Unwrap["Unwrap results and normalize emails"]
Unwrap --> MergeDev["Merge hard-coded DEV_EMAILS into devEmails"]
MergeDev --> ReturnRoles["Return {adminEmails, teacherEmails, secretaryEmails, devEmails}"]
ReturnRoles --> End(["End"])
```

**Diagram sources**
- [authUtils.js:15-36](file://src/utils/authUtils.js#L15-L36)

**Section sources**
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

## Architecture Overview
The role-based access control architecture combines client-side role checks with server-side data sources. The admin layout orchestrates authentication and authorization, while feature pages consume shared helpers to enforce permissions.

```mermaid
sequenceDiagram
participant User as "User"
participant Layout as "AdminLayout<br/>app/admin-layout.tsx"
participant Utils as "authUtils.js"
participant Supabase as "Supabase Tables"
User->>Layout : Navigate to admin dashboard
Layout->>Supabase : Get current user
Layout->>Utils : fetchAuthRoles(supabase)
Utils->>Supabase : SELECT email FROM jmis_userauth
Utils->>Supabase : SELECT email FROM jmis_teacherauth
Utils->>Supabase : SELECT email FROM devauth
Utils->>Supabase : SELECT email FROM jmis_secretaryauth
Supabase-->>Utils : Role lists
Utils-->>Layout : Roles object
Layout->>Utils : isAdmin(email, adminEmails)
Layout->>Utils : isDev(email, devEmails)
Layout->>Utils : isSecretary(email, secretaryEmails)
Layout-->>User : Authorized or Unauthorized
```

**Diagram sources**
- [admin-layout.tsx:55-95](file://app/admin-layout.tsx#L55-L95)
- [authUtils.js:15-48](file://src/utils/authUtils.js#L15-L48)

## Detailed Component Analysis

### Role Validation Functions
The role validation functions provide clear, reusable checks for each role:
- `isAdmin`: Checks if an email exists in the admin list.
- `isTeacher`: Checks if an email exists in the teacher list.
- `isSecretary`: Checks if an email exists in the secretary list with case-insensitive normalization.
- `isDev`: Checks if an email matches either the hard-coded developer list or the database-provided developer list, normalized case-insensitively.

These functions are intended to be called with the current user’s email and the corresponding role list returned by `fetchAuthRoles`.

```mermaid
classDiagram
class AuthUtils {
+DEV_EMAILS : string[]
+fetchAuthRoles(supabase) Promise~object~
+isAdmin(email, adminEmails) bool
+isTeacher(email, teacherEmails) bool
+isSecretary(email, secretaryEmails) bool
+isDev(email, devEmails) bool
+canTakeAttendance(email, roles) bool
+canManageStaffAttendance(email, roles) bool
}
```

**Diagram sources**
- [authUtils.js:8-57](file://src/utils/authUtils.js#L8-L57)

**Section sources**
- [authUtils.js:38-57](file://src/utils/authUtils.js#L38-L57)

### Developer Account Override Mechanism
The developer override mechanism ensures that certain hard-coded developer accounts are always treated as developers, even if the `devauth` table is missing or does not contain them yet. This is achieved by merging the hard-coded `DEV_EMAILS` array with the database-provided developer list inside `fetchAuthRoles`.

Usage patterns:
- Call `fetchAuthRoles(supabase)` once per authorization check.
- Pass the resulting `devEmails` to `isDev`.
- Combine `isAdmin` and `isDev` to determine administrative access.

```mermaid
flowchart TD
Start(["Start"]) --> CheckHardcoded["Check if email matches hard-coded DEV_EMAILS"]
CheckHardcoded --> HardcodedMatch{"Hardcoded match?"}
HardcodedMatch --> |Yes| GrantDev["Grant developer access"]
HardcodedMatch --> |No| CheckDB["Check if email matches devauth table"]
CheckDB --> DBMatch{"DB match?"}
DBMatch --> |Yes| GrantDev
DBMatch --> |No| DenyDev["Deny developer access"]
GrantDev --> End(["End"])
DenyDev --> End
```

**Diagram sources**
- [authUtils.js:8-11](file://src/utils/authUtils.js#L8-L11)
- [authUtils.js:28-35](file://src/utils/authUtils.js#L28-L35)
- [authUtils.js:47-48](file://src/utils/authUtils.js#L47-L48)

**Section sources**
- [authUtils.js:8-11](file://src/utils/authUtils.js#L8-L11)
- [authUtils.js:28-35](file://src/utils/authUtils.js#L28-L35)
- [authUtils.js:47-48](file://src/utils/authUtils.js#L47-L48)

### Built-in Permission Workflows
The utility module also provides composite permission helpers for common workflows:
- `canTakeAttendance`: Allows admins, teachers, and developers to take attendance.
- `canManageStaffAttendance`: Restricts staff attendance management to admins and developers only.

These helpers encapsulate business rules and reduce duplication across pages.

```mermaid
flowchart TD
Start(["Start"]) --> Input["Receive email and roles"]
Input --> AttendanceCheck{"Can take attendance?"}
AttendanceCheck --> |Yes| AllowAttendance["Allow attendance actions"]
AttendanceCheck --> |No| StaffCheck{"Can manage staff attendance?"}
StaffCheck --> |Yes| AllowStaff["Allow staff attendance management"]
StaffCheck --> |No| Deny["Deny action"]
AllowAttendance --> End(["End"])
AllowStaff --> End
Deny --> End
```

**Diagram sources**
- [authUtils.js:50-57](file://src/utils/authUtils.js#L50-L57)

**Section sources**
- [authUtils.js:50-57](file://src/utils/authUtils.js#L50-L57)

### Admin Dashboard Authorization Flow
The admin layout enforces strict access control:
- Only admins (from `jmis_userauth`) and developers (from `devauth` plus hard-coded fallback) can enter the admin dashboard.
- Secretaries (from `jmis_secretaryauth`) are allowed limited access to specific paths.
- Teachers are explicitly excluded from the admin dashboard.

```mermaid
sequenceDiagram
participant Layout as "AdminLayout"
participant Utils as "authUtils.js"
participant Router as "Next Router"
Layout->>Utils : fetchAuthRoles(supabase)
Utils-->>Layout : Roles object
Layout->>Utils : isAdmin(email, adminEmails)
Layout->>Utils : isDev(email, devEmails)
Layout->>Utils : isSecretary(email, secretaryEmails)
alt Admin or Developer
Layout-->>Layout : Set authorized = true
else Secretary
Layout->>Router : Redirect to /secretary if path not allowed
else Teacher or Unknown
Layout-->>Layout : Set authorized = false
end
```

**Diagram sources**
- [admin-layout.tsx:69-85](file://app/admin-layout.tsx#L69-L85)
- [admin-layout.tsx:97-104](file://app/admin-layout.tsx#L97-L104)

**Section sources**
- [admin-layout.tsx:69-85](file://app/admin-layout.tsx#L69-L85)
- [admin-layout.tsx:97-104](file://app/admin-layout.tsx#L97-L104)

### Secretary Read-Only View
The secretary view demonstrates how to use the shared role helpers to render a read-only interface. It imports `fetchAuthRoles`, `isAdmin`, `isDev`, and `isSecretary`, then uses them to control visibility and behavior.

```mermaid
flowchart TD
Start(["Load SecretaryView"]) --> FetchRoles["Call fetchAuthRoles"]
FetchRoles --> CheckRoles["Check isAdmin, isDev, isSecretary"]
CheckRoles --> RenderView["Render read-only student/staff directory"]
RenderView --> End(["End"])
```

**Diagram sources**
- [SecretaryView.jsx:23-36](file://src/pages_components/SecretaryView.jsx#L23-L36)

**Section sources**
- [SecretaryView.jsx:23-36](file://src/pages_components/SecretaryView.jsx#L23-L36)

### Navigation Rendering Based on Roles
Navigation components adapt their menus based on the user’s role:
- Sidebar navigation computes whether the user is a teacher, admin, developer, or secretary.
- Bottom navigation renders different items depending on role flags passed from the admin layout.

```mermaid
graph TB
AdminLayout["AdminLayout"] --> SideNav["SideNav"]
AdminLayout --> BottomNav["BottomNav"]
SideNav --> RoleChecks["Compute isTeacher, isAdminUser, isDevUser, isSecretaryUser"]
BottomNav --> RoleFlags["Receive isTeacher, isAdmin, isSecretary"]
```

**Diagram sources**
- [SideNav.jsx:119-126](file://src/components/SideNav.jsx#L119-L126)
- [BottomNav.jsx:7-40](file://src/components/BottomNav.jsx#L7-L40)

**Section sources**
- [SideNav.jsx:119-126](file://src/components/SideNav.jsx#L119-L126)
- [BottomNav.jsx:7-40](file://src/components/BottomNav.jsx#L7-L40)

### Legacy Route Protection
Legacy route protection uses inline checks against `jmis_userauth` and `jmis_teacherauth`. While this approach works, new pages should prefer the shared helpers in `authUtils.js` for consistency.

```mermaid
flowchart TD
Start(["Route Guard"]) --> FetchAdmin["Fetch jmis_userauth"]
FetchAdmin --> FetchTeacher["Fetch jmis_teacherauth"]
FetchTeacher --> CheckRole{"Role matches required role?"}
CheckRole --> |Yes| Allow["Allow access"]
CheckRole --> |No| Deny["Deny access"]
Allow --> End(["End"])
Deny --> End
```

**Diagram sources**
- [ProtectedRoute.jsx:41-62](file://src/components/ProtectedRoute.jsx#L41-L62)

**Section sources**
- [ProtectedRoute.jsx:41-62](file://src/components/ProtectedRoute.jsx#L41-L62)

## Dependency Analysis
The role-based access control system has clear dependencies:
- `authUtils.js` is the central source of truth for role validation and developer overrides.
- `admin-layout.tsx` depends on `authUtils.js` for authorization decisions.
- Feature pages like `SecretaryView.jsx` depend on `authUtils.js` for role-aware rendering.
- Navigation components depend on role flags computed by the admin layout or local checks.
- Database setup scripts define the structure of role tables, particularly `jmis_secretaryauth`.

```mermaid
graph TB
AuthUtils["authUtils.js"]
AdminLayout["admin-layout.tsx"]
SecretaryView["SecretaryView.jsx"]
SideNav["SideNav.jsx"]
BottomNav["BottomNav.jsx"]
ProtectedRoute["ProtectedRoute.jsx"]
DBSetup["platform_staff_management_setup.sql"]
AdminLayout --> AuthUtils
SecretaryView --> AuthUtils
SideNav --> AuthUtils
BottomNav --> AdminLayout
ProtectedRoute --> DBSetup
DBSetup --> SecretaryView
```

**Diagram sources**
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [admin-layout.tsx:55-95](file://app/admin-layout.tsx#L55-L95)
- [SecretaryView.jsx:23-36](file://src/pages_components/SecretaryView.jsx#L23-L36)
- [SideNav.jsx:119-126](file://src/components/SideNav.jsx#L119-L126)
- [BottomNav.jsx:7-40](file://src/components/BottomNav.jsx#L7-L40)
- [ProtectedRoute.jsx:41-62](file://src/components/ProtectedRoute.jsx#L41-L62)
- [platform_staff_management_setup.sql:76-83](file://src/api/platform_staff_management_setup.sql#L76-L83)

**Section sources**
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [admin-layout.tsx:55-95](file://app/admin-layout.tsx#L55-L95)
- [SecretaryView.jsx:23-36](file://src/pages_components/SecretaryView.jsx#L23-L36)
- [SideNav.jsx:119-126](file://src/components/SideNav.jsx#L119-L126)
- [BottomNav.jsx:7-40](file://src/components/BottomNav.jsx#L7-L40)
- [ProtectedRoute.jsx:41-62](file://src/components/ProtectedRoute.jsx#L41-L62)
- [platform_staff_management_setup.sql:76-83](file://src/api/platform_staff_management_setup.sql#L76-L83)

## Performance Considerations
- Role lists are fetched in parallel using `Promise.allSettled`, which improves performance and tolerates failures gracefully.
- Email normalization is applied consistently to avoid case-sensitivity issues.
- Hard-coded developer overrides eliminate unnecessary database lookups for known developer accounts.
- Caching strategy:
  - The admin layout stores role lists in component state after fetching.
  - Pages that call `fetchAuthRoles` directly should consider caching results locally to avoid repeated network calls.
  - For high-frequency checks, memoize role lists at the page or layout level.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing secretary table:
  - The secretary table may not exist until the migration script runs. The role-fetching logic tolerates this by resolving failures to empty lists.
  - Ensure `platform_staff_management_setup.sql` has been executed to create `jmis_secretaryauth`.
- Developer access not working:
  - Verify that the developer email is present in either the hard-coded `DEV_EMAILS` list or the `devauth` table.
  - Check that `isDev` is being called with the correct role list.
- Secretary routing bypass:
  - Secretaries are redirected away from unauthorized admin paths. Confirm that the allowed paths include the intended routes.
- Legacy route protection inconsistencies:
  - Prefer using `authUtils.js` helpers instead of inline checks to ensure consistent behavior across the application.

**Section sources**
- [platform_staff_management_setup.sql:76-83](file://src/api/platform_staff_management_setup.sql#L76-L83)
- [authUtils.js:15-35](file://src/utils/authUtils.js#L15-L35)
- [admin-layout.tsx:97-104](file://app/admin-layout.tsx#L97-L104)

## Conclusion
The role-based access control system provides a robust, extensible foundation for managing permissions across admin, teacher, secretary, and developer roles. By centralizing role validation in `authUtils.js`, the application maintains consistency and reduces duplication. The hard-coded developer override ensures reliable access for development accounts, while the secretary role offers controlled read-only access. Following the recommended patterns and security considerations will help maintain a secure and scalable permission system.

[No sources needed since this section summarizes without analyzing specific files]