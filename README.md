# Muse AI — live-chat starter

A responsive midnight-purple Muse chat app with a server-side connection to the OpenAI Responses API.

## Run locally

1. Install Node.js 20 or newer.
2. In this folder, create a private `.env` file based on `.env.example` and add an API key supplied/configured by the adult project owner. Do not share the key or commit `.env`.
3. Set the environment variables in your terminal/hosting dashboard (`OPENAI_API_KEY`, optional `OPENAI_MODEL`, optional `PORT`).
4. Run `npm start` and open `http://localhost:3000`.

No third-party packages are required. The server keeps the API key off the browser and sends chat requests to the OpenAI Responses API.

## What works
- Live AI chat through the server when a valid API key and supported model are configured.
- Persona selector (Muse, Study buddy, Creative spark, Calm coach).
- Local chat history in the current browser.
- Browser speech input where supported, and text-to-speech for the last reply.
- Responsive desktop/mobile layout.

## Not yet implemented
- Real user accounts and cross-device syncing.
- Cloud memory with user controls.
- Image generation endpoint.
- Native iOS app. On iPhone, the responsive website can be opened in Safari and added to Home Screen; this is a web app shortcut, not an App Store app.

## Safety and privacy
This starter does not provide sign-up or collect passwords. Chat history stays in the browser's local storage. Do not enter sensitive personal information. Before public launch, add authentication, per-user database access controls, rate limits, privacy disclosures, account deletion/export and abuse protections. An adult should manage hosting and any API billing.
