# Authentication Flow and Login Process

<cite>
**Referenced Files in This Document**
- [app/login/page.tsx](file://app/login/page.tsx)
- [src/pages_components/Login.jsx](file://src/pages_components/Login.jsx)
- [src/supabaseClient.js](file://src/supabaseClient.js)
- [src/utils/authUtils.js](file://src/utils/authUtils.js)
- [middleware.ts](file://middleware.ts)
- [src/components/ProtectedRoute.jsx](file://src/components/ProtectedRoute.jsx)
- [src/components/Navbar.jsx](file://src/components/Navbar.jsx)
- [src/components/UnauthorizedModal.jsx](file://src/components/UnauthorizedModal.jsx)
- [src/pages_components/SuccesLogin.jsx](file://src/pages_components/SuccesLogin.jsx)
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
This document explains the complete authentication lifecycle for the application, from the login page to role resolution and protected route access. It covers how credentials are validated via Supabase Auth, how sessions are established and observed, how roles are resolved against database tables, and how navigation is controlled based on user roles. It also provides guidance for implementing custom login handlers, handling errors, and managing session state across the app.

## Project Structure
The authentication flow spans a few key areas:
- Login UI and Supabase Auth integration
- Role resolution utilities
- Protected route enforcement (client-side and middleware)
- Session management and sign-out flows

```mermaid
graph TB
A["Login Page<br/>app/login/page.tsx"] --> B["Auth UI & Listener<br/>src/pages_components/Login.jsx"]
B --> C["Supabase Client<br/>src/supabaseClient.js"]
B --> D["Role Resolution<br/>src/utils/authUtils.js"]
C --> E["Supabase Auth Service"]
D --> F["User Tables<br/>jmis_userauth / jmis_teacherauth / devauth / jmis_secretaryauth"]
G["Protected Route<br/>src/components/ProtectedRoute.jsx"] --> H["App Pages"]
I["Middleware<br/>middleware.ts"] --> H
J["Navbar Sign Out<br/>src/components/Navbar.jsx"] --> C
K["Unauthorized Modal<br/>src/components/UnauthorizedModal.jsx"] --> C
```

**Diagram sources**
- [app/login/page.tsx:1-8](file://app/login/page.tsx#L1-L8)
- [src/pages_components/Login.jsx:1-102](file://src/pages_components/Login.jsx#L1-L102)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/utils/authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [src/components/ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)
- [src/components/Navbar.jsx:1-153](file://src/components/Navbar.jsx#L1-L153)
- [src/components/UnauthorizedModal.jsx:1-53](file://src/components/UnauthorizedModal.jsx#L1-L53)

**Section sources**
- [app/login/page.tsx:1-8](file://app/login/page.tsx#L1-L8)
- [src/pages_components/Login.jsx:1-102](file://src/pages_components/Login.jsx#L1-L102)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/utils/authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)
- [src/components/ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [src/components/Navbar.jsx:1-153](file://src/components/Navbar.jsx#L1-L153)
- [src/components/UnauthorizedModal.jsx:1-53](file://src/components/UnauthorizedModal.jsx#L1-L53)

## Core Components
- Login page wrapper renders the actual login component.
- Login component integrates with Supabase Auth UI and listens for auth state changes to enforce role-based redirection.
- Supabase client initializes the connection using environment variables.
- Role utilities fetch and normalize roles from multiple tables and provide helper checks.
- ProtectedRoute enforces authentication and role checks before rendering protected pages.
- Middleware lists protected routes and can be extended to enforce server-side checks.
- Navbar and UnauthorizedModal handle sign-out and unauthorized scenarios.

**Section sources**
- [app/login/page.tsx:1-8](file://app/login/page.tsx#L1-L8)
- [src/pages_components/Login.jsx:1-102](file://src/pages_components/Login.jsx#L1-L102)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/utils/authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [src/components/ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)
- [src/components/Navbar.jsx:1-153](file://src/components/Navbar.jsx#L1-L153)
- [src/components/UnauthorizedModal.jsx:1-53](file://src/components/UnauthorizedModal.jsx#L1-L53)

## Architecture Overview
The authentication architecture combines client-side Supabase Auth with role-based authorization:

```mermaid
sequenceDiagram
participant U as "User"
participant L as "Login Page<br/>src/pages_components/Login.jsx"
participant S as "Supabase Client<br/>src/supabaseClient.js"
participant SA as "Supabase Auth"
participant R as "Role Utils<br/>src/utils/authUtils.js"
participant P as "ProtectedRoute<br/>src/components/ProtectedRoute.jsx"
participant M as "Middleware<br/>middleware.ts"
U->>L : Open login page
L->>SA : Authenticate via Auth UI (e.g., Google)
SA-->>L : onAuthStateChange("SIGNED_IN", session)
L->>R : fetchAuthRoles(supabase)
R-->>L : {adminEmails, teacherEmails, secretaryEmails, devEmails}
L->>L : Resolve role and redirect (/home or /secretary)
Note over L,M : Protected routes enforced by middleware and/or ProtectedRoute
U->>P : Navigate to protected route
P->>SA : getUser()
SA-->>P : current user or null
P->>P : Check roles and allow/deny access
M-->>U : Allow or block request at server level (placeholder)
```

**Diagram sources**
- [src/pages_components/Login.jsx:34-78](file://src/pages_components/Login.jsx#L34-L78)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/utils/authUtils.js:15-36](file://src/utils/authUtils.js#L15-L36)
- [src/components/ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)
- [middleware.ts:4-26](file://middleware.ts#L4-L26)

## Detailed Component Analysis

### Login Page Wrapper
- Renders the actual login component.
- Acts as a thin Next.js App Router entry point.

**Section sources**
- [app/login/page.tsx:1-8](file://app/login/page.tsx#L1-L8)

### Login Component and Auth State Handling
- Uses Supabase Auth UI to authenticate users (e.g., Google provider).
- Subscribes to auth state changes; on sign-in:
  - Extracts email from session metadata.
  - Fetches roles from multiple tables concurrently.
  - Determines allowed destinations:
    - Admin or developer emails -> redirect to home.
    - Secretary emails -> redirect to secretary.
    - Others -> sign out and show error toast.
- Cleans up subscription on unmount.

```mermaid
flowchart TD
Start(["onAuthStateChange('SIGNED_IN')"]) --> GetEmail["Extract email from session.user"]
GetEmail --> FetchRoles["fetchAuthRoles(supabase)"]
FetchRoles --> Decide{"Allowed?"}
Decide --> |Admin/Dev| GoHome["Redirect to /home"]
Decide --> |Secretary| GoSec["Redirect to /secretary"]
Decide --> |Other| SignOut["Sign out user"]
SignOut --> Toast["Show error toast"]
GoHome --> End(["Done"])
GoSec --> End
Toast --> End
```

**Diagram sources**
- [src/pages_components/Login.jsx:34-78](file://src/pages_components/Login.jsx#L34-L78)

**Section sources**
- [src/pages_components/Login.jsx:1-102](file://src/pages_components/Login.jsx#L1-L102)

### Supabase Client Initialization
- Creates a Supabase client using environment variables for URL and anon key.
- Used throughout the app for auth and data operations.

**Section sources**
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)

### Role Resolution Utilities
- Concurrently queries role tables:
  - jmis_userauth (admins)
  - jmis_teacherauth (teachers)
  - devauth (developers)
  - jmis_secretaryauth (secretaries, optional table)
- Normalizes emails and merges built-in developer fallbacks.
- Provides helper functions: isAdmin, isTeacher, isSecretary, isDev, and others.

```mermaid
classDiagram
class AuthUtils {
+DEV_EMAILS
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
- [src/utils/authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

**Section sources**
- [src/utils/authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

### Protected Route Enforcement
- Checks if a user exists via Supabase Auth.
- If no user, redirects to login.
- Optionally validates roles against expected sets.
- Shows a loading indicator while verifying credentials.

```mermaid
sequenceDiagram
participant U as "User"
participant PR as "ProtectedRoute"
participant SA as "Supabase Auth"
U->>PR : Render protected page
PR->>SA : getUser()
alt No user
SA-->>PR : null
PR->>U : Redirect to /login
else User exists
SA-->>PR : user object
PR->>PR : Validate roles
alt Authorized
PR-->>U : Render children
else Not authorized
PR->>U : Redirect to /home or /login
end
end
```

**Diagram sources**
- [src/components/ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)

**Section sources**
- [src/components/ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)

### Middleware (Server-Side Protection Placeholder)
- Declares protected routes list.
- Logs access to protected routes.
- Currently returns next() without enforcing auth; can be extended to verify sessions server-side.

**Section sources**
- [middleware.ts:1-40](file://middleware.ts#L1-L40)

### Sign-Out and Navigation
- Navbar and other components call signOut and navigate back to login.
- Unauthorized modal signs out and redirects to login when needed.

**Section sources**
- [src/components/Navbar.jsx:37-45](file://src/components/Navbar.jsx#L37-L45)
- [src/components/UnauthorizedModal.jsx:26-35](file://src/components/UnauthorizedModal.jsx#L26-L35)

### Success Login Example
- Demonstrates fetching current user and checking admin authorization.
- Provides sign-out functionality and re-authentication flow.

**Section sources**
- [src/pages_components/SuccesLogin.jsx:20-35](file://src/pages_components/SuccesLogin.jsx#L20-L35)
- [src/pages_components/SuccesLogin.jsx:39-52](file://src/pages_components/SuccesLogin.jsx#L39-L52)

## Dependency Analysis
Key dependencies and relationships:
- Login component depends on Supabase client and role utilities.
- Role utilities depend on multiple Supabase tables.
- ProtectedRoute depends on Supabase Auth and router.
- Middleware defines protected routes but does not yet enforce auth server-side.
- Navbar and UnauthorizedModal depend on Supabase Auth for sign-out.

```mermaid
graph LR
Login["Login.jsx"] --> Supabase["supabaseClient.js"]
Login --> Roles["authUtils.js"]
ProtectedRoute["ProtectedRoute.jsx"] --> Supabase
Navbar["Navbar.jsx"] --> Supabase
Unauthorized["UnauthorizedModal.jsx"] --> Supabase
Middleware["middleware.ts"] --> Routes["Protected Routes List"]
```

**Diagram sources**
- [src/pages_components/Login.jsx:1-102](file://src/pages_components/Login.jsx#L1-L102)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/utils/authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [src/components/ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [src/components/Navbar.jsx:1-153](file://src/components/Navbar.jsx#L1-L153)
- [src/components/UnauthorizedModal.jsx:1-53](file://src/components/UnauthorizedModal.jsx#L1-L53)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)

**Section sources**
- [src/pages_components/Login.jsx:1-102](file://src/pages_components/Login.jsx#L1-L102)
- [src/supabaseClient.js:1-7](file://src/supabaseClient.js#L1-L7)
- [src/utils/authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [src/components/ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [src/components/Navbar.jsx:1-153](file://src/components/Navbar.jsx#L1-L153)
- [src/components/UnauthorizedModal.jsx:1-53](file://src/components/UnauthorizedModal.jsx#L1-L53)
- [middleware.ts:1-40](file://middleware.ts#L1-L40)

## Performance Considerations
- Role resolution uses concurrent queries via Promise.allSettled to minimize latency and tolerate missing tables gracefully.
- Avoid redundant role fetches by caching results in memory where appropriate (e.g., per session).
- Use client-side ProtectedRoute to prevent unnecessary network calls for unauthorized users.
- Keep middleware lightweight; move heavy checks to server-side API routes if needed.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and patterns:
- Session expiration:
  - Supabase handles token refresh automatically; ensure your app remains mounted so listeners can react to state changes.
  - If a session expires mid-session, ProtectedRoute will detect no user and redirect to login.
- Token refresh failures:
  - Network errors during role fetch or auth calls should be caught and surfaced to the user (e.g., toast messages).
  - The login component already shows an error toast when role verification fails after sign-in.
- Error handling patterns:
  - Centralize error handling around auth calls and role checks.
  - Provide clear user feedback and safe fallbacks (e.g., sign out and redirect to login).
- Unauthorized access:
  - UnauthorizedModal signs out and redirects to login when necessary.
  - ProtectedRoute ensures only authorized users can render protected content.

**Section sources**
- [src/pages_components/Login.jsx:55-67](file://src/pages_components/Login.jsx#L55-L67)
- [src/components/ProtectedRoute.jsx:75-85](file://src/components/ProtectedRoute.jsx#L75-L85)
- [src/components/UnauthorizedModal.jsx:26-35](file://src/components/UnauthorizedModal.jsx#L26-L35)

## Conclusion
The application implements a robust, role-based authentication flow using Supabase Auth. Users authenticate via the login page, roles are resolved from multiple tables, and protected routes enforce access control both client-side and via middleware placeholders. Session state is managed through Supabase’s auth listener, and sign-out flows are consistently implemented across components. For production hardening, consider extending middleware to enforce server-side session validation and adding centralized error handling for auth-related network failures.

[No sources needed since this section summarizes without analyzing specific files]