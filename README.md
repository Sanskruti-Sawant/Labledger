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
