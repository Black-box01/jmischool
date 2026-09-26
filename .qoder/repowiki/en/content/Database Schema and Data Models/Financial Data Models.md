# Financial Data Models

<cite>
**Referenced Files in This Document**
- [class_fees_setup.sql](file://src/api/class_fees_setup.sql)
- [class_fees_prenursery_update.sql](file://src/api/class_fees_prenursery_update.sql)
- [TermlyFees.jsx](file://src/pages_components/TermlyFees.jsx)
- [NewPayment.jsx](file://src/pages_components/NewPayment.jsx)
- [NewPaymentWithPaystack.jsx](file://src/pages_components/NewPaymentWithPaystack.jsx)
- [ClassPayment.jsx](file://src/pages_components/ClassPayment.jsx)
- [Receipt.jsx](file://src/pages_components/Receipt.jsx)
- [auditLog.js](file://src/api/auditLog.js)
- [AuditLogs.jsx](file://src/pages_components/AuditLogs.jsx)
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
10. [Appendices](#appendices)

## Introduction
This document describes the financial data model for fee structures, payment records, and class-specific fee configurations. It explains how classes relate to fee types, how payments are tracked and reported, and how audit trails support compliance. It also includes sample queries for fee collection reports, outstanding balances, and payment verification, along with security and audit considerations.

## Project Structure
The financial features span database migrations (SQL), admin UI components for fee setup and payment recording, and audit logging utilities:
- Database schema and migrations define tables for class-level fees and settings.
- Admin pages manage termly fees per class and record payments.
- Payment flows integrate with external gateways and persist receipts.
- Audit logs capture administrative actions on financial data.

```mermaid
graph TB
subgraph "Database"
A["jmis_classfees"]
B["jmis_class_specific_fees"]
C["jmis_paymentsinfo"]
D["jmis_auditlogs"]
E["jmis_settings"]
end
subgraph "Admin UI"
F["TermlyFees.jsx"]
G["NewPayment.jsx"]
H["NewPaymentWithPaystack.jsx"]
I["ClassPayment.jsx"]
J["Receipt.jsx"]
end
subgraph "Utilities"
K["auditLog.js"]
L["AuditLogs.jsx"]
end
F --> A
G --> C
H --> C
I --> A
I --> C
J --> C
G --> D
H --> D
K --> D
L --> D
E -.-> B
```

**Diagram sources**
- [class_fees_setup.sql:4-10](file://src/api/class_fees_setup.sql#L4-L10)
- [class_fees_prenursery_update.sql:5-13](file://src/api/class_fees_prenursery_update.sql#L5-L13)
- [TermlyFees.jsx:129-146](file://src/pages_components/TermlyFees.jsx#L129-L146)
- [NewPayment.jsx:184-270](file://src/pages_components/NewPayment.jsx#L184-L270)
- [NewPaymentWithPaystack.jsx:131-155](file://src/pages_components/NewPaymentWithPaystack.jsx#L131-L155)
- [ClassPayment.jsx:55-78](file://src/pages_components/ClassPayment.jsx#L55-L78)
- [Receipt.jsx:149-163](file://src/pages_components/Receipt.jsx#L149-L163)
- [auditLog.js:21-38](file://src/api/auditLog.js#L21-L38)
- [AuditLogs.jsx:67-84](file://src/pages_components/AuditLogs.jsx#L67-L84)
- [Setting.jsx:227-243](file://src/pages_components/Setting.jsx#L227-L243)

**Section sources**
- [class_fees_setup.sql:1-38](file://src/api/class_fees_setup.sql#L1-L38)
- [class_fees_prenursery_update.sql:1-32](file://src/api/class_fees_prenursery_update.sql#L1-L32)
- [TermlyFees.jsx:1-335](file://src/pages_components/TermlyFees.jsx#L1-L335)
- [NewPayment.jsx:1-675](file://src/pages_components/NewPayment.jsx#L1-L675)
- [NewPaymentWithPaystack.jsx:123-155](file://src/pages_components/NewPaymentWithPaystack.jsx#L123-L155)
- [ClassPayment.jsx:1-286](file://src/pages_components/ClassPayment.jsx#L1-L286)
- [Receipt.jsx:1-364](file://src/pages_components/Receipt.jsx#L1-L364)
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [AuditLogs.jsx:1-180](file://src/pages_components/AuditLogs.jsx#L1-L180)
- [Setting.jsx:218-251](file://src/pages_components/Setting.jsx#L218-L251)

## Core Components
- Fee configuration tables:
  - jmis_classfees: stores termly fee values by class and category (school fees, uniforms, textbooks, exercise books, levies). Includes pre-nursery fields for Prenursery 1 and Prenursery 2.
  - jmis_class_specific_fees: stores next-term fees per class name and a feature flag in jmis_settings to enable class-specific fees.
- Payment records:
  - jmis_paymentsinfo: captures student name, class, term, description (fee type), amount paid, date, invoice number, payment description, receipt image URL, and user reference.
- Audit trail:
  - jmis_auditlogs: records actor email, role, action, target table, record ID, and details JSON.

Key relationships:
- Payments reference class and term; debt is computed against jmis_classfees values.
- Receipt images are stored in object storage and linked via URL in jmis_paymentsinfo.receiptimage.
- Audit logs are appended for create/update/delete operations on payments.

**Section sources**
- [class_fees_prenursery_update.sql:5-13](file://src/api/class_fees_prenursery_update.sql#L5-L13)
- [class_fees_setup.sql:4-10](file://src/api/class_fees_setup.sql#L4-L10)
- [NewPayment.jsx:170-182](file://src/pages_components/NewPayment.jsx#L170-L182)
- [auditLog.js:21-38](file://src/api/auditLog.js#L21-L38)

## Architecture Overview
The system combines client-side admin interfaces with Supabase-backed tables and storage. Fees are configured per class; payments are recorded and optionally integrated with payment gateways; receipts are uploaded and displayed; all changes are audited.

```mermaid
sequenceDiagram
participant Admin as "Admin UI"
participant Termly as "TermlyFees.jsx"
participant PayUI as "NewPayment.jsx / NewPaymentWithPaystack.jsx"
participant DB as "Supabase Tables"
participant Store as "Object Storage"
participant Audit as "auditLog.js"
Admin->>Termly : Load and edit class fees
Termly->>DB : Update jmis_classfees rows
Admin->>PayUI : Record payment(s)
PayUI->>Store : Upload receipt image (optional)
PayUI->>DB : Insert or update jmis_paymentsinfo
PayUI->>Audit : Log payment_create/payment_update
Admin->>DB : Query jmis_paymentsinfo + jmis_classfees
DB-->>Admin : Render reports and debt status
```

**Diagram sources**
- [TermlyFees.jsx:184-215](file://src/pages_components/TermlyFees.jsx#L184-L215)
- [NewPayment.jsx:449-477](file://src/pages_components/NewPayment.jsx#L449-L477)
- [NewPayment.jsx:184-270](file://src/pages_components/NewPayment.jsx#L184-L270)
- [auditLog.js:21-38](file://src/api/auditLog.js#L21-L38)

## Detailed Component Analysis

### Fee Setup Schema and Class-Specific Fees
- jmis_classfees:
  - Contains numeric and text fields for school fees, uniforms, textbooks, exercise books, and other levies across classes including Pre-Nursery 1 and Pre-Nursery 2.
  - Updated via TermlyFees.jsx which loads, edits, and persists rows.
- jmis_class_specific_fees:
  - Stores next_term_fees per class_name and an index on class_name for performance.
  - Feature toggle use_class_specific_fees added to jmis_settings.

```mermaid
erDiagram
JMIS_CLASSFEES {
int id PK
numeric prenursery1
numeric prenursery2
text prenursery1uniform
text prenursery2uniform
text prenursery1textbook
text prenursery2textbook
text prenursery1exercisebook
text prenursery2exercisebook
numeric creche
numeric nursery1
numeric nursery2
numeric year1
numeric year2
numeric year3
numeric year4
numeric year5
numeric year6
numeric year7
numeric year8
numeric year9
text clubFee
text nurseryuniform
text yearuniform
text partyfee
text prenursery1textbook
text prenursery2textbook
text nursery1textbook
text nursery2textbook
text year1textbook
text year2textbook
text year3textbook
text year4textbook
text year5textbook
text year6textbook
text year7textbook
text year8textbook
text year9textbook
text prenursery1exercisebook
text prenursery2exercisebook
text nurseryexercisebook
text yearexercisebook
text year6exercisebook
text year7exercisebook
text year8exercisebook
text year9exercisebook
text excursionfees
text admissionForm
text tuitionFee
text learningResources
text lessonFee
text afterSchoolCare
text busFee
}
JMIS_CLASS_SPECIFIC_FEES {
int id PK
varchar class_name UK
decimal next_term_fees
timestamp created_at
timestamp updated_at
}
JMIS_SETTINGS {
uuid user_id PK
boolean use_class_specific_fees
}
JMIS_CLASSFEES ||--o{ JMIS_CLASS_SPECIFIC_FEES : "conceptual linkage via class_name"
JMIS_SETTINGS ||--|| JMIS_CLASS_SPECIFIC_FEES : "feature flag"
```

**Diagram sources**
- [class_fees_prenursery_update.sql:5-13](file://src/api/class_fees_prenursery_update.sql#L5-L13)
- [class_fees_setup.sql:4-10](file://src/api/class_fees_setup.sql#L4-L10)
- [class_fees_setup.sql:33-38](file://src/api/class_fees_setup.sql#L33-L38)

**Section sources**
- [class_fees_prenursery_update.sql:1-32](file://src/api/class_fees_prenursery_update.sql#L1-L32)
- [class_fees_setup.sql:1-38](file://src/api/class_fees_setup.sql#L1-L38)
- [TermlyFees.jsx:18-94](file://src/pages_components/TermlyFees.jsx#L18-L94)
- [TermlyFees.jsx:184-215](file://src/pages_components/TermlyFees.jsx#L184-L215)
- [Setting.jsx:227-243](file://src/pages_components/Setting.jsx#L227-L243)

### Payment Tracking and Receipt Generation
- jmis_paymentsinfo fields used:
  - name, class, currentterm, description, amountpaid, invoiceno, date, paymentdescription, receiptimage, user_id.
- Create/update logic:
  - If a matching record exists for the same student, class, description, and term, the amount is accumulated and metadata updated.
  - Otherwise, a new payment row is inserted.
- Receipts:
  - Optional image upload to object storage; URL persisted in receiptimage.
  - Receipt viewer allows viewing and downloading images.

```mermaid
flowchart TD
Start(["Start Payment"]) --> Validate["Validate inputs<br/>name, class, term, selected fees"]
Validate --> Exists{"Existing record<br/>for same student/class/description/term?"}
Exists -- Yes --> Accumulate["Accumulate amount<br/>update date & description"]
Exists -- No --> Insert["Insert new payment row"]
Accumulate --> AuditUpdate["Audit log: payment_update"]
Insert --> AuditCreate["Audit log: payment_create"]
AuditUpdate --> Done(["Done"])
AuditCreate --> Done
```

**Diagram sources**
- [NewPayment.jsx:158-291](file://src/pages_components/NewPayment.jsx#L158-L291)
- [NewPaymentWithPaystack.jsx:131-155](file://src/pages_components/NewPaymentWithPaystack.jsx#L131-L155)
- [auditLog.js:21-38](file://src/api/auditLog.js#L21-L38)

**Section sources**
- [NewPayment.jsx:158-291](file://src/pages_components/NewPayment.jsx#L158-L291)
- [NewPayment.jsx:449-477](file://src/pages_components/NewPayment.jsx#L449-L477)
- [NewPaymentWithPaystack.jsx:123-155](file://src/pages_components/NewPaymentWithPaystack.jsx#L123-L155)
- [Receipt.jsx:149-163](file://src/pages_components/Receipt.jsx#L149-L163)

### Class-Level Reporting and Outstanding Balances
- The ClassPayment view filters payments by class and term and computes debt relative to jmis_classfees values.
- Debt calculation maps class names to corresponding columns in jmis_classfees and compares amountpaid to the configured fee.

```mermaid
flowchart TD
Load["Load payments + class fees"] --> Filter["Filter by class and term"]
Filter --> Compute["Compute debt = amountpaid - class_fee"]
Compute --> Status{"Debt == 0?"}
Status -- Yes --> Paid["Mark as Paid"]
Status -- No --> Owing["Show owing amount"]
Paid --> Report["Render report"]
Owing --> Report
```

**Diagram sources**
- [ClassPayment.jsx:55-78](file://src/pages_components/ClassPayment.jsx#L55-L78)
- [ClassPayment.jsx:111-156](file://src/pages_components/ClassPayment.jsx#L111-L156)

**Section sources**
- [ClassPayment.jsx:55-78](file://src/pages_components/ClassPayment.jsx#L55-L78)
- [ClassPayment.jsx:111-156](file://src/pages_components/ClassPayment.jsx#L111-L156)

### Audit Trail and Compliance
- All payment create/update operations emit audit entries via auditLog.js into jmis_auditlogs.
- AuditLogs.jsx provides filtering by email, action, target table, and date range.

```mermaid
sequenceDiagram
participant UI as "NewPayment.jsx"
participant Log as "auditLog.js"
participant DB as "jmis_auditlogs"
UI->>Log : logAction({email, role, action, targetTable, recordId, details})
Log->>DB : INSERT audit entry (fire-and-forget)
DB-->>Log : OK or error (logged)
```

**Diagram sources**
- [NewPayment.jsx:230-268](file://src/pages_components/NewPayment.jsx#L230-L268)
- [auditLog.js:21-38](file://src/api/auditLog.js#L21-L38)
- [AuditLogs.jsx:67-84](file://src/pages_components/AuditLogs.jsx#L67-L84)

**Section sources**
- [auditLog.js:1-43](file://src/api/auditLog.js#L1-L43)
- [AuditLogs.jsx:1-180](file://src/pages_components/AuditLogs.jsx#L1-L180)

## Dependency Analysis
- TermlyFees.jsx depends on jmis_classfees for reading/writing fee sheets.
- NewPayment.jsx and NewPaymentWithPaystack.jsx depend on jmis_paymentsinfo and optionally object storage for receipts; both call auditLog.js for auditing.
- ClassPayment.jsx depends on jmis_paymentsinfo and jmis_classfees to compute debt and render reports.
- Receipt.jsx depends on jmis_paymentsinfo to map receipt images to payment metadata.

```mermaid
graph LR
Termly["TermlyFees.jsx"] --> CF["jmis_classfees"]
NP["NewPayment.jsx"] --> PI["jmis_paymentsinfo"]
NPP["NewPaymentWithPaystack.jsx"] --> PI
NP --> AL["auditLog.js"]
NPP --> AL
CP["ClassPayment.jsx"] --> PI
CP --> CF
RC["Receipt.jsx"] --> PI
```

**Diagram sources**
- [TermlyFees.jsx:184-215](file://src/pages_components/TermlyFees.jsx#L184-L215)
- [NewPayment.jsx:184-270](file://src/pages_components/NewPayment.jsx#L184-L270)
- [NewPaymentWithPaystack.jsx:131-155](file://src/pages_components/NewPaymentWithPaystack.jsx#L131-L155)
- [ClassPayment.jsx:55-78](file://src/pages_components/ClassPayment.jsx#L55-L78)
- [Receipt.jsx:149-163](file://src/pages_components/Receipt.jsx#L149-L163)
- [auditLog.js:21-38](file://src/api/auditLog.js#L21-L38)

**Section sources**
- [TermlyFees.jsx:184-215](file://src/pages_components/TermlyFees.jsx#L184-L215)
- [NewPayment.jsx:184-270](file://src/pages_components/NewPayment.jsx#L184-L270)
- [NewPaymentWithPaystack.jsx:131-155](file://src/pages_components/NewPaymentWithPaystack.jsx#L131-L155)
- [ClassPayment.jsx:55-78](file://src/pages_components/ClassPayment.jsx#L55-L78)
- [Receipt.jsx:149-163](file://src/pages_components/Receipt.jsx#L149-L163)
- [auditLog.js:21-38](file://src/api/auditLog.js#L21-L38)

## Performance Considerations
- Indexing:
  - An index exists on jmis_class_specific_fees(class_name) to optimize lookups by class.
- Query patterns:
  - Parallel fetching of auth and data reduces load time in admin pages.
- Recommendations:
  - Add indexes on frequently filtered columns in jmis_paymentsinfo such as class, currentterm, and name if not already present.
  - Paginate large result sets for payments and audit logs.
  - Cache class fees in application state during a session to avoid repeated reads.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Payments not appearing:
  - Verify that the correct class and term are selected and that the description matches expected fee types.
  - Check for duplicate accumulation behavior when re-submitting the same fee for the same term.
- Receipts not visible:
  - Ensure the receipt image was uploaded successfully and the URL is stored in jmis_paymentsinfo.receiptimage.
  - Confirm object storage permissions allow public access if using public URLs.
- Audit logs missing:
  - Audit logging is fire-and-forget; failures do not block UI but may be logged to console.
  - Use AuditLogs.jsx to filter by action and target_table to verify entries.

**Section sources**
- [NewPayment.jsx:184-270](file://src/pages_components/NewPayment.jsx#L184-L270)
- [NewPayment.jsx:449-477](file://src/pages_components/NewPayment.jsx#L449-L477)
- [auditLog.js:21-38](file://src/api/auditLog.js#L21-L38)
- [AuditLogs.jsx:67-84](file://src/pages_components/AuditLogs.jsx#L67-L84)

## Conclusion
The financial data model centers on two primary entities: class-level fee configurations and payment transactions. Fees are managed per class with explicit support for pre-nursery categories, while payments accumulate amounts per fee type per term. Reports compute outstanding balances by comparing paid amounts to configured fees. Audit logging ensures traceability for compliance. Security and performance should be reinforced with proper indexing, access controls, and pagination.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Data Model Summary
- jmis_classfees: Termly fee values by class and category, including pre-nursery fields.
- jmis_class_specific_fees: Next-term fees per class with a feature flag in jmis_settings.
- jmis_paymentsinfo: Transactional records of payments with optional receipt images.
- jmis_auditlogs: Immutable audit trail of administrative actions.

**Section sources**
- [class_fees_prenursery_update.sql:5-13](file://src/api/class_fees_prenursery_update.sql#L5-L13)
- [class_fees_setup.sql:4-10](file://src/api/class_fees_setup.sql#L4-L10)
- [NewPayment.jsx:170-182](file://src/pages_components/NewPayment.jsx#L170-L182)
- [auditLog.js:21-38](file://src/api/auditLog.js#L21-L38)

### Sample Queries
Note: Replace placeholders like TERM, CLASS, and DATE_RANGE with actual values.

- Fee collection report by class and term
  - Select student name, class, term, and total amount paid for school fees.
  - Example pattern: SELECT name, class, currentterm, SUM(amountpaid) AS total_paid FROM jmis_paymentsinfo WHERE description = 'School Fees' AND currentterm = 'TERM' GROUP BY name, class, currentterm ORDER BY class, name;

- Outstanding balances per student
  - Join payments with class fees to compute balance.
  - Example pattern: SELECT p.name, p.class, p.currentterm, SUM(p.amountpaid) AS paid, cf.creche AS fee_amount, SUM(p.amountpaid) - cf.creche AS balance FROM jmis_paymentsinfo p JOIN jmis_classfees cf ON 1=1 WHERE p.description = 'School Fees' AND p.currentterm = 'TERM' GROUP BY p.name, p.class, p.currentterm, cf.creche;

- Payment verification by invoice
  - Find a specific payment by invoice number.
  - Example pattern: SELECT * FROM jmis_paymentsinfo WHERE invoiceno = 'INVOICE_NUMBER';

- Audit trail for payment updates
  - Retrieve audit entries for payment modifications.
  - Example pattern: SELECT * FROM jmis_auditlogs WHERE action IN ('payment_create','payment_update') AND target_table = 'jmis_paymentsinfo' AND created_at BETWEEN 'START_DATE' AND 'END_DATE';

[No sources needed since this section provides general guidance]

### Security, Audit, and Compliance Considerations
- Access control:
  - Restrict fee management and payment recording to authorized users based on roles.
- Data integrity:
  - Enforce constraints on monetary fields and validate inputs before persistence.
- Audit requirements:
  - Maintain immutable audit logs for all financial transactions.
  - Retain logs according to policy and provide export capabilities.
- Privacy:
  - Avoid storing sensitive personal data beyond what is necessary.
  - Secure object storage for receipts and restrict access where possible.

[No sources needed since this section provides general guidance]