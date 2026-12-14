# Elyra — TanStack Start

A full-stack Elyra app: [TanStack Start](https://tanstack.com/start) (React 19, plain JavaScript) with file-based routes, server functions, Firebase Auth, Cloud Firestore, and Gemini AI.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env` and fill in your credentials:

- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`: Firebase Web App config.
- `GEMINI_API_KEY` and `GEMINI_MODEL` (defaults to `gemini-3.5-flash-lite`): Google Gemini API key and model.
- `ADMIN_EMAIL`: Email address granted the `admin` role in `/admin`.
- `TEST_EMAIL` and `TEST_PASSWORD`: Optional Firebase email/password account for Playwright e2e tests.

3. Deploy Firestore security rules (`firestore.rules`) to your Firebase project.

## Commands

```bash
npm run dev
npm run lint
npm run build
npx playwright test
```

## Architecture

- **Pages**: files in `src/routes/`.
- **Firebase Auth & Firestore**: `src/lib/firebase.js` and `src/lib/db.js` (see `FIRESTORE_COLLECTIONS.md` and `firestore.rules`).
- **Server Auth**: `src/lib/auth.server.js` verifies Firebase ID tokens with `jose` and Google JWKS.
- **AI**: `src/lib/ai.server.js` calls Gemini using `GEMINI_API_KEY` from `.env`.
