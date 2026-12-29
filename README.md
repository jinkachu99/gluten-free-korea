# Gluten-Free Korea

An English-first static travel guide with a bilingual dining card, dish and restaurant filters, grocery-label tips, and Korean phrases.

## Run locally

Use Node.js 22.18 or newer.

```sh
npm ci
npm run dev
```

## Check and host

```sh
npm test
npm run build
npm start
```

Deploy the contents of `dist/` to any static host, or run the included production server, which defaults to port 4173 and honors `PORT`. No backend or service worker is required.

Editorial data is in `src/data/`. Review venue listings and preparation notes regularly. “Safe” indicates a simple preparation to confirm, not a guarantee. The guide is not a wheat-allergy card or a substitute for medical advice.
