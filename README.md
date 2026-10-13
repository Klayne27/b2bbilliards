# B2B Billiards

Website and online table booking for a 3-table billiards hall. The plan, rules, and progress live in [BLUEPRINT.md](BLUEPRINT.md).

- `client/` — React (Vite) + Tailwind. Deployed on Netlify.
- `server/` — Express + Mongoose. Deployed on Render.

Each folder installs and runs on its own. Requires Node 24 or newer.

## Run locally

```bash
# terminal 1
cd server
cp .env.example .env      # then fill in MONGODB_URI
npm install
npm run seed              # once: creates the settings document
npm run dev               # http://localhost:5000/api/health

# terminal 2
cd client
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

The client forwards `/api` to the server, so open only the client URL. `MONGODB_URI` must include the database name (`…mongodb.net/b2b_dev?…`), otherwise MongoDB silently uses a database called `test`.

Placeholder copy, address, and photos live in `client/src/lib/content.js`. Rates, hours, and policies live in the database (`settings` collection).

Tests: `npm test` in `server/`.

## Deploy

1. **MongoDB Atlas** — free M0 cluster (Singapore). Create a database user. Network access: allow `0.0.0.0/0`. Use database names `b2b_dev` (local) and `b2b_prod` (Render) in the connection string.
2. **Render** — New Web Service from this repo. Root directory `server`, build `npm ci`, start `npm start`, region Singapore, health check path `/api/health`. Environment variables:
   - `NODE_ENV=production`
   - `MONGODB_URI` — the `b2b_prod` connection string
   - `CLIENT_ORIGIN` — the Netlify site URL
   - `TRUST_PROXY=1` (tune as below)
   - `KEEP_WARM_URL` — the service's own `https://….onrender.com` URL
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — required; the server will not start without them
   - `SESSION_SECRET` — required; at least 32 random characters
   - `ADMIN_USERNAME`, `ADMIN_PASSWORD` — used only by the seed script (password: 12 characters or more)
3. **Netlify** — New site from this repo. Base directory `client` (build command and publish folder come from `client/netlify.toml`). Before deploying, replace `YOUR-RENDER-SERVICE` in `client/netlify.toml` with the real Render host.
4. Open the Netlify URL. The home page should show the rate and hours. `<site>/api/health` should report `"db":"connected"`.

### `TRUST_PROXY`

The number of proxies between the customer and the server (Netlify, then Render). It was checked on the deployed site and `1` is correct. Rate limiting depends on it: if it were wrong, every visitor would look like the same IP address and one person's attempts would lock everyone out. Only revisit it if the hosting setup changes.

### Keep-warm

Render's free tier sleeps after 15 idle minutes. While `KEEP_WARM_URL` is set, the server pings itself every 14 minutes to stay awake. After moving to a paid instance, delete `KEEP_WARM_URL`.

## Before launch: replace the placeholders

Everything below is a stand-in until you change it. Nothing here needs code knowledge beyond editing text between quotes.

### 1. On the website itself: `/admin` → Settings

Log in as the owner and set:

| Setting | Currently |
|---|---|
| Contact number | `0917 000 0000` (fake) |
| GCash account name | `B2B BILLIARDS` |
| GCash number | `0917 000 0000` (fake) |
| GCash QR code | none uploaded. In GCash: QR → Generate QR → save the image → upload it on the Settings page |
| Rate, hours, booking rules, closed dates | the defaults; change if needed |

These are saved in the database, so do this once on the **live** site (the dev database is separate).

### 2. In one file: `client/src/lib/content.js`

Each line to change is marked `PLACEHOLDER` and has a comment above it saying what to put.

