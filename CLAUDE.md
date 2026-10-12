# CLAUDE.md

Booking website for a 3-table billiards hall in the Philippines. Solo developer, first booking system: keep it simple and boring.

## Rule zero
Read `BLUEPRINT.md` before every task. After every task, tick its checkboxes and add a row to its Progress log.

## Stack
- client/: React (Vite), Tailwind, React Router, TanStack Query. Deployed on Netlify.
- server/: Node, Express, Mongoose (MongoDB Atlas), Zod, express-session. Deployed on Render.
- Cloudinary for the GCash QR and payment screenshots.
- Plain JavaScript (ESM). No TypeScript, no Zustand, no Socket.IO, no PWA.

## Repo shape
- Root holds only client/, server/, BLUEPRINT.md, CLAUDE.md, README.md, .gitignore.
- No shared package, no workspaces. Each folder installs and runs on its own.
- Dev: `npm run dev` in each folder. The client proxies /api to the server.

## Conventions
- Server layers: routes → controllers (thin) → services (logic) → models. Zod schemas in validators/.
- Every request body, query, and param is validated with Zod on the server.
- Errors respond as `{ error: { code, message } }`.
- Times: store UTC Dates; convert to Asia/Manila only in lib/time.js (client and server).
- Money: whole pesos as integers.
- Client: server state through TanStack Query hooks in hooks/; fetch calls only in api/.
- Styling: Tailwind with the design tokens in index.css. No hard-coded hex values in components.
- Business values (rate, hours, hold time, policies) come from Settings, never constants.

## Booking rules that must never break
- The unique sparse index on bookings.slotKeys is the double-booking guard. Insert and catch E11000; never check-then-insert.
- Release slots with `$unset slotKeys` in the same update that changes status. Never set it to [].
- Status changes are conditional updates that include the expected current status.
- Payment approval is a manual admin action. Nothing auto-confirms.

## Guardrails
- Do only the requested slice. No scope creep; put new ideas in "Later phases".
- No new dependencies without asking first. The approved list is in BLUEPRINT.md section 3.
- Keep files small and readable (aim for under 150 lines); split when they grow.
- For anything touching payments, auth, or booking logic: explain what changed and why
  before finishing, and list what to test by hand.
- Do not weaken validation, rate limits, cookie flags, or upload limits to make something work.
- Never commit .env files or secrets.
- If the blueprint and the request disagree, stop and ask.

## Testing
- `npm test` in server/ runs `node --test`.
- Run `npm run check:concurrency` in server/ after any change to booking creation (dev database only).
- Each slice lists its manual tests in BLUEPRINT.md; run them before marking the slice done.
