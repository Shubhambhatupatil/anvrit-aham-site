# AHAM V1 — application repository

This repository contains the AHAM website and its application code. Keep confidential consciousness/awareness research notes in the separate private `ANVRIT-AHAM` research repository.

## Run locally

Requires Node.js 22 or newer.

```bash
node dev-server.mjs
```

Open `http://127.0.0.1:8000`.

## Deploy on Vercel

Import this repository as a project. The server endpoint is `/api/chat` (implemented in `api/chat.js`). No frontend build step is required.

Set these Environment Variables in Vercel Project Settings → Environment Variables, then redeploy:

- `AI_API_KEY` — API key for the OpenAI-compatible inference provider.
- `ACCESS_CODE` — a long, unique access passphrase shared only with intended testers.
- `AI_BASE_URL` — optional provider base URL; defaults to `https://api.groq.com/openai/v1`.
- `AI_MODEL` — optional model ID; defaults to `openai/gpt-oss-120b`.

Never commit API keys or access codes. The browser sends the access code to the server over HTTPS; provider credentials remain server-side. The visible product identity is AHAM, while the technical model/provider attribution remains truthful in the server prompt.

Ask AI is enabled by default. Users can turn it off to use the local fixed-command interface. The starter knowledge library and Knowledge Vault are retrieval context, not a substitute for the conversational model.

## Tests

```bash
npm run test:api
npm run test:commands
npm run test:sim
```

The API test uses a local stub provider; it verifies routing, authentication, streaming and input validation, not model quality or provider availability.

Voice input is push-to-talk and depends on browser speech-recognition support. Speech recognition may be processed by the browser vendor. Do not send confidential research material to an external inference provider unless its data handling has been reviewed and approved.
