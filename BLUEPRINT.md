# Billiards Hall Booking — Blueprint

Hall name: **B2B Billiards**. City, address, contact details, photos, and copy are placeholders until supplied.
This is the single source of truth. Read it before every task; update the checklists and the Progress log after every task.

## 1. Overview

A fast, mobile-first website for a 3-table billiards hall in the Philippines. Customers see whether the hall is open and how many tables are free, book a table for consecutive hours as a guest, pay by GCash QR, and upload a screenshot. The owner approves payments and runs the day (walk-ins, blocks, no-shows) from an admin panel on his phone.

**Goals**
- A customer can book in under 60 seconds on mobile data.
- Two bookings can never hold the same table at the same hour, guaranteed by the database.
- The owner can run the whole day from one screen on his phone.
- Small enough for one developer to understand every line.

**Non-goals (MVP)**
- No customer accounts, no payment gateway, no SMS/email, no Socket.IO, no PWA or push.
- No shop, memberships, leagues, promos, blog, or multi-location support.
- No table types, no per-player pricing, no overnight bookings, no half-hour slots.
- No multiple admins or roles. No admin-managed gallery (photos are static).

## 2. Decision log

| # | Decision | Why |
|---|---|---|
| D1 | Plain JavaScript (ESM) + Zod on the server; no TypeScript | No shared package means types would not cross the client/server boundary anyway; one less build step for a first booking system. |
| D2 | Slots are 1 hour and start on the hour | Matches the per-hour rate; makes the availability grid and the double-booking guard trivial. |
| D3 | Double-booking guard = unique sparse index on `bookings.slotKeys` (array of `"table\|startUTC"` strings) | A booking is one atomic insert; MongoDB rejects it if any slot is taken. No transactions, works on Atlas free tier and on a local standalone MongoDB. |
| D4 | Releasing a slot = `$unset slotKeys` in the same update that changes the status | One atomic single-document write; status and slot can never disagree. |
| D5 | Hold expiry is enforced lazily (a sweep at the start of availability/create requests) plus a 60 s timer | Correct even when the Render instance was asleep; no cron service needed. |
| D6 | Walk-ins and blocks are bookings with `type: walkin \| block` | One collection, one guard, one timeline query. |
| D7 | Full prepayment (`depositPercent = 100`) | Bookings are ₱100–300; a deposit adds balance tracking for no real benefit and weakens the no-show deterrent. |
| D8 | Customer picks a specific table | You asked for per-table availability; it also keeps the guard a plain unique key. |
| D9 | Netlify proxies `/api/*` to Render (confirmed) | The session cookie becomes first-party: `SameSite=Lax`, no CORS, no third-party-cookie breakage on iOS Safari. Caveats in section 12. |
| D10 | `express-session` + `connect-mongo`, bcrypt password hash | Server-side sessions are boring and revocable; no JWT handling to get wrong. |
| D11 | No Zustand | The booking flow is one page with one `useReducer`; after the booking is created its state lives on the server. |
| D12 | Proof images go browser → Express (multer, memory) → Cloudinary | Type and size limits are enforced in one place we control. |
| D13 | No date library. Manila time is a fixed UTC+8 offset in `server/src/lib/time.js`; the client formats with the built-in `Intl` | The Philippines has no daylight saving time, so the conversion is one line and fully unit-tested. (Replaces the earlier plan to use `dayjs`.) |
| D19 | "One unpaid hold per mobile" is a partial unique index (`mobile`, where `status = pending_payment`) | Same idea as the slot guard: the database enforces it, so two simultaneous requests cannot both get a hold. |
| D14 | Booking lookup needs reference code **and** mobile number, sent by POST | Neither alone is enough; the mobile number stays out of URLs and logs. |
| D15 | Tests use Node's built-in `node --test`; dev uses `node --watch` and `--env-file` | No test runner, nodemon, or dotenv dependencies. |
| D16 | Gallery, address, and map are static client content | The owner changes these rarely; an admin gallery is not worth the build. |
| D17 | Keep-warm: while `KEEP_WARM_URL` is set, the server pings its own public `/api/health` every 14 minutes | Stays under Render's 15-minute sleep with no extra service. Removed when the site moves to a paid instance at launch. |
| D18 | `TRUST_PROXY` (hop count) is an env var, default 1 | The number of proxies between the customer and Express can only be confirmed on the deployed site. |

## 3. Architecture

```
Phone browser ──HTTPS──> Netlify (static React app)
                           └─ /api/*  ── rewrite (200) ──> Render (Express) ──> MongoDB Atlas
                                                                └──> Cloudinary (QR + payment proofs)
```

- One origin from the browser's point of view. In dev, Vite proxies `/api` to `localhost:5000`, so dev and prod behave the same.
- The server is stateless apart from MongoDB (bookings, settings, admin, sessions).
- Availability freshness: TanStack Query `refetchInterval` (20 s on the booking grid, 60 s on Home status, 30 s in admin) plus refetch on window focus. A `409` on submit triggers an immediate refetch.

### Folder structure

Root holds only `client/`, `server/`, `BLUEPRINT.md`, `CLAUDE.md`, `README.md`, `.gitignore`. Each folder has its own `package.json`, `.env.example`, and `node_modules`.

```
client/
├─ public/                 favicon, og-image, _redirects is NOT used (see netlify.toml)
├─ src/
│  ├─ api/                 http.js (fetch wrapper), public.js, bookings.js, admin.js
│  ├─ components/
│  │  ├─ ui/               Button, Badge, Card, Field, Sheet, Alert, Skeleton
│  │  ├─ layout/           Navbar, NavDropdown, MobileMenu, navLinks.js, PageShell, Footer, AdminLayout
│  │  ├─ home/             Hero, LiveStatus, Marquee, Steps, StatStrip
│  │  ├─ rates/            Faq
│  │  ├─ gallery/          Lightbox
│  │  ├─ location/         ColumnHeading, FindUs, Hours, KnowBefore
│  │  ├─ booking/          DateStrip, SlotGrid, DurationPicker, SummaryBar, DetailsForm,
│  │  │                    PayPanel, ProofUpload, Countdown, StatusTimeline
│  │  └─ admin/            Timeline, BookingSheet, PaymentCard, WalkinForm, Filters
│  ├─ hooks/               useConfig, useStatus, useAvailability, useBooking, useAdminQueries
│  ├─ lib/                 time.js, money.js, phone.js, queryClient.js, content.js (static copy/photos)
│  ├─ pages/               Home, Book, BookingStatus, Rates, Location, Gallery, Events, Reviews, NotFound
│  │  └─ admin/            Login, Today, Payments, Bookings, Settings
│  ├─ App.jsx  main.jsx  index.css (Tailwind + design tokens)
├─ index.html  vite.config.js  netlify.toml  package.json  .env.example

server/
├─ src/
│  ├─ config/              env.js (Zod-validated env), db.js, session.js, cloudinary.js
│  ├─ models/              Booking.js, Settings.js, Admin.js
│  ├─ validators/          Zod schemas per route group
│  ├─ services/            bookingService, availabilityService, settingsService, uploadService, authService
│  ├─ controllers/         thin: parse → call service → respond
│  ├─ routes/              public.js, bookings.js, admin.js
│  ├─ middleware/          validate, requireAdmin, checkOrigin, rateLimits, upload, errorHandler
│  ├─ lib/                 time.js, slots.js, ref.js, phone.js, errors.js
│  ├─ scripts/             seed.js (settings + owner account), concurrencyCheck.js
│  ├─ app.js  server.js
├─ test/                   node --test files for lib/ and bookingService
├─ package.json  .env.example
```

