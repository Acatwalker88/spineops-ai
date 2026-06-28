# SpineOps AI

**SpineOps AI** is a full-stack B2B industrial operations app for the H0: Hack the Zero Stack with Vercel v0 and AWS Databases hackathon.

It turns warehouse movement data into a robot-ready digital twin, detects bottlenecks, calculates automation readiness, and generates ROI scenarios for legacy industrial firms.

## Hackathon positioning

- **Track:** Monetizable B2B App
- **Frontend:** Next.js App Router on Vercel
- **Database:** Amazon Aurora PostgreSQL
- **Core value:** Industrial operators need applied ROI, not robotics hype. SpineOps AI identifies the safest first automation wedge before firms spend on hardware.

## Product flow

1. Open the landing page.
2. Review the command center dashboard.
3. Inspect the warehouse digital twin map.
4. Paste movement-event CSV data.
5. Save events into Aurora PostgreSQL.
6. Regenerate bottleneck insights and ROI scenarios.
7. Use screenshots and demo video for Devpost submission.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

Without `DATABASE_URL`, the app runs in demo data mode. This is helpful for UI review, but the final hackathon submission should use Aurora PostgreSQL.

## Aurora PostgreSQL setup

1. In Vercel, open your project.
2. Go to **Storage / Database / Marketplace**.
3. Choose **AWS Aurora PostgreSQL**.
4. Provision the database.
5. Copy the connection string into Vercel Environment Variables as `DATABASE_URL`.
6. Redeploy.
7. Open `/setup` and seed demo data.
8. Open `/ingest`, paste sample CSV, and click **Ingest + regenerate insights**.

## Required environment variables

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require"
INIT_TOKEN="optional-long-random-string"
```

`INIT_TOKEN` is optional. Add it after the first successful database seed if you want to protect `/api/init`.

## Database tables

- `facilities`
- `zones`
- `assets`
- `movement_events`
- `bottleneck_insights`
- `roi_scenarios`

## Database proof for Devpost

Capture screenshots showing:

1. Aurora PostgreSQL resource in Vercel or AWS.
2. Tables created by the project.
3. Rows inserted into `movement_events` after using `/ingest`.
4. Rows generated in `bottleneck_insights` and `roi_scenarios`.

## Demo CSV

```csv
timestamp,asset_id,from_zone,to_zone,duration_min,status
2026-06-27T08:10:00,FORK-01,Receiving,Storage,12,completed
2026-06-27T08:25:00,FORK-03,Storage,Picking,29,delayed
2026-06-27T08:50:00,FORK-02,Picking,Packing,44,delayed
2026-06-27T09:15:00,FORK-04,Picking,Packing,47,delayed
2026-06-27T09:45:00,FORK-01,Packing,Shipping,16,completed
```

## Submission assets included

- `docs/devpost-submission-copy.md`
- `docs/demo-video-script.md`
- `docs/architecture.mmd`
- `docs/architecture.svg`
- `docs/risk-audit.md`
- `docs/final-checklist.md`
