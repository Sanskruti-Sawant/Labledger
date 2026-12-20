# LabLedger

A college lab assistant can find an available board, record the student and due date, then confirm its return and review earlier loans.

![Inventory](docs/inventory.png)
![Returned equipment](docs/details.png)

## Run locally

Use Node.js 24 and npm. From the project root run

```sh
npm ci
npm start
```

Open http://localhost:3000. Vite builds React and Express serves the UI and API together. Restart after editing source files. On first use mongodb-memory-server-core downloads a real MongoDB 7.0.24 binary on supported platforms. WiredTiger persists records under data/. Alternatively set MONGODB_URI in .env to a dedicated MongoDB database. See .env.example for the port and seed options. Keep credentials private. An empty database starts with 24 fictional devices unless SEED=false.

## Demo

Search for ESP, try the Available filter, then add an ESP32 Development Board tagged ESP-001. Check it out to Ananya Sharma with a future due date. Return to inventory and refresh. Open ESP-001 and click Mark as returned. The history shows the original loan and return dates.

## Design

React renders the inventory, registration and detail views. Node and Express validate requests. Mongoose maps one document per physical unit in the equipment collection. A unique index enforces trimmed uppercase asset tags. Availability follows currentLoan. Checkout matches the device ID and a null currentLoan in one update. Return requires the current loan's _id as loanId and atomically appends the completed loan and clears currentLoan. A stale operation gets HTTP 409 with the latest record.

GET /api/equipment accepts search and status (available, on-loan or all). POST there accepts name, assetTag and optional category. GET /api/equipment/:id returns details. POST to its /checkout endpoint with borrower and dueDate (YYYY-MM-DD), or /return with loanId.

## Verification

Run npm test for the Supertest suite. It starts a separate temporary MongoDB instance automatically. Tests cover validation, normalized duplicates, search misses, malformed and absent IDs, competing checkouts, repeated returns and stale returns after another checkout. Run the suite as a whole since the tests follow one device through its lifecycle.

With the app running on port 3000 and Chromium installed at /usr/bin/chromium, run node tests/browser.js for screenshots and a two-tab walkthrough. It uses a separate test server on port 3333 for writes and simulates an API outage to verify retry.

## Scope

Single operator, no authentication. Use fictional data only. Calendar dates use UTC. The inventory filters in memory. Embedded history keeps returns atomic but grows with usage. For years of loans, move history to a separate indexed collection and paginate server-side.

Code0 was not used. No Code0 activity is claimed.

## Interface credits

The header uses an original SVG mountain illustration. Click or pull the cord beside the assistant's initials to change the theme. This preference stays in the browser.

- [FeralUI PullCord](https://feralui.dev/pullcord) provides the theme control via the pullcord package.
- [Fancy Components Basic Number Ticker](https://www.fancycomponents.dev/docs/components/text/basic-number-ticker) by Daniel Petho animates availability totals. Ticker.tsx adapts the registry component for Vite.
- [ThreeUI Oblo Wipe Pill](https://threeui.com/buttons/oblo-buttons/wipe-pill) inspired the primary action. The wipe is an independent CSS implementation. No Pro source is included.
