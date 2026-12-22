# Test report

## Automated integration tests

Run: `npm test`. Environment: Node.js v24.24.0; MongoDB 7.0.24 through an isolated mongodb-memory-server process; Express/Mongoose; Supertest.

Result on 22 December 2026: **10 passed, 0 failed.**

| Test | Verification | Result |
| --- | --- | --- |
| Health | Actual database connectivity reported | Pass |
| Create/list/read | 201; MongoDB stored record; GET list/detail | Pass |
| Edit | Status and notes persisted; deadline cleared | Pass |
| Delete | DB record removed and repeat delete 404 | Pass |
| Required/date validation | 400 and no record inserted | Pass |
| Timeline validation | Deadline before applied date rejected | Pass |
| Status/URL/unknown field validation | All invalid fields rejected | Pass |
| Invalid ID/missing ID | 400/404 respectively | Pass |
| Invalid PATCH | Original record unchanged | Pass |
| JSON/API errors | Invalid JSON 400; unknown endpoint 404 | Pass |

The first database process startup failed in the execution environment (exit 100, open operation not permitted). For the isolated test process, specifying TCP-only operation and turning off optional diagnostic collection allowed MongoDB to start. Runtime app security settings were not changed. The successful run uses a real temporary MongoDB instance.

## Build

`npm run build`: passed; Vite production bundle generated.

## Browser and manual checks

Browser verification is documented below after actual execution. No live Atlas cluster or user's Windows laptop was tested in the initial isolated environment.

Result of isolated Chromium smoke test on 22 December 2026: **7 workflow checks passed**.

| Workflow | Result |
| --- | --- |
| Dashboard loads six MongoDB records and connected status | Pass |
| Search, status filter, due-soon filter, sorting, clear | Pass |
| Add application through React form and see the row | Pass |
| Edit status and verify persisted status after browser reload | Pass |
| Invalid deadline blocked by form | Pass |
| Cancel deletion, then confirm and observe removal | Pass |
| Mobile viewport, record actions and create/edit dialogs | Pass |

The first browser attempts failed because the installed browser wrapper had no browser executable and the Playwright CDN download was unavailable. A locally installed Chromium binary was then used for the successful Playwright run. The smoke test uses a real temporary MongoDB database, not mocked HTTP requests. No uncaught desktop frontend errors were observed.

Screenshots were captured during the successful test: [dashboard](screenshots/dashboard.png), [new application form](screenshots/new-application.png), and [mobile](screenshots/mobile.png). All shown records are fictional.
