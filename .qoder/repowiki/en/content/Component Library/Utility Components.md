# Utility Components

<cite>
**Referenced Files in This Document**
- [ProtectedRoute.jsx](file://src/components/ProtectedRoute.jsx)
- [UnauthorizedModal.jsx](file://src/components/UnauthorizedModal.jsx)
- [AdminChat.jsx](file://src/components/AdminChat.jsx)
- [Chat.jsx](file://src/components/Chat.jsx)
- [authUtils.js](file://src/utils/authUtils.js)
- [chatApi.js](file://src/utils/chatApi.js)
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
This document explains the utility and helper components that power authentication gating, user feedback for unauthorized access, and real-time messaging between parents and school staff. It focuses on:
- ProtectedRoute: authentication flow, role-based access control (RBAC), and redirect logic
- UnauthorizedModal: user feedback patterns and modal behavior
- AdminChat and Chat: real-time messaging UX, data layer integration, message formatting, and error handling
- Security considerations, performance implications, and integration with Supabase authentication and storage

## Project Structure
The relevant files are organized under src/components and src/utils:
- Authentication and authorization UI: ProtectedRoute.jsx, UnauthorizedModal.jsx
- Messaging UI: AdminChat.jsx, Chat.jsx
- Shared utilities: authUtils.js (role helpers), chatApi.js (Supabase-backed messaging API)
- Supabase client: supabaseClient.js

```mermaid
graph TB
subgraph "UI Components"
PR["ProtectedRoute.jsx"]
UM["UnauthorizedModal.jsx"]
AC["AdminChat.jsx"]
CH["Chat.jsx"]
end
subgraph "Utilities"
AU["authUtils.js"]
CA["chatApi.js"]
end
SC["supabaseClient.js"]
PR --> SC
UM --> SC
AC --> CH
AC --> SC
CH --> CA
CA --> SC
```

**Diagram sources**
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [UnauthorizedModal.jsx:1-147](file://src/components/UnauthorizedModal.jsx#L1-L147)
- [AdminChat.jsx:1-55](file://src/components/AdminChat.jsx#L1-L55)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [supabaseClient.js](file://src/supabaseClient.js)

**Section sources**
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [UnauthorizedModal.jsx:1-147](file://src/components/UnauthorizedModal.jsx#L1-L147)
- [AdminChat.jsx:1-55](file://src/components/AdminChat.jsx#L1-L55)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [supabaseClient.js](file://src/supabaseClient.js)

## Core Components
- ProtectedRoute: Guards routes by verifying current user and roles; redirects to login or home when unauthorized.
- UnauthorizedModal: Displays a full-screen overlay explaining lack of access and offering navigation options.
- AdminChat: Admin-facing entry point that configures the shared Chat component for admin workflows.
- Chat: Reusable messaging surface supporting conversation list, thread view, reply, edit, delete, attachments, and polling for updates.
- authUtils.js: Role helpers and email-based checks for admin, teacher, secretary, developer, and attendance permissions.
- chatApi.js: Data layer for conversations and messages using Supabase tables and storage.

**Section sources**
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [UnauthorizedModal.jsx:1-147](file://src/components/UnauthorizedModal.jsx#L1-L147)
- [AdminChat.jsx:1-55](file://src/components/AdminChat.jsx#L1-L55)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)

## Architecture Overview
The system combines Next.js routing, Supabase Auth, and Supabase Storage/Database to provide secure, role-gated pages and a parent-school messaging experience.

```mermaid
sequenceDiagram
participant User as "User"
participant Next as "Next Router"
participant PR as "ProtectedRoute"
participant SB as "Supabase Auth"
participant DB as "Supabase Database"
participant UM as "UnauthorizedModal"
User->>Next : Navigate to protected route
Next->>PR : Render <ProtectedRoute allowedRoles={['admin','teacher']} />
PR->>SB : getUser()
alt No authenticated user
SB-->>PR : null
PR->>Next : router.push('/login')
else Authenticated but missing required role
PR->>DB : query jmis_userauth / jmis_teacherauth
DB-->>PR : role data
PR->>Next : router.push('/home')
else Authorized
PR-->>Next : render children
end
Note over PR,DB : If errors occur during checks, PR shows loading briefly then redirects to login
```

**Diagram sources**
- [ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)
- [supabaseClient.js](file://src/supabaseClient.js)

## Detailed Component Analysis

### ProtectedRoute: Authentication Flow, RBAC, Redirects
Responsibilities:
- Verify current user via Supabase Auth
- Fetch role membership from database tables
- Enforce allowedRoles prop (e.g., 'admin', 'teacher')
- Redirect to '/login' if not authenticated or on error
- Redirect to '/home' if authenticated but lacking required role
- Show a loading indicator while checking

Key behaviors:
- Uses Next.js router with safe fallback to window.location
- Queries both admin and teacher authorization tables
- Compares current user’s email against stored emails
- Handles network/runtime errors gracefully with delayed redirect after showing loading state

Security notes:
- Client-side check is convenient but should be complemented by server-side guards (middleware or API RLS)
- Role data comes from database; ensure Row Level Security policies restrict who can read these tables

```mermaid
flowchart TD
Start(["Render ProtectedRoute"]) --> GetUser["Get current user from Supabase Auth"]
GetUser --> HasUser{"User exists?"}
HasUser --> |No| ToLogin["Redirect to /login"]
HasUser --> |Yes| FetchRoles["Fetch admin & teacher roles from DB"]
FetchRoles --> CheckRole{"Has required role?"}
CheckRole --> |No| ToHome["Redirect to /home"]
CheckRole --> |Yes| Allow["Render children"]
GetUser --> |Error| DelayLogin["Show loading briefly then redirect to /login"]
```

**Diagram sources**
- [ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)

Usage example pattern:
- Wrap protected page content with <ProtectedRoute allowedRoles={['admin']}>...</ProtectedRoute>
- For teacher-only pages, set allowedRoles={['teacher']}

Error handling:
- Errors during role checks trigger a short delay before redirecting to login to allow users to see the loading indicator

Integration points:
- Supabase Auth via supabaseClient.js
- Database tables: jmis_userauth, jmis_teacherauth

**Section sources**
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)

### UnauthorizedModal: User Feedback and Navigation
Responsibilities:
- Display an overlay informing users they cannot access the admin panel
- Provide buttons to return home or sign out and go to login
- Optionally link to a Staff Portal URL configured via environment variable

Behavior:
- Safe Next.js router usage with fallback to window.location
- Calls supabase.auth.signOut() before navigating to login
- Renders contextual copy based on NEXT_PUBLIC_STAFF_PORTAL_URL

Accessibility and UX:
- Full-screen overlay with high z-index
- Clear call-to-action buttons with hover states
- Descriptive heading and paragraph text

```mermaid
flowchart TD
Show(["Render UnauthorizedModal"]) --> Actions["User clicks action"]
Actions --> Home{"Return Home?"}
Home --> |Yes| GoHome["Navigate to '/'"]
Actions --> Login{"Login?"}
Login --> |Yes| SignOut["Call supabase.auth.signOut()"]
SignOut --> GoLogin["Navigate to '/login'"]
```

**Diagram sources**
- [UnauthorizedModal.jsx:17-35](file://src/components/UnauthorizedModal.jsx#L17-L35)

Environment configuration:
- NEXT_PUBLIC_STAFF_PORTAL_URL controls whether a “Staff Portal” link is shown

**Section sources**
- [UnauthorizedModal.jsx:1-147](file://src/components/UnauthorizedModal.jsx#L1-L147)

### AdminChat: Admin Entry Point for Messaging
Responsibilities:
- Resolve current admin email from Supabase Auth
- Configure me identity as school side
- Provide listFilter to show all conversations
- Load contacts (students) and map them into the shared Chat interface

Data mapping:
- loadContacts queries students and returns objects compatible with openConversation fields
- getPeer formats how each conversation appears in the list

```mermaid
sequenceDiagram
participant Admin as "AdminChat"
participant SB as "Supabase Auth"
participant DB as "Supabase Database"
participant Chat as "Chat"
Admin->>SB : getUser()
SB-->>Admin : { user }
Admin->>DB : select students (limit 1000)
DB-->>Admin : student list
Admin->>Chat : pass me, listFilter, loadContacts, getPeer
```

**Diagram sources**
- [AdminChat.jsx:17-41](file://src/components/AdminChat.jsx#L17-L41)

**Section sources**
- [AdminChat.jsx:1-55](file://src/components/AdminChat.jsx#L1-L55)

### Chat: Real-Time Messaging Surface
Responsibilities:
- Conversation list with search
- Thread view with message rendering, quoting, editing, deleting
- Attachment upload and preview
- Reply-to support
- Polling for new messages and updated conversation list

State management:
- Local React state for conversations, active thread, messages, composer input, pending uploads, picker modal
- Refs for scroll position and file input
- Memoization for derived lists and computed values

Real-time behavior:
- Polls conversation list every 10 seconds
- Polls messages every 5 seconds per active thread
- Auto-scrolls to bottom on new messages

Message formatting:
- Time labels and day separators (“Today”, “Yesterday”, formatted date)
- Quoted replies rendered inline
- Attachments displayed as images or file links with size hints
- Deleted messages shown with placeholder text

Error handling:
- Toast notifications for failures (open conversation, send, edit, delete, copy)
- Graceful empty states and loading indicators

```mermaid
sequenceDiagram
participant UI as "Chat UI"
participant API as "chatApi.js"
participant SB as "Supabase"
UI->>API : listConversations(filter)
API->>SB : SELECT conversations
SB-->>API : conversations[]
API-->>UI : conversations[]
UI->>API : getMessages(conversationId)
API->>SB : SELECT messages
SB-->>API : messages[]
API-->>UI : messages[]
UI->>API : sendMessage({conversationId, me, body, attachment, replyToId})
API->>SB : INSERT message + UPDATE conversation.updated_at
SB-->>API : inserted message
API-->>UI : message
UI->>API : uploadAttachment(conversationId, file)
API->>SB : Storage upload + getPublicUrl
SB-->>API : {url, name, mime, size}
API-->>UI : attachment metadata
```

**Diagram sources**
- [Chat.jsx:50-118](file://src/components/Chat.jsx#L50-L118)
- [chatApi.js:29-97](file://src/utils/chatApi.js#L29-L97)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)

Implementation examples and usage patterns:
- Parent portal: inject me={side:'student', key, name}, loadContacts for parents, filter by studentId
- Teacher portal: inject me={side:'school', key, name}, loadContacts for teachers, filter by teacherStaffId
- Admin dashboard: use AdminChat which sets adminAll filter and maps students as contacts

Security considerations:
- Ensure Supabase RLS policies restrict who can read/write conversations and messages
- Validate attachment types and sizes on the client and server
- Sanitize and escape user-generated content before rendering

Performance considerations:
- Polling intervals (5s messages, 10s conversations) balance freshness vs. bandwidth
- Limit message fetches to last 500 per thread
- Debounce or throttle search/filter if needed for large contact lists

**Section sources**
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)

### Role Helpers: authUtils.js
Purpose:
- Centralize role checks and email normalization
- Provide functions for isAdmin, isTeacher, isSecretary, isDev, canTakeAttendance, canManageStaffAttendance
- Fetch role lists concurrently and merge built-in developer emails

Key design:
- Uses Promise.allSettled to tolerate missing tables (e.g., secretary table may not exist yet)
- Normalizes emails to lowercase for case-insensitive comparisons

```mermaid
flowchart TD
Fetch["fetchAuthRoles(supabase)"] --> Tables["Query admin, teacher, dev, secretary tables"]
Tables --> Normalize["Normalize emails to lowercase"]
Normalize --> MergeDev["Merge built-in DEV_EMAILS"]
MergeDev --> Roles["Return {adminEmails, teacherEmails, secretaryEmails, devEmails}"]
```

**Diagram sources**
- [authUtils.js:15-35](file://src/utils/authUtils.js#L15-L35)

**Section sources**
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

## Dependency Analysis
Component relationships and external dependencies:

```mermaid
graph LR
PR["ProtectedRoute.jsx"] --> SC["supabaseClient.js"]
UM["UnauthorizedModal.jsx"] --> SC
AC["AdminChat.jsx"] --> CH["Chat.jsx"]
AC --> SC
CH --> CA["chatApi.js"]
CA --> SC
```

Coupling and cohesion:
- ProtectedRoute depends only on Supabase Auth and Next router; low coupling to other UI components
- UnauthorizedModal is self-contained and integrates with Supabase Auth for sign-out
- AdminChat composes Chat with specific props; minimal coupling beyond Chat contract
- Chat encapsulates messaging UX and delegates persistence to chatApi.js
- chatApi.js centralizes Supabase operations, improving cohesion and testability

Potential circular dependencies:
- None detected among the listed modules

External integrations:
- Supabase Auth for user sessions
- Supabase Database for roles and messaging data
- Supabase Storage for attachments

**Diagram sources**
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [UnauthorizedModal.jsx:1-147](file://src/components/UnauthorizedModal.jsx#L1-L147)
- [AdminChat.jsx:1-55](file://src/components/AdminChat.jsx#L1-L55)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)
- [supabaseClient.js](file://src/supabaseClient.js)

**Section sources**
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [UnauthorizedModal.jsx:1-147](file://src/components/UnauthorizedModal.jsx#L1-L147)
- [AdminChat.jsx:1-55](file://src/components/AdminChat.jsx#L1-L55)
- [Chat.jsx:1-328](file://src/components/Chat.jsx#L1-L328)
- [chatApi.js:1-153](file://src/utils/chatApi.js#L1-L153)

## Performance Considerations
- ProtectedRoute performs two database queries for roles; consider caching results or using middleware for server-side checks to reduce client round-trips
- Chat polls messages every 5 seconds and conversations every 10 seconds; adjust intervals based on expected traffic and server capacity
- Message fetch limit is 500; paginate further back if needed
- Attachment upload uses Supabase Storage; enforce 2 MB limit on client and server to avoid large payloads
- Use React.memo or useMemo where appropriate to avoid unnecessary re-renders in large conversation lists

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Route does not redirect to login:
  - Verify Supabase Auth session exists and getUser resolves correctly
  - Check console for errors during role fetching
- UnauthorizedModal does not sign out:
  - Ensure supabaseClient.js is properly initialized
  - Confirm NEXT_PUBLIC_STAFF_PORTAL_URL is set if you expect the Staff Portal link
- Messages not appearing:
  - Confirm chatApi.js endpoints are reachable and RLS policies allow reads/writes
  - Check browser console for toast errors and network failures
- Attachments fail to upload:
  - Verify file size is within 2 MB
  - Ensure Supabase Storage bucket “passport” exists and has correct policies

Operational tips:
- Add logging around Supabase calls in chatApi.js to diagnose failures
- Test ProtectedRoute with different roles to validate redirect paths
- Validate environment variables for Supabase project URL and keys

**Section sources**
- [ProtectedRoute.jsx:75-88](file://src/components/ProtectedRoute.jsx#L75-L88)
- [UnauthorizedModal.jsx:26-35](file://src/components/UnauthorizedModal.jsx#L26-L35)
- [Chat.jsx:108-139](file://src/components/Chat.jsx#L108-L139)
- [chatApi.js:116-127](file://src/utils/chatApi.js#L116-L127)

## Conclusion
These utility components provide a cohesive foundation for secure navigation and real-time messaging:
- ProtectedRoute enforces role-based access at the route level
- UnauthorizedModal offers clear user feedback and safe navigation
- AdminChat and Chat deliver a robust messaging experience with attachments, replies, edits, and deletions
- authUtils.js centralizes role checks for consistent permission logic across the app
- chatApi.js abstracts Supabase interactions for reliability and maintainability

For production readiness:
- Strengthen security with server-side guards and strict RLS policies
- Optimize polling intervals and consider WebSockets for true real-time updates
- Expand tests around role checks, message flows, and error paths

[No sources needed since this section summarizes without analyzing specific files]