`time.js` and `phone.js` exist in both folders on purpose (no shared package). They are tiny; keep them in sync by hand.

**Dependencies (the approved list; anything else needs asking)**
- server: `express`, `mongoose`, `zod`, `express-session`, `connect-mongo`, `bcryptjs`, `express-rate-limit`, `helmet`, `multer`, `cloudinary`
- client: `react`, `react-dom`, `react-router`, `@tanstack/react-query`, `tailwindcss`, `@tailwindcss/vite`, `@fontsource-variable/archivo`, `@fontsource/jetbrains-mono`, `lucide-react` (icons; import each icon by name so only the ones used are shipped), `motion` (Framer Motion under its current name; used through `LazyMotion` and the `m` components only, to keep the download small)
- client build tooling (dev dependencies): `vite`, `@vitejs/plugin-react`
- Latest stable versions at scaffold time, on the current Node LTS (pinned via `engines`).
- Packages are installed in the slice that first uses them, not all up front.

## 4. Data models

### `bookings`

| Field | Type | Notes |
|---|---|---|
| `ref` | String | e.g. `BB-7K3QXM`; 6 chars from `23456789ABCDEFGHJKMNPQRSTUVWXYZ`, generated with `crypto.randomInt` |
| `type` | `online \| walkin \| block` | |
| `status` | String | see section 5.2 |
| `tableNo` | Number | 1..`tableCount` |
| `startAt`, `endAt` | Date (UTC) | kept forever, for history and the timeline |
| `hours` | Number | |
| `slotKeys` | [String] | one per held hour: `"2\|2026-10-17T11:00:00.000Z"`. **Present only while the booking holds its slots.** |
| `customerName`, `mobile` | String | mobile normalised to `09XXXXXXXXX`; optional for walk-ins, absent for blocks |
| `note` | String | admin note / block reason |
| `ratePerHour`, `totalAmount`, `amountDue` | Number | whole pesos, snapshotted at creation |
| `holdExpiresAt` | Date | only while `pending_payment` |
| `payment` | Object | `proofUrl`, `proofPublicId`, `gcashRefNo` (optional), `uploadedAt`, `reviewedAt`, `rejectReason` |
| `refundStatus` | `none \| due \| done` | |
| `cancelledBy` | `customer \| admin` | |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

Indexes
- `{ slotKeys: 1 }` **unique, sparse** — the double-booking guard.
- `{ ref: 1 }` unique
- `{ startAt: 1 }` — timeline and list queries
- `{ status: 1, holdExpiresAt: 1 }` — expiry sweep
- `{ mobile: 1 }` **unique, partial** (`status: "pending_payment"`) — one unpaid hold per mobile number (D19)

Guard rules that must not be broken
- In the Mongoose schema `slotKeys` has `default: undefined`. Mongoose otherwise defaults arrays to `[]`, and an empty array is still indexed, so two released bookings would collide.
- Slots are released with `$unset: { slotKeys: "" }`, never by setting `[]`.
- On startup the server verifies the unique index exists and refuses to start if it does not.

### `settings` (single document, `key: "main"`)

`hallName`, `tableCount` (3), `ratePerHour` (100), `openHour` (10), `closeHour` (24), `depositPercent` (100), `holdMinutes` (15), `maxHoursPerBooking` (3), `minLeadMinutes` (60), `maxAdvanceDays` (14), `cancelCutoffHours` (3), `noShowGraceMinutes` (15), `gcashName`, `gcashNumber`, `gcashQrUrl`, `gcashQrPublicId`, `contactMobile`, `closedDates` (`["YYYY-MM-DD"]`, Manila dates).

### `admins`

`username` (unique), `passwordHash`. One document, created by the seed script from env vars.

### `sessions`

Managed by `connect-mongo` (TTL handled by the library).

## 5. Business rules

### 5.1 Values (all editable in Settings)

| Rule | Value | Why |
|---|---|---|
| Rate | ₱100 per table per hour | Given. |
| Hours | 10:00–24:00 Manila daily; last slot starts 23:00 | Given. 14 slots per table per day. |
| Payment | 100% prepayment | Small amounts; nothing to collect at the hall; a no-show has already paid. |
| Unpaid hold | 15 minutes | Enough to open GCash, pay, screenshot, and upload on mobile data; short enough that an abandoned hold barely hurts a 3-table hall. |
| Max hours per booking | 3 | Stops one group locking a third of the hall for a night; they can book again. |
| Minimum lead time | 60 minutes | Approval is manual, so the owner needs time to see and approve it. Inside the window the site says "walk in or call". |
| Max advance | 14 days | Covers weekend planning without long-range holds. |
| Cancellation | Free up to 3 hours before start, refunded by GCash within 24 hours; non-refundable after that | Three hours is enough to resell the slot to walk-ins. |
| No-show | 15-minute grace; then the owner may mark no-show, the table is released, payment is forfeited | Manual on purpose: the owner knows if the customer called ahead. |
| Late arrival | Booking still ends at its booked time | Keeps the next booking safe. |
| Abuse limit | 1 unpaid hold per mobile number at a time; booking creation rate-limited per IP | Stops someone holding all three tables for free. |

### 5.2 Statuses and transitions

| Status | Holds slots? | Meaning |
|---|---|---|
| `pending_payment` | yes, until `holdExpiresAt` | Created, waiting for proof. |
| `payment_review` | yes, until the owner decides | Proof uploaded. |
| `confirmed` | yes | Approved online booking, or any walk-in/block. |
| `completed` | no longer matters | End time passed, or marked by the owner. |
| `expired` | no | Hold ran out without proof. |
| `rejected` | no | Owner rejected the proof. Final; the customer books again. |
| `cancelled` | no | By customer or owner. |
| `no_show` | no | Marked by the owner. |

```
pending_payment ──proof──> payment_review ──approve──> confirmed ──end time / owner──> completed
       │ timeout                 │ reject                  │ owner, after grace
       ▼                         ▼                         ▼
    expired                  rejected                   no_show
(any holding status) ──cancel──> cancelled
```

Every transition is one conditional `findOneAndUpdate` that includes the expected current status in the filter (for example proof upload matches `status: "pending_payment", holdExpiresAt: { $gt: now }`). If nothing matches, the action fails with `409`. This is what makes "customer uploads at the same second the hold expires" safe.

### 5.3 Creating a booking (server)