| Field | What to put |
|---|---|
| `city` | The city, shown above the hero headline |
| `address` | The address, one line per entry |
| `mapEmbedUrl` | The map on the Location page. Google Maps → find the hall → Share → Embed a map → Copy HTML, then paste only the address inside `src="..."`. |
| `mapsUrl` | The "Open in Google Maps" button. Google Maps → find the hall → Share → Copy link. |
| `heroImage` | Optional. A wide photo behind the headline, e.g. `'/photos/hero.jpg'` |
| `gallery` | Photos for the Gallery page: set each `src`, e.g. `'/photos/tables.jpg'`, and describe it in `alt` |
| `socials` | The Facebook, Instagram, and TikTok links behind the footer icons. Remove a line to hide that icon. |
| `reviewSites` | The links behind the Reviews page: the hall's Google Maps listing and Facebook page. Remove an entry the hall does not have. |
| `heroHeadline`, `heroText`, `steps` | Reword if you like |

**Photos:** put the files in `client/public/photos/` (there is a `README.txt` in that folder with sizes). A file saved there as `tables.jpg` is written in `content.js` as `'/photos/tables.jpg'`. Keep each under about 300 KB so the page stays fast on mobile data.

### 3. Link preview: `client/index.html`

Replace `https://YOUR-SITE.netlify.app` with the real site address in the two lines marked `<!-- replace -->`. This is what Messenger, Facebook, and Viber show when the link is shared. The preview picture is `client/public/og-image.png` (1200 × 630); swap it for a real photo with text if you prefer, keeping the same file name and size.

If the hall's name ever changes, change it in three places: Settings, `hallName` in `content.js`, and the `<title>` and `og:` lines in `index.html`.

### 4. Check your work

```bash
cd client
npm run dev        # look at http://localhost:5173 on your phone's size
npm run build      # must finish without errors before you deploy
```

Then commit and push; Netlify rebuilds the site by itself.

## Launch checklist

- [ ] Placeholders replaced (the four steps above)
- [ ] Render: `SESSION_SECRET`, the three `CLOUDINARY_*` values, `CLIENT_ORIGIN` (exact site address, no trailing slash), and `MONGODB_URI` pointing at the production database
- [ ] `npm run seed` run once on Render (Shell tab) with `ADMIN_USERNAME` and `ADMIN_PASSWORD` set, to create the owner account
- [ ] Render moved to a paid instance, then `KEEP_WARM_URL` deleted (the free tier sleeps; the self-ping is only a stopgap)
- [ ] Real GCash QR uploaded and scanned with a real GCash app from another phone
- [ ] One real ₱100 booking made on a phone over mobile data: paid, screenshot uploaded, approved in the admin panel, shown as confirmed
- [ ] The owner has done a full day's actions himself: approve, reject, walk-in, block, finish, no-show, cancel, refund sent, change a setting
- [ ] Two phones try to book the same slot at once: one gets it, the other is told it was just taken
- [ ] A backup routine is agreed (below)

## Backups

The free Atlas tier keeps **no automatic backups**. Until the database is on a paid tier, export it now and then (weekly is reasonable at this size):

```bash
# Needs the MongoDB Database Tools installed. Use the production connection string.
mongodump --uri "mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/b2b_prod" --out backup-2026-10-12
# To restore:  mongorestore --uri "<same string>" backup-2026-10-12
```

Keep the backup folder somewhere private; it contains customer names and mobile numbers. Payment screenshots live in Cloudinary (folder `b2b/proofs`) and can be deleted there once they are no longer needed.

## Owner account

The admin panel is at `/admin`. There is one owner account and no sign-up page.

- **Create it, or reset a forgotten password:** set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in the environment, then run `npm run seed` in `server/` (on Render: open the service's Shell tab and run `npm run seed`).
- **Log everyone out:** change `SESSION_SECRET` and redeploy, or delete the `sessions` collection in Atlas.
- **Locked out by the rate limit:** five wrong passwords block that IP for 15 minutes. Wait, or restart the server.
- `CLIENT_ORIGIN` must match the site URL exactly (no trailing slash), or login is refused with `BAD_ORIGIN`.
