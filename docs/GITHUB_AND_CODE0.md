# Candidate handover checklist

1. Extract the ZIP, open the **applyflow** folder in VS Code, and follow the README's local run instructions. Configure server/.env locally. Never commit that file.
2. Verify your own database by adding an application and reloading the browser, then editing/deleting it. Run npm test if the platform can launch the isolated test MongoDB binary.
3. Initialize Git from the project root:
   ```powershell
   git init
   git add .
   git status
   git commit -m "Build ApplyFlow MERN application"
   git branch -M main
   ```
   Verify **server/.env** and node_modules are NOT staged. If git status shows credentials, stop and fix before committing.
4. In VS Code Source Control, choose Publish Branch / Publish to GitHub and select a **public** repository named applyflow-mern-tracker. Alternatively, create an empty public GitHub repository in your account, copy its actual HTTPS URL, add it as origin and push main. The repo contains source and fictional screenshots only. Verify the resulting public URL in a private browser window.
5. Use the installed Code0 extension in this project. Complete 3–5 real activities from docs/CODE0_ACTIVITY_LOG.md and record actual results: screenshots, tool prompt/action, independently inspected source/test, outcome, and limitations. Explicitly approve repository indexing only after checking the metadata-sharing scope. Never share server/.env or a screenshot containing credentials.
6. Update README's Code0 section and the activity log with your observed results, then commit and push. Do not claim a successful AI response if it failed.
7. Reply to the assessment email with the verified public repo URL. Required README should contain project description, features, technology, architecture, setup/run instructions, screenshots, and real Code0 usage evidence. Live hosting is optional unless the hiring team explicitly requests it; this prototype has no authentication and should not be publicly exposed.
