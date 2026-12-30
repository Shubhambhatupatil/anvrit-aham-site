# AHAM V1, slice 1
Static site, no build step. Run: `python -m http.server 8000`. Test: `node sim-test.mjs`.
Deploy: put these files in a new GitHub repository and import it in Vercel with the "Other" preset.
Do not put confidential research in this repository or folder.
Commands test: `node command-test.mjs`. Voice input uses the browser speech service (push to talk only).

## AI
Vercel environment variables: AI_API_KEY (Groq), ACCESS_CODE (your own long passphrase). Optional: AI_BASE_URL, AI_MODEL.
Local: AI_API_KEY=... ACCESS_CODE=... node dev-server.mjs
Tests: node api-test.mjs
