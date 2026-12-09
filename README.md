> **Billing status: not live yet.** Stripe is in mock mode and no real payments are processed yet.

# Nexus Docs

Lightweight proposal/document sharing for freelancers and small agencies.

Upload a PDF, image, or link → get a share URL → viewers open it → you see open count and last opened time → collect feedback → upgrade for higher limits and debranding.

## Features (M0–M4)

- Marketing landing at `/`; app dashboard at `/app`
- Next.js app with local SQLite storage (`node:sqlite`)
- Upload PDF / image, or share an external link
- Public viewer at `/d/<slug>`
- Basic stats: open count + last opened at
- Feedback form on the share page; owner inbox at `/shares/<slug>`
- Free / Personal ($19) / Team ($49) plan gates
- Stripe Checkout + webhook handlers (env-based; mock mode without keys)
- Pricing + SEO compare page (`/compare/document-send-tools`)
- Docker / Docker Compose self-host

## Local development

Requirements: Node.js 22+

```bash
npm install
cp .env.example .env.local   # optional
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Data is stored under `./data` (SQLite database + uploads).

### Production locally

```bash
npm run build
npm start
```

`npm start` runs the standalone Node server produced by `output: "standalone"`.

### End-to-end smoke test

```bash
npm run build
PORT=3456 HOSTNAME=127.0.0.1 npm start &
BASE_URL=http://127.0.0.1:3456 npm run test:e2e
```

Against an already-running server:

```bash
BASE_URL=http://127.0.0.1:3000 npm run test:e2e
```

> Docker Compose smoke was not run in the build VM (Docker daemon/package unavailable). Dockerfile + `docker-compose.yml` are included for self-host.

## Plans

| Plan | Price | Documents | Seats | Highlights |
| --- | --- | --- | --- | --- |
| Free | $0 | 5 | 1 | Share, basic stats, feedback, Nexus branding |
| Personal | $19/mo | 100 | 1 | Detailed analytics, debranding, custom-domain flag |
| Team | $49/mo | 500 | 5 | Personal features + team seats |

Pricing UI: `/pricing`

Self-host unlock without Stripe: set `NEXUS_PLAN=personal` or `NEXUS_PLAN=team`.

## Billing / Stripe

Stripe **account creation is out of scope** (handled by the product owner). This app never invents keys.

| Variable | Purpose |
| --- | --- |
| `STRIPE_SECRET_KEY` | Enables live Stripe Checkout API calls |
| `STRIPE_WEBHOOK_SECRET` | Verifies `/api/billing/webhook` |
| `STRIPE_PRICE_PERSONAL` | Stripe Price id for Personal |
| `STRIPE_PRICE_TEAM` | Stripe Price id for Team |
| `NEXUS_BILLING_MODE` | `mock` or `stripe` (default: stripe if secret key set, else mock) |
| `NEXUS_APP_URL` | Absolute app URL for checkout redirects |
| `NEXUS_PLAN` | Optional forced plan for self-host |

Without `STRIPE_SECRET_KEY`, checkout uses **mock mode**: `/api/billing/checkout` returns a local URL that activates the plan via `/api/billing/mock-complete` (no charges, no Stripe network calls).

## Docker self-host

```bash
docker compose up --build -d
```

App: [http://localhost:3000](http://localhost:3000)

Persistent volume: `nexus-data` → `/app/data`

Stop:

```bash
docker compose down
```

## Environment

| Variable         | Default      | Meaning                          |
| ---------------- | ------------ | -------------------------------- |
| `NEXUS_DATA_DIR` | `./data`     | SQLite + uploads directory       |
| `PORT`           | `3000`       | HTTP port                        |
| `HOSTNAME`       | `localhost`  | Bind host (`0.0.0.0` in Docker)  |

See `.env.example` for billing variables.

## License

MIT