1. Validate input with Zod: Manila `date`, `tableNo`, `startHour`, `hours`, `name`, `mobile`.
2. Check against settings: within open hours, not a closed date, `hours ≤ maxHoursPerBooking`, start ≥ now + lead time, date ≤ today + max advance, no other unpaid hold for this mobile. Admin-created walk-ins and blocks skip lead time, max hours, max advance, closed dates, and the mobile check, and may start in the current hour. They are created as `confirmed` and go through the same insert and the same unique index.
3. Run the expiry sweep (5.4).
4. Build `slotKeys`, snapshot the amounts, insert the document.
5. Duplicate-key error (`E11000`) → respond `409 SLOT_TAKEN`. Never "check then insert"; the insert is the check.

### 5.4 Expiry sweep

`updateMany({ status: "pending_payment", holdExpiresAt: { $lt: now } }, { $set: { status: "expired" }, $unset: { slotKeys: "" } })`, and a second pass that marks `confirmed` bookings with `endAt < now` as `completed`. Runs before every availability read and booking insert, and on a 60-second timer.

### 5.5 Payment

- The status page shows the owner's QR, GCash name and number, the exact amount, and a countdown.
- The customer uploads a screenshot (JPEG, PNG, or WebP, max 5 MB) and may type the GCash reference number.
- The slot then stays held until the owner approves or rejects. Nothing is ever auto-approved.
- The admin approval screen reminds the owner to check the payment in his own GCash app, because screenshots are easy to fake.
- A `payment_review` booking whose start time has passed is highlighted in admin, not auto-resolved, because money may have changed hands.

### 5.6 Cancellation and refunds

- Customer, `pending_payment`: cancel any time, no refund involved.
- Customer, `payment_review` or `confirmed`, at least `cancelCutoffHours` before start: cancelled, `refundStatus = due`.
- Customer, inside the cutoff: cancel button hidden; the page shows the policy and the hall's number.
- Owner: can cancel anything and chooses whether a refund is due. Refunds are sent by hand in GCash, then marked `done`.

### 5.7 Time

- Store UTC `Date`s. API inputs use Manila `date` (`YYYY-MM-DD`) and `startHour` (10–23); the server converts.
- API outputs include UTC ISO strings; the client formats them in Asia/Manila regardless of the phone's timezone.
- "Today", "open now", closed dates, lead time, and cutoffs are all computed in Asia/Manila on the server.

## 6. REST API

All under `/api`. JSON unless noted. Errors: `{ error: { code, message } }`.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/health` | – | Uptime check and keep-warm ping |
| GET | `/public/config` | – | Rate, hours, policies, limits, GCash name/number/QR, contact, closed dates |
| GET | `/public/status` | – | `isOpen`, `freeTables`, `totalTables`, closing or next-opening time |
| GET | `/public/availability?date=` | – | Per hour, per table: `free \| taken \| unavailable`. No customer data. |
| POST | `/bookings` | – (rate-limited) | Create an online booking; returns `ref`, amounts, `holdExpiresAt` |
| POST | `/bookings/lookup` | – (rate-limited) | Body `{ ref, mobile }` → booking as the customer may see it |
| POST | `/bookings/:ref/proof` | ref + mobile | Multipart: `mobile`, `gcashRefNo?`, `file` → `payment_review` |
| POST | `/bookings/:ref/cancel` | ref + mobile | Cancel if policy allows |
| POST | `/admin/login` | – (5 tries / 15 min per IP) | Start session |
| POST | `/admin/logout` | admin | End session |
| GET | `/admin/me` | admin | Session check for route guarding |
| GET | `/admin/summary` | admin | Counts: awaiting review, refunds due, today's bookings |
| GET | `/admin/bookings?date=&status=&type=&refund=&q=&page=` | admin | Timeline (by date), payments queue (status), refunds list (refund), and search by ref/name/mobile; 50 per page |
| GET | `/admin/bookings/:id` | admin | Full detail including proof URL |
| POST | `/admin/bookings` | admin | Add a walk-in or block |
| POST | `/admin/bookings/:id/approve` | admin | `payment_review` → `confirmed` |
| POST | `/admin/bookings/:id/reject` | admin | Body `{ reason }` → `rejected`, slots released |
| POST | `/admin/bookings/:id/cancel` | admin | Body `{ refundDue }` |
| POST | `/admin/bookings/:id/no-show` | admin | Allowed after start + grace, for online bookings and walk-ins; releases the table, no refund |
| POST | `/admin/bookings/:id/complete` | admin | Mark finished. If early, the booking is cut back to the hour in progress and the remaining hours are released. |
| POST | `/admin/bookings/:id/refunded` | admin | `refundStatus` → `done` |
| GET | `/admin/settings` | admin | Read all settings |
| PUT | `/admin/settings` | admin | Save all settings together (Zod-validated ranges). Refused with `409 SETTINGS_CONFLICT` if upcoming bookings would fall outside the new tables or hours. |
| POST | `/admin/settings/qr` | admin | Multipart upload of the GCash QR image (same checks as proofs); replaces and deletes the previous one |

Security applied across the board
- `helmet`; JSON body limit 10 kb; Zod on every body, query, and param.
- Session cookie `b2b.sid`: `httpOnly`, `secure` in production, `sameSite: "lax"`, path `/api/admin` (never sent to public endpoints), 7-day rolling, regenerated on login. Sessions are stored in MongoDB and deleted on logout.
- `checkOrigin` on every non-GET admin route, login included (Origin must equal `CLIENT_ORIGIN`), as CSRF defence on top of SameSite. So `CLIENT_ORIGIN` on Render must be the exact site URL, with no trailing slash.
- Login returns one generic error for a wrong username or password and takes the same time for both; bcrypt cost 12. Only failed attempts count toward the limit of 5 per 15 minutes.
- Uploads: multer memory storage, 5 MB cap, one file, MIME allow-list plus a magic-byte check, then Cloudinary with a random public ID. Proof URLs are returned only by admin endpoints.

## 7. Design system

Feel: a dark room lit by table lamps. Big type, lots of space, one warm accent. The reference site uses violet; we use amber so it reads as our own.

### Colour tokens (Tailwind `@theme` in `index.css`)

| Token | Value | Use |
|---|---|---|
| `bg` | `#0A0A0C` | Page background |
| `surface` | `#131316` | Cards, nav |
| `surface-2` | `#1C1C21` | Raised or pressed, inputs |
| `line` | `#2A2A31` | Borders, dividers |
| `text` | `#F5F5F2` | Headlines and body |
| `muted` | `#A1A1AA` | Secondary text |
| `accent` | `#FFB020` | Primary buttons, headline full stop, selected slot, links |
| `accent-ink` | `#0A0A0C` | Text on accent |
| `ok` | `#34D399` | Open, free, confirmed |
| `info` | `#7DD3FC` | Pending and in-review states |
| `danger` | `#F87171` | Closed, errors, destructive actions |

