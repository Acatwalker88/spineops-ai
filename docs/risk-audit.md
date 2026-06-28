# Product and Submission Risk Audit

## 1. Risk: App looks like a static dashboard

Mitigation:

- The `/ingest` page accepts CSV movement data.
- The app validates rows.
- The app writes rows into `movement_events` when DATABASE_URL is present.
- The app regenerates `bottleneck_insights` and `roi_scenarios`.

Submission proof:

- Demo the ingestion flow.
- Show database rows after ingestion.

## 2. Risk: Database usage feels superficial

Mitigation:

- Aurora PostgreSQL is used for core product state, not only auth or settings.
- Tables represent operational relationships: facilities, zones, assets, events, insights, ROI.
- Indexes support facility/time, status, risk, and zone order queries.

Submission proof:

- Explain why relational data fits Aurora PostgreSQL.
- Screenshot table rows and query results.

## 3. Risk: Robotics idea becomes too hardware-heavy

Mitigation:

- The MVP is a software decision system, not a robotics simulator.
- It recommends the first automation wedge based on evidence.
- It helps firms decide where robotics makes sense before buying hardware.

## 4. Risk: Too much AI language, not enough practical value

Mitigation:

- Use measurable metrics: delay, lost labor hours, throughput gain, payback period.
- Avoid claiming autonomous control.
- Position the product as an AI-integrated operations decision layer.

## 5. Risk: Vercel serverless database connection issues

Mitigation:

- `pg` Pool is globally reused.
- Pool max is limited to 4.
- SSL is enabled by default unless the URL says `sslmode=disable`.

## 6. Risk: CSV parser fails on complex CSV

Mitigation:

- MVP accepts simple comma-separated values only.
- Required columns are clearly documented.
- Future upgrade: add PapaParse or direct WMS integrations.

## 7. Risk: Demo video exceeds time

Mitigation:

- Follow `demo-video-script.md`.
- Keep the database screenshot segment under 20 seconds.
- Do not explain every table in the video. Put details in Devpost copy.

## 8. Risk: Judges cannot access the app

Mitigation:

- Do not protect the live demo behind auth.
- Do not require private credentials to view dashboard.
- Use seeded demo data.
- Make sure the Vercel deployment is public.
