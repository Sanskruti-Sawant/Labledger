# LabLedger

LabLedger helps a lab assistant find available equipment, record a checkout and confirm a return. Each physical device has a unique asset tag and its own loan history.

![LabLedger inventory](LabLedger/docs/inventory.png)

## Run locally

Use Node.js 24. From the repository root, run

```sh
cd LabLedger
npm ci
npm start
```

Open http://localhost:3000. Run `npm test` from the same application folder to test the API with a separate MongoDB instance.

See the [application guide](LabLedger/README.md) for database settings, the demo workflow and implementation details.

## Development notes

The original app was built with Codex. CodeZero was later used to review the architecture and identify potential improvements, including Indian time zone handling and test isolation.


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