Taken slots are `surface-2` with muted text and a strike pattern, not red, so the grid stays calm. State is never shown by colour alone; every badge has a label.

### Type

- **Archivo Variable** (400–900): headlines at 900, uppercase, tracking −0.04em, line-height 0.88; body at 400/500.
- **JetBrains Mono** (500): small uppercase labels (tracking 0.14em), numbers, the ticker, reference codes.
- Self-hosted through `@fontsource`, Latin subset, `font-display: swap`.

| Role | Size |
|---|---|
| Hero | `clamp(3.5rem, 17vw, 11rem)` |
| Section headline | `clamp(2.25rem, 8vw, 4.5rem)` |
| Card title | 1.25rem / 700 |
| Body | 1rem / 1.6 |
| Label | 0.75rem mono uppercase |

### Spacing, shape, motion

- Tailwind's 4 px scale. Page gutter 20 px mobile, 32 px desktop; content max-width 72rem.
- Section padding 64 px mobile, 112 px desktop. Sections are separated by a 1 px `line` rule.
- Radius: 8 px controls, 16 px cards, full for pills. Borders 1 px `line`; no drop shadows.
- Tap targets at least 44 px; slot cells 48 px tall.
- Motion: marquee, a pulsing live dot, and small hover/open transitions (the Book bar's arrow, menu chevrons, the FAQ plus sign), all disabled under `prefers-reduced-motion`. Text that fades in on load (hero lines, page headers) uses the `FadeIn` component; with reduced motion on, it fades without moving.
- Icons: `lucide-react`, used sparingly where they help someone find or understand something (menus, buttons that leave the site or dial, FAQ rows, empty states). Decorative only: every icon sits next to a text label.
- Visible focus ring (2 px accent) on everything interactive.

### Components

`Button` (primary, ghost, danger), `Badge`, `Card`, `Field`, `Alert`, `Skeleton`, `Sheet` (bottom sheet on mobile, dialog on desktop), `SectionHeading` (mono label + headline with accent full stop), `PageHeader`, `FadeIn`, `SocialIcon`, `BookBand` (full-width accent bar linking to `/book`), `PageShell`, `Navbar`, `Footer`, `LiveStatus`, `Marquee`, `StatStrip`, `Steps`, `Faq`, `DateStrip`, `SlotGrid`, `DurationPicker`, `SummaryBar`, `Countdown`, `ProofUpload`, `StatusTimeline`, `Timeline` (admin), `BookingSheet`, `PaymentCard`.

### Pages

**Home**
1. *Navbar* (all public pages) — floating frosted-glass bar (see-through background with a strong blur of the page behind it): wordmark left; `Play` dropdown (Book a table, Rates) and `Community` dropdown (Gallery, Events, Reviews) in the middle; on the right the city name (a link to Location) and a `Book` button. On phones the right side is the `Book` button and then the burger; the burger menu holds the same links plus Location and Check a booking.
2. *Hero* — full-height, one dimmed photo under a dark gradient. Mono label "BILLIARDS · [CITY]", headline "RACK 'EM UP." with accent full stop, one-line description, primary `Book a table`, secondary `Check a booking`.
3. *LiveStatus card* — overlaps the hero's bottom edge: today's hours with an `OPEN NOW` / `CLOSED` badge, and "2 / 3 tables free" with a live dot. Data from `/public/status`.
4. *Marquee* — one mono line, e.g. "₱100 / HOUR PER TABLE · OPEN DAILY 10AM–12MN · BOOK ONLINE, PAY BY GCASH".
5. *How it works* — numbered 01–04: pick a time, enter your details, pay by GCash, show your code.
6. *StatStrip* — four numbers: 3 tables, ₱100 per hour, 14 hours daily, 60 seconds to book. 2×2 on mobile.
7. *BookBand* — a full-width accent bar reading "Book a table" with an arrow that slides on hover; the last thing before the footer.
8. *Footer* (all public pages) — wordmark, address, social icons (Facebook, Instagram, TikTok, from `socials` in `content.js`), hours, contact, page links, short privacy note.

**Rates** (`/rates`) — page header; one large price card (₱100 per table per hour, "per table, not per player"); a "Questions" accordion, each row with an icon, answering pricing, payment, hold time, how far ahead, cancellation, and lateness from Settings; BookBand.

**Location** (`/location`) — page header; two columns, each under an icon-and-headline heading. *Open*: the seven days with today highlighted, and a note with the last booking time and any closed dates. *Find us*: a Google Maps preview (a plain `<iframe>` of the listing's own "Embed a map" address, lazy-loaded; no library and no API key), the hall name, address, "Open in Google Maps", and tap-to-call. The map address (`mapEmbedUrl`) and the button link (`mapsUrl`) are copied from the hall's Google Maps listing into `content.js`. Below: four "Know before you go" cards built from Settings.

**Gallery** (`/gallery`) — page header; static photos from `content.js` in a 1 / 2 / 3-column grid, lazy-loaded. Each photo opens a full-screen `Lightbox` (native `<dialog>`): previous and next buttons, arrow keys, a row of clickable thumbnails along the bottom, a counter, a Download link, and Close (button, Escape, or a tap beside the photo).

**Events** (`/events`) — page header and a "No events yet" card. Empty on purpose until events are built (Later phases).

**Reviews** (`/reviews`) — page header; one card per review site in `content.js` (Google, Facebook) linking out; "Why people come back" tiles from Settings; a call-us block for private feedback; BookBand. The site shows no reviews of its own.

**Book** (`/book`, one page, sections reveal in order)
1. *DateStrip* — every bookable day (today plus the next 14) in a two-row grid, no sideways scrolling; closed dates disabled.
2. *SlotGrid* — rows are hours (10 AM to 11 PM), columns are Table 1–3. Tap a free cell to set the start.
3. *DurationPicker* — chips `1 hr`, `2 hrs`, `3 hrs`; a chip is disabled if those hours are not all free or run past closing.
4. *SummaryBar* — sticky at the bottom: "Table 2 · Sat 17 Oct · 7–9 PM · ₱200" and `Continue`.
5. *DetailsForm* — name, mobile (numeric keypad), policy line with consent, `Reserve & pay`. On `409`, an alert says the slot was just taken and the grid refreshes.
6. On success: save `{ ref, mobile }` in `localStorage` and go to the status page.

**Booking status** (`/booking/:ref?`)
- Without a known booking: lookup form (reference code + mobile).
- `pending_payment`: countdown, QR, GCash name and number, exact amount, `ProofUpload`, optional reference-number field.
- Other statuses: `StatusTimeline`, booking details, the reference code in large mono type, and what to do next ("usually confirmed within a few minutes; call if urgent").
- Cancel button when policy allows, with an inline confirm step.
- Polls every 20 s while waiting for review.

**Admin** (`/admin/*`; bottom tab bar on mobile, sidebar on desktop; the tab shows the count awaiting review)
- *Login* — username, password.
- *Today* — date switcher and the same hour × table grid, with bookings drawn as blocks coloured by status. Tap an empty cell to add a walk-in or block; tap a booking for its `BookingSheet` and actions.
- *Payments* — queue of `payment_review` cards: screenshot (tap to zoom), amount, GCash reference, customer, slot, time waiting; `Approve` and `Reject` (with reason). A second list shows refunds due.
- *Bookings* — list with filters (date range, status, type) and search.
- *Settings* — grouped form: rates and hours, booking rules, GCash details and QR upload, closed dates.

## 8. Roadmap — MVP slices

Each slice is deployable and ends with an entry in the Progress log.

### Slice 0 — Scaffold and deploy pipeline
**Goal:** an empty app live on Netlify calling a live API on Render through the proxy.
- [x] `git init`, `.gitignore`, `README.md`
- [x] `server/`: Express app, Zod-validated env, Mongo connection, `GET /api/health`, error handler, helmet
- [x] `client/`: Vite + React + Tailwind + Router + TanStack Query; a page that shows the health response
- [x] Vite dev proxy for `/api`; `client/netlify.toml` with the `/api/*` rewrite and the SPA fallback
- [x] Keep-warm self-ping every 14 minutes (`KEEP_WARM_URL`)
- [x] Atlas cluster, Render service, Netlify site (set up by the developer)
- [x] Replace `YOUR-RENDER-SERVICE` in `client/netlify.toml` with the real Render host
- [x] Confirm `req.ip` is the real client IP through both proxies; tune `TRUST_PROXY` (confirmed on the deployed site by the developer)

**Acceptance:** the Netlify URL shows "API ok" with database status, served from `/api/health` on the same origin.
**Manual test:** open the site on a phone over mobile data; hit `/api/health` after the server has been idle 20 minutes and note the cold-start time.

### Slice 1 — Design system and Home (static)
**Goal:** the Home page looks finished, driven by real settings.
- [x] Tokens, fonts, and `ui/` components (`Button`, `Badge`, `Card`, `Alert`, `Skeleton`, `SectionHeading`; `Field` and `Sheet` are built in Slice 3, where they are first used)
- [x] `Settings` model, seed script, `GET /public/config`
- [x] All Home sections with placeholder photos and copy; status card shows hours only for now
- [x] `/book` and `/booking` show a "coming soon" page until Slice 3
- [x] Lighthouse mobile run (performance and accessibility ≥ 90): Home 95 / 100, Book 93 / 100 (measured in Slice 9)

**Acceptance:** rate and hours on Home come from the database; Lighthouse mobile performance and accessibility ≥ 90.
**Manual test:** 360 px-wide phone, throttled "Slow 4G", reduced-motion on, keyboard-only navigation.

### Slice 2 — Booking core (server only)
**Goal:** bookings that cannot collide.
- [x] `lib/time.js`, `lib/slots.js`, `lib/phone.js`, `lib/ref.js` with `node --test` tests
- [x] `Booking` model with indexes; startup check for the unique index
- [x] `bookingService.create`, expiry sweep, `availabilityService`; rules in `bookingRules.js` (pure, unit-tested)
- [x] `GET /public/availability`, `POST /bookings`, `POST /bookings/lookup`, rate limits
- [x] `scripts/concurrencyCheck.js` (`npm run check:concurrency`): 20 identical and 20 overlapping requests in parallel, plus the per-mobile limit and hold expiry

**Acceptance:** the concurrency script yields exactly one success and nineteen `409`s; an unpaid hold frees its slot after `holdMinutes`; every rule in 5.1 is rejected with a clear error code when broken.
**Manual test:** with an HTTP client, book the 11 PM slot, a slot past closing, a closed date, 4 hours, a slot 30 minutes away; check stored times in Atlas are UTC (7 PM Manila = `11:00Z`).

### Slice 3 — Book flow and status page
**Goal:** a customer can reserve a slot from their phone.
- [x] `DateStrip`, `SlotGrid`, `DurationPicker`, `SummaryBar`, `DetailsForm` (plus the `Field` input component)
- [x] Status page with lookup, countdown, and status display (the pay step itself is Slice 4)
- [x] Polling, refetch on focus, `409` handling

**Acceptance:** date to reserved in under 60 seconds on a phone; two phones racing for one slot produce one booking and one friendly "just taken" message.
**Manual test:** set the phone's timezone to something other than Manila and confirm times do not shift; refresh mid-flow; look up with a wrong mobile number.

### Slice 4 — Payment proof and customer cancel
**Goal:** the customer can pay and upload.
- [x] Cloudinary config, upload middleware (type, size, magic bytes), `uploadService`
- [x] `POST /bookings/:ref/proof`, `POST /bookings/:ref/cancel`
- [x] `PayPanel`, `ProofUpload` with preview and progress, cancel with confirm

**Acceptance:** upload moves the booking to `payment_review` and stops the countdown; upload after expiry is refused; a PDF, a renamed `.exe`, and a 6 MB image are all refused.
**Manual test:** a real GCash screenshot from Android and from iPhone, through the Netlify proxy on mobile data; cancel before and inside the cutoff.

### Slice 5 — Admin login and shell
**Goal:** the owner can sign in securely.
- [x] `Admin` model and seed; session config; login, logout, `me`; `requireAdmin`, `checkOrigin`, login rate limit
- [x] Login page, `AdminLayout`, route guard (admin pages are placeholders until Slices 6 to 8)

**Acceptance:** the cookie is `HttpOnly; Secure; SameSite=Lax` on the Netlify domain and survives a refresh; the sixth bad login in 15 minutes is blocked; every `/admin/*` API returns 401 without a session.
**Manual test:** log in on iPhone Safari and Android Chrome on the deployed site; inspect the cookie; log out and press Back.

### Slice 6 — Payments queue and Today timeline
**Goal:** the owner can approve payments and see his day.
- [x] `GET /admin/bookings`, `GET /admin/bookings/:id`, `GET /admin/summary`, approve, reject
- [x] Payments page, Today grid, `BookingSheet`, pending-count badge (plus the `Sheet` component and a read-only refunds-due list)

**Acceptance:** approve confirms the booking and the customer's status page updates within 20 s; reject frees the slot for others; approving an already-cancelled booking returns `409`.
**Manual test:** full round trip with two phones (customer and owner).

### Slice 7 — Walk-ins, blocks, and day-of actions
**Goal:** the owner can run the floor from the panel.
- [x] `POST /admin/bookings`; cancel, no-show, complete, refunded
- [x] `WalkinForm` from an empty cell; action buttons; Bookings list with filters and search; "Mark sent" on the refunds list

**Acceptance:** a walk-in removes that slot from the public grid at once; a walk-in on a taken slot is refused by the same index; no-show is unavailable before start + grace.
**Manual test:** add a walk-in for the current hour; block a table for a whole day; mark a no-show, then book the freed hours as a customer.

### Slice 8 — Settings
**Goal:** the owner can change rules without a developer.
- [x] `GET` / `PUT /admin/settings`, QR upload
- [x] Settings page; closed-dates editor

**Acceptance:** a new rate applies to new bookings only; a closed date disappears from the date strip; the new QR shows on the pay step.
**Manual test:** set the hold to 1 minute and watch a booking expire; enter out-of-range values.

### Slice 9 — Live status, polish, launch
**Goal:** ready for real customers.
- [x] `GET /public/status` wired into the Home status card
- [x] Meta tags, OG image, favicon, `robots.txt`, page titles; 404 page; error boundary; empty, loading, and error states
- [ ] Real city, address, map link, photos, contact number, GCash details and QR *(the developer adds these; steps are in README, "Before launch")*
- [x] Atlas backup/export note in README
- [ ] Move Render to a paid instance and delete `KEEP_WARM_URL` *(at launch)*
- [x] Remove `ip` and `forwardedFor` from the `/api/health` response
- [x] Final pass on accessibility, tap targets, and data weight (home page under 500 kB on first load): 182 kB compressed

**Acceptance:** the launch checklist in section 12 passes; the owner completes a full booking day in a dry run without help.
**Manual test:** the owner runs through every admin action on his own phone.

## 9. Later phases (not MVP)

1. **Owner alerts** — the first thing to add after launch: a Telegram bot message or email when a proof is uploaded.
2. **Customer SMS/email** — confirmation and reminder messages.
3. **Payment gateway** — PayMongo or Xendit with webhooks; approval becomes automatic only on a verified webhook.
4. **Socket.IO** — live availability and admin updates in place of polling.
5. **PWA and web push** — installable admin panel with push alerts.
6. **Promos** — happy-hour rates, promo codes, per-day hours.
7. **Events** — real content for the Events page (it is an empty placeholder today).
8. **Nice-to-haves** — reschedule, half-hour slots, admin-managed gallery, signed proof URLs with auto-deletion, reports and CSV export.

## 10. Environment variables

`server/.env.example`

| Name | Example | Notes |
|---|---|---|
| `NODE_ENV` | `development` | |
| `PORT` | `5000` | Render sets this itself |
| `MONGODB_URI` | `mongodb+srv://…/b2b_dev` | separate database for prod |
| `SESSION_SECRET` | 32+ random bytes | |
| `CLIENT_ORIGIN` | `http://localhost:5173` | the Netlify URL in prod; used by `checkOrigin` |
| `TRUST_PROXY` | `1` | number of proxies in front of Express; tuned on the deployed site |
| `KEEP_WARM_URL` | `https://<service>.onrender.com` | production on the free tier only; unset to turn the ping off |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | | |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | | read only by the seed script |

`client/.env.example`

| Name | Example | Notes |
|---|---|---|
| `VITE_DEV_API_TARGET` | `http://localhost:5000` | dev proxy target only; production needs no client env vars |

## 11. Deployment

- **Atlas** — free M0 cluster in Singapore; databases `b2b_dev` and `b2b_prod`; a database user per environment; network access open to Render (free Render has no fixed IPs, so `0.0.0.0/0` with a strong password).
- **Cloudinary** — free plan; folders `b2b/qr` and `b2b/proofs`; uploads are server-signed only.
- **Render** — Web Service, root directory `server`, build `npm ci`, start `npm start`, region Singapore, health check `/api/health`, env vars from section 10.
- **Netlify** — base directory `client`, build `npm run build`, publish `dist`. `client/netlify.toml` rewrites `/api/*` to `https://<service>.onrender.com/api/:splat` with status 200, followed by the `/* → /index.html` SPA fallback.
- **Seeding** — run `npm run seed` once per environment to create settings and the owner account.

## 12. Known risks

| Risk | Mitigation |
|---|---|
| Render free tier sleeps; a cold start can outlast Netlify's proxy timeout and the first booking of the day fails | Self-ping every 14 minutes during the build (D17); paid instance from launch. The first request after a deploy or a missed ping can still be slow. |
| The owner gets no alert when a proof arrives | Admin badge and 30 s polling in MVP; the status page tells customers to call if urgent; owner alerts are Later phase 1. |
| Fake or reused GCash screenshots | Approval screen tells the owner to verify in his GCash app; optional reference number helps matching. |
| Upload through the Netlify proxy may hit a size or time limit on slow connections | 5 MB cap; tested on real mobile data in Slice 4. Fallback: signed direct-to-Cloudinary upload. |
| Rate limits see the proxy's IP instead of the customer's | `trust proxy` verified in Slice 0. |
| Someone uploads a junk image to hold a slot indefinitely | One unpaid hold per mobile, IP rate limits, owner rejects from the queue. |
| Proof image URLs are unguessable but not private | Returned only to the admin. Signed URLs and auto-deletion are a later phase. |
| Personal data (name, mobile, payment screenshot) falls under the PH Data Privacy Act | Collect the minimum, show a short privacy notice with consent on the form, keep the admin behind auth. |
| The unique index is dropped or never built in production | Server checks for it at startup and exits if it is missing. |
| Owner forgets his password | Re-run the seed script with a new password; documented in README. |

**Launch checklist:** concurrency script passes against prod-like data · cookie flags correct on the live domain · real QR uploaded and scanned with a real GCash app · one real ₱100 booking paid, approved, and completed · cold start measured and handled · owner dry run done.

## 13. Progress log

| Date | Slice | What was done | Notes / follow-ups |
|---|---|---|---|
| 2026-10-12 | – | Blueprint and CLAUDE.md approved | – |
| 2026-10-12 | 0 | Scaffolded `server/` (Express 5, Zod env, Mongoose, helmet, `/api/health`, error handler, keep-warm) and `client/` (Vite, React 19, Tailwind 4, Router, TanStack Query, health page, `netlify.toml`). 3 server tests pass; client builds; health call works through the Vite proxy. | Not done: Atlas, Render, and Netlify setup; Render host in `netlify.toml`; `TRUST_PROXY` check and cold-start timing on the deployed site. Local `.env` files hold placeholders, so the database shows as disconnected. No commit made yet. |
| 2026-10-12 | 1 | Env values verified (Atlas connects and writes, Cloudinary credentials accepted); added the missing database name `b2b_dev` to `MONGODB_URI`. Built the design system (tokens, Archivo + JetBrains Mono, ui components), `Settings` model with blueprint defaults, `npm run seed`, `GET /api/public/config`, and the full Home page reading rate, hours, and policies from the database. 5 server tests pass; client builds; no horizontal overflow at 360, 390, and 768 px. | Not done: Lighthouse run; checks on a real phone, Slow 4G, reduced motion, and keyboard. All copy, address, city, phone, and photos are placeholders in `client/src/lib/content.js` and the settings defaults. "Open now" and free-table count come in Slice 9. Slice 0 deploy items still open. |
| 2026-10-12 | 1+ | Added a burger menu to the navbar for phones (Rates, Hours, Location, Check a booking); closes on tap and on Escape; checked at 320 and 360 px. | – |
| 2026-10-12 | 2 | Booking core on the server: time, slot, phone, and reference helpers; `Booking` model with the `slot_guard` unique sparse index and a start-up check; rule checks; create, lookup, availability, expiry sweep (per request and every 60 s); rate limits. 28 unit tests pass. `npm run check:concurrency` passes against Atlas: 20 identical requests gave 1 booking and 19 `SLOT_TAKEN`; overlapping requests never shared an hour; an expired hold was released and rebooked. Manual HTTP tests from the slice passed (11 PM slot, past closing, 4 hours, under an hour away, too far ahead, bad input, wrong mobile on lookup, rate limit). | Dropped `dayjs` (D13). Added D19. The closed-date rule is unit-tested but was not exercised over HTTP (no closed dates are set). Customer bookings only; walk-ins and blocks come in Slice 7. Rate limits count failed attempts too: 10 booking attempts and 30 lookups per 10 minutes per IP. The dev database in use is named `b2bdev`. |
| 2026-10-12 | 3 | Book page (date strip, hour-by-table grid, tap a later hour to extend, duration chips, sticky summary bar, details form) and the booking status page (lookup by code + mobile, countdown, status timeline, remembers the last booking on the phone). Availability polls every 20 s; the status page polls while waiting. Driven end to end in a headless browser at 390 px with the clock set to New York: booking created, times still shown in Manila time, refresh keeps the booking, a slot taken by someone else mid-flow gives the "just taken" message, wrong mobile is refused, an expired hold shows up by itself. | Not done: the real two-phone race and a timed 60-second run on a real phone. The pay step is a placeholder note until Slice 4. Pages now open scrolled to the top. `Sheet` moves to Slice 6 (first used in admin). |
| 2026-10-12 | 0 | `TRUST_PROXY` confirmed on the deployed site by the developer; Render host is in `netlify.toml`. | Slice 0 complete except the cold-start timing note. |
| 2026-10-12 | 4 | Payment proof and customer cancel. Server: Cloudinary upload (signed, random IDs, folder `b2b/proofs`), 5 MB limit, real file-type check from the first bytes, `POST /bookings/:ref/proof` (moves the booking to `payment_review` only; nothing auto-confirms), `POST /bookings/:ref/cancel` with the 3-hour cutoff and refund flag. Client: pay panel (amount, GCash number, copy buttons, QR when set), screenshot upload with preview and progress bar, two-step cancel, refund note. 34 unit tests pass. Tested against the running server with real Cloudinary uploads: PDF, renamed `.exe`, 6 MB image, missing file, wrong mobile, repeat upload, and upload after expiry were all refused; a valid PNG was accepted; cancel worked before the cutoff and for unpaid bookings and was refused inside the cutoff. The same flow was driven through the UI at 390 px. | Not done: a real GCash screenshot from Android and iPhone through the Netlify proxy on mobile data. No QR image shows yet because `gcashQrUrl` is empty until the Settings page (Slice 8); the GCash number and name are placeholders. Cloudinary env vars are now required at start-up, including on Render. `canCancel` is computed by the server and sent with each booking. |
| 2026-10-12 | 5 | Admin login and shell. Server: owner account (bcrypt hash, created or reset by `npm run seed`), MongoDB-backed sessions, `POST /admin/login`, `POST /admin/logout`, `GET /admin/me`, `requireAdmin`, `checkOrigin`, `no-store` on admin responses, login rate limit. Client: login page, admin frame (bottom tabs on phones, sidebar on desktop), route guard, footer link; admin code is loaded only on `/admin`. 39 unit tests pass. Verified against the running server: cookie is `HttpOnly; SameSite=Lax; Path=/api/admin`, plus `Secure` in production mode; page scripts cannot read it; a new session ID is issued at login and the old one stops working; logout deletes the session; the sixth bad login in 15 minutes returns 429; requests from another origin get 403. Driven in a headless browser: guard redirect, wrong password, return to the page asked for, refresh keeps the session, logout, Back after logout. | Fixed during testing: Back after logout could restore a frozen admin page from the browser's back/forward cache; the frame now re-checks the session when that happens. Not done: login on real iPhone Safari and Android Chrome on the deployed site. Render needs `SESSION_SECRET`, and `npm run seed` must be run once against the production database with `ADMIN_USERNAME` and `ADMIN_PASSWORD` set. While rate-limited, even the right password is refused until the 15 minutes pass (or the server restarts). |
| 2026-10-12 | 5 | Login and the admin frame confirmed on a real phone by the developer. | – |
| 2026-10-12 | 6 | Payments queue and Today timeline. Server: `GET /admin/summary`, `GET /admin/bookings` (filters, search, paging), `GET /admin/bookings/:id`, approve, reject with a reason. Approve and reject only apply while the booking is still `payment_review`. Client: Payments page (screenshot, details, GCash reminder, approve, reject with reason, refunds-due list), Today page (day switcher, hour-by-table grid with bookings as blocks, current hour marked), booking sheet, count badge on the Payments tab and in the browser tab title, automatic return to login if the session ends. 41 unit tests pass. Driven in a headless browser against the real API: three payments queued oldest first; approve confirmed the booking and the customer's view changed; reject released the slot and showed the reason to the customer; approving a booking the customer had just cancelled was refused; approving twice returned `NOT_IN_REVIEW`; the proof URL appears only in the admin API. | Not done: the full round trip on two real phones. When an action is refused because the booking changed, the card just disappears on refresh without a message. Tapping an empty cell, cancel, no-show, complete, and marking refunds as sent come in Slice 7. No sound or push alert for new payments; the panel re-checks every 30 seconds. |
| 2026-10-12 | 7 | Walk-ins, blocks, and day-of actions. Server: `POST /admin/bookings` (walk-in or block, through the same insert and unique index as customer bookings), cancel with a refund flag, no-show after the grace period, complete (cuts an early finish back to the hour in progress and releases the rest), mark refund sent. Client: tap an empty cell on the Today grid to add a walk-in or block (hours stepper, "until closing"), action buttons in the booking sheet chosen by state, searchable and filterable Bookings list with paging, "Mark sent" on the refunds list. 48 unit tests pass. Driven in a headless browser against the real API: a walk-in removed its slots from the public grid at once; an overlapping walk-in and a customer booking on the same slot were both refused by the index; a whole-day block took the table off the grid and cancelling it freed it; no-show was refused before the start and inside the 15-minute grace, then released the table; finishing 70 minutes into a 3-hour walk-in kept 2 hours and freed the third; cancel with refund then mark-sent worked and repeats were refused. | Past-start cases were tested by moving a booking's start time back in the database. Not done: the same actions by the owner on his phone. A walk-in's amount is recorded at the full booked hours even if it ends early; the site does not track cash taken at the hall. Bookings search matches name, mobile, and code, not block notes. Today's past hours cannot take new entries. |
| 2026-10-12 | 8 | Settings. Server: `GET` and `PUT /admin/settings` with range checks and readable messages, a guard that refuses changes which would strand upcoming bookings, and `POST /admin/settings/qr` (stored in `b2b/qr`, old image deleted). Client: Settings page with groups for hall, tables/rate/hours, booking rules, GCash details and QR upload, and closed dates; saved values reach every page at once. 54 unit tests pass. Driven in a headless browser against the real API: a rate change to ₱150 applied to a new booking while an existing one kept ₱100; a closed date was disabled in the date strip and refused by the API; a 1-minute hold expired and freed its slot; a PDF was refused as a QR and a PNG appeared on the customer's pay step; out-of-range values were stopped by the browser and by the server; removing a table or closing earlier was refused while a booking depended on it; saving without a session returned 401. | The test snapshotted the dev settings first and restored them afterwards, and deleted its own QR image and bookings. Not done: the owner changing settings on his phone and uploading his real QR. Adding a closed date does not cancel bookings already made for it. Fixed along the way: "1 minutes" wording now that these numbers can change. Still placeholders: GCash name and number, contact number, city, address, photos. |
| 2026-10-12 | 9 | Live status, polish, and launch preparation. Server: `GET /public/status` (open or closed, closing or next opening time skipping closed dates, tables free in the current hour); `/api/health` no longer returns the caller's IP. Client: status card with Open now / Closed and a live free-table count refreshed every minute; page titles; favicon; link-preview tags and image; `robots.txt` keeping `/admin` and `/booking` out of search; error boundary; skip-to-content link; clear messages instead of endless skeletons when the API is unreachable. README: "Before launch" guide for every placeholder, launch checklist, backups. 59 unit tests pass. Verified in a headless browser: the count went 3 → 2 with a walk-in in the current hour and back to 3 when it was cancelled; first load of Home is 182 kB compressed; Lighthouse mobile on the production build scored Home 95 / 100 / 100 / 100 and Book 93 / 100 / 100 / 100 (performance / accessibility / best practices / SEO). | Lighthouse was run on a local production build, not the deployed site. One accessibility audit failed on the date buttons and was fixed afterwards, without a re-run. The Closed state was not seen live (the hall was open during testing); its logic is unit-tested. MVP code is complete. Open items are all the developer's or owner's: real content and QR, paid Render instance, real-phone tests, backups. The Slice 9 changes are uncommitted. |
| 2026-10-12 | post-MVP | Site structure and icons. Added `lucide-react` (approved by the developer). New navbar: `Play` (Book a table, Rates) and `Community` (Gallery, Events, Reviews) dropdowns plus `Location`; grouped burger menu on phones; menus close on Escape, on an outside tap, and on navigation. Rates, Location, Gallery, Events (empty), and Reviews are now their own pages; Home keeps the hero, status card, ticker, steps, and stats, and ends in a full-width "Book a table" bar in place of the navbar's Book button. Rates has an icon accordion built from Settings. Icons added in the navbar, hero and contact buttons, footer phone link, admin sidebar, and empty states. Client builds; all six public pages were screenshotted at 1280 px and 500 px against the running API. | Client only; no server, booking, payment, or auth code changed. Not done: clicking through the dropdowns and the burger menu in a real browser, and a check on a real phone (the screenshot tool could not go narrower than 500 px). Review links in `content.js` are placeholders. The old `/#rates`, `/#hours`, and `/#location` anchors are gone. Lighthouse was not re-run; the main script is now 112 kB compressed. |
| 2026-10-13 | post-MVP | Fixes after review. Marquee: each row now repeats its items four times so the strip is always wider than the window (on wide screens it used to run out and show a blank stretch before looping); loop time raised to 120 s to keep the same speed. Rates: sections sit in one centred column. Gallery: photos are buttons that open a lightbox with previous/next, arrow keys, bottom thumbnails, a counter, and Download. Navbar: city name plus `Book` on desktop; `Book` plus burger on phones; Location and Check a booking added to the phone menu. Booking: the date picker shows all days in two rows with no scrolling. Client builds; Rates, Book (1280 and 500 px), and Home at 1920 px were screenshotted against the running API. | Client only; no booking logic, payments, or auth changed (the date picker is the same buttons in a new layout). Not done: the lightbox, the downloads, and the burger menu were not clicked through in a browser; nothing was checked on a real phone. On a 360 px phone each date cell is about 35 px wide, under the 44 px tap-target guide. The two-row grid assumes `maxAdvanceDays` stays near 14; a much larger value would make the cells too narrow. |
| 2026-10-13 | post-MVP | Location page map. The Find us column now shows a Google Maps preview above the hall name, address, and buttons, and "Open in Google Maps" opens the same place. Both come from one `mapQuery` in `content.js` (replacing `mapsUrl` and `mapEmbedUrl`) through `lib/maps.js`. No library or API key: it is Google's own embed page in an `<iframe>`. The Hours column lists all seven days with today highlighted and a note for the last booking time and closed dates; Hours now sits on the left and Find us on the right. Client builds; the page layout was screenshotted at 1280 px, and Google's embed page answered for the address. | Client only. The map loads when the page is scrolled near it rather than on a tap, so it now costs some mobile data (the earlier plan was tap-to-load). Not done: the map tiles did not draw in the headless screenshot tool, so the map itself has not been seen in a real browser. Google matched the address to Camarin Rd, not the exact lot; if the hall has a Google Maps listing, put its name in `mapQuery` for an exact pin. |
| 2026-10-13 | post-MVP | Map fix. Searching Google by the typed address put the pin on the wrong lot (Google read "Lot 4" as "Lot 14"). The map now uses the embed address of the hall's own Google Maps listing (B2B Back2Billiards), and "Open in Google Maps" uses the listing's share link; both were supplied by the developer and sit in `content.js` as `mapEmbedUrl` and `mapsUrl`. `mapQuery` and `lib/maps.js` are removed. Client builds. | Client only. Not done: the map was not viewed in a real browser by the assistant. |
| 2026-10-13 | post-MVP | Footer social links: Facebook, Instagram, and TikTok icons under the address, opening in a new tab, each with a spoken label for screen readers. The links live in `socials` in `content.js`. `lucide-react` has no brand logos, so the three are drawn in `ui/SocialIcon.jsx` (no new dependency). Client builds; the icon shapes were checked in a render. | Client only. The Instagram link supplied is a single post, not the profile page. Not done: the footer row was not viewed or clicked in a real browser. |
| 2026-10-13 | post-MVP | Animation and layout polish. Added `motion` (Framer Motion; approved by the developer) and a `FadeIn` component: the hero lines fade in one after another, and every page header and the Book heading fade in on load. The navbar is now frosted glass. The favicon ball is blue to match the accent. Rates and Book use the same full-width container as the other pages (the booking details form stays at a readable width). Client builds; Home, Rates, and Book were screenshotted at 1280 px. | Client only; no booking logic changed. The main script grew from 113 kB to 140 kB compressed because of the animation library. Not done: the fade-in and the frosted bar were not watched in a real browser (screenshots only show the end state); nothing was checked on a phone; Lighthouse was not re-run. The date grid now shows 20 days in two rows of 10, which is cramped on a narrow phone. |
