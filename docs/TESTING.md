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

The automated browser test ran with an isolated database. The later Windows/Atlas verification is documented below separately.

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


## Windows + MongoDB Atlas verification

The applicant created a free Atlas cluster, configured the connection locally in the ignored .env file, and launched the React frontend and Express API on Windows. Initial connection failed with a malformed URI; rotating the database credential to a securely generated value and fixing the connection string resolved this. The dashboard displayed Database connected.

| Manual check (22 December 2026) | Observed result |
| --- | --- |
| Frontend/API startup and Atlas connection | Both services running; dashboard reported connected |
| Optional demo seed | Six fictional applications created |
| Create an application | Seventh record, Demo Technologies, displayed with Assessment status and deadline |
| Reload persistence | Applicant confirmed the record remained after refresh |
| Edit, search and delete | Applicant reported the remaining manual checks passed |

[Windows dashboard evidence](code0-evidence/09_windows_atlas_dashboard.webp). The original screenshot contains fictional demonstration records only. The screenshot and applicant's manual confirmations precede the dependency upgrade; updated dependencies were then independently regression-tested in the isolated environment.

## Dependency security remediation

The initial Windows npm audit reported four critical dependency findings involving older MongoDB driver versions. Instead of running the forced breaking upgrade, updated Mongoose to **9.13.6** and mongodb-memory-server to **12.1.0**. The project implementation did not require source changes for this upgrade. Both the updated lockfile and package manifest are included in the initial Git commit. The applicant's Windows audit output reported **found 0 vulnerabilities** on 22 December 2026; this reflects that audit at that time and is not a security guarantee.

Independent regression after the precise update: **10/10 API integration tests**, **7/7 browser workflow checks**, and production build all passed, using an isolated MongoDB 7.0.24 server. The local Windows app was verified before the upgrade; the updated package installation and audit were confirmed on Windows. No public application deployment is claimed.

[Windows security audit evidence](code0-evidence/08_security_audit.webp).
