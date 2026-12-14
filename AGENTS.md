# AGENTS.md

## Project Context

This is the **Elyra** app repository built with **TanStack Start** (React 19, plain JavaScript — no TypeScript): file-based routes, server functions, Firebase Auth, Cloud Firestore, and Gemini AI.

Start with `README.md` for local setup and build commands.

## Key Files

- `src/routes/__root.jsx`: the HTML document (`<html>`, `<head>` via `HeadContent`, `<Scripts />`) and providers.
- `src/routes/*.jsx`: one page per file. `src/routes/api/*.js`: server routes. `src/routeTree.gen.ts` is generated on every dev/build run.
- `src/lib/firebase.js`: Firebase app, Auth, Firestore, and GoogleAuthProvider.
- `src/lib/db.js`: Firestore entity helper (`list`, `get`, `create`, `update`, `delete`, `filter`) for client and server.
- `src/lib/auth-middleware.js` & `src/lib/auth.server.js`: Bearer ID token verification with `jose` + Google JWKS; `ADMIN_EMAIL` grants admin role.
- `src/lib/server-fns.js` & `src/lib/ai.server.js`: server functions and Gemini AI integration via `GEMINI_API_KEY`.
- `firestore.rules` & `FIRESTORE_COLLECTIONS.md`: Firestore security rules and collection list.
- `vite.config.js`: `cloudflare({ viteEnvironment: { name: "ssr" } })`, `tanstackStart()`, `react()`.
- `wrangler.jsonc`: Worker entry (`src/server.js`), compatibility date, and `nodejs_compat`.

## Working Notes

- `npm run dev` runs the TanStack dev server (Vite); server code runs in `workerd`.
- `npm run build` emits `dist/client` and `dist/server`. Never commit them.
- Run `npm run lint` before finishing code changes. Write JavaScript/JSX only — no `.ts`/`.tsx` files.
