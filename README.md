# ApplyFlow — Internship & Assessment Tracker

ApplyFlow is a small, single-user MERN application that helps students and job seekers organize applications, next steps, and assessment/interview deadlines. It replaces scattered notes with one searchable workspace.

## Features

- Create, view, update, and delete internship/job applications.
- Store company, role, application date, next deadline, status, notes and an optional job/assessment URL.
- Track application stages (Applied, Assessment, Interview, Offer, Rejected).
- View totals, active assessments/interviews, upcoming/overdue deadlines and offers.
- Search company, role and notes; filter by stage or due-soon status; sort by newest, deadline or company.
- Keep records in MongoDB across browser reloads.
- Responsive layout, accessible native dialogs, cancelable deletion, loading/empty/error states and inline validation.
- Optional fictional seed data for demonstration (only populates an empty collection).

**Deadline rule:** active records with a deadline today, overdue, or in the next seven calendar days are surfaced; Offer and Rejected records are excluded. Dates are stored as calendar-date strings to avoid time-zone drift.

## Architecture

```text
React / Vite dashboard
  └── fetch /api/applications
          └── Express REST routing
                ├── Request validation + error middleware
                └── Mongoose Application model
                      └── MongoDB collection (persistent storage)
```

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Frontend | React, Vite, CSS, Lucide icons | UI, filters, dialogs, requests |
| Backend | Node.js, Express | REST APIs, validation, errors |
| Database | MongoDB, Mongoose | Schema, persistence, indexes |
| Tests | Node test runner, Supertest, mongodb-memory-server, Playwright | API/database integration and browser workflows |

The server serves the built frontend for local production preview. During development, Vite proxies `/api` to the Express API to keep frontend and API same-origin.

## Project layout

```text
applyflow/
├── client/
│   ├── src/
│   │   ├── App.jsx               # dashboard, filters, CRUD state
│   │   ├── ApplicationForm.jsx   # create/edit modal and status options
│   │   ├── api.js                # shared fetch and HTTP error handler
│   │   ├── dates.js              # calendar dates and deadline rules
│   │   └── styles.css
│   ├── index.html
│   └── vite.config.js
├── server/
│   ├── .env.example
│   ├── src/
│   │   ├── models/Application.js
│   │   ├── routes/applications.js
│   │   ├── services/validation.js
│   │   ├── middleware/errors.js
│   │   ├── app.js                 # Express application
│   │   ├── index.js               # database connection and startup
│   │   └── seed.js                # optional fictional data
│   └── test/applications.test.js
├── scripts/browser-test.mjs
├── docs/
├── package.json
└── package-lock.json
```

## Run locally

Prerequisites: Node.js 20.19+ (a maintained LTS version is preferred), npm, and a MongoDB Atlas cluster or a locally running MongoDB instance.

1. Clone or extract the project; open a terminal in the directory containing the root `package.json`.
2. Install dependencies:

   ```bash
   npm ci
   ```

3. Copy `server/.env.example` to `server/.env`.

   Windows PowerShell:
   ```powershell
   Copy-Item server/.env.example server/.env
   ```

   macOS/Linux:
   ```bash
   cp server/.env.example server/.env
   ```

4. Set `MONGODB_URI` in `server/.env`. Example for local MongoDB:

   ```dotenv
   MONGODB_URI=mongodb://127.0.0.1:27017/applyflow
   PORT=5000
   ```

   For MongoDB Atlas, create a Free cluster; create a database user, allow your current IP only, and use the connection string from **Connect → Drivers**. Replace placeholders locally, and use the database name `applyflow`. Do not share the URI or credentials; `server/.env` is excluded from Git. See the [official Atlas connection guide](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/).

