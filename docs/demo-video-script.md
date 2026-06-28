# Demo Video Script Under 3 Minutes

## 0:00-0:20 Problem

"Industrial firms are under pressure to automate, but many legacy warehouses do not know where robotics should start. SpineOps AI turns movement data into a robot-ready digital twin and identifies the first automation wedge with measurable ROI."

Show landing page.

## 0:20-0:50 Dashboard

"This is the command center. It shows total movement events, delayed events, automation readiness, and expected throughput gain. The highest-risk lane is surfaced immediately so an operations manager does not need to read raw logs."

Show `/dashboard`.

## 0:50-1:20 Digital twin

"The digital twin models the warehouse spine: Receiving, Storage, Picking, Packing, and Shipping. Each zone shows load, average delay, and risk level. The product starts narrow because legacy facilities need adoption without operational disruption."

Show `/digital-twin`.

## 1:20-1:55 Ingestion and AWS Database

"On the ingestion page, I paste CSV movement events. The app validates the rows, inserts them into Aurora PostgreSQL, creates missing zones and assets, and regenerates bottleneck insights."

Show `/ingest`, click ingest, then show database screenshot or Vercel/AWS database table.

## 1:55-2:25 Bottleneck insights

"The app finds that Picking to Packing has repeated delay and high lost labor hours. Instead of recommending full-facility automation, it recommends a targeted AMR pilot on the highest-value lane."

Show `/insights`.

## 2:25-2:50 ROI

"The ROI page translates operational friction into a CFO-readable scenario: estimated throughput gain, labor hours saved, and payback period. This makes robotics adoption more practical for real firms."

Show `/roi`.

## 2:50-3:00 Close

"SpineOps AI is a Vercel and Aurora PostgreSQL full-stack app for turning legacy warehouse data into practical AI-integrated operations decisions."
