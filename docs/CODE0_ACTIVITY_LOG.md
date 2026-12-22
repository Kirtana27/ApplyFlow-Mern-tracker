# Code0 development activities — ApplyFlow

**Candidate:** Kirtana Kalambe  
**Date:** 22 December 2026 (IST)  
**Repository:** [Kirtana27/ApplyFlow-Mern-tracker](https://github.com/Kirtana27/ApplyFlow-Mern-tracker)  
**Environment:** Windows 10, VS Code, installed CodeZero extension (v2.3.7 in the preceding setup; version not rechecked during this session), Node.js, local React/Express application and MongoDB Atlas.  
**Reviewed revision:** `4c01b3e` — Build ApplyFlow MERN application.

The main application was implemented with ChatGPT assistance. Code0 was subsequently used for four concrete repository-review activities, plus an attempted AI-assisted code review. The successful activities used Git Tree, Graph, and Functions; the Code0 AI response was blocked by a Windows sandbox/IPC initialization error. No Code0-generated implementation or successful AI suggestion is claimed.

## Summary

| Activity | Code0 feature | Outcome |
| --- | --- | --- |
| 1 | Git Tree and commit details | Verified repository structure and committed scope |
| 2 | Module and file dependency graphs | Inspected architecture and relationships |
| 3 | Third-party dependency graph | Reviewed external runtime and test package usage |
| 4 | Chat read-only code review | Blocked — no AI answer generated |
| 5 | Functions feature trace | Inspected route discovery/trace; naming failed |

## 1. Repository and commit review — working

**Action:** Added the public ApplyFlow repository to Code0, selected it in Git Tree, opened the initial commit and inspected its changed-file list.  
**Observation:** Code0 displayed `main` and `origin/main` at `4c01b3e`, no pending changes, 30 changed files, 5,126 added lines and zero deletions. The committed scope includes client, server, tests, documentation and the example environment file.  
**Independent verification:** The Windows Git commit output showed the same hash, 30 changed files and 5,126 insertions; `git check-ignore server/.env` confirmed the secret configuration was ignored and the staged list excluded it and `node_modules`. The push output established tracking of `origin/main`.  
**Outcome:** Reviewed the committed project and confirmed the expected source and documentation scope before submission. No code changes were generated.

![Git Tree with ApplyFlow selected](code0-evidence/01_git_tree.webp)

![Commit file inspection](code0-evidence/02_commit_files.webp)

## 2. Architecture and dependencies — working

**Action:** Opened Graph, filtered to only ApplyFlow, and switched between Modules and Files.  
**Observation:** Module graph displayed 7 nodes and 10 edges (7 internal relationships not drawn); file graph displayed 14 nodes and 17 edges. The views helped locate the frontend, browser-test script, Express routes, validation, models and middleware.  
**Independent verification:** Checked the actual imports in the implementation: `server/src/app.js` imports application routes and error middleware; `routes/applications.js` imports the Application model, errors and validation service; `services/validation.js` imports model date/status helpers and HttpError. `client/src/App.jsx` imports ApplicationForm, the shared API helper and dates. The browser test imports the app and client date helper.  
**Outcome:** Confirmed the layered boundaries and selected known import relationships; distinguished the browser test's cross-layer imports from the frontend's HTTP requests to the backend. The graph is not proof of every runtime flow, and not every inferred edge was verified.

![Module graph scoped to ApplyFlow](code0-evidence/03_module_graph.webp)

![File graph scoped to ApplyFlow](code0-evidence/04_file_graph.webp)

## 3. Third-party dependency review — working

**Action:** Enabled the third-party checkbox in the file graph.  
**Observation:** Expanded graph reported 28 nodes and 39 edges and showed external references including React, React DOM, Lucide React, Mongoose, dotenv and the temporary MongoDB testing dependency.  
**Independent verification:** Matched the visible package relationships against source imports and the workspace manifests. For example, App.jsx imports React and Lucide icons; server index.js imports mongoose and dotenv; browser-test.mjs imports Playwright, mongoose and mongodb-memory-server. A separate npm audit had identified vulnerable MongoDB driver dependencies; updating Mongoose to 9.13.6 and mongodb-memory-server to 12.1.0 resolved the reported audit findings. The applicant's Windows terminal displayed `found 0 vulnerabilities`; independent automated regression on the updated dependencies passed 10 API and 7 browser checks.  
**Outcome:** Used Code0's graph to review package relationships, not as a vulnerability scanner. The actual security remediation was driven by npm audit and verified by retesting. No claim that Code0 detected or fixed the vulnerabilities.

![Third-party graph](code0-evidence/05_third_party_graph.webp)

![Windows npm audit after dependency upgrade](code0-evidence/08_security_audit.webp)

## 4. AI-assisted read-only code review — blocked

**Prompt:**

> Review the ApplyFlow application's validation.js and applications.js files. Explain the application creation flow, input validation and error handling. Suggest one useful test case. Read-only review; do not access .env files or modify code.

**Observed result:** Code0 Chat with Codex stopped with a thread-creation error: failure to load AGENTS.md instructions, filesystem sandbox helper exited with code 1, Windows sandbox timed out waiting for runner spawn_ready / a complete IPC frame. No AI response was produced.  
**Independent alternative:** Reviewed `validateApplication`, `validateTimeline`, the POST and PATCH handlers, and error middleware directly. The POST route validates and normalizes input, checks timeline then creates an Application; PATCH validates supported fields, loads the existing record, checks the combined timeline and saves. Middleware translates errors into safe status-coded JSON. Existing integration tests cover invalid dates, deadlines, status, URLs, fields, IDs and unsuccessful updates preserving the original record. Independently reviewed and executed the tests without depending on the unavailable Code0 AI answer.  
**Outcome:** Blocked activity recorded honestly. No suggestion, generated test or code change was attributed to Code0. Sandbox restrictions were not disabled.

![Actual blocked AI review attempt](code0-evidence/06_ai_review_blocked.webp)

## 5. Feature and route discovery — partially working

**Action:** Opened Functions and selected the `server/src` feature group.  
**Observation:** Code0 labeled the project Express/Fastify, showed 4 feature groups and 7 detected routes for server/src. The selected trace displayed entry files applications.js and app.js and connected files including validation.js, index.js, seed.js and browser-test.mjs. Feature naming displayed `Could not name this — spawn EINVAL`.  
**Independent verification:** Read app.js and routes/applications.js. The six documented API operations are health, list, retrieve, create, update and delete; the production client catch-all route explains an additional route definition. Source review confirms that the seed and browser test files are development/test utilities, not steps that application requests execute. Solid imports and inferred links in the feature view must not be conflated with a verified call sequence.  
**Outcome:** Used the route discovery and relationship view to locate the backend entry points, then validated actual REST behavior through source and API tests. Feature naming remained unavailable; no invented AI output.

![Functions trace and naming failure](code0-evidence/07_functions_trace.webp)

## Reflection and limitations

Code0's non-AI navigation and dependency views made the review and documentation of this small full-stack repository easier. Independently verified import edges, Git output, API tests, browser tests and actual local-to-Atlas workflow were essential because static/inferred relationships may not represent runtime execution. The AI code-review and naming attempts failed in this Windows environment; the technical cause beyond the observed startup errors was not established. The application itself ran and stored records in MongoDB Atlas. No secrets, credentials or private application records are included in these evidence images.
