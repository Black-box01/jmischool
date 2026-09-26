# Payment Gateway Integration

<cite>
**Referenced Files in This Document**
- [NewPaymentWithPaystack.jsx](file://src/pages_components/NewPaymentWithPaystack.jsx)
- [NewPayment.jsx](file://src/pages_components/NewPayment.jsx)
- [page.tsx (payments)](file://app/payments/page.tsx)
- [package.json](file://package.json)
- [package-lock.json](file://package-lock.json)
- [class_fees_setup.sql](file://src/api/class_fees_setup.sql)
- [VERCEL_DEPLOYMENT_FIX.md](file://VERCEL_DEPLOYMENT_FIX.md)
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
This document explains the payment gateway integration for Flutterwave within the application, focusing on:
- API key configuration and environment setup
- Payment form handling and validation
- Transaction processing via Flutterwave React component
- Database recording and receipt printing
- Success and error handling patterns
- Fallback behavior when the gateway is unavailable
- Security considerations and PCI compliance guidance
- Webhook handling recommendations and transaction verification strategies

The implementation uses a Next.js client component that renders a Flutterwave payment button, constructs a payment configuration object, and upon success, records the payment in Supabase and prints a receipt. A separate admin-style payment page handles manual payments and includes email notifications and audit logging.

## Project Structure
The payment-related code is primarily located in:
- Client-side payment UI with Flutterwave integration: src/pages_components/NewPaymentWithPaystack.jsx
- Admin/manual payment entry: src/pages_components/NewPayment.jsx
- Next.js route entry points: app/payments/page.tsx and app/apppayments/page.tsx
- Dependencies and optional Flutterwave package: package.json and package-lock.json
- Class fees schema used by the UI to display fee options: src/api/class_fees_setup.sql
- Environment variable documentation: VERCEL_DEPLOYMENT_FIX.md

```mermaid
graph TB
subgraph "Next.js App"
PaymentsPage["app/payments/page.tsx"]
AppPaymentsPage["app/apppayments/page.tsx"]
end
subgraph "Client Components"
NewPaymentUI["src/pages_components/NewPaymentWithPaystack.jsx"]
ManualPaymentUI["src/pages_components/NewPayment.jsx"]
end
subgraph "External Services"
Flutterwave["Flutterwave Gateway"]
Supabase["Supabase DB & Auth"]
end
PaymentsPage --> NewPaymentUI
AppPaymentsPage --> ManualPaymentUI
NewPaymentUI --> Flutterwave
NewPaymentUI --> Supabase
ManualPaymentUI --> Supabase
```

**Diagram sources**
- [page.tsx (payments):1-8](file://app/payments/page.tsx#L1-L8)
- [NewPaymentWithPaystack.jsx:1-502](file://src/pages_components/NewPaymentWithPaystack.jsx#L1-L502)
- [NewPayment.jsx:1-675](file://src/pages_components/NewPayment.jsx#L1-L675)

**Section sources**
- [page.tsx (payments):1-8](file://app/payments/page.tsx#L1-L8)
- [NewPaymentWithPaystack.jsx:1-502](file://src/pages_components/NewPaymentWithPaystack.jsx#L1-L502)
- [NewPayment.jsx:1-675](file://src/pages_components/NewPayment.jsx#L1-L675)

## Core Components
- Flutterwave Payment UI Component
  - Renders a payment form and integrates FlutterWaveButton from flutterwave-react-v3
  - Builds a payment configuration object including public_key, tx_ref, amount, currency, payment_options, customer details, and customizations
  - Handles success and close callbacks; on success, records payment in Supabase and prints a receipt
  - Implements fallbacks if the Flutterwave library is not available

- Manual Payment Entry Component
  - Provides a comprehensive form for selecting multiple payment types, entering amounts, and uploading receipts
  - Records or updates payments in Supabase, sends email notifications, and logs audit events

- Route Entrypoints
  - app/payments/page.tsx and app/apppayments/page.tsx render the respective components

**Section sources**
- [NewPaymentWithPaystack.jsx:11-22](file://src/pages_components/NewPaymentWithPaystack.jsx#L11-L22)
- [NewPaymentWithPaystack.jsx:218-234](file://src/pages_components/NewPaymentWithPaystack.jsx#L218-L234)
- [NewPaymentWithPaystack.jsx:236-249](file://src/pages_components/NewPaymentWithPaystack.jsx#L236-L249)
- [NewPaymentWithPaystack.jsx:117-191](file://src/pages_components/NewPaymentWithPaystack.jsx#L117-L191)
- [NewPayment.jsx:158-292](file://src/pages_components/NewPayment.jsx#L158-L292)
- [page.tsx (payments):1-8](file://app/payments/page.tsx#L1-L8)

## Architecture Overview
End-to-end flow for online payments using Flutterwave:

```mermaid
sequenceDiagram
participant User as "User"
participant UI as "NewPaymentWithPaystack.jsx"
participant FW as "Flutterwave"
participant DB as "Supabase"
User->>UI : Fill payment form and click Pay
UI->>FW : Open payment modal with config {public_key, tx_ref, amount, currency, payment_options, customer, customizations}
FW-->>UI : callback(response) on success
UI->>DB : createPayments() -> insert/update jmis_paymentsinfo
DB-->>UI : success/error
UI->>UI : printReceipt(receiptData)
UI-->>User : Show success toast and receipt
```

**Diagram sources**
- [NewPaymentWithPaystack.jsx:218-234](file://src/pages_components/NewPaymentWithPaystack.jsx#L218-L234)
- [NewPaymentWithPaystack.jsx:236-249](file://src/pages_components/NewPaymentWithPaystack.jsx#L236-L249)
- [NewPaymentWithPaystack.jsx:117-191](file://src/pages_components/NewPaymentWithPaystack.jsx#L117-L191)

## Detailed Component Analysis

### Flutterwave Payment Configuration Object
Key fields used to configure the Flutterwave payment:
- public_key: The Flutterwave public key for the environment
- tx_ref: Unique transaction reference generated per payment attempt
- amount: Amount to charge (from user input)
- currency: Currency code (e.g., NGN)
- payment_options: Allowed payment methods (card, bank transfer, USSD)
- customer: Customer email and name
- customizations: Title, description, logo URL

Implementation references:
- Config construction: [NewPaymentWithPaystack.jsx:218-234](file://src/pages_components/NewPaymentWithPaystack.jsx#L218-L234)
- Public key usage and placeholder note: [NewPaymentWithPaystack.jsx:219](file://src/pages_components/NewPaymentWithPaystack.jsx#L219)
- Environment variable documentation: [VERCEL_DEPLOYMENT_FIX.md:99](file://VERCEL_DEPLOYMENT_FIX.md#L99)

Security note:
- Replace the hardcoded public key with an environment variable at runtime.
- Do not commit secrets to version control.

**Section sources**
- [NewPaymentWithPaystack.jsx:218-234](file://src/pages_components/NewPaymentWithPaystack.jsx#L218-L234)
- [VERCEL_DEPLOYMENT_FIX.md:99](file://VERCEL_DEPLOYMENT_FIX.md#L99)

### Payment Form Handling and Validation
- The form collects payment title, term, student name, class, gender, invoice number, date, amount, and email.
- On submit, it validates required fields and shows user-friendly errors via toast notifications.
- It sets a loading state and prepares to trigger the Flutterwave payment modal.

References:
- Form fields and state: [NewPaymentWithPaystack.jsx:41-55](file://src/pages_components/NewPaymentWithPaystack.jsx#L41-L55)
- Submit handler and validation: [NewPaymentWithPaystack.jsx:251-259](file://src/pages_components/NewPaymentWithPaystack.jsx#L251-L259)

**Section sources**
- [NewPaymentWithPaystack.jsx:41-55](file://src/pages_components/NewPaymentWithPaystack.jsx#L41-L55)
- [NewPaymentWithPaystack.jsx:251-259](file://src/pages_components/NewPaymentWithPaystack.jsx#L251-L259)

### Transaction Processing and Callback Management
- On successful payment, the callback invokes createPayments to record the transaction in Supabase and then closes the Flutterwave modal programmatically.
- On close (user cancels), it displays a warning toast and resets UI state.

References:
- Success callback: [NewPaymentWithPaystack.jsx:236-242](file://src/pages_components/NewPaymentWithPaystack.jsx#L236-L242)
- Close callback: [NewPaymentWithPaystack.jsx:244-249](file://src/pages_components/NewPaymentWithPaystack.jsx#L244-L249)

**Section sources**
- [NewPaymentWithPaystack.jsx:236-249](file://src/pages_components/NewPaymentWithPaystack.jsx#L236-L249)

### Database Recording and Receipt Printing
- createPayments checks for existing payments matching name, description, class, and current term.
- If found, it updates the existing record’s amountpaid and date; otherwise, it inserts a new record.
- After success, it triggers printReceipt to generate and print a receipt window.

References:
- Upsert logic and DB operations: [NewPaymentWithPaystack.jsx:117-191](file://src/pages_components/NewPaymentWithPaystack.jsx#L117-L191)
- Receipt printing function: [NewPaymentWithPaystack.jsx:263-387](file://src/pages_components/NewPaymentWithPaystack.jsx#L263-L387)

```mermaid
flowchart TD
Start(["createPayments"]) --> CheckExisting["Query existing payment<br/>by name, description, class, term"]
CheckExisting --> Exists{"Record exists?"}
Exists --> |Yes| UpdateAmount["Update amountpaid and date"]
Exists --> |No| InsertNew["Insert new payment record"]
UpdateAmount --> PrintReceipt["printReceipt(receiptData)"]
InsertNew --> PrintReceipt
PrintReceipt --> End(["Done"])
```

**Diagram sources**
- [NewPaymentWithPaystack.jsx:117-191](file://src/pages_components/NewPaymentWithPaystack.jsx#L117-L191)
- [NewPaymentWithPaystack.jsx:263-387](file://src/pages_components/NewPaymentWithPaystack.jsx#L263-L387)

**Section sources**
- [NewPaymentWithPaystack.jsx:117-191](file://src/pages_components/NewPaymentWithPaystack.jsx#L117-L191)
- [NewPaymentWithPaystack.jsx:263-387](file://src/pages_components/NewPaymentWithPaystack.jsx#L263-L387)

### Fallback Mechanisms When Gateway Is Unavailable
- The component attempts to require flutterwave-react-v3 dynamically.
- If unavailable, it substitutes mock components and shows a message indicating the gateway is temporarily unavailable.

References:
- Dynamic import and fallback: [NewPaymentWithPaystack.jsx:11-22](file://src/pages_components/NewPaymentWithPaystack.jsx#L11-L22)

**Section sources**
- [NewPaymentWithPaystack.jsx:11-22](file://src/pages_components/NewPaymentWithPaystack.jsx#L11-L22)

### Error Handling Patterns
- Network or database errors are caught and surfaced to users via toast notifications.
- Missing or invalid form inputs produce immediate feedback before initiating payment.

References:
- Toast-based error handling in createPayments: [NewPaymentWithPaystack.jsx:140-178](file://src/pages_components/NewPaymentWithPaystack.jsx#L140-L178)
- Form validation errors: [NewPaymentWithPaystack.jsx:251-259](file://src/pages_components/NewPaymentWithPaystack.jsx#L251-L259)

**Section sources**
- [NewPaymentWithPaystack.jsx:140-178](file://src/pages_components/NewPaymentWithPaystack.jsx#L140-L178)
- [NewPaymentWithPaystack.jsx:251-259](file://src/pages_components/NewPaymentWithPaystack.jsx#L251-L259)

### Manual Payment Entry (Admin Flow)
- Allows selecting multiple payment titles, entering amounts, and uploading receipt images.
- Inserts or updates jmis_paymentsinfo, sends email notifications, and logs audit actions.

References:
- Payment creation/updating and notifications: [NewPayment.jsx:158-292](file://src/pages_components/NewPayment.jsx#L158-L292)
- Image upload and storage: [NewPayment.jsx:449-477](file://src/pages_components/NewPayment.jsx#L449-L477)

**Section sources**
- [NewPayment.jsx:158-292](file://src/pages_components/NewPayment.jsx#L158-L292)
- [NewPayment.jsx:449-477](file://src/pages_components/NewPayment.jsx#L449-L477)

### Webhook Handling and Transaction Verification
- No server-side webhook endpoint is present in this repository for verifying Flutterwave transactions.
- Recommended approach:
  - Create a secure serverless function or API route to receive Flutterwave webhooks.
  - Verify signatures using Flutterwave’s secret key on the server side.
  - Validate transaction status and reconcile with local records in jmis_paymentsinfo.
  - Implement idempotency to handle duplicate webhook deliveries.
  - Log all webhook events for auditing and reconciliation.

[No sources needed since this section provides general guidance]

### Security Considerations and PCI Compliance
- Use environment variables for sensitive keys; do not hardcode them in source files.
- Keep secret keys server-side only; expose only public keys to the client.
- Enforce HTTPS for all payment flows.
- Avoid storing sensitive card data locally; rely on the gateway’s hosted checkout.
- Validate and sanitize all inputs on both client and server sides.
- Implement rate limiting and fraud detection at the API layer.
- Maintain audit logs for payment-related actions.

[No sources needed since this section provides general guidance]

## Dependency Analysis
- The Flutterwave React integration is an optional dependency declared in package.json and resolved in package-lock.json.
- The component dynamically requires the library and gracefully degrades if missing.

```mermaid
graph LR
PackageJSON["package.json"] --> PkgLock["package-lock.json"]
PkgLock --> FWLib["flutterwave-react-v3"]
FWComponent["NewPaymentWithPaystack.jsx"] --> FWLib
```

**Diagram sources**
- [package.json:44](file://package.json#L44)
- [package-lock.json:5358-5367](file://package-lock.json#L5358-L5367)
- [NewPaymentWithPaystack.jsx:11-22](file://src/pages_components/NewPaymentWithPaystack.jsx#L11-L22)

**Section sources**
- [package.json:44](file://package.json#L44)
- [package-lock.json:5358-5367](file://package-lock.json#L5358-L5367)
- [NewPaymentWithPaystack.jsx:11-22](file://src/pages_components/NewPaymentWithPaystack.jsx#L11-L22)

## Performance Considerations
- Minimize redundant network calls by batching data fetches where possible.
- Debounce rapid UI interactions during payment initiation to prevent duplicate requests.
- Cache static assets like logos to reduce payload size.
- Ensure receipt printing does not block the main thread; use lightweight HTML/CSS for print windows.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Flutterwave not available:
  - Symptom: UI shows “Payment gateway temporarily unavailable”.
  - Cause: flutterwave-react-v3 not installed or failed to load.
  - Resolution: Install the dependency and ensure it is included in the build.

- Public key misconfiguration:
  - Symptom: Payment modal fails to open or returns authentication errors.
  - Cause: Incorrect or missing public_key.
  - Resolution: Set FLUTTERWAVE_PUBLIC_KEY in environment variables and inject into the config.

- Database write failures:
  - Symptom: Toast errors after successful payment.
  - Cause: Supabase permissions or schema mismatch.
  - Resolution: Verify RLS policies and table structure for jmis_paymentsinfo.

- Receipt not printing:
  - Symptom: Print window does not appear or fails to print.
  - Cause: Browser popup blocker or missing background image.
  - Resolution: Allow popups and ensure asset paths are correct.

**Section sources**
- [NewPaymentWithPaystack.jsx:11-22](file://src/pages_components/NewPaymentWithPaystack.jsx#L11-L22)
- [NewPaymentWithPaystack.jsx:218-234](file://src/pages_components/NewPaymentWithPaystack.jsx#L218-L234)
- [NewPaymentWithPaystack.jsx:263-387](file://src/pages_components/NewPaymentWithPaystack.jsx#L263-L387)

## Conclusion
The Flutterwave integration in this project centers around a client-side payment form that constructs a configuration object, opens the Flutterwave modal, and on success, records the payment in Supabase and prints a receipt. Robust fallbacks protect against missing dependencies, while clear error handling improves user experience. For production readiness, move sensitive configuration to environment variables, implement server-side webhook verification, and enforce security best practices to meet PCI compliance requirements.

[No sources needed since this section summarizes without analyzing specific files]