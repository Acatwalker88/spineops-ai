# Final Submission Checklist

## Code

- [ ] Run `npm install`.
- [ ] Run `npm run build` locally.
- [ ] Push code to GitHub.
- [ ] Connect GitHub repo to Vercel.
- [ ] Add `DATABASE_URL` environment variable.
- [ ] Deploy successfully.

## Database

- [ ] Provision Aurora PostgreSQL.
- [ ] Visit `/setup` and seed database.
- [ ] Visit `/ingest` and insert sample CSV events.
- [ ] Confirm rows exist in `movement_events`.
- [ ] Confirm rows exist in `bottleneck_insights`.
- [ ] Confirm rows exist in `roi_scenarios`.
- [ ] Capture database proof screenshot.

## Product QA

- [ ] Landing page loads.
- [ ] Dashboard loads real database metrics.
- [ ] Digital twin loads zone data.
- [ ] Ingestion page saves CSV.
- [ ] Insights page shows regenerated bottlenecks.
- [ ] ROI page shows generated scenarios.
- [ ] Mobile layout is usable.

## Devpost

- [ ] Project title added.
- [ ] Track selected: Monetizable B2B App.
- [ ] Vercel live URL added.
- [ ] Vercel Team ID added.
- [ ] Demo video under 3 minutes added.
- [ ] Architecture diagram uploaded.
- [ ] AWS Database screenshot uploaded.
- [ ] Database choice explained as Aurora PostgreSQL.
- [ ] Public repository link added if requested.
