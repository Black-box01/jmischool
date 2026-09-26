# Fee Management and Configuration

<cite>
**Referenced Files in This Document**
- [TermlyFees.jsx](file://src/pages_components/TermlyFees.jsx)
- [NewPayment.jsx](file://src/pages_components/NewPayment.jsx)
- [app\apppayments\page.tsx](file://app/apppayments/page.tsx)
- [class_fees_setup.sql](file://src/api/class_fees_setup.sql)
- [Setting.jsx](file://src/pages_components/Setting.jsx)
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
This document explains the fee management and configuration system for class-based fees and termly fee setup. It covers how fee structures are defined, managed, and applied to different student categories; how termly fees are configured for classes such as Creche, Pre-Nursery, Nursery, and Year classes; how these configurations are stored in the database; and how payments are tracked, including partial payments and duplicate prevention. It also outlines validation rules, financial reconciliation considerations, and integration points with payment processing.

## Project Structure
The fee management functionality spans UI components, a Next.js route entry point, and database schema scripts:
- Termly fee configuration UI and persistence
- Payment recording UI and logic
- Database tables for class-specific next-term fees
- Settings page for managing class-specific next-term fees

```mermaid
graph TB
subgraph "Frontend"
TF["TermlyFees.jsx"]
NP["NewPayment.jsx"]
APP_PAY["app/apppayments/page.tsx"]
SET["Setting.jsx"]
end
subgraph "Database"
TBL_CLASS_FEE["jmis_class_specific_fees"]
TBL_TERMLY["jmis_classfees"]
TBL_PAYMENTS["jmis_paymentsinfo"]
end
APP_PAY --> NP
NP --> TBL_PAYMENTS
TF --> TBL_TERMLY
SET --> TBL_CLASS_FEE
```

**Diagram sources**
- [TermlyFees.jsx:115-198](file://src/pages_components/TermlyFees.jsx#L115-L198)
- [NewPayment.jsx:158-292](file://src/pages_components/NewPayment.jsx#L158-L292)
- [app\apppayments\page.tsx:1-8](file://app/apppayments/page.tsx#L1-L8)
- [class_fees_setup.sql:1-38](file://src/api/class_fees_setup.sql#L1-L38)
- [Setting.jsx:707-735](file://src/pages_components/Setting.jsx#L707-L735)

**Section sources**
- [TermlyFees.jsx:115-198](file://src/pages_components/TermlyFees.jsx#L115-L198)
- [NewPayment.jsx:158-292](file://src/pages_components/NewPayment.jsx#L158-L292)
- [app\apppayments\page.tsx:1-8](file://app/apppayments/page.tsx#L1-L8)
- [class_fees_setup.sql:1-38](file://src/api/class_fees_setup.sql#L1-L38)
- [Setting.jsx:707-735](file://src/pages_components/Setting.jsx#L707-L735)

## Core Components
- Termly Fees Manager (TermlyFees.jsx): Admin-only interface to create/update termly fee sheets per class category. Supports multiple fee groups (school fees, uniforms, textbooks, exercise books, other levies). Persists changes to jmis_classfees.
- Payment Recorder (NewPayment.jsx): Records one or more payments per transaction, supports partial payments by updating existing records, prevents duplicates within the same term, and integrates audit logging and email notifications.
- App Payments Route (app/apppayments/page.tsx): Client-side route that renders NewPayment.
- Class-Specific Next-Term Fees (Setting.jsx + class_fees_setup.sql): Provides a settings UI to set next-term fees per class and stores them in jmis_class_specific_fees.

Key responsibilities:
- Define and maintain fee structures per class category
- Persist termly fee configurations
- Record and track payments, including partial payments
- Prevent duplicate payments within the same term
- Provide audit trails and notifications

**Section sources**
- [TermlyFees.jsx:17-94](file://src/pages_components/TermlyFees.jsx#L17-L94)
- [TermlyFees.jsx:115-198](file://src/pages_components/TermlyFees.jsx#L115-L198)
- [NewPayment.jsx:158-292](file://src/pages_components/NewPayment.jsx#L158-L292)
- [class_fees_setup.sql:1-38](file://src/api/class_fees_setup.sql#L1-L38)
- [Setting.jsx:707-735](file://src/pages_components/Setting.jsx#L707-L735)

## Architecture Overview
The system uses React components for user interactions, Supabase for data access, and SQL scripts for schema initialization. The flow is:
- Admins configure termly fees via TermlyFees.jsx into jmis_classfees
- Admins set next-term fees per class via Setting.jsx into jmis_class_specific_fees
- Payments are recorded via NewPayment.jsx into jmis_paymentsinfo with duplicate checks and partial payment updates
- A Next.js route renders the payment form

```mermaid
sequenceDiagram
participant Admin as "Admin User"
participant TF as "TermlyFees.jsx"
participant NP as "NewPayment.jsx"
participant DB as "Supabase"
participant Email as "Email Service"
participant Audit as "Audit Log"
Admin->>TF : Configure termly fees
TF->>DB : Update jmis_classfees
Admin->>NP : Record payment(s)
NP->>DB : Check existing payment (name, description, class, term)
alt Existing record found
NP->>DB : Update amountpaid (partial payment)
NP->>Email : Send update notification
NP->>Audit : Log payment_update
else No existing record
NP->>DB : Insert new payment
NP->>Email : Send creation notification
NP->>Audit : Log payment_create
end
```

**Diagram sources**
- [TermlyFees.jsx:184-198](file://src/pages_components/TermlyFees.jsx#L184-L198)
- [NewPayment.jsx:158-292](file://src/pages_components/NewPayment.jsx#L158-L292)

## Detailed Component Analysis

### Termly Fees Manager (TermlyFees.jsx)
Purpose:
- Present grouped fee fields for each class category
- Allow admins to update existing fee sheets or create new ones
- Persist changes to jmis_classfees

Key behaviors:
- Loads current user and verifies admin rights
- Fetches all fee sheets from jmis_classfees
- Updates multiple rows in a single submission
- Creates new fee sheet if none exists

Data model:
- jmis_classfees: row-level fee definitions across many fields (school fees, uniforms, textbooks, exercise books, other levies)

Validation and UX:
- Admin-only controls
- Toast feedback on success/failure
- Loading state during initialization

```mermaid
flowchart TD
Start(["Open Termly Fees"]) --> LoadUser["Load current user and roles"]
LoadUser --> FetchFees["Fetch jmis_classfees"]
FetchFees --> RenderUI["Render fee sheets"]
RenderUI --> EditOrCreate{"Edit existing or Create new?"}
EditOrCreate --> |Edit| SubmitUpdates["Submit updates to jmis_classfees"]
EditOrCreate --> |Create| InsertNew["Insert new fee sheet into jmis_classfees"]
SubmitUpdates --> Refresh["Refresh list"]
InsertNew --> Refresh
Refresh --> End(["Done"])
```

**Diagram sources**
- [TermlyFees.jsx:115-198](file://src/pages_components/TermlyFees.jsx#L115-L198)

**Section sources**
- [TermlyFees.jsx:17-94](file://src/pages_components/TermlyFees.jsx#L17-L94)
- [TermlyFees.jsx:115-198](file://src/pages_components/TermlyFees.jsx#L115-L198)

### Payment Recorder (NewPayment.jsx)
Purpose:
- Record one or more payments per transaction
- Support partial payments by updating existing records
- Prevent duplicate payments within the same term
- Attach receipt images and send notifications
- Maintain audit logs

Key behaviors:
- Validates required fields before submission
- For each selected payment type:
  - Checks for existing record matching name, description, class, and term
  - If found, updates amountpaid (partial payment)
  - If not found, inserts a new payment record
- Sends email notifications on create/update
- Logs actions to audit table

Duplicate prevention:
- Query by name + description + class + currentterm
- If exists, update instead of insert

Partial payments:
- Adds new amount to existing amountpaid

Integration:
- Uses Supabase storage for receipt images
- Emits audit events and emails

```mermaid
sequenceDiagram
participant User as "Admin/User"
participant NP as "NewPayment.jsx"
participant DB as "Supabase"
participant Email as "Email Service"
participant Audit as "Audit Log"
User->>NP : Select payment types & amounts
NP->>NP : Validate required fields
loop For each selected payment
NP->>DB : SELECT * FROM jmis_paymentsinfo WHERE name, description, class, currentterm
alt Record exists
NP->>DB : UPDATE jmis_paymentsinfo SET amountpaid = old + new
NP->>Email : Notify payment updated
NP->>Audit : Log payment_update
else Record does not exist
NP->>DB : INSERT INTO jmis_paymentsinfo
NP->>Email : Notify payment created
NP->>Audit : Log payment_create
end
end
NP-->>User : Success and redirect
```

**Diagram sources**
- [NewPayment.jsx:158-292](file://src/pages_components/NewPayment.jsx#L158-L292)

**Section sources**
- [NewPayment.jsx:158-292](file://src/pages_components/NewPayment.jsx#L158-L292)

### App Payments Route (app/apppayments/page.tsx)
Purpose:
- Renders the NewPayment component as a client-side page

Behavior:
- Imports and returns NewPayment

**Section sources**
- [app\apppayments\page.tsx:1-8](file://app/apppayments/page.tsx#L1-L8)

### Class-Specific Next-Term Fees (Setting.jsx + class_fees_setup.sql)
Purpose:
- Provide a settings UI to set next-term fees per class
- Store values in jmis_class_specific_fees

Schema:
- jmis_class_specific_fees: id, class_name (unique), next_term_fees, timestamps
- Default rows seeded for common classes
- Index on class_name for performance
- Flag use_class_specific_fees added to jmis_settings

UI:
- Iterates over class fees and allows inline editing
- Persists changes through an update function (not shown here)

```mermaid
flowchart TD
OpenSettings["Open Settings"] --> LoadClassFees["Load jmis_class_specific_fees"]
LoadClassFees --> RenderInputs["Render inputs per class"]
RenderInputs --> UpdateFee["Update next_term_fees for class"]
UpdateFee --> Save["Persist to jmis_class_specific_fees"]
Save --> Done(["Done"])
```

**Diagram sources**
- [class_fees_setup.sql:1-38](file://src/api/class_fees_setup.sql#L1-L38)
- [Setting.jsx:707-735](file://src/pages_components/Setting.jsx#L707-L735)

**Section sources**
- [class_fees_setup.sql:1-38](file://src/api/class_fees_setup.sql#L1-L38)
- [Setting.jsx:707-735](file://src/pages_components/Setting.jsx#L707-L735)

## Dependency Analysis
- TermlyFees.jsx depends on Supabase client to read/write jmis_classfees
- NewPayment.jsx depends on Supabase client to read/write jmis_paymentsinfo, storage for receipts, and external services for email and audit
- app/apppayments/page.tsx depends on NewPayment.jsx
- Setting.jsx interacts with jmis_class_specific_fees (schema defined in class_fees_setup.sql)

```mermaid
graph LR
TF["TermlyFees.jsx"] --> DB1["Supabase: jmis_classfees"]
NP["NewPayment.jsx"] --> DB2["Supabase: jmis_paymentsinfo"]
NP --> Storage["Supabase Storage"]
NP --> Email["Email Service"]
NP --> Audit["Audit Log"]
APP["app/apppayments/page.tsx"] --> NP
SET["Setting.jsx"] --> DB3["Supabase: jmis_class_specific_fees"]
```

**Diagram sources**
- [TermlyFees.jsx:115-198](file://src/pages_components/TermlyFees.jsx#L115-L198)
- [NewPayment.jsx:158-292](file://src/pages_components/NewPayment.jsx#L158-L292)
- [app\apppayments\page.tsx:1-8](file://app/apppayments/page.tsx#L1-L8)
- [class_fees_setup.sql:1-38](file://src/api/class_fees_setup.sql#L1-L38)
- [Setting.jsx:707-735](file://src/pages_components/Setting.jsx#L707-L735)

**Section sources**
- [TermlyFees.jsx:115-198](file://src/pages_components/TermlyFees.jsx#L115-L198)
- [NewPayment.jsx:158-292](file://src/pages_components/NewPayment.jsx#L158-L292)
- [app\apppayments\page.tsx:1-8](file://app/apppayments/page.tsx#L1-L8)
- [class_fees_setup.sql:1-38](file://src/api/class_fees_setup.sql#L1-L38)
- [Setting.jsx:707-735](file://src/pages_components/Setting.jsx#L707-L735)

## Performance Considerations
- Batch updates: TermlyFees.jsx updates multiple fee rows in sequence; consider batching server-side or using transactions where supported.
- Indexing: jmis_class_specific_fees includes an index on class_name to optimize lookups.
- Parallel fetches: Initialization in TermlyFees.jsx and NewPayment.jsx uses parallel queries to reduce load time.
- Avoid redundant re-renders: Memoize computed totals and derived lists in components to minimize unnecessary UI updates.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Authentication errors: Ensure the user is authenticated and has appropriate roles. Both TermlyFees.jsx and NewPayment.jsx check user roles and redirect unauthorized users.
- Data fetch failures: Network or permission issues may cause failed reads/writes; verify Supabase connection and RLS policies.
- Duplicate payments: If duplicate entries appear, confirm that the query keys (name, description, class, currentterm) match expectations.
- Partial payment updates: Verify that existing records are being located correctly and that numeric parsing handles currency formats.
- Email/Audit failures: Check service configurations and permissions for sending emails and writing audit logs.

**Section sources**
- [TermlyFees.jsx:115-168](file://src/pages_components/TermlyFees.jsx#L115-L168)
- [NewPayment.jsx:158-292](file://src/pages_components/NewPayment.jsx#L158-L292)

## Conclusion
The fee management system provides robust tools for defining class-based fee structures, configuring termly fees, and recording payments with safeguards against duplicates and support for partial payments. The architecture cleanly separates configuration, payment recording, and storage concerns while integrating notifications and auditing for accountability. Administrators can manage both termly fee sheets and next-term class fees through dedicated UIs backed by well-defined database schemas.

[No sources needed since this section summarizes without analyzing specific files]