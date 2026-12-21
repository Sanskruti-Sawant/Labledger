# LabLedger

LabLedger helps a lab assistant find available equipment, record a checkout and confirm a return. Each physical device has a unique asset tag and its own loan history.

## Application Screenshots

### Inventory Dashboard
View equipment availability, search devices and
filter records by lending status.

![Inventory](LabLedger/docs/inventory.png)

### Equipment Registration
Register individual equipment using unique asset tags.

![Add Equipment](LabLedger/docs/add-equipment.png)

### Duplicate Asset Validation
Prevent duplicate asset tags during registration.

![Duplicate Validation](LabLedger/docs/duplicate_asset.png)

### Equipment Checkout
Assign equipment to borrowers with a due date.

![Checkout](LabLedger/docs/checkout.png)

### Active Loan
View borrower information and lending details.

![Active Loan](LabLedger/docs/loan.png)

### Equipment Details and Loan History
Review completed transactions and equipment history.

![Equipment Details](LabLedger/docs/details.png)

### Dark Mode
Switch between light and dark themes.

![Dark Mode](LabLedger/docs/dark-mode.png)

### Mobile Interface
Responsive equipment management on smaller screens.

![Mobile Interface](LabLedger/docs/mobile.png)

## Automated Testing

All 13 automated tests passed successfully.

![Test Results](LabLedger/docs/test-results.png)

## CodeZero Development Evidence

CodeZero was used for application analysis, debugging,
integration testing and feature development.

![CodeZero](LabLedger/docs/code-zero.png)

## Problem Statement

College laboratories often manage equipment lending
through spreadsheets or handwritten registers.
Tracking individual devices, identifying borrowers
and monitoring overdue returns can become difficult.

LabLedger provides a centralised inventory and
lending management system for laboratory assistants.

## Features

- Equipment registration with unique asset tags
- Inventory search and category filtering
- Equipment checkout and return
- Borrower and due-date management
- Automatic overdue identification
- Historical loan records
- Concurrent checkout prevention
- Indian Standard Time support
- Responsive interface with light and dark themes
- Input validation and error handling

## Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend interface |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Persistent data storage |
| Mongoose | Database modelling and queries |
| Vite | Frontend build tooling |
| Supertest | API integration testing |
| Node.js Test Runner | Automated testing |
| Playwright | Browser testing |
| CodeZero | AI-assisted development |

## Application Architecture

LabLedger uses a client-server architecture.

React Frontend
      ↓
Express REST API
      ↓
Mongoose
      ↓
MongoDB

Each physical device has a unique asset tag.
The equipment document stores its current loan
and completed loan history.

Checkout operations use conditional atomic database
updates to prevent simultaneous borrowing.

Return operations verify the active loan identifier
before moving the completed loan into history.

Overdue status is calculated dynamically using
Indian calendar dates.

## Testing

The project includes 13 automated tests covering:

- Equipment registration and validation
- Duplicate asset tag prevention
- Concurrent checkout requests
- Invalid loan requests
- Repeated and stale returns
- Equipment availability
- Indian timezone boundaries
- Overdue equipment calculations

Run the automated tests from the application folder:

    npm test

Tests use a separate temporary MongoDB instance.

## Known Limitations

- Designed for a single laboratory assistant.
- User authentication and role-based access
  are outside the current scope.
- Automated email reminders are not implemented.
- Inventory filtering is performed in memory.
- Embedded loan history may require restructuring
  for large-scale deployments.
- Demonstration records use fictional borrower data.

## Future Improvements

- QR code and barcode scanning
- Student identification integration
- Automated overdue reminders
- Equipment reservation management
- Role-based authentication

## Run locally

Use Node.js 24. From the repository root, run

```sh
cd LabLedger
npm ci
npm start
```

Open http://localhost:3000. Run `npm test` from the same application folder to test the API with a separate MongoDB instance.

## Development notes

The original app was built with Codex. CodeZero was later used to review the architecture and identify potential improvements, including Indian time zone handling and test isolation.

## Activity 1 — Application Architecture and Code Review

**Tool:** CodeZero VS Code Extension
**AI Provider:** OpenAI Codex
**Category:** Application understanding

### Objective

Understand how the MERN application handles equipment
registration, lending and returns.

### How Code0 helped

I used Code0 to review seven project files and trace
the interaction between React, Express and MongoDB.

The review explained how conditional database updates
prevent simultaneous checkouts and how loan history
is preserved when equipment is returned.

It also identified opportunities to improve timezone
handling and integration test isolation.

### Independent verification

I ran the original API integration tests and manually
verified equipment checkout, browser refresh,
equipment return and loan history.

### Final outcome

The review helped me understand the existing
architecture and prioritise the timezone and testing
improvements implemented in subsequent activities.


