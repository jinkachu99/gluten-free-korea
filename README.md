# Gluten-Free Korea

An English-first gluten-free restaurant finder for Korea, with a bilingual dining card, dish and sauce guide, grocery-label tips, and Korean phrases.

## Run locally

Use Node.js 22.18 or newer.

```sh
npm ci
npm run dev
```

Both `npm run dev` and `npm start` use in-memory submissions that reset when the server restarts. Open `/review` and use `info@mrhouse.co.kr` with the local-only passcode `dev-admin-token`, or set `ADMIN_TOKEN` before starting. Don't expose the mock server to the public.

## Check and host

```sh
npm test
npm run build
npm start
```

To deploy to Cloudflare Pages, build with `npm run build` and upload `dist/` with Wrangler (`npx wrangler pages deploy dist --project-name gluten-free-korea`). The generated `dist/_worker.js` serves the API and routes to the prerendered pages. Configure the Pages project before deploying:

1. Create a D1 database and apply `migrations/0001_init.sql` to it (for example, use `npx wrangler d1 execute <database-name> --remote --file=migrations/0001_init.sql` for the first deployment).
2. Bind it to the Pages project as `DB` and set a strong, unique `ADMIN_TOKEN` as a Pages secret. The owner email defaults to `info@mrhouse.co.kr` and can be overridden with `ADMIN_EMAIL`. Rotate the passcode to revoke existing passcode sessions.
3. Optionally, configure Cloudflare Access with an owner-only policy covering `/review` and `/api/admin/*`. Set `CF_ACCESS_TEAM_DOMAIN` to your Access team origin (for example, `https://your-team.cloudflareaccess.com`) and `CF_ACCESS_AUDIENCE` to that application's audience tag. The worker verifies the signed Access assertion before trusting its email. Leave the public map and submission endpoints outside that policy.

The public API excludes private submitter details and includes only approved places. Approval requires coordinates so every approved place can be pinned. Map tiles use OpenStreetMap; the place links use Naver Map, KakaoMap, and Google Maps.

Editorial data is in `src/data/`. Review venue listings and preparation notes regularly. “Safe” indicates a simple preparation to confirm, not a guarantee. The guide is not a wheat-allergy card or a substitute for medical advice.
