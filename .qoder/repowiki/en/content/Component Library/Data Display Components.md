# Data Display Components

<cite>
**Referenced Files in This Document**
- [Card.jsx](file://src/components/Card.jsx)
- [GraphComponent.jsx](file://src/components/GraphComponent.jsx)
- [Gallery.jsx](file://src/components/Gallery.jsx)
- [Testimonials.jsx](file://src/components/Testimonials.jsx)
- [Facilities.jsx](file://src/components/Facilities.jsx)
- [Home.jsx](file://src/pages_components/Home.jsx)
- [AdminDashboardGraphs.css](file://src/styles/AdminDashboardGraphs.css)
- [Gallery.css](file://src/styles/Gallery.css)
- [Testimonials.css](file://src/styles/Testimonials.css)
- [Facilities.css](file://src/styles/Facilities.css)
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
This document explains the data display and presentation components used across the application: Card, GraphComponent, Gallery, Testimonials, and Facilities. It covers their responsibilities, data binding patterns, styling approaches, and how they integrate with Supabase for live data. It also provides guidance on customization, performance optimization, lazy loading strategies, and memory management for large datasets.

## Project Structure
The components are located under src/components and styled via dedicated CSS files. The Home dashboard page composes these components to present payments, analytics, and content sections.

```mermaid
graph TB
subgraph "Pages"
Home["Home.jsx"]
end
subgraph "Components"
Card["Card.jsx"]
Graph["GraphComponent.jsx"]
Gallery["Gallery.jsx"]
Testimonials["Testimonials.jsx"]
Facilities["Facilities.jsx"]
end
subgraph "Styles"
AdminCSS["AdminDashboardGraphs.css"]
GalleryCSS["Gallery.css"]
TestimonialsCSS["Testimonials.css"]
FacilitiesCSS["Facilities.css"]
end
Home --> Card
Home --> Graph
Home -.-> Gallery
Home -.-> Testimonials
Home -.-> Facilities
Graph --> AdminCSS
Gallery --> GalleryCSS
Testimonials --> TestimonialsCSS
Facilities --> FacilitiesCSS
```

**Diagram sources**
- [Home.jsx:16-17](file://src/pages_components/Home.jsx#L16-L17)
- [GraphComponent.jsx:16](file://src/components/GraphComponent.jsx#L16)
- [Gallery.jsx:4](file://src/components/Gallery.jsx#L4)
- [Testimonials.jsx:4](file://src/components/Testimonials.jsx#L4)
- [Facilities.jsx:4](file://src/components/Facilities.jsx#L4)

**Section sources**
- [Home.jsx:16-17](file://src/pages_components/Home.jsx#L16-L17)
- [GraphComponent.jsx:16](file://src/components/GraphComponent.jsx#L16)
- [Gallery.jsx:4](file://src/components/Gallery.jsx#L4)
- [Testimonials.jsx:4](file://src/components/Testimonials.jsx#L4)
- [Facilities.jsx:4](file://src/components/Facilities.jsx#L4)

## Core Components
- Card: A payment card that renders a single payment object passed as props. It uses inline styles and conditional variants based on payment description.
- GraphComponent: An admin dashboard chart panel integrating Chart.js via react-chartjs-2. It fetches student and payment data from Supabase and computes four charts: Bar (students by grade), Pie (payment status), Line (monthly revenue), and Doughnut (payment methods).
- Gallery: Displays images from Supabase storage using a public URL pattern. Supports “View More” toggling to reveal additional items.
- Testimonials: Renders testimonials from Supabase settings into a Bootstrap Carousel.
- Facilities: Renders facility cards from Supabase settings in a responsive grid.

**Section sources**
- [Card.jsx:5-143](file://src/components/Card.jsx#L5-L143)
- [GraphComponent.jsx:43-209](file://src/components/GraphComponent.jsx#L43-L209)
- [Gallery.jsx:7-51](file://src/components/Gallery.jsx#L7-L51)
- [Testimonials.jsx:8-56](file://src/components/Testimonials.jsx#L8-L56)
- [Facilities.jsx:7-57](file://src/components/Facilities.jsx#L7-L57)

## Architecture Overview
The Home dashboard orchestrates data fetching and passes it to child components. GraphComponent performs its own data fetching and rendering. Content components (Gallery, Testimonials, Facilities) fetch settings once and render lists or carousels.

```mermaid
sequenceDiagram
participant Page as "Home.jsx"
participant DB as "Supabase"
participant Card as "Card.jsx"
participant Graph as "GraphComponent.jsx"
Page->>DB : Fetch payments
DB-->>Page : Payment list
Page->>Card : Render each payment as <CardComponent payments={...}/>
Note over Page,Card : Cards render payment details with variant styling
Graph->>DB : Fetch students and payments
DB-->>Graph : Raw datasets
Graph->>Graph : Compute charts data
Graph-->>Graph : Render Bar/Pie/Line/Doughnut
```

**Diagram sources**
- [Home.jsx:278-291](file://src/pages_components/Home.jsx#L278-L291)
- [Home.jsx:654-664](file://src/pages_components/Home.jsx#L654-L664)
- [GraphComponent.jsx:47-63](file://src/components/GraphComponent.jsx#L47-L63)
- [GraphComponent.jsx:103-163](file://src/components/GraphComponent.jsx#L103-L163)

## Detailed Component Analysis

### Card Component
Responsibilities:
- Accepts a single payment object via props and renders a visually distinct card.
- Applies variant styling based on payment description (“School Fees” vs others).
- Displays name, class, date, and an identifier derived from user_id or paymentdescription.

Key behaviors:
- Conditional header gradient and badge text based on description.
- Inline styles define layout, colors, shadows, and transitions.
- No internal state; purely presentational.

Styling approach:
- Inline styles for quick control and component isolation.
- Uses semantic classes for hover effects and theme hooks.

Data binding example path:
- Parent passes a payment object: `<CardComponent payments={payment} />`
- Card reads fields like description, name, class, date, and user_id/paymentdescription.

Customization options:
- Adjust gradients, typography, spacing, and badges by modifying inline styles.
- Extend variants by adding more conditional branches based on description or other fields.

```mermaid
flowchart TD
Start(["Render Card"]) --> CheckDesc["Check payments.description"]
CheckDesc --> |School Fees| HeaderGreen["Use green gradient header"]
CheckDesc --> |Other| HeaderBlue["Use blue gradient header"]
HeaderGreen --> BadgeSuccess["Badge: Success"]
HeaderBlue --> BadgePaid["Badge: Paid"]
BadgeSuccess --> RenderBody["Render name, class, date, id/pid"]
BadgePaid --> RenderBody
RenderBody --> End(["Card displayed"])
```

**Diagram sources**
- [Card.jsx:41-80](file://src/components/Card.jsx#L41-L80)
- [Card.jsx:90-139](file://src/components/Card.jsx#L90-L139)

**Section sources**
- [Card.jsx:5-143](file://src/components/Card.jsx#L5-L143)
- [Home.jsx:654-664](file://src/pages_components/Home.jsx#L654-L664)

### GraphComponent
Responsibilities:
- Fetches student and payment data from Supabase.
- Computes aggregated metrics for four chart types.
- Renders charts using react-chartjs-2 with shared options.

Chart.js integration:
- Registers required Chart.js modules (scales, elements, plugins).
- Uses Bar, Pie, Line, and Doughnut components.

Data binding:
- Students array drives the Bar chart labels and counts by class.
- Payments array drives Pie (paid vs unpaid), Line (monthly revenue), and Doughnut (payment methods).

Customization options:
- Colors, border radius, tooltip themes, legend positioning, and responsiveness via chartOptions.
- Container CSS controls grid layout and card heights.

Example usage:
- Home passes paymentList to GraphComponent for analytics.

```mermaid
classDiagram
class GraphComponent {
+state students
+state payments
+useEffect()
+computeBarData()
+computePieData()
+computeLineData()
+computeDoughnutData()
+render()
}
class ChartJS {
+register(scales, elements, plugins)
}
GraphComponent --> ChartJS : "uses react-chartjs-2"
```

**Diagram sources**
- [GraphComponent.jsx:18-28](file://src/components/GraphComponent.jsx#L18-L28)
- [GraphComponent.jsx:43-63](file://src/components/GraphComponent.jsx#L43-L63)
- [GraphComponent.jsx:103-187](file://src/components/GraphComponent.jsx#L103-L187)

**Section sources**
- [GraphComponent.jsx:1-211](file://src/components/GraphComponent.jsx#L1-L211)
- [AdminDashboardGraphs.css:1-41](file://src/styles/AdminDashboardGraphs.css#L1-L41)
- [Home.jsx:635](file://src/pages_components/Home.jsx#L635)

### Gallery Component
Responsibilities:
- Loads gallery content from Supabase settings.
- Builds public image URLs and renders a responsive grid.
- Provides a toggle to show more images beyond the initial set.

Image management:
- Reads galleryContent array from settings.
- Constructs URLs using a base public storage path.

Lightbox functionality:
- Not implemented in this component. A lightbox can be added by wrapping images in a modal or third-party lightbox library and handling click events.

Responsive grid layout:
- Uses flex-wrap and fixed-width image cards with hover scaling.

Lazy loading strategy:
- Initial render shows only three images; additional items are revealed on demand via “View More”.

Event handling:
- Toggle button updates local state to expand/collapse the gallery.

```mermaid
flowchart TD
LoadSettings["Load settings from Supabase"] --> BuildURLs["Build public image URLs"]
BuildURLs --> RenderInitial["Render first 3 images"]
RenderInitial --> UserClick{"User clicks View More?"}
UserClick --> |Yes| ShowAll["Render all images"]
UserClick --> |No| KeepLimited["Keep limited view"]
ShowAll --> End(["Gallery updated"])
KeepLimited --> End
```

**Diagram sources**
- [Gallery.jsx:10-25](file://src/components/Gallery.jsx#L10-L25)
- [Gallery.jsx:26-49](file://src/components/Gallery.jsx#L26-L49)

**Section sources**
- [Gallery.jsx:1-53](file://src/components/Gallery.jsx#L1-L53)
- [Gallery.css:16-35](file://src/styles/Gallery.css#L16-L35)

### Testimonials Component
Responsibilities:
- Loads testimonial content from Supabase settings.
- Renders testimonials inside a Bootstrap Carousel.

Data structure:
- Each testimonial includes text and an image field.
- Public image URLs are constructed similarly to Gallery.

Rendering pattern:
- Maps over testimonialContent and renders Carousel.Item per entry.

Styling:
- Custom CSS defines section background, title color, carousel indicators, and avatar sizing.

```mermaid
sequenceDiagram
participant Comp as "Testimonials.jsx"
participant DB as "Supabase"
participant UI as "Bootstrap Carousel"
Comp->>DB : Fetch settings
DB-->>Comp : testimonialContent[]
Comp->>UI : Map items to Carousel.Item
UI-->>Comp : Rendered carousel
```

**Diagram sources**
- [Testimonials.jsx:11-26](file://src/components/Testimonials.jsx#L11-L26)
- [Testimonials.jsx:35-53](file://src/components/Testimonials.jsx#L35-L53)

**Section sources**
- [Testimonials.jsx:1-58](file://src/components/Testimonials.jsx#L1-L58)
- [Testimonials.css:4-17](file://src/styles/Testimonials.css#L4-L17)
- [Testimonials.css:67-80](file://src/styles/Testimonials.css#L67-L80)

### Facilities Component
Responsibilities:
- Loads facilities content from Supabase settings.
- Renders a grid of facility cards with image, heading, and content.

Data structure:
- Each facility includes image, heading, and content fields.

Rendering pattern:
- Maps over facilitiesContent and renders a card per entry.

Responsive grid layout:
- Uses CSS Grid with auto-fit and minmax for responsive columns.

Hover effects:
- Cards scale slightly and increase shadow on hover.

```mermaid
flowchart TD
LoadSettings["Load settings from Supabase"] --> MapFacilities["Map facilitiesContent"]
MapFacilities --> RenderGrid["Render grid of facility cards"]
RenderGrid --> HoverEffects["Apply hover transform/shadow"]
HoverEffects --> End(["Facilities displayed"])
```

**Diagram sources**
- [Facilities.jsx:10-25](file://src/components/Facilities.jsx#L10-L25)
- [Facilities.jsx:46-54](file://src/components/Facilities.jsx#L46-L54)

**Section sources**
- [Facilities.jsx:1-59](file://src/components/Facilities.jsx#L1-L59)
- [Facilities.css:34-50](file://src/styles/Facilities.css#L34-L50)
- [Facilities.css:71-75](file://src/styles/Facilities.css#L71-L75)

## Dependency Analysis
- Home.jsx imports Card and GraphComponent and composes them within the dashboard.
- GraphComponent depends on Chart.js and react-chartjs-2, plus Supabase client.
- Gallery, Testimonials, and Facilities depend on Supabase client and respective CSS modules.

```mermaid
graph LR
Home["Home.jsx"] --> Card["Card.jsx"]
Home --> Graph["GraphComponent.jsx"]
Graph --> ChartJS["react-chartjs-2 / Chart.js"]
Gallery["Gallery.jsx"] --> Supabase["supabaseClient"]
Testimonials["Testimonials.jsx"] --> Supabase
Facilities["Facilities.jsx"] --> Supabase
```

**Diagram sources**
- [Home.jsx:16-17](file://src/pages_components/Home.jsx#L16-L17)
- [GraphComponent.jsx:2-3](file://src/components/GraphComponent.jsx#L2-L3)
- [Gallery.jsx:5](file://src/components/Gallery.jsx#L5)
- [Testimonials.jsx:5](file://src/components/Testimonials.jsx#L5)
- [Facilities.jsx:5](file://src/components/Facilities.jsx#L5)

**Section sources**
- [Home.jsx:16-17](file://src/pages_components/Home.jsx#L16-L17)
- [GraphComponent.jsx:2-3](file://src/components/GraphComponent.jsx#L2-L3)
- [Gallery.jsx:5](file://src/components/Gallery.jsx#L5)
- [Testimonials.jsx:5](file://src/components/Testimonials.jsx#L5)
- [Facilities.jsx:5](file://src/components/Facilities.jsx#L5)

## Performance Considerations
- Lazy loading:
  - Gallery initially renders only three images and expands on demand.
  - Consider IntersectionObserver-based lazy loading for images to defer offscreen loads.
- Data fetching:
  - GraphComponent fetches full student and payment datasets; consider pagination or server-side aggregation for large tables.
  - Use count-only queries where possible (as seen elsewhere in the app) to reduce payload size.
- Rendering efficiency:
  - Memoize computed chart data if datasets change frequently.
  - Avoid unnecessary re-renders by stabilizing props and avoiding inline style objects on every render.
- Memory management:
  - For very large galleries, virtualize the list or implement windowing.
  - Clean up event listeners and subscriptions if adding interactive features like lightboxes.
- Styling performance:
  - Prefer CSS classes for animations and transitions; avoid heavy inline style computations during render.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing Supabase table:
  - Components gracefully handle missing data by rendering empty states or defaults.
  - Verify table existence and permissions in Supabase.
- Image URL construction:
  - Ensure the public storage base URL matches your Supabase project configuration.
  - Confirm file paths in settings match actual storage keys.
- Chart rendering:
  - If charts do not appear, verify Chart.js modules are registered and react-chartjs-2 is installed.
  - Check container dimensions and CSS constraints.
- Carousel behavior:
  - Ensure Bootstrap CSS is imported and the carousel container has sufficient width.

**Section sources**
- [Gallery.jsx:10-25](file://src/components/Gallery.jsx#L10-L25)
- [Testimonials.jsx:11-26](file://src/components/Testimonials.jsx#L11-L26)
- [Facilities.jsx:10-25](file://src/components/Facilities.jsx#L10-L25)
- [GraphComponent.jsx:18-28](file://src/components/GraphComponent.jsx#L18-L28)

## Conclusion
These components provide a cohesive set of data display primitives: a presentational payment card, a comprehensive analytics dashboard with Chart.js, and content sections for gallery, testimonials, and facilities. They follow consistent patterns for data fetching from Supabase, responsive styling, and user interaction. With the suggested optimizations—lazy loading, memoization, pagination, and virtualization—you can scale these components to handle larger datasets while maintaining smooth performance.