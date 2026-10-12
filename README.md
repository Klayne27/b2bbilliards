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

### Checking `TRUST_PROXY`

`<site>/api/health` returns `ip`, your address as seen by the server. Compare it with your real public IP (search "what is my IP"). If it shows a proxy address instead, raise `TRUST_PROXY` by one on Render and check again. Rate limiting depends on this being right.

### Keep-warm

Render's free tier sleeps after 15 idle minutes. While `KEEP_WARM_URL` is set, the server pings itself every 14 minutes to stay awake. After moving to a paid instance, delete `KEEP_WARM_URL`.

## Owner account

The admin panel is at `/admin`. There is one owner account and no sign-up page.

- **Create it, or reset a forgotten password:** set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in the environment, then run `npm run seed` in `server/` (on Render: open the service's Shell tab and run `npm run seed`).
- **Log everyone out:** change `SESSION_SECRET` and redeploy, or delete the `sessions` collection in Atlas.
- **Locked out by the rate limit:** five wrong passwords block that IP for 15 minutes. Wait, or restart the server.
- `CLIENT_ORIGIN` must match the site URL exactly (no trailing slash), or login is refused with `BAD_ORIGIN`.
