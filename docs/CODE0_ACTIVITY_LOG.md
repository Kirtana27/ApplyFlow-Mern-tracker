# Code0 development activity log

**Status:** Pending hands-on activities in this repository. Do not submit this as completed evidence until tasks are actually performed. Record failure if the provider cannot respond. Code0 was previously installed and explored on Windows, but those unrelated repository observations are not proof of use on ApplyFlow.

| Planned activity | Code0 feature / prompt | Independently verify |
| --- | --- | --- |
| 1. Understand project architecture | Ask Code0: "Trace the creation flow from ApplicationForm.jsx through api.js, routes/applications.js and the MongoDB model. Identify the validation points." | Read the referenced code; compare POST response and DB record with the integration test. |
| 2. Review validation | Ask: "Review validateApplication and validateTimeline for invalid dates, invalid statuses, and partial updates. Suggest one test case." | Inspect validation.js, run npm test; assess suggested edge case. |
| 3. Review UI behavior | Ask: "Review the search, status filter, deadline filter, and date helper. Identify potential date or empty-state edge cases." | Compare with dates.js and App.jsx; test filters and reload in browser. |
| 4. Explore repository relationships | Open the Git Tree / Functions / Graph views (with explicit permission if indexing is requested), inspect the relationship between application routes, validation and model. | Compare actual imports and Git history. Avoid treating graph links as automatically correct. |

For each activity record: date/time, extension version, actual action/prompt, actual response or failure, independently checked files/commands, changes applied (if any), final outcome, screenshot filename. Do not paste credentials, API keys or database URIs into Code0 or screenshots.

If AI fails, record the observed error honestly. Try non-AI Git/Graph features where available, then independently verify. A blocked activity must not be presented as successful generation or tool assistance.
