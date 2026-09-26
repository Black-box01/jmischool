# Receipt Generation and Financial Reporting

<cite>
**Referenced Files in This Document**
- [page.jsx](file://app/receipt/page.jsx)
- [Receipt.jsx](file://src/pages_components/Receipt.jsx)
- [NewPayment.jsx](file://src/pages_components/NewPayment.jsx)
- [FullPayment.jsx](file://src/pages_components/FullPayment.jsx)
- [ClassPayment.jsx](file://src/pages_components/ClassPayment.jsx)
- [emailNotificationService.js](file://src/api/emailNotificationService.js)
- [auditLog.js](file://src/api/auditLog.js)
- [route.ts](file://app/api/send-email/route.ts)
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
This document explains the receipt generation and financial reporting features of the application. It covers:
- The receipt template system and HTML/CSS styling for print-friendly receipts
- Dynamic data population from payment records
- The receipt printing workflow, including window management, print optimization, and PDF generation via browser print-to-PDF
- Financial reporting capabilities such as payment history tracking, balance calculations, and summaries
- Email notifications for payment events and audit trail logging
- Data integrity considerations and administrative review formats (Excel export)

## Project Structure
The receipt and payment features are implemented across client-side pages and components, with serverless API routes for email delivery.

```mermaid
graph TB
subgraph "Client Pages"
RCV["app/receipt/page.jsx"]
PAY["app/payments/page.tsx"]
APPAY["app/apppayments/page.tsx"]
end
subgraph "Components"
RCX["src/pages_components/Receipt.jsx"]
NPM["src/pages_components/NewPayment.jsx"]
FPM["src/pages_components/FullPayment.jsx"]
CLP["src/pages_components/ClassPayment.jsx"]
end
subgraph "Services & APIs"
EMS["src/api/emailNotificationService.js"]
AUD["src/api/auditLog.js"]
EMR["app/api/send-email/route.ts"]
end
RCV --> RCX
PAY --> NPM
APPAY --> NPM
NPM --> EMS
NPM --> AUD
FPM --> EMS
CLP --> EMS
EMS --> EMR
```

**Diagram sources**
- [page.jsx:1-24](file://app/receipt/page.jsx#L1-L24)
- [Receipt.jsx:1-364](file://src/pages_components/Receipt.jsx#L1-L364)
- [NewPayment.jsx:1-675](file://src/pages_components/NewPayment.jsx#L1-L675)
- [FullPayment.jsx:1-516](file://src/pages_components/FullPayment.jsx#L1-L516)
- [ClassPayment.jsx:1-200](file://src/pages_components/ClassPayment.jsx#L1-L200)
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)

**Section sources**
- [page.jsx:1-24](file://app/receipt/page.jsx#L1-L24)
- [Receipt.jsx:1-364](file://src/pages_components/Receipt.jsx#L1-L364)
- [NewPayment.jsx:1-675](file://src/pages_components/NewPayment.jsx#L1-L675)
- [FullPayment.jsx:1-516](file://src/pages_components/FullPayment.jsx#L1-L516)
- [ClassPayment.jsx:1-200](file://src/pages_components/ClassPayment.jsx#L1-L200)
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)

## Core Components
- Receipt viewer and uploader: Displays uploaded receipts, supports viewing and downloading, and associates receipts with payment metadata when available.
- Payment entry form: Collects student/class/term/payment details, uploads a receipt image, persists payment records, sends email notifications, and logs audit entries.
- Full payment ledger: Lists all payments, supports search/filter, edit/delete, per-receipt printing, and Excel export; computes total amounts.
- Class fees tracker: Aggregates school fee payments by class and term, calculates debt/overpayment, and provides printable reports.
- Email notification service: Resolves recipients from settings and sends emails via a Next.js API route using Gmail SMTP.
- Audit logger: Fire-and-forget logging of admin/teacher actions to an audit table.

Key responsibilities:
- Template rendering and print flow: NewPayment and FullPayment generate HTML for print windows.
- Data persistence: Supabase tables store payments and images.
- Notifications and auditing: Email and audit trails accompany create/update/delete operations.

**Section sources**
- [Receipt.jsx:1-364](file://src/pages_components/Receipt.jsx#L1-L364)
- [NewPayment.jsx:1-675](file://src/pages_components/NewPayment.jsx#L1-L675)
- [FullPayment.jsx:1-516](file://src/pages_components/FullPayment.jsx#L1-L516)
- [ClassPayment.jsx:1-200](file://src/pages_components/ClassPayment.jsx#L1-L200)
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)

## Architecture Overview
The receipt and financial reporting architecture combines client-side React components with serverless endpoints for email delivery.

```mermaid
sequenceDiagram
participant User as "User"
participant NP as "NewPayment.jsx"
participant SB as "Supabase"
participant ST as "Storage (images)"
participant EM as "emailNotificationService.js"
participant API as "send-email/route.ts"
participant AUD as "auditLog.js"
User->>NP : Fill payment form + upload receipt image
NP->>ST : Upload image (returns public URL)
NP->>SB : Insert/update jmis_paymentsinfo
NP->>EM : sendEmailNotification(subject, message)
EM->>API : POST /api/send-email
API-->>EM : { messageId }
NP->>AUD : logAction(action, details)
NP-->>User : Success toast + redirect
```

**Diagram sources**
- [NewPayment.jsx:158-292](file://src/pages_components/NewPayment.jsx#L158-L292)
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)
- [route.ts:49-121](file://app/api/send-email/route.ts#L49-L121)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

## Detailed Component Analysis

### Receipt Viewer and Uploader
Responsibilities:
- List receipts stored in a shared storage folder
- Associate each receipt with payment metadata (description, amount, date, term)
- Provide View and Download actions
- Support admin view of all users’ receipts

Key behaviors:
- Fetches payment records and maps them by image name
- Uses a CDN URL pattern to render images
- Opens receipts in a new tab for viewing
- Downloads receipts via Blob and temporary object URLs

```mermaid
flowchart TD
Start(["Load Receipt Page"]) --> Auth["Verify user and roles"]
Auth --> FetchPayments["Fetch jmis_paymentsinfo"]
FetchPayments --> MapPayments["Map payments by image name"]
MapPayments --> ListImages["List images from storage"]
ListImages --> RenderGrid["Render grid with View/Download"]
RenderGrid --> View["Open receipt in new tab"]
RenderGrid --> Download["Download receipt as file"]
```

**Diagram sources**
- [Receipt.jsx:87-195](file://src/pages_components/Receipt.jsx#L87-L195)
- [Receipt.jsx:238-364](file://src/pages_components/Receipt.jsx#L238-L364)

**Section sources**
- [page.jsx:1-24](file://app/receipt/page.jsx#L1-L24)
- [Receipt.jsx:1-364](file://src/pages_components/Receipt.jsx#L1-L364)

### Payment Entry and Receipt Printing
Responsibilities:
- Collect student/class/term/payment details
- Generate invoice number
- Upload receipt image and persist payment record(s)
- Send email notifications on create/update/delete
- Log audit entries
- Print a formatted receipt in a new window

Template and styling:
- Generates a self-contained HTML page with Bootstrap CSS
- Applies background image and styled sections for header/footer
- Populates fields dynamically from payment data

Print workflow:
- Opens a new window, writes HTML/CSS, waits for background image load, then triggers print dialog
- Supports reusing existing print window if open

```mermaid
sequenceDiagram
participant User as "User"
participant NP as "NewPayment.jsx"
participant ST as "Storage (images)"
participant SB as "Supabase"
participant EM as "emailNotificationService.js"
participant API as "send-email/route.ts"
participant AUD as "auditLog.js"
User->>NP : Select payments, enter details, upload image
NP->>ST : Upload image -> returns URL
NP->>SB : Upsert jmis_paymentsinfo (create or update)
NP->>EM : Notify about payment event
EM->>API : Send email
NP->>AUD : Log action
NP-->>User : Redirect to payments list
User->>NP : Click Print Receipt
NP->>NP : Open print window, write HTML/CSS
NP->>NP : Wait for background image loaded
NP->>NP : Trigger print()
```

**Diagram sources**
- [NewPayment.jsx:158-292](file://src/pages_components/NewPayment.jsx#L158-L292)
- [NewPayment.jsx:296-401](file://src/pages_components/NewPayment.jsx#L296-L401)
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)
- [route.ts:49-121](file://app/api/send-email/route.ts#L49-L121)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

**Section sources**
- [NewPayment.jsx:1-675](file://src/pages_components/NewPayment.jsx#L1-L675)

### Full Payment Ledger and Reporting
Responsibilities:
- Load all payment records
- Compute total amount paid
- Search by name/class/description and filter by term
- Edit/delete individual records
- Print per-receipt with styled HTML
- Export to Excel using xlsx

Financial summaries:
- Total amount paid displayed at footer
- Per-row formatting for currency and badges

Export:
- Client-side Excel export with sheet named “Payments”

```mermaid
flowchart TD
Load["Load payments from DB"] --> Calc["Compute totalAmountPaid"]
Calc --> Filter["Apply search and term filters"]
Filter --> Render["Render table with actions"]
Render --> Edit["Edit row inline"]
Render --> Delete["Delete row with notification"]
Render --> Print["Print receipt for row"]
Render --> Export["Export to Excel"]
```

**Diagram sources**
- [FullPayment.jsx:88-106](file://src/pages_components/FullPayment.jsx#L88-L106)
- [FullPayment.jsx:188-195](file://src/pages_components/FullPayment.jsx#L188-L195)
- [FullPayment.jsx:197-265](file://src/pages_components/FullPayment.jsx#L197-L265)
- [FullPayment.jsx:267-276](file://src/pages_components/FullPayment.jsx#L267-L276)

**Section sources**
- [FullPayment.jsx:1-516](file://src/pages_components/FullPayment.jsx#L1-L516)

### Class Fees Tracker and Debt Calculation
Responsibilities:
- Fetch payments filtered to “School Fees”
- Fetch class fees configuration
- Compute debt per student as amount paid minus class fee
- Provide printable report of class-level payments and debt status

Debt logic:
- Normalizes class names to map to fee columns
- Computes debt = amountpaid - feeAmount
- Displays overpaid, paid, or owing states

```mermaid
flowchart TD
Init["Initialize: fetch payments, classFees"] --> Filter["Filter payments to School Fees"]
Filter --> MapClass["Normalize class name to fee key"]
MapClass --> Compute["Compute debt = amountpaid - feeAmount"]
Compute --> Report["Render table with debt status"]
Report --> Print["Open print window and print table"]
```

**Diagram sources**
- [ClassPayment.jsx:40-89](file://src/pages_components/ClassPayment.jsx#L40-L89)
- [ClassPayment.jsx:101-141](file://src/pages_components/ClassPayment.jsx#L101-L141)
- [ClassPayment.jsx:143-156](file://src/pages_components/ClassPayment.jsx#L143-L156)

**Section sources**
- [ClassPayment.jsx:1-200](file://src/pages_components/ClassPayment.jsx#L1-L200)

### Email Notification Service and API Route
Responsibilities:
- Resolve recipients from database settings (adminEmail and additionalEmails)
- Send emails via Next.js API route using Gmail SMTP
- Return success/error responses with message IDs

Configuration:
- Requires environment variables for Gmail credentials
- Reads recipients from jmis_settings

```mermaid
sequenceDiagram
participant Comp as "Component"
participant Svc as "emailNotificationService.js"
participant API as "send-email/route.ts"
participant SMTP as "Gmail SMTP"
Comp->>Svc : sendEmailNotification(subject, message)
Svc->>Svc : getEmailRecipients()
Svc->>API : POST /api/send-email {subject, message, recipients}
API->>SMTP : sendMail(mailOptions)
SMTP-->>API : { messageId }
API-->>Svc : { success, messageId }
Svc-->>Comp : { success, messageId }
```

**Diagram sources**
- [emailNotificationService.js:24-56](file://src/api/emailNotificationService.js#L24-L56)
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)
- [route.ts:49-121](file://app/api/send-email/route.ts#L49-L121)

**Section sources**
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)

### Audit Trail Logging
Responsibilities:
- Record admin/teacher actions with minimal overhead
- Exclude developer test accounts
- Fire-and-forget inserts to avoid blocking UI flows

Data captured:
- Actor email, role, action, target table, record ID, details snapshot

**Section sources**
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)

## Dependency Analysis
High-level dependencies between modules:

```mermaid
graph LR
NP["NewPayment.jsx"] --> EMS["emailNotificationService.js"]
NP --> AUD["auditLog.js"]
FPM["FullPayment.jsx"] --> EMS
CLP["ClassPayment.jsx"] --> EMS
EMS --> EMR["send-email/route.ts"]
RCX["Receipt.jsx"] --> SB["Supabase Storage"]
NP --> SB
FPM --> SB
CLP --> SB
```

**Diagram sources**
- [NewPayment.jsx:1-675](file://src/pages_components/NewPayment.jsx#L1-L675)
- [FullPayment.jsx:1-516](file://src/pages_components/FullPayment.jsx#L1-L516)
- [ClassPayment.jsx:1-200](file://src/pages_components/ClassPayment.jsx#L1-L200)
- [Receipt.jsx:1-364](file://src/pages_components/Receipt.jsx#L1-L364)
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)

**Section sources**
- [NewPayment.jsx:1-675](file://src/pages_components/NewPayment.jsx#L1-L675)
- [FullPayment.jsx:1-516](file://src/pages_components/FullPayment.jsx#L1-L516)
- [ClassPayment.jsx:1-200](file://src/pages_components/ClassPayment.jsx#L1-L200)
- [Receipt.jsx:1-364](file://src/pages_components/Receipt.jsx#L1-L364)
- [emailNotificationService.js:1-127](file://src/api/emailNotificationService.js#L1-L127)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [route.ts:1-121](file://app/api/send-email/route.ts#L1-L121)

## Performance Considerations
- Parallel data fetching: Components use Promise.all to fetch auth and data concurrently, reducing initial load time.
- Print window optimization: Background image load is detected before triggering print to ensure consistent output.
- Client-side exports: Excel export uses in-browser libraries to avoid server load.
- Fire-and-forget audits: Audit logging does not block critical paths.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Email not sent:
  - Verify Gmail credentials are set in environment variables.
  - Ensure recipients are configured in jmis_settings (adminEmail and additionalEmails).
  - Check API route response for error messages.
- Print window blocked:
  - Allow pop-ups in the browser for the site.
  - Ensure background image loads before print is triggered.
- Missing receipts:
  - Confirm storage permissions and bucket access.
  - Validate that payment records include receiptimage and match image names.
- Audit logs missing:
  - Confirm actor email is not excluded and is not “Unknown User”.
  - Verify network requests to Supabase are successful.

**Section sources**
- [route.ts:49-121](file://app/api/send-email/route.ts#L49-L121)
- [emailNotificationService.js:70-121](file://src/api/emailNotificationService.js#L70-L121)
- [auditLog.js:21-42](file://src/api/auditLog.js#L21-L42)

## Conclusion
The application provides a robust receipt and financial reporting system:
- Receipt templates are generated client-side with print-optimized HTML/CSS and dynamic data binding.
- The printing workflow uses dedicated print windows with background image readiness checks.
- Financial reporting includes comprehensive payment history, searchable and filterable views, per-receipt printing, and Excel export.
- Automated email notifications and audit trails support accountability and administrative oversight.
- Data integrity is reinforced through careful mapping of receipts to payment records and consistent field usage across components.

[No sources needed since this section summarizes without analyzing specific files]