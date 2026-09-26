# Payment Processing System

<cite>
**Referenced Files in This Document**
- [app/paystack/page.jsx](file://app/paystack/page.jsx)
- [app/paystack/layout.tsx](file://app/paystack/layout.tsx)
- [src/pages_components/NewPaymentWithPaystack.jsx](file://src/pages_components/NewPaymentWithPaystack.jsx)
- [src/pages_components/Receipt.jsx](file://src/pages_components/Receipt.jsx)
- [src/pages_components/NewPayment.jsx](file://src/pages_components/NewPayment.jsx)
- [src/pages_components/TermlyFees.jsx](file://src/pages_components/TermlyFees.jsx)
- [src/api/emailNotificationService.js](file://src/api/emailNotificationService.js)
- [app/api/send-email/route.ts](file://app/api/send-email/route.ts)
- [src/api/auditLog.js](file://src/api/auditLog.js)
- [src/api/class_fees_setup.sql](file://src/api/class_fees_setup.sql)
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
This document explains the payment processing system used by the school management application. It covers fee management, payment initiation and recording, receipt generation, email notifications, auditing, and financial reporting workflows. It also documents the Paystack integration points present in the codebase and clarifies current limitations (for example, webhook handling is not implemented). The content is written for finance administrators while providing technical depth for customization.

## Project Structure
The payment system spans Next.js app routes and React components:
- App routes expose pages for payments and a placeholder route for Paystack.
- Core UI logic lives in page components that handle forms, data persistence, receipts, and notifications.
- Email delivery uses a server-side API route backed by SMTP.
- Auditing is performed via a helper that writes to an audit log table.
- Fee configuration is managed through a dedicated admin interface and database schema.

```mermaid
graph TB
subgraph "Next.js App Routes"
PAY["app/paystack/page.jsx"]
LAYOUT["app/paystack/layout.tsx"]
EMAIL_API["app/api/send-email/route.ts"]
end
subgraph "UI Components"
NPW["src/pages_components/NewPaymentWithPaystack.jsx"]
NP["src/pages_components/NewPayment.jsx"]
RCPT["src/pages_components/Receipt.jsx"]
TF["src/pages_components/TermlyFees.jsx"]
end
subgraph "Services & Utils"
EMAIL_SVC["src/api/emailNotificationService.js"]
AUDIT["src/api/auditLog.js"]
DB_SCHEMA["src/api/class_fees_setup.sql"]
end
PAY --> NPW
LAYOUT --> PAY
NPW --> EMAIL_SVC
NP --> EMAIL_SVC
NP --> AUDIT
EMAIL_SVC --> EMAIL_API
RCPT --> EMAIL_SVC
TF --> DB_SCHEMA
```

**Diagram sources**
- [app/paystack/page.jsx:1-8](file://app/paystack/page.jsx#L1-L8)
- [app/paystack/layout.tsx:1-11](file://app/paystack/layout.tsx#L1-L11)
- [src/pages_components/NewPaymentWithPaystack.jsx:1-502](file://src/pages_components/NewPaymentWithPaystack.jsx#L1-L502)
- [src/pages_components/NewPayment.jsx:1-675](file://src/pages_components/NewPayment.jsx#L1-L675)
- [src/pages_components/Receipt.jsx:1-364](file://src/pages_components/Receipt.jsx#L1-L364)
- [src/pages_components/TermlyFees.jsx:1-335](file://src/pages_components/TermlyFees.jsx#L1-L335)
- [src/api/emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [src/api/auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [src/api/class_fees_setup.sql:1-38](file://src/api/class_fees_setup.sql#L1-L38)

**Section sources**
- [app/paystack/page.jsx:1-8](file://app/paystack/page.jsx#L1-L8)
- [app/paystack/layout.tsx:1-11](file://app/paystack/layout.tsx#L1-L11)
- [src/pages_components/NewPaymentWithPaystack.jsx:1-502](file://src/pages_components/NewPaymentWithPaystack.jsx#L1-L502)
- [src/pages_components/NewPayment.jsx:1-675](file://src/pages_components/NewPayment.jsx#L1-L675)
- [src/pages_components/Receipt.jsx:1-364](file://src/pages_components/Receipt.jsx#L1-L364)
- [src/pages_components/TermlyFees.jsx:1-335](file://src/pages_components/TermlyFees.jsx#L1-L335)
- [src/api/emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [src/api/auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [src/api/class_fees_setup.sql:1-38](file://src/api/class_fees_setup.sql#L1-L38)

## Core Components
- Payment initiation and recording:
  - NewPaymentWithPaystack: client-side form to initiate payments and persist records; includes receipt printing.
  - NewPayment: admin-facing form to record multiple payments, upload receipts, send notifications, and audit actions.
- Receipts:
  - Receipt: view and download uploaded receipts; associates images with payment records.
- Fee management:
  - TermlyFees: admin interface to manage termly fees across classes.
- Notifications:
  - emailNotificationService: composes and sends emails via /api/send-email.
  - send-email route: SMTP-based email delivery using environment variables.
- Auditing:
  - auditLog: fire-and-forget logging of administrative actions.

**Section sources**
- [src/pages_components/NewPaymentWithPaystack.jsx:1-502](file://src/pages_components/NewPaymentWithPaystack.jsx#L1-L502)
- [src/pages_components/NewPayment.jsx:1-675](file://src/pages_components/NewPayment.jsx#L1-L675)
- [src/pages_components/Receipt.jsx:1-364](file://src/pages_components/Receipt.jsx#L1-L364)
- [src/pages_components/TermlyFees.jsx:1-335](file://src/pages_components/TermlyFees.jsx#L1-L335)
- [src/api/emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [src/api/auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)

## Architecture Overview
The system follows a client-server pattern:
- Client components collect payment data, optionally integrate with a payment gateway, and persist transactions to the database.
- On success, clients generate printable receipts and send email notifications.
- Administrative actions are audited.
- Fee schedules are maintained centrally and consumed by payment flows.

```mermaid
sequenceDiagram
participant Admin as "Admin UI"
participant NP as "NewPayment.jsx"
participant NPW as "NewPaymentWithPaystack.jsx"
participant Supabase as "Supabase DB"
participant EmailSvc as "emailNotificationService.js"
participant EmailAPI as "/api/send-email"
participant Audit as "auditLog.js"
Admin->>NP : Record new payment(s)
NP->>Supabase : Insert/update jmis_paymentsinfo
NP->>EmailSvc : Send notification
EmailSvc->>EmailAPI : POST subject/message/recipients
EmailAPI-->>EmailSvc : Success/failure
NP->>Audit : Log action (fire-and-forget)
Admin->>NPW : Initiate online payment
NPW->>Supabase : Create/update payment record
NPW->>EmailSvc : Send notification
NPW->>NPW : Generate/print receipt
```

**Diagram sources**
- [src/pages_components/NewPayment.jsx:158-292](file://src/pages_components/NewPayment.jsx#L158-L292)
- [src/pages_components/NewPaymentWithPaystack.jsx:117-191](file://src/pages_components/NewPaymentWithPaystack.jsx#L117-L191)
- [src/api/emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)
- [app/api/send-email/route.ts:49-121](file://app/api/send-email/route.ts#L49-L121)
- [src/api/auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

## Detailed Component Analysis

### Fee Management (Termly Fees)
- Purpose: Allow administrators to define or update termly fees per class and category (school fees, uniforms, textbooks, exercise books, levies).
- Data model: Uses a single settings-like table for fee values; the setup script also defines a separate class-specific fees table and a feature flag column.
- UI flow:
  - Load existing fee sheets.
  - Edit fields inline and save updates.
  - Optionally create a new fee sheet if none exists.
- Security: Restricted to users identified as admins based on user auth records.

```mermaid
flowchart TD
Start(["Open Termly Fees"]) --> Load["Load fee sheets from DB"]
Load --> HasSheets{"Any fee sheets?"}
HasSheets --> |Yes| Edit["Edit fields inline"]
HasSheets --> |No| Create["Create new fee sheet"]
Edit --> Save["Save all changes"]
Create --> Save
Save --> Refresh["Refresh fee list"]
Refresh --> End(["Done"])
```

**Diagram sources**
- [src/pages_components/TermlyFees.jsx:115-169](file://src/pages_components/TermlyFees.jsx#L115-L169)
- [src/pages_components/TermlyFees.jsx:184-215](file://src/pages_components/TermlyFees.jsx#L184-L215)
- [src/api/class_fees_setup.sql:1-38](file://src/api/class_fees_setup.sql#L1-L38)

**Section sources**
- [src/pages_components/TermlyFees.jsx:1-335](file://src/pages_components/TermlyFees.jsx#L1-L335)
- [src/api/class_fees_setup.sql:1-38](file://src/api/class_fees_setup.sql#L1-L38)

### Payment Recording and Receipt Generation (Admin Flow)
- Purpose: Record one or more payments for a student, attach a receipt image, notify stakeholders, and audit the action.
- Key behaviors:
  - Validates required fields before submission.
  - Upserts payment records by matching name, description, class, and term; updates amount when same term exists.
  - Uploads receipt image to storage and persists its URL with the payment record.
  - Sends email notifications on create/update.
  - Logs audit entries for create/update actions.
  - Generates a printable receipt window.

```mermaid
sequenceDiagram
participant Admin as "Admin UI"
participant NP as "NewPayment.jsx"
participant Storage as "Supabase Storage"
participant DB as "Supabase DB"
participant Email as "Email Service"
participant Audit as "Audit Logger"
Admin->>NP : Select payments, enter details, upload receipt
NP->>Storage : Upload receipt image
Storage-->>NP : Public URL
NP->>DB : Upsert jmis_paymentsinfo (create or update)
NP->>Email : Send notification (create/update)
NP->>Audit : Log action (fire-and-forget)
NP->>NP : Open print window and render receipt
```

**Diagram sources**
- [src/pages_components/NewPayment.jsx:158-292](file://src/pages_components/NewPayment.jsx#L158-L292)
- [src/pages_components/NewPayment.jsx:449-477](file://src/pages_components/NewPayment.jsx#L449-L477)
- [src/pages_components/NewPayment.jsx:296-401](file://src/pages_components/NewPayment.jsx#L296-L401)
- [src/api/emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)
- [src/api/auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

**Section sources**
- [src/pages_components/NewPayment.jsx:1-675](file://src/pages_components/NewPayment.jsx#L1-L675)

### Online Payment Initiation (Paystack Placeholder)
- Purpose: Provide a UI to initiate online payments and persist payment records.
- Current state:
  - The Paystack page renders NewPaymentWithPaystack.
  - The component contains Flutterwave integration code and references to Paystack in comments and a sample file.
  - There is no active Paystack button or webhook handler in the main component.
- Behavior:
  - Collects payment details and generates invoice numbers.
  - Persists or updates payment records in the database.
  - Prints a receipt after successful creation/update.
  - Includes error handling and toast notifications.

```mermaid
flowchart TD
Start(["Open Paystack Page"]) --> Render["Render NewPaymentWithPaystack"]
Render --> Form["Collect payment details"]
Form --> Validate{"All fields valid?"}
Validate --> |No| ShowError["Show validation error"]
Validate --> |Yes| Persist["Persist payment record"]
Persist --> Updated{"Record existed?"}
Updated --> |Yes| UpdateAmount["Update amount + date"]
Updated --> |No| CreateRecord["Create new record"]
UpdateAmount --> Print["Print receipt"]
CreateRecord --> Print
Print --> End(["Done"])
```

**Diagram sources**
- [app/paystack/page.jsx:1-8](file://app/paystack/page.jsx#L1-L8)
- [src/pages_components/NewPaymentWithPaystack.jsx:112-191](file://src/pages_components/NewPaymentWithPaystack.jsx#L112-L191)
- [src/pages_components/NewPaymentWithPaystack.jsx:263-387](file://src/pages_components/NewPaymentWithPaystack.jsx#L263-L387)

**Section sources**
- [app/paystack/page.jsx:1-8](file://app/paystack/page.jsx#L1-L8)
- [app/paystack/layout.tsx:1-11](file://app/paystack/layout.tsx#L1-L11)
- [src/pages_components/NewPaymentWithPaystack.jsx:1-502](file://src/pages_components/NewPaymentWithPaystack.jsx#L1-L502)

### Receipt Viewing and Download
- Purpose: View and download receipts stored in shared storage; associate them with payment records where possible.
- Features:
  - Lists uploaded images from a shared folder.
  - Displays associated payment info (description, amount, date, term) when available.
  - Provides view and download actions.
  - Supports admin view of all users’ receipts.

```mermaid
flowchart TD
Start(["Open Receipts Page"]) --> Fetch["Fetch images from storage"]
Fetch --> MapPayments["Map payment info by image name"]
MapPayments --> RenderList["Render list with metadata"]
RenderList --> Action{"User clicks View/Download"}
Action --> |View| OpenTab["Open image in new tab"]
Action --> |Download| Blob["Fetch blob and trigger download"]
OpenTab --> End(["Done"])
Blob --> End
```

**Diagram sources**
- [src/pages_components/Receipt.jsx:144-195](file://src/pages_components/Receipt.jsx#L144-L195)
- [src/pages_components/Receipt.jsx:54-85](file://src/pages_components/Receipt.jsx#L54-L85)

**Section sources**
- [src/pages_components/Receipt.jsx:1-364](file://src/pages_components/Receipt.jsx#L1-L364)

### Email Notification Integration
- Purpose: Notify stakeholders about payment events.
- Flow:
  - Client calls emailNotificationService with subject and message.
  - Service resolves recipients from settings or provided array.
  - Service POSTs to /api/send-email with payload.
  - Server uses SMTP to deliver email and returns result.

```mermaid
sequenceDiagram
participant Client as "Client Component"
participant Svc as "emailNotificationService.js"
participant API as "/api/send-email"
participant SMTP as "Gmail SMTP"
Client->>Svc : sendEmailNotification(subject, message)
Svc->>Svc : Resolve recipients
Svc->>API : POST {subject, message, recipients}
API->>SMTP : sendMail()
SMTP-->>API : messageId
API-->>Svc : {messageId}
Svc-->>Client : {success, messageId}
```

**Diagram sources**
- [src/api/emailNotificationService.js:24-56](file://src/api/emailNotificationService.js#L24-L56)
- [src/api/emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)
- [app/api/send-email/route.ts:49-121](file://app/api/send-email/route.ts#L49-L121)

**Section sources**
- [src/api/emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)

### Auditing and Financial Data Integrity
- Purpose: Maintain an immutable trail of administrative actions related to payments.
- Implementation:
  - Fire-and-forget inserts into audit logs.
  - Excludes developer test accounts intentionally.
  - Captures actor email, role, action, target table, record ID, and details.

```mermaid
flowchart TD
Start(["Admin action"]) --> BuildEntry["Build audit entry"]
BuildEntry --> CheckDev{"Is dev/test account?"}
CheckDev --> |Yes| Skip["Skip logging"]
CheckDev --> |No| Insert["Insert into jmis_auditlogs (fire-and-forget)"]
Insert --> Done(["Done"])
Skip --> Done
```

**Diagram sources**
- [src/api/auditLog.js:5-8](file://src/api/auditLog.js#L5-L8)
- [src/api/auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

**Section sources**
- [src/api/auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [src/pages_components/NewPayment.jsx:217-268](file://src/pages_components/NewPayment.jsx#L217-L268)

## Dependency Analysis
Key dependencies and relationships:
- Pages depend on page components for business logic.
- Components depend on Supabase client for data operations.
- Email service depends on the server-side email API route.
- Auditing is decoupled and non-blocking.
- Fee management reads/writes to a dedicated table and supports a feature flag.

```mermaid
graph LR
PAY["app/paystack/page.jsx"] --> NPW["NewPaymentWithPaystack.jsx"]
NP["NewPayment.jsx"] --> EMAIL["emailNotificationService.js"]
NP --> AUDIT["auditLog.js"]
EMAIL --> EMAILAPI["/api/send-email"]
RCPT["Receipt.jsx"] --> SUPA["Supabase Client"]
NPW --> SUPA
NP --> SUPA
TF["TermlyFees.jsx"] --> SCHEMA["class_fees_setup.sql"]
```

**Diagram sources**
- [app/paystack/page.jsx:1-8](file://app/paystack/page.jsx#L1-L8)
- [src/pages_components/NewPaymentWithPaystack.jsx:1-502](file://src/pages_components/NewPaymentWithPaystack.jsx#L1-L502)
- [src/pages_components/NewPayment.jsx:1-675](file://src/pages_components/NewPayment.jsx#L1-L675)
- [src/pages_components/Receipt.jsx:1-364](file://src/pages_components/Receipt.jsx#L1-L364)
- [src/pages_components/TermlyFees.jsx:1-335](file://src/pages_components/TermlyFees.jsx#L1-L335)
- [src/api/emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [src/api/auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [src/api/class_fees_setup.sql:1-38](file://src/api/class_fees_setup.sql#L1-L38)

**Section sources**
- [app/paystack/page.jsx:1-8](file://app/paystack/page.jsx#L1-L8)
- [src/pages_components/NewPaymentWithPaystack.jsx:1-502](file://src/pages_components/NewPaymentWithPaystack.jsx#L1-L502)
- [src/pages_components/NewPayment.jsx:1-675](file://src/pages_components/NewPayment.jsx#L1-L675)
- [src/pages_components/Receipt.jsx:1-364](file://src/pages_components/Receipt.jsx#L1-L364)
- [src/pages_components/TermlyFees.jsx:1-335](file://src/pages_components/TermlyFees.jsx#L1-L335)
- [src/api/emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [app/api/send-email/route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)
- [src/api/auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [src/api/class_fees_setup.sql:1-38](file://src/api/class_fees_setup.sql#L1-L38)

## Performance Considerations
- Batch operations:
  - Use parallel queries where possible (e.g., fetching user roles and students concurrently).
- Avoid blocking on audits:
  - Keep audit logging fire-and-forget to prevent UI stalls.
- Receipt rendering:
  - Reuse print windows to avoid multiple open tabs.
- Email delivery:
  - Ensure SMTP credentials are configured to avoid retries and timeouts.
- Database indexing:
  - Ensure indexes exist on frequently queried columns such as name, class, and term for faster upsert checks.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Email not sending:
  - Verify SMTP environment variables are set.
  - Confirm recipients are configured in settings or passed explicitly.
  - Check server logs for SMTP errors.
- Payment record not created:
  - Validate required fields before submission.
  - Inspect network requests to Supabase and check for errors.
- Receipt not printing:
  - Ensure browser allows pop-ups and printing.
  - Confirm background image loads before triggering print.
- Paystack integration:
  - No active Paystack button or webhook is implemented in the main component; only placeholders and sample code exist.
  - To enable Paystack, implement a Paystack button and a secure server-side verification endpoint; do not rely solely on client callbacks.

**Section sources**
- [app/api/send-email/route.ts:64-71](file://app/api/send-email/route.ts#L64-L71)
- [src/api/emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)
- [src/pages_components/NewPayment.jsx:158-168](file://src/pages_components/NewPayment.jsx#L158-L168)
- [src/pages_components/NewPayment.jsx:296-401](file://src/pages_components/NewPayment.jsx#L296-L401)
- [src/pages_components/NewPaymentWithPaystack.jsx:117-191](file://src/pages_components/NewPaymentWithPaystack.jsx#L117-L191)

## Conclusion
The payment processing system provides robust tools for fee management, payment recording, receipt generation, email notifications, and auditing. While a Paystack placeholder exists, the production-ready path currently relies on manual payment recording and optional online payment initiation via a third-party widget. For full Paystack integration, implement server-side verification and webhook handling to ensure transaction integrity and security. Finance administrators can use the provided interfaces to manage fees, record payments, and review receipts, while developers can extend the system with additional gateways and reporting features.

[No sources needed since this section summarizes without analyzing specific files]