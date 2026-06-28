# Devpost Submission Copy

## Project title

SpineOps AI: Robot-Ready Digital Twin OS for Legacy Warehouses

## Tagline

Turn warehouse movement data into bottleneck intelligence, automation readiness, and CFO-readable robotics ROI.

## Track

Monetizable B2B App

## Inspiration

Legacy industrial firms are under pressure from labor scarcity, fulfillment volatility, and rising automation expectations. Many firms know they need robotics, but they do not know where automation should start. Buying robots without operational evidence creates risk, disruption, and poor adoption.

SpineOps AI was built around one practical idea: industrial buyers do not buy robotics hype. They buy uptime, throughput, asset utilization, and predictable ROI.

## What it does

SpineOps AI helps warehouse and industrial operations managers identify the safest first robotics deployment wedge.

The app lets users:

- View a digital twin map of the warehouse spine.
- Paste or upload movement-event CSV data.
- Store movement data in Aurora PostgreSQL.
- Detect bottleneck lanes by delay and repeated friction.
- Generate automation readiness scoring.
- Produce ROI scenarios with throughput gain, labor-hour recovery, and payback period.

## How we built it

The frontend is built with Next.js App Router and Tailwind CSS, then deployed on Vercel. The backend uses Next.js API routes for ingestion, validation, insight generation, and ROI scenario generation.

The primary database is Amazon Aurora PostgreSQL. Aurora PostgreSQL fits the product because the operational model is relational: facilities contain zones, zones connect movement events, movement events generate bottleneck insights, and insights produce ROI scenarios.

Tables used:

- facilities
- zones
- assets
- movement_events
- bottleneck_insights
- roi_scenarios

The app uses indexes on facility/time, movement status, bottleneck risk, and zone order to support fast operational dashboards.

## AWS Database usage

SpineOps AI uses Amazon Aurora PostgreSQL as the system of record for warehouse movement data and generated insights.

When a user pastes CSV data into the ingestion page, the app validates each row, creates any missing zones or assets, inserts new movement events, regenerates bottleneck insights, and creates an ROI scenario. The dashboard and digital twin then read the latest state from Aurora PostgreSQL.

## Challenges we ran into

The hardest product decision was avoiding a generic AI dashboard. Industrial operators need practical deployment logic, not vague recommendations. We narrowed the product to the central warehouse spine and focused on one high-value workflow: find the first automation wedge with the clearest ROI.

The second challenge was designing a database model that was simple enough for a hackathon but realistic enough for an enterprise workflow. We separated raw movement events from derived insights so the app can preserve operational evidence and regenerate recommendations as new data arrives.

## Accomplishments

- Built a complete operational dashboard with digital twin visualization.
- Connected product flows to Aurora PostgreSQL.
- Created CSV ingestion with validation and generated insights.
- Designed a B2B interface for industrial decision-makers.
- Converted raw movement data into ROI scenarios that operators can act on.

## What we learned

The strongest industrial AI products do not start by replacing the whole workflow. They start by identifying the highest-friction operational spine and proving value in a narrow, measurable lane.

## What's next

Future versions would add:

- Real WMS and barcode scanner integrations.
- Computer vision events from dock and aisle cameras.
- Multi-facility benchmarking.
- Role-based dashboards for operations managers, CFOs, and automation vendors.
- Simulation tools for comparing AMR, conveyor, and labor-dispatch scenarios.
