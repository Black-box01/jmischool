# Component Library

<cite>
**Referenced Files in This Document**
- [Navbar.jsx](file://src/components/Navbar.jsx)
- [Card.jsx](file://src/components/Card.jsx)
- [ProtectedRoute.jsx](file://src/components/ProtectedRoute.jsx)
- [SideNav.jsx](file://src/components/SideNav.jsx)
- [Footer.jsx](file://src/components/Footer.jsx)
- [BottomNav.jsx](file://src/components/BottomNav.jsx)
- [theme.js](file://src/utils/theme.js)
- [authUtils.js](file://src/utils/authUtils.js)
- [globals.css](file://app/globals.css)
- [index.css](file://src/index.css)
- [App.css](file://src/App.css)
- [NavbarWeb.css](file://src/styles/NavbarWeb.css)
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
This document describes the reusable UI component library used across the application. It focuses on visual appearance, behavior, user interactions, props, events, slots (children), and customization options for key components: Navbar, Card, ProtectedRoute, SideNav, and Footer. It also includes responsive design guidance, accessibility notes, cross-browser considerations, styling and theme support, state management patterns, animation transitions, performance tips, and integration patterns with the broader app architecture.

## Project Structure
The component library lives under src/components and is styled via global CSS variables and per-feature styles. Theme utilities are centralized in src/utils/theme.js, and role-based access helpers live in src/utils/authUtils.js. Global layout and sidebar theming are defined in app/globals.css; base resets and scrollbars are in src/index.css and src/App.css.

```mermaid
graph TB
subgraph "Components"
Navbar["Navbar.jsx"]
Card["Card.jsx"]
ProtectedRoute["ProtectedRoute.jsx"]
SideNav["SideNav.jsx"]
Footer["Footer.jsx"]
BottomNav["BottomNav.jsx"]
end
subgraph "Utilities"
Theme["theme.js"]
Auth["authUtils.js"]
end
subgraph "Styles"
Globals["globals.css"]
IndexCSS["index.css"]
AppCSS["App.css"]
NavbarWebCSS["NavbarWeb.css"]
end
Navbar --> Auth
SideNav --> Auth
SideNav --> Theme
ProtectedRoute --> Auth
BottomNav --> Auth
SideNav --> Globals
Navbar --> NavbarWebCSS
Footer --> IndexCSS
Footer --> AppCSS
```

**Diagram sources**
- [Navbar.jsx:1-153](file://src/components/Navbar.jsx#L1-L153)
- [Card.jsx:1-216](file://src/components/Card.jsx#L1-L216)
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [SideNav.jsx:1-530](file://src/components/SideNav.jsx#L1-L530)
- [Footer.jsx:1-55](file://src/components/Footer.jsx#L1-L55)
- [BottomNav.jsx:1-133](file://src/components/BottomNav.jsx#L1-L133)
- [theme.js:1-54](file://src/utils/theme.js#L1-L54)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [globals.css:41-329](file://app/globals.css#L41-L329)
- [index.css:1-60](file://src/index.css#L1-L60)
- [App.css:1-70](file://src/App.css#L1-L70)
- [NavbarWeb.css:1-92](file://src/styles/NavbarWeb.css#L1-L92)

**Section sources**
- [Navbar.jsx:1-153](file://src/components/Navbar.jsx#L1-L153)
- [Card.jsx:1-216](file://src/components/Card.jsx#L1-L216)
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [SideNav.jsx:1-530](file://src/components/SideNav.jsx#L1-L530)
- [Footer.jsx:1-55](file://src/components/Footer.jsx#L1-L55)
- [BottomNav.jsx:1-133](file://src/components/BottomNav.jsx#L1-L133)
- [theme.js:1-54](file://src/utils/theme.js#L1-L54)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)
- [globals.css:41-329](file://app/globals.css#L41-L329)
- [index.css:1-60](file://src/index.css#L1-L60)
- [App.css:1-70](file://src/App.css#L1-L70)
- [NavbarWeb.css:1-92](file://src/styles/NavbarWeb.css#L1-L92)

## Core Components
- Navbar: Top navigation bar with responsive offcanvas menu, dynamic links based on authorization data, sign-out action, and logo interaction.
- Card: Payment card display with gradient header, status badge, and details such as name, class, date, and identifier.
- ProtectedRoute: Route guard that verifies authentication and roles before rendering children; shows a loading spinner while checking.
- SideNav: Collapsible left sidebar with role-based navigation sections, active link highlighting, theme toggle, and sign-out.
- Footer: Simple site footer with contact links and copyright notice.
- BottomNav: Mobile bottom navigation bar with role-aware items and sign-out.

**Section sources**
- [Navbar.jsx:17-143](file://src/components/Navbar.jsx#L17-L143)
- [Card.jsx:5-143](file://src/components/Card.jsx#L5-L143)
- [ProtectedRoute.jsx:5-113](file://src/components/ProtectedRoute.jsx#L5-L113)
- [SideNav.jsx:71-527](file://src/components/SideNav.jsx#L71-L527)
- [Footer.jsx:7-52](file://src/components/Footer.jsx#L7-L52)
- [BottomNav.jsx:40-131](file://src/components/BottomNav.jsx#L40-L131)

## Architecture Overview
The components integrate with Supabase for authentication and authorization, Next.js routing, and a shared theme system. Role checks determine which navigation items to show. The Sidebar uses CSS custom properties for light/dark themes.

```mermaid
sequenceDiagram
participant User as "User"
participant Router as "Next Router"
participant PR as "ProtectedRoute"
participant SB as "SideNav"
participant NB as "Navbar"
participant FN as "Footer"
participant Supa as "Supabase"
User->>Router : Navigate to protected page
Router->>PR : Render route with allowedRoles
PR->>Supa : getUser()
Supa-->>PR : current user or null
alt No user
PR->>Router : Redirect to /login
else Has user
PR->>Supa : Fetch jmis_userauth/jmis_teacherauth
Supa-->>PR : Authorization lists
PR->>PR : Check allowedRoles
alt Missing role
PR->>Router : Redirect to /home
else Authorized
PR-->>User : Render children
User->>SB : Interact with sidebar
User->>NB : Open offcanvas menu
User->>FN : View footer info
end
end
```

**Diagram sources**
- [ProtectedRoute.jsx:21-92](file://src/components/ProtectedRoute.jsx#L21-L92)
- [SideNav.jsx:106-159](file://src/components/SideNav.jsx#L106-L159)
- [Navbar.jsx:37-45](file://src/components/Navbar.jsx#L37-L45)

## Detailed Component Analysis

### Navbar
Visual appearance and behavior:
- Uses Bootstrap’s Navbar and Offcanvas for responsive mobile menu.
- Displays a clickable logo that refreshes the page.
- Shows conditional navigation items based on authorization data fetched from Supabase.
- Provides a Sign Out button that signs out via Supabase and navigates to login.

Props and attributes:
- None explicitly passed; component manages its own state and router.

Events and interactions:
- Clicking Sign Out triggers sign-out and navigation.
- Logo click triggers page reload.
- Offcanvas toggles open/close on small screens.

Customization options:
- Brand image source and size are inline-styled; can be externalized as props.
- Navigation items are conditionally rendered based on authorization data; can be refactored into a configurable list prop.

Accessibility:
- Offcanvas has aria-labelledby and aria-controls for screen readers.
- Buttons have accessible labels.

Responsive design:
- Offcanvas collapses on smaller viewports using Bootstrap’s expand breakpoint.

Cross-browser compatibility:
- Relies on Bootstrap and standard DOM APIs; safe across modern browsers.

Styling and theme:
- Inherits global styles; additional custom styles may be applied via NavbarWeb.css when used in web layouts.

State management:
- Local state holds user auth data and current user object.
- Data fetched once on mount; error handling shows an alert on fetch failure.

Animation transitions:
- Offcanvas transitions handled by Bootstrap.

Usage example (conceptual):
- Import and render <NavbarComponent /> at the top of your layout.

Integration points:
- Uses Supabase client for auth and user data.
- Uses Next.js router for navigation.

**Section sources**
- [Navbar.jsx:17-143](file://src/components/Navbar.jsx#L17-L143)
- [NavbarWeb.css:1-92](file://src/styles/NavbarWeb.css#L1-L92)

### Card
Visual appearance and behavior:
- Gradient header with title and status badge.
- Body displays payment details: name, class, date, and identifier.
- Hover effects and shadow transitions for interactivity.

Props and attributes:
- payments: object containing description, name, class, date, and user_id/paymentdescription fields.

Events and interactions:
- Static display; no interactive elements.

Customization options:
- Inline styles define colors, spacing, and gradients; consider extracting to CSS variables or theme tokens.

Accessibility:
- Semantic headings and text provide context; ensure color contrast meets WCAG guidelines.

Responsive design:
- Fixed max-width centers the card; consider fluid widths for smaller screens.

Cross-browser compatibility:
- Uses standard CSS features supported by all modern browsers.

Styling and theme:
- Hardcoded colors; can be adapted to theme variables for dark mode.

State management:
- Presentational only; no internal state.

Animation transitions:
- Box-shadow and transform transitions on hover.

Usage example (conceptual):
- Pass a payments object to <CardComponent /> to render a single payment card.

**Section sources**
- [Card.jsx:5-143](file://src/components/Card.jsx#L5-L143)

### ProtectedRoute
Visual appearance and behavior:
- Renders a loading spinner and message while verifying credentials.
- Redirects unauthenticated users to login and unauthorized users to home.

Props and attributes:
- children: React nodes to render if authorized.
- allowedRoles: Array of roles permitted (default ['admin']).

Events and interactions:
- Internal redirection based on auth state and roles.

Customization options:
- Loading UI can be replaced with a custom spinner or skeleton.

Accessibility:
- Spinner includes visually-hidden text for assistive tech.

Responsive design:
- Centered loading UI adapts to viewport.

Cross-browser compatibility:
- Uses standard DOM and Next.js router.

Styling and theme:
- Inline styles for spinner container; can be themed via CSS variables.

State management:
- Tracks user, authorization lists, and loading state.
- Parallel fetches for user auth tables; errors redirect after a short delay.

Animation transitions:
- Minimal; spinner rotation provided by Bootstrap classes.

Usage example (conceptual):
- Wrap routes with <ProtectedRoute allowedRoles={['admin','teacher']}>...</ProtectedRoute>.

Integration points:
- Uses Supabase client for auth and role checks.
- Uses Next.js router for navigation.

**Section sources**
- [ProtectedRoute.jsx:5-113](file://src/components/ProtectedRoute.jsx#L5-L113)

### SideNav
Visual appearance and behavior:
- Collapsible left sidebar with fixed positioning.
- Sections grouped by role permissions; active link highlighting.
- Footer area shows signed-in user chip, theme toggle, and sign-out.

Props and attributes:
- collapsed: boolean controlling width and label visibility.
- setCollapsed: function to update collapse state.

Events and interactions:
- Toggle button switches between expanded/collapsed.
- Theme toggle updates data-theme attribute and local storage.
- Sign-out clears session and navigates to login.

Customization options:
- Colors and spacing controlled via CSS custom properties in globals.css.
- Navigation items are computed internally; can be refactored to accept a config array.

Accessibility:
- Toggle button has aria-label and title.
- Links use semantic nav and list structures.

Responsive design:
- Collapsed width reduces space on narrow screens; labels hidden.

Cross-browser compatibility:
- Uses CSS variables and standard DOM APIs.

Styling and theme:
- Light/dark palettes defined in globals.css; theme toggled via theme.js.

State management:
- Loads user and multiple authorization lists in parallel; tolerates missing tables.
- Computes role flags (isTeacher, isAdminUser, isDevUser, isSecretaryUser).

Animation transitions:
- Width transition on collapse/expand; smooth hover effects.

Usage example (conceptual):
- Render <SideNav collapsed={collapsed} setCollapsed={setCollapsed} /> within admin layouts.

Integration points:
- Uses Supabase client for auth and role checks.
- Uses Next.js router for navigation.
- Uses theme utilities for dark/light mode.

```mermaid
flowchart TD
Start(["Initialize SideNav"]) --> LoadUser["Fetch current user"]
LoadUser --> HasUser{"User exists?"}
HasUser --> |No| StopLoading["Set loading false<br/>Render empty sidebar"]
HasUser --> |Yes| FetchAuth["Parallel fetch:<br/>jmis_userauth,<br/>jmis_teacherauth,<br/>devauth,<br/>jmis_secretaryauth"]
FetchAuth --> ComputeRoles["Compute role flags:<br/>isAdmin, isTeacher,<br/>isDev, isSecretary"]
ComputeRoles --> RenderNav["Render nav items based on roles"]
RenderNav --> Interact["Toggle collapse / theme / sign-out"]
Interact --> End(["Sidebar ready"])
```

**Diagram sources**
- [SideNav.jsx:106-159](file://src/components/SideNav.jsx#L106-L159)
- [SideNav.jsx:161-191](file://src/components/SideNav.jsx#L161-L191)
- [SideNav.jsx:226-527](file://src/components/SideNav.jsx#L226-L527)

**Section sources**
- [SideNav.jsx:1-530](file://src/components/SideNav.jsx#L1-L530)
- [globals.css:41-329](file://app/globals.css#L41-L329)
- [theme.js:1-54](file://src/utils/theme.js#L1-L54)
- [authUtils.js:1-57](file://src/utils/authUtils.js#L1-L57)

### Footer
Visual appearance and behavior:
- Dark background with centered content.
- Displays company credit, phone link, Facebook link, website link, and copyright year.

Props and attributes:
- None.

Events and interactions:
- Static content; links open externally.

Customization options:
- Inline styles define colors and spacing; can be moved to CSS modules or theme variables.

Accessibility:
- Links should include descriptive titles; consider adding aria-labels where needed.

Responsive design:
- Simple block layout; works across devices.

Cross-browser compatibility:
- Standard HTML/CSS.

Styling and theme:
- Hardcoded colors; can be themed.

State management:
- None.

Animation transitions:
- None.

Usage example (conceptual):
- Render <Footer /> at the bottom of pages.

**Section sources**
- [Footer.jsx:1-55](file://src/components/Footer.jsx#L1-L55)
- [index.css:1-60](file://src/index.css#L1-L60)
- [App.css:1-70](file://src/App.css#L1-L70)

### BottomNav
Visual appearance and behavior:
- Fixed bottom navigation bar for mobile.
- Role-aware items; highlights active path.
- Includes a Sign Out button.

Props and attributes:
- isTeacher, isAdmin, isSecretary: booleans controlling visible items.

Events and interactions:
- Tap item to navigate.
- Sign Out triggers logout and navigation.

Customization options:
- Inline styles define layout and colors; can be extracted to CSS variables.

Accessibility:
- Buttons are keyboard-focusable; consider adding aria-labels for icons.

Responsive design:
- Horizontal scrolling on small screens; fixed height.

Cross-browser compatibility:
- Uses standard DOM and Next.js router.

Styling and theme:
- Hardcoded colors; can be themed.

State management:
- None beyond props.

Animation transitions:
- None.

Usage example (conceptual):
- Render <BottomNav isTeacher={...} isAdmin={...} isSecretary={...} /> in mobile layouts.

**Section sources**
- [BottomNav.jsx:1-133](file://src/components/BottomNav.jsx#L1-L133)

## Dependency Analysis
Components depend on:
- Supabase client for authentication and authorization data.
- Next.js router for navigation.
- Theme utilities for dark/light mode.
- Global CSS variables for sidebar theming.

```mermaid
graph LR
Navbar["Navbar.jsx"] --> Supa["Supabase Client"]
ProtectedRoute["ProtectedRoute.jsx"] --> Supa
SideNav["SideNav.jsx"] --> Supa
SideNav["SideNav.jsx"] --> Theme["theme.js"]
BottomNav["BottomNav.jsx"] --> Supa
SideNav["SideNav.jsx"] --> Globals["globals.css"]
Navbar["Navbar.jsx"] --> Router["Next Router"]
ProtectedRoute["ProtectedRoute.jsx"] --> Router
SideNav["SideNav.jsx"] --> Router
BottomNav["BottomNav.jsx"] --> Router
```

**Diagram sources**
- [Navbar.jsx:1-153](file://src/components/Navbar.jsx#L1-L153)
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [SideNav.jsx:1-530](file://src/components/SideNav.jsx#L1-L530)
- [BottomNav.jsx:1-133](file://src/components/BottomNav.jsx#L1-L133)
- [theme.js:1-54](file://src/utils/theme.js#L1-L54)
- [globals.css:41-329](file://app/globals.css#L41-L329)

**Section sources**
- [Navbar.jsx:1-153](file://src/components/Navbar.jsx#L1-L153)
- [ProtectedRoute.jsx:1-115](file://src/components/ProtectedRoute.jsx#L1-L115)
- [SideNav.jsx:1-530](file://src/components/SideNav.jsx#L1-L530)
- [BottomNav.jsx:1-133](file://src/components/BottomNav.jsx#L1-L133)
- [theme.js:1-54](file://src/utils/theme.js#L1-L54)
- [globals.css:41-329](file://app/globals.css#L41-L329)

## Performance Considerations
- Minimize re-renders:
  - Memoize expensive computations for role flags in SideNav if navigation lists become large.
  - Avoid unnecessary state updates; keep authorization data in a single place if possible.
- Optimize network requests:
  - Use parallel fetches (already implemented in SideNav) and handle failures gracefully.
  - Consider caching authorization lists to avoid repeated queries on navigation.
- Reduce layout shifts:
  - Predefine sidebar dimensions and transitions to prevent reflows during collapse/expand.
- Prefer CSS variables over inline styles for consistent theming and fewer style recalculations.
- Defer non-critical assets:
  - Lazy-load heavy components dynamically (as done in some pages) to improve initial load time.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Router not available:
  - Some components safely check for router availability and fallback to window.location. Ensure usage occurs in client-side contexts.
- Supabase auth errors:
  - ProtectedRoute redirects to login after a short delay on errors; verify environment variables and Supabase configuration.
- Missing authorization tables:
  - SideNav tolerates missing devauth/jmis_secretaryauth tables; ensure setup scripts run if these tables are required.
- Theme persistence:
  - Theme stored in localStorage; if storage is unavailable, theme falls back to OS preference.
- Styling conflicts:
  - Sidebar uses CSS variables; ensure globals.css is loaded and data-theme is set correctly.

**Section sources**
- [ProtectedRoute.jsx:75-88](file://src/components/ProtectedRoute.jsx#L75-L88)
- [SideNav.jsx:119-155](file://src/components/SideNav.jsx#L119-L155)
- [theme.js:8-53](file://src/utils/theme.js#L8-L53)
- [globals.css:41-329](file://app/globals.css#L41-L329)

## Conclusion
The component library provides a cohesive set of UI primitives for navigation, protection, presentation, and layout. It integrates tightly with Supabase for auth, Next.js for routing, and a robust theme system for dark/light modes. By following the guidelines here—props/events, accessibility, responsive design, styling customization, and performance—you can compose reliable, maintainable interfaces across the application.