## Activity 2 — Timezone Correction and Regression Testing

**Tool:** CodeZero VS Code Extension
**AI Provider:** OpenAI Codex
**Category:** Debugging, refactoring and testing

### Objective

Correct inconsistencies between UTC dates and
Indian Standard Time in the equipment lending
workflow.

### How Code0 helped

During the initial architecture review, Code0
identified that UTC-based date calculations could
allow incorrect due dates between midnight and
5:30 AM IST.

I used Code0 to implement a shared date utility,
update frontend and backend validation, and
correct timestamp formatting.

Code0 also introduced regression tests covering
Indian midnight, leap day, year rollover and
early morning checkout validation.

### Files modified

- dates.js
- main.jsx
- app.js
- server.js
- api.test.js

### Challenges encountered

PowerShell blocked npm.ps1 during verification.
I instructed Code0 to use npm.cmd instead,
preserving the existing execution policy.

### Automated verification by Code0

- 7 tests passed
- 0 tests failed
- 0 tests skipped
- Production build completed in 11.27 seconds

### Independent verification

I independently executed npm.cmd test and confirmed
that all seven automated tests passed.

I also launched the application locally and verified
checkout validation, IST timestamp formatting,
equipment returns and due-date persistence after
refreshing the browser

### Final outcome

The application now uses Indian business dates
consistently across frontend validation, backend
validation and sample data generation.

The existing API structure and database schema
were preserved.

## Activity 3 — Integration Test Isolation and Reliability

**Tool:** CodeZero VS Code Extension
**AI Provider:** OpenAI Codex
**Category:** Testing and refactoring

### Objective

Improve the reliability of API integration tests
by removing dependencies between test cases and
expanding coverage of equipment lending edge cases.

### How Code0 helped

During the initial code review, Code0 identified
that several integration tests depended on records
created by earlier tests.

I used Code0 to refactor api.test.js so that each
test creates its own equipment and loan data.

Code0 introduced reusable test fixtures and guarded
database cleanup to protect application data.

### Additional test coverage

Four new integration tests were introduced:

- Checkout of nonexistent equipment.
- Return with an invalid loan ID.
- Second checkout of borrowed equipment.
- Return of already available equipment.

### Files modified

- LabLedger/api.test.js

### Automated verification by Code0

- All 11 tests passed individually.
- All 11 tests passed together on two consecutive runs.
- Production build completed successfully.
- Git whitespace validation passed.
- All seven existing regression tests were preserved.

### Independent verification

I ran the API integration test suite locally and
confirmed that the equipment validation, concurrent
checkout protection, repeated returns and invalid
loan scenarios passed successfully.

The expanded test suite also passed after the
overdue equipment feature was integrated.

### Final outcome

The integration test suite increased from seven
to eleven tests.

Each test can execute independently without relying
on records created by another test. Application
functionality and database schemas remained unchanged.


## Activity 4 — Overdue Equipment Indicator and Inventory Filter

**Tool:** CodeZero VS Code Extension
**AI Provider:** OpenAI Codex
**Category:** Component development, business logic and testing

### Objective

Help laboratory assistants identify overdue equipment
without manually checking individual loan records.

### How Code0 helped

I used Code0 to implement an overdue equipment
indicator, inventory filter and overdue day count.

Code0 reused the existing Indian timezone utility
and introduced shared inventory filtering logic.

Overdue status is calculated dynamically from the
active loan and current Indian calendar date.

Equipment due today remains valid. Overdue equipment
continues to appear in the On loan filter and is
removed from both loan filters upon return.

### Implementation decisions

- Reused existing timezone utilities.
- Avoided redundant database fields.
- Preserved the existing database schema.
- Maintained light and dark theme compatibility.
- Added automatic Indian midnight refresh.
- Preserved existing application functionality.

### Challenges encountered

Browser verification initially encountered a
connection timeout and subsequently identified
an existing mobile layout issue at 320px width.

Code0 isolated the cause to the pull-cord theme
control's positioning. The overdue controls
themselves fitted within the viewport.

### Automated verification by Code0

- All 13 permanent tests passed.
- Production build completed successfully.
- Browser checks covered both themes, filtering,
  keyboard navigation, midnight rollover and returns.
- A pre-existing 8px header overflow was identified
  and documented separately.

### Independent verification

I executed npm.cmd test locally after merging
the overdue equipment implementation into main.

All 13 automated tests passed, with zero failures,
zero skipped tests and zero cancellations.

The test suite completed in approximately 5.03
seconds. It verified Indian midnight boundaries,
overdue equipment classification and the exclusion
of returned equipment from overdue records.

Node.js displayed a non-blocking experimental
warning for the MockTimers API.

### Final outcome

The application can identify overdue equipment
automatically using Indian calendar dates without
requiring database migrations or new dependencies.
