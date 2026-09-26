# Layout Components

<cite>
**Referenced Files in This Document**   
- [Navbar.jsx](file://src/components/Navbar.jsx)
- [NavbarWeb.jsx](file://src/components/NavbarWeb.jsx)
- [Footer.jsx](file://src/components/Footer.jsx)
- [SideNav.jsx](file://src/components/SideNav.jsx)
- [BottomNav.jsx](file://src/components/BottomNav.jsx)
- [admin-layout.tsx](file://app/admin-layout.tsx)
- [NavbarWeb.css](file://src/styles/NavbarWeb.css)
- [authUtils.js](file://src/utils/authUtils.js)
- [theme.js](file://src/utils/theme.js)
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
This document explains the layout and navigation components used across the application: Navbar, NavbarWeb, Footer, SideNav, and BottomNav. It covers responsive behavior, menu structure, authentication integration, role-based visibility, collapsible functionality, mobile-optimized navigation patterns, usage examples, prop configurations, styling customization, accessibility considerations, and cross-browser compatibility notes.

## Project Structure
The layout system is composed of:
- Public-facing top navigation (NavbarWeb) with a result-checking modal
- Admin portal top navigation (Navbar) for authenticated users
- A persistent left sidebar (SideNav) with collapsible sections and role-based menu items
- A bottom tab bar (BottomNav) optimized for mobile
- A shared page shell (AdminLayout) that composes SideNav and BottomNav based on device size and user roles
- A simple website footer (Footer)

```mermaid
graph TB
subgraph "Public Pages"
NW["NavbarWeb.jsx"]
F["Footer.jsx"]
end
subgraph "Admin Portal"
N["Navbar.jsx"]
S["SideNav.jsx"]
B["BottomNav.jsx"]
AL["admin-layout.tsx"]
end
NW --> F
AL --> S
AL --> B
N --> AL
```

**Diagram sources**
- [NavbarWeb.jsx:1-506](file://src/components/NavbarWeb.jsx#L1-L506)
- [Footer.jsx:1-55](file://src/components/Footer.jsx#L1-L55)
- [Navbar.jsx:1-153](file://src/components/Navbar.jsx#L1-L153)
- [SideNav.jsx:1-530](file://src/components/SideNav.jsx#L1-L530)
- [BottomNav.jsx:1-133](file://src/components/BottomNav.jsx#L1-L133)
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)

**Section sources**
- [NavbarWeb.jsx:1-506](file://src/components/NavbarWeb.jsx#L1-L506)
- [Footer.jsx:1-55](file://src/components/Footer.jsx#L1-L55)
- [Navbar.jsx:1-153](file://src/components/Navbar.jsx#L1-L153)
- [SideNav.jsx:1-530](file://src/components/SideNav.jsx#L1-L530)
- [BottomNav.jsx:1-133](file://src/components/BottomNav.jsx#L1-L133)
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)

## Core Components
- NavbarComponent (authenticated top nav): Bootstrap-based responsive navbar with an offcanvas menu, conditional links based on Supabase auth state, and sign-out flow.
- NavbarWeb (public top nav): Branding, section scrolling, external action buttons, and a modal to verify student results using Supabase.
- Footer: Simple branded footer with contact links and dynamic year.
- SideNav: Collapsible admin sidebar with role-based menu hierarchy, theme toggle, and sign-out.
- BottomNav: Mobile-only bottom tabs with role-aware item set and sign-out.
- AdminLayout: Page shell that composes SideNav and BottomNav, enforces authorization, and adapts layout to screen size.

**Section sources**
- [Navbar.jsx:17-143](file://src/components/Navbar.jsx#L17-L143)
- [NavbarWeb.jsx:19-506](file://src/components/NavbarWeb.jsx#L19-L506)
- [Footer.jsx:7-52](file://src/components/Footer.jsx#L7-L52)
- [SideNav.jsx:71-529](file://src/components/SideNav.jsx#L71-L529)
- [BottomNav.jsx:7-133](file://src/components/BottomNav.jsx#L7-L133)
- [admin-layout.tsx:26-163](file://app/admin-layout.tsx#L26-L163)

## Architecture Overview
The layout architecture separates public and admin experiences:
- Public pages use NavbarWeb and Footer.
- Admin pages are wrapped by AdminLayout, which renders SideNav on desktop and BottomNav on mobile.
- Authentication and roles are resolved via Supabase and shared utilities.

```mermaid
sequenceDiagram
participant User as "User"
participant AL as "AdminLayout"
participant SN as "SideNav"
participant BN as "BottomNav"
participant SB as "Supabase Auth"
participant AU as "authUtils"
User->>AL : Load admin route
AL->>SB : getUser()
AL->>AU : fetchAuthRoles(supabase)
AU-->>AL : {adminEmails, teacherEmails, secretaryEmails, devEmails}
AL->>AL : Compute isAdmin/isTeacher/isSecretary
alt Desktop
AL->>SN : Render Sidebar (collapsed state managed)
else Mobile
AL->>BN : Render Bottom Tabs
end
SN->>SB : signOut()
BN->>SB : signOut()
```

**Diagram sources**
- [admin-layout.tsx:55-95](file://app/admin-layout.tsx#L55-L95)
- [authUtils.js:15-36](file://src/utils/authUtils.js#L15-L36)
- [SideNav.jsx:96-104](file://src/components/SideNav.jsx#L96-L104)
- [BottomNav.jsx:54-62](file://src/components/BottomNav.jsx#L54-L62)

## Detailed Component Analysis

### NavbarComponent (Authenticated Top Navigation)
Responsibilities:
- Responsive Bootstrap Navbar with offcanvas menu
- Conditional menu items based on current user’s email presence in jmis_userauth
- Sign-out flow integrating Supabase and Next router

Key behaviors:
- Fetches current user from Supabase and userauth records on mount
- Renders restricted links only when the logged-in email matches an authorized record
- Uses safe router initialization with fallback to window.location

Usage example:
- Import and render NavbarComponent inside an authenticated layout or page wrapper.
- No additional props required; it reads auth state internally.

Prop configuration:
- None exposed; internal state manages user and menu visibility.

Styling customization:
- Uses Bootstrap classes and inline styles for logo sizing and spacing.
- Override via CSS if needed.

Accessibility:
- Offcanvas uses aria attributes for accessibility.
- Button has accessible label.

Cross-browser compatibility:
- Relies on Bootstrap and standard DOM APIs.

**Section sources**
- [Navbar.jsx:17-143](file://src/components/Navbar.jsx#L17-L143)

### NavbarWeb (Public Top Navigation)
Responsibilities:
- Public branding and navigation links with smooth scrolling to page sections
- External action buttons (Payments, Admin, CBT Exam)
- Result verification modal that validates student name and PIN against Supabase tables and navigates to result view

Key behaviors:
- Loads students list and settings to control modal availability
- Validates credentials against live and archived result tables
- Stores result data in localStorage to avoid URL length issues
- Navigates using Next router with query parameters

Usage example:
- Place NavbarWeb at the top of public pages.
- Ensure target sections exist with matching IDs for smooth scrolling.

Prop configuration:
- None exposed; all logic is internal.

Styling customization:
- Custom styles defined in NavbarWeb.css (gradient background, hover effects, button styles).
- Media queries adjust layout for mobile.

Accessibility:
- Modal includes close controls and labels.
- Form inputs have labels and validation messages.

Cross-browser compatibility:
- Uses Bootstrap and standard web APIs.

**Section sources**
- [NavbarWeb.jsx:19-506](file://src/components/NavbarWeb.jsx#L19-L506)
- [NavbarWeb.css:1-92](file://src/styles/NavbarWeb.css#L1-L92)

### Footer
Responsibilities:
- Displays brand credit, contact links, and dynamic copyright year

Key behaviors:
- Computes current year dynamically
- Provides tel and external links styled inline

Usage example:
- Render Footer at the bottom of public pages.

Prop configuration:
- None exposed.

Styling customization:
- Inline styles define colors, spacing, and typography.
- Replace or extend with CSS modules or Tailwind if desired.

Accessibility:
- Links are semantic anchors.

Cross-browser compatibility:
- Standard HTML/CSS.

**Section sources**
- [Footer.jsx:7-52](file://src/components/Footer.jsx#L7-L52)

### SideNav (Collapsible Admin Sidebar)
Responsibilities:
- Persistent left sidebar with collapsible width
- Role-based menu hierarchy (admin, teacher, secretary, developer)
- Theme toggle (light/dark) and sign-out
- Active link highlighting based on current route

Key behaviors:
- Fetches multiple auth tables in parallel and tolerates missing tables
- Computes roles: isTeacher, isAdminUser, isDevUser, isSecretaryUser
- Shows different menus depending on role
- Provides loading indicator while verifying credentials
- Integrates with theme utilities to toggle dark/light mode

Menu hierarchy highlights:
- Secretary-only view: read-only dashboard and attendance view
- General staff: attendance, people & enquiries, messages
- Non-teacher roles: payments, student management, fees, receipts, full records
- Records: class and other payment records visible to all
- Academics: CBT questions, results, lesson plans
- Administration (admin/dev only): staff attendance, data tools, audit logs, ID cards
- Settings (non-teacher)
- Optional portals via environment variables

Usage example:
- Render SideNav inside AdminLayout; collapsed state is controlled by parent.

Prop configuration:
- collapsed: boolean
- setCollapsed: function to update collapse state

Styling customization:
- Uses CSS custom properties for theming (--snav-bg, --snav-fg, etc.)
- Icon set from react-icons/ri

Accessibility:
- Toggle button has aria-label and title
- Section titles hidden when collapsed via aria-hidden
- Loading spinner has visually-hidden text

Cross-browser compatibility:
- Uses Flexbox and CSS custom properties; modern browsers supported.

```mermaid
flowchart TD
Start(["Initialize SideNav"]) --> FetchRoles["Fetch auth roles<br/>jmis_userauth, jmis_teacherauth,<br/>devauth, jmis_secretaryauth"]
FetchRoles --> ComputeRoles{"Compute roles:<br/>isTeacher, isAdmin, isDev, isSecretary"}
ComputeRoles --> ShowLoading{"Loading?"}
ShowLoading --> |Yes| Spinner["Show spinner"]
ShowLoading --> |No| RenderMenu["Render menu based on role"]
RenderMenu --> MenuSecretary{"Secretary?"}
MenuSecretary --> |Yes| SecMenu["Show read-only view + Attendance"]
MenuSecretary --> |No| MainMenu["Show Main, People, Students & Payments,<br/>Records, Academics, Admin, Settings"]
SecMenu --> End(["Ready"])
MainMenu --> End
```

**Diagram sources**
- [SideNav.jsx:106-159](file://src/components/SideNav.jsx#L106-L159)
- [SideNav.jsx:161-183](file://src/components/SideNav.jsx#L161-L183)
- [SideNav.jsx:337-431](file://src/components/SideNav.jsx#L337-L431)

**Section sources**
- [SideNav.jsx:71-529](file://src/components/SideNav.jsx#L71-L529)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [theme.js:1-54](file://src/utils/theme.js#L1-L54)

### BottomNav (Mobile-Optimized Navigation)
Responsibilities:
- Fixed bottom navigation bar for mobile devices
- Role-aware item set mirroring key admin features
- Sign-out action

Key behaviors:
- Builds menu items based on isTeacher, isAdmin, isSecretary flags
- Highlights active item using current pathname
- Uses Next router with fallback to window.location

Usage example:
- Render BottomNav inside AdminLayout when isMobile is true.

Prop configuration:
- isTeacher: boolean
- isAdmin: boolean
- isSecretary: boolean

Styling customization:
- Inline styles define fixed positioning, colors, and icon sizes.
- Can be refactored into CSS modules or Tailwind for consistency.

Accessibility:
- Buttons include icons and labels; consider adding aria-labels per item.

Cross-browser compatibility:
- Uses Flexbox and standard DOM APIs.

**Section sources**
- [BottomNav.jsx:7-133](file://src/components/BottomNav.jsx#L7-L133)

### AdminLayout (Page Shell)
Responsibilities:
- Composes SideNav and BottomNav based on device size
- Enforces authorization for admin routes
- Handles secretary path restrictions
- Manages loading states and unauthorized access

Key behaviors:
- Detects mobile viewport using matchMedia
- Resolves roles via fetchAuthRoles and helper functions
- Redirects secretaries away from non-allowed paths
- Renders UnauthorizedModal when not authorized

Usage example:
- Wrap admin routes with AdminLayout to get consistent layout and protection.

Prop configuration:
- children: React node to render within the layout

Responsive behavior:
- On desktop: shows SideNav and reserves space for content
- On mobile: hides SideNav and shows BottomNav

Accessibility:
- Loading spinner includes visually-hidden text
- Unauthorized modal provides clear feedback

Cross-browser compatibility:
- Uses matchMedia with Safari < 14 fallback

```mermaid
classDiagram
class AdminLayout {
+state collapsed
+state user
+state userAuth
+state teacherAuth
+state loading
+state isAuthorized
+state isTeacher
+state isAdminUser
+state isSecretaryUser
+state isMobile
+render(children)
}
class SideNav {
+prop collapsed
+prop setCollapsed
}
class BottomNav {
+prop isTeacher
+prop isAdmin
+prop isSecretary
}
AdminLayout --> SideNav : "renders on desktop"
AdminLayout --> BottomNav : "renders on mobile"
```

**Diagram sources**
- [admin-layout.tsx:26-163](file://app/admin-layout.tsx#L26-L163)
- [SideNav.jsx:71-529](file://src/components/SideNav.jsx#L71-L529)
- [BottomNav.jsx:7-133](file://src/components/BottomNav.jsx#L7-L133)

**Section sources**
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)

## Dependency Analysis
Components depend on:
- Supabase client for authentication and data fetching
- Next router/navigation for routing
- Shared utilities for roles and theme management
- Bootstrap for UI primitives

```mermaid
graph LR
NW["NavbarWeb.jsx"] --> SUP["supabaseClient"]
N["Navbar.jsx"] --> SUP
S["SideNav.jsx"] --> SUP
B["BottomNav.jsx"] --> SUP
AL["admin-layout.tsx"] --> SUP
S --> AU["authUtils.js"]
AL --> AU
S --> TH["theme.js"]
```

**Diagram sources**
- [NavbarWeb.jsx:1-20](file://src/components/NavbarWeb.jsx#L1-L20)
- [Navbar.jsx:1-14](file://src/components/Navbar.jsx#L1-L14)
- [SideNav.jsx:1-39](file://src/components/SideNav.jsx#L1-L39)
- [BottomNav.jsx:1-5](file://src/components/BottomNav.jsx#L1-L5)
- [admin-layout.tsx:1-10](file://app/admin-layout.tsx#L1-L10)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [theme.js:1-54](file://src/utils/theme.js#L1-L54)

**Section sources**
- [NavbarWeb.jsx:1-506](file://src/components/NavbarWeb.jsx#L1-L506)
- [Navbar.jsx:1-153](file://src/components/Navbar.jsx#L1-L153)
- [SideNav.jsx:1-530](file://src/components/SideNav.jsx#L1-L530)
- [BottomNav.jsx:1-133](file://src/components/BottomNav.jsx#L1-L133)
- [admin-layout.tsx:1-163](file://app/admin-layout.tsx#L1-L163)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [theme.js:1-54](file://src/utils/theme.js#L1-L54)

## Performance Considerations
- Parallel data fetching: SideNav uses Promise.all to fetch multiple auth tables concurrently, reducing latency.
- Router safety: All components safely initialize Next router and fall back to window.location to avoid SSR/runtime errors.
- LocalStorage usage: NavbarWeb stores large result payloads in localStorage to prevent URL length limits.
- CSS transitions: Sidebar width changes use CSS transitions for smooth UX without heavy JS animation.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Router unavailable in certain contexts:
  - Symptom: Navigation fails or warnings appear.
  - Resolution: Components already guard router availability and fall back to window.location. Ensure you are not calling router methods during server-side rendering outside of proper boundaries.
- Missing auth tables:
  - Symptom: Errors when fetching devauth or secretaryauth tables.
  - Resolution: SideNav wraps optional table queries to tolerate missing tables. Ensure migrations run before relying on those roles.
- Unauthorized access:
  - Symptom: UnauthorizedModal appears or redirection occurs.
  - Resolution: Verify user roles via Supabase and ensure the user exists in the appropriate auth tables. Secretaries are restricted to allowed paths.
- Theme toggle not persisting:
  - Symptom: Theme resets after reload.
  - Resolution: Check localStorage permissions and browser storage policies. The theme utility handles errors gracefully.

**Section sources**
- [SideNav.jsx:106-159](file://src/components/SideNav.jsx#L106-L159)
- [admin-layout.tsx:55-95](file://app/admin-layout.tsx#L55-L95)
- [theme.js:8-54](file://src/utils/theme.js#L8-L54)

## Conclusion
The layout system provides a robust, role-aware navigation experience across public and admin interfaces. NavbarWeb serves public users with branding and result verification, while Navbar supports authenticated top-level navigation. SideNav offers a rich, collapsible admin menu with role-based visibility, and BottomNav delivers a mobile-first navigation pattern. AdminLayout ties everything together, enforcing authorization and adapting to device capabilities. Styling is customizable through CSS and theme utilities, and accessibility is considered throughout.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Usage Examples and Prop Configurations

- NavbarComponent
  - Usage: Render in authenticated layouts/pages.
  - Props: None.
  - Notes: Reads Supabase auth state internally.

- NavbarWeb
  - Usage: Render at the top of public pages.
  - Props: None.
  - Notes: Ensure target section IDs exist for smooth scrolling.

- Footer
  - Usage: Render at the bottom of public pages.
  - Props: None.

- SideNav
  - Usage: Render inside AdminLayout.
  - Props:
    - collapsed: boolean
    - setCollapsed: function
  - Notes: Role-based menu; integrates with theme toggle.

- BottomNav
  - Usage: Render inside AdminLayout on mobile.
  - Props:
    - isTeacher: boolean
    - isAdmin: boolean
    - isSecretary: boolean

- AdminLayout
  - Usage: Wrap admin routes.
  - Props:
    - children: React node

### Styling Overrides
- NavbarWeb
  - Customize gradient, hover effects, and button styles via NavbarWeb.css.
  - Adjust media queries for mobile-specific tweaks.

- SideNav
  - Override CSS custom properties for theming (--snav-bg, --snav-fg, --snav-border, etc.).
  - Modify icon sizes and spacing in component styles or via CSS classes.

- BottomNav
  - Refactor inline styles into CSS modules/Tailwind for consistency.
  - Add aria-labels per tab for improved accessibility.

### Accessibility Checklist
- Use semantic elements (nav, ul/li, button) where applicable.
- Provide aria-labels for interactive controls (toggle, sign-out).
- Ensure focus management in modals and offcanvas menus.
- Test with screen readers and keyboard navigation.

### Cross-Browser Compatibility Notes
- Bootstrap and standard DOM APIs are used consistently.
- matchMedia fallback included for older Safari versions.
- CSS custom properties and Flexbox are widely supported; test on target browsers.

**Section sources**
- [NavbarWeb.jsx:19-506](file://src/components/NavbarWeb.jsx#L19-L506)
- [Navbar.jsx:17-143](file://src/components/Navbar.jsx#L17-L143)
- [Footer.jsx:7-52](file://src/components/Footer.jsx#L7-L52)
- [SideNav.jsx:71-529](file://src/components/SideNav.jsx#L71-L529)
- [BottomNav.jsx:7-133](file://src/components/BottomNav.jsx#L7-L133)
- [admin-layout.tsx:26-163](file://app/admin-layout.tsx#L26-L163)
- [NavbarWeb.css:1-92](file://src/styles/NavbarWeb.css#L1-L92)