5. Run both services:

   ```bash
   npm run dev
   ```

   Open the Vite URL printed in your terminal (normally http://localhost:5173). The backend runs at http://localhost:5000; check http://localhost:5000/api/health for database readiness.

6. Optional: in another terminal, run `npm run seed` to add six fictional example applications. Existing data is never overwritten. Refresh the browser.

### Production build (local)

```bash
npm run build
npm start
```

Open http://localhost:5000. The app binds to loopback because this prototype is local and single-user; it is not intended to expose a shared database over the public internet.

## REST API

Request and response bodies use JSON. All endpoints return meaningful status codes and a safe JSON error response when applicable.

| Method | Path | Result |
| --- | --- | --- |
| GET | /api/health | 200 connected, 503 disconnected |
| GET | /api/applications | 200 list |
| GET | /api/applications/:id | 200 record, 400 invalid ID, 404 missing |
| POST | /api/applications | 201 created, 400 invalid fields |
| PATCH | /api/applications/:id | 200 updated, 400 invalid fields, 404 missing |
| DELETE | /api/applications/:id | 204 deleted, 400 invalid ID, 404 missing |

Example POST body:

```json
{
  "company": "Example Labs",
  "role": "Developer Intern",
  "status": "Assessment",
  "appliedDate": "2026-12-20",
  "deadline": "2026-12-24",
  "notes": "Review the assessment requirements",
  "link": "https://example.com/careers"
}
```

Required: company, role, appliedDate (status defaults to Applied). Optional: deadline, notes, link. The server trims input, enforces lengths, verifies calendar dates and valid stages, rejects unexpected fields, and permits only HTTP(S) links. The deadline must not precede the application date. PATCH accepts only supported fields and validates the combined record. Credentials are never in client code.

## Testing

```bash
npm test
npm run build
```

The integration suite starts an isolated real MongoDB process, tests HTTP requests and independently queries MongoDB to verify writes. It never uses or clears the configured personal database. The first execution may download a MongoDB binary; internet access and a supported test platform are required.

Optional browser smoke test:
```bash
npx playwright install chromium
npm run build
npm run test:ui
```

The browser script starts its own isolated MongoDB process, adds fictional data, tests the real frontend/API/database flow and closes its resources. It does not access the user's configured database. See [test report](docs/TESTING.md), including the dependency security upgrade and Windows/Atlas manual checks.

## Screenshots

Actual browser screenshots using fictional records in the isolated test database. The application was also verified on Windows using MongoDB Atlas; see the [live Windows dashboard](docs/code0-evidence/09_windows_atlas_dashboard.webp).

![Dashboard with six applications, totals, and upcoming deadlines](docs/screenshots/dashboard.png)

![Create application dialog](docs/screenshots/new-application.png)

[Mobile-responsive application list](docs/screenshots/mobile.png)

## AI development experience — Code0

Code0 was used on the public ApplyFlow repository at revision `4c01b3e` during a Windows VS Code review. Four inspection activities provided useful information; the attempted interactive AI review was blocked by a Windows sandbox/IPC startup failure.

| Code0 activity | Result and independent verification |
| --- | --- |
| Git Tree and commit review | Confirmed 30 committed files and matching main/origin/main; cross-checked Git output and secret-file exclusion. |
| Module/file dependency analysis | Inspected architecture (7 module nodes, 14 file nodes); checked selected import relationships in source. |
| Third-party dependency review | Inspected external package relationships; cross-checked manifests and imports, separately ran npm audit and dependency regression tests. |
| Read-only AI code review | Attempted validation and route review; sandbox initialization failed. Independently reviewed handlers, validation and tests. No AI answer generated. |
| Functions route discovery | Inspected Express feature grouping and detected routes; checked actual endpoints against source. Naming failed with spawn EINVAL. |

See [complete Code0 activity log and screenshots](docs/CODE0_ACTIVITY_LOG.md) for the exact prompt, observed results, independent checks, evidence and limitations. The application was developed with ChatGPT assistance; no successful Code0 code generation is claimed.

## Known limitations

- Single-user local development prototype: no authentication, authorization, account sharing, email notifications or public deployment. Do not expose it to an untrusted network.
- Applications are fetched as a complete list; filters are client-side. Pagination and server-side search are future work for very large collections.
- Check database availability and ensure your Atlas network rules are configured. Browser tests and screenshots use fictional demonstration data, not an applicant's personal records.
- Due-soon dates use the viewer's local calendar; no timed reminders.
