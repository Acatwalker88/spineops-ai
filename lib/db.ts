import { Pool } from 'pg';
import type { PoolClient } from 'pg';
import { Signer } from '@aws-sdk/rds-signer';
import { attachDatabasePool } from '@vercel/functions';
import { awsCredentialsProvider } from '@vercel/functions/oidc';
import { buildInsightsFromEvents, buildRoiScenario, calculateAutomationReadiness, parseCsvMovementEvents } from './analytics';
import { demoMetrics, demoSnapshot } from './demo-data';
import type { BottleneckInsight, DashboardMetrics, FacilitySnapshot, MovementEvent, RoiScenario, Zone } from './types';

declare global {
  // eslint-disable-next-line no-var
  var __spineopsPool: Pool | undefined;
}

const connectionString = process.env.DATABASE_URL;

function hasAuroraOidcConfig(): boolean {
  return Boolean(
    process.env.PGHOST &&
      process.env.PGPORT &&
      process.env.PGUSER &&
      process.env.PGDATABASE &&
      process.env.AWS_REGION &&
      process.env.AWS_ROLE_ARN
  );
}

export function hasDatabase(): boolean {
  return Boolean(connectionString) || hasAuroraOidcConfig();
}

function getPool(): Pool {
  if (!hasDatabase()) {
    throw new Error('No database connection is configured. Add DATABASE_URL or connect the Vercel AWS Aurora PostgreSQL integration to this project.');
  }

  if (!global.__spineopsPool) {
    if (connectionString) {
      global.__spineopsPool = new Pool({
        connectionString,
        max: 4,
        idleTimeoutMillis: 30000,
        ssl: connectionString.includes('sslmode=disable') ? false : { rejectUnauthorized: false }
      });
    } else {
      const signer = new Signer({
        hostname: process.env.PGHOST!,
        port: Number(process.env.PGPORT),
        username: process.env.PGUSER!,
        region: process.env.AWS_REGION!,
        credentials: awsCredentialsProvider({
          roleArn: process.env.AWS_ROLE_ARN!,
          clientConfig: { region: process.env.AWS_REGION! }
        })
      });

      global.__spineopsPool = new Pool({
        host: process.env.PGHOST!,
        port: Number(process.env.PGPORT),
        user: process.env.PGUSER!,
        database: process.env.PGDATABASE || 'postgres',
        password: () => signer.getAuthToken(),
        max: 4,
        idleTimeoutMillis: 30000,
        ssl: { rejectUnauthorized: false }
      });
    }

    attachDatabasePool(global.__spineopsPool);
  }

  return global.__spineopsPool;
}

export async function ensureSchema(): Promise<void> {
  if (!hasDatabase()) return;
  const pool = getPool();

  await pool.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto;`);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS facilities (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL,
      industry TEXT NOT NULL,
      daily_order_volume INT DEFAULT 0,
      workers_per_shift INT DEFAULT 0,
      automation_level TEXT DEFAULT 'Unknown',
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS zones (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      facility_id UUID REFERENCES facilities(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      sequence_order INT NOT NULL,
      zone_type TEXT DEFAULT 'Operational',
      current_load INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW(),
      UNIQUE (facility_id, name)
    );

    CREATE TABLE IF NOT EXISTS assets (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      facility_id UUID REFERENCES facilities(id) ON DELETE CASCADE,
      asset_code TEXT NOT NULL,
      asset_type TEXT DEFAULT 'Forklift',
      status TEXT DEFAULT 'active',
      created_at TIMESTAMP DEFAULT NOW(),
      UNIQUE (facility_id, asset_code)
    );

    CREATE TABLE IF NOT EXISTS movement_events (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      facility_id UUID REFERENCES facilities(id) ON DELETE CASCADE,
      asset_id UUID REFERENCES assets(id) ON DELETE SET NULL,
      from_zone_id UUID REFERENCES zones(id) ON DELETE SET NULL,
      to_zone_id UUID REFERENCES zones(id) ON DELETE SET NULL,
      duration_min INT NOT NULL CHECK (duration_min > 0),
      status TEXT NOT NULL CHECK (status IN ('completed', 'delayed', 'blocked')),
      occurred_at TIMESTAMP NOT NULL DEFAULT NOW(),
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS bottleneck_insights (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      facility_id UUID REFERENCES facilities(id) ON DELETE CASCADE,
      zone_pair TEXT NOT NULL,
      avg_delay_min NUMERIC NOT NULL,
      lost_hours_per_shift NUMERIC NOT NULL,
      risk_level TEXT NOT NULL CHECK (risk_level IN ('low', 'medium', 'high')),
      recommendation TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS roi_scenarios (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      facility_id UUID REFERENCES facilities(id) ON DELETE CASCADE,
      automation_type TEXT NOT NULL,
      estimated_throughput_gain NUMERIC NOT NULL,
      estimated_labor_hours_saved NUMERIC NOT NULL,
      payback_months NUMERIC NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_movement_facility_time ON movement_events(facility_id, occurred_at DESC);
    CREATE INDEX IF NOT EXISTS idx_movement_status ON movement_events(status);
    CREATE INDEX IF NOT EXISTS idx_bottleneck_risk ON bottleneck_insights(risk_level);
    CREATE INDEX IF NOT EXISTS idx_zones_facility_order ON zones(facility_id, sequence_order);
  `);
}

export async function seedDemoData(): Promise<{ facilityId: string; inserted: boolean }> {
  await ensureSchema();

  if (!hasDatabase()) {
    return { facilityId: demoSnapshot.facility.id, inserted: false };
  }

  const pool = getPool();
  const existing = await pool.query('SELECT id FROM facilities WHERE name = $1 LIMIT 1', [demoSnapshot.facility.name]);
  if (existing.rows[0]?.id) {
    return { facilityId: existing.rows[0].id, inserted: false };
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const facility = await client.query(
      `INSERT INTO facilities (name, industry, daily_order_volume, workers_per_shift, automation_level)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [
        demoSnapshot.facility.name,
        demoSnapshot.facility.industry,
        demoSnapshot.facility.daily_order_volume,
        demoSnapshot.facility.workers_per_shift,
        demoSnapshot.facility.automation_level
      ]
    );
    const facilityId = facility.rows[0].id as string;
    const zoneMap = new Map<string, string>();

    for (const zone of demoSnapshot.zones) {
      const insertedZone = await client.query(
        `INSERT INTO zones (facility_id, name, sequence_order, zone_type, current_load)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [facilityId, zone.name, zone.sequence_order, zone.zone_type, zone.current_load]
      );
      zoneMap.set(zone.name, insertedZone.rows[0].id);
    }

    const assetMap = new Map<string, string>();
    for (const code of Array.from(new Set(demoSnapshot.events.map((event) => event.asset_code ?? 'FORK-01')))) {
      const insertedAsset = await client.query(
        `INSERT INTO assets (facility_id, asset_code, asset_type, status)
         VALUES ($1, $2, $3, 'active') RETURNING id`,
        [facilityId, code, code.startsWith('AMR') ? 'AMR' : 'Forklift']
      );
      assetMap.set(code, insertedAsset.rows[0].id);
    }

    for (const event of demoSnapshot.events) {
      await client.query(
        `INSERT INTO movement_events (facility_id, asset_id, from_zone_id, to_zone_id, duration_min, status, occurred_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          facilityId,
          assetMap.get(event.asset_code ?? 'FORK-01'),
          zoneMap.get(event.from_zone),
          zoneMap.get(event.to_zone),
          event.duration_min,
          event.status,
          event.occurred_at
        ]
      );
    }

    for (const insight of demoSnapshot.insights) {
      await client.query(
        `INSERT INTO bottleneck_insights (facility_id, zone_pair, avg_delay_min, lost_hours_per_shift, risk_level, recommendation)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [facilityId, insight.zone_pair, insight.avg_delay_min, insight.lost_hours_per_shift, insight.risk_level, insight.recommendation]
      );
    }

    for (const roi of demoSnapshot.roi) {
      await client.query(
        `INSERT INTO roi_scenarios (facility_id, automation_type, estimated_throughput_gain, estimated_labor_hours_saved, payback_months)
         VALUES ($1, $2, $3, $4, $5)`,
        [facilityId, roi.automation_type, roi.estimated_throughput_gain, roi.estimated_labor_hours_saved, roi.payback_months]
      );
    }

    await client.query('COMMIT');
    return { facilityId, inserted: true };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function getPrimaryFacilityId(): Promise<string | null> {
  if (!hasDatabase()) return null;
  await ensureSchema();
  const pool = getPool();
  const result = await pool.query('SELECT id FROM facilities ORDER BY created_at ASC LIMIT 1');
  return result.rows[0]?.id ?? null;
}

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  if (!hasDatabase()) return demoMetrics();
  await ensureSchema();
  const pool = getPool();

  const facilityId = await getPrimaryFacilityId();
  if (!facilityId) return demoMetrics();

  const [facilities, events, delayed, topInsight, roi] = await Promise.all([
    pool.query('SELECT COUNT(*)::int AS count FROM facilities'),
    pool.query('SELECT COUNT(*)::int AS count FROM movement_events WHERE facility_id = $1', [facilityId]),
    pool.query("SELECT COUNT(*)::int AS count FROM movement_events WHERE facility_id = $1 AND status <> 'completed'", [facilityId]),
    pool.query(
      `SELECT zone_pair, lost_hours_per_shift::float AS lost_hours_per_shift
       FROM bottleneck_insights WHERE facility_id = $1 ORDER BY risk_level DESC, avg_delay_min DESC LIMIT 1`,
      [facilityId]
    ),
    pool.query(
      `SELECT estimated_throughput_gain::float AS estimated_throughput_gain
       FROM roi_scenarios WHERE facility_id = $1 ORDER BY created_at DESC LIMIT 1`,
      [facilityId]
    )
  ]);

  const lostHours = Number(topInsight.rows[0]?.lost_hours_per_shift ?? 0);
  const delayedCount = Number(delayed.rows[0]?.count ?? 0);
  const movementCount = Number(events.rows[0]?.count ?? 0);
  const readiness = calculateAutomationReadiness(lostHours * 5, delayedCount, Math.min(0.9, delayedCount / Math.max(movementCount, 1)));

  return {
    activeFacilities: Number(facilities.rows[0]?.count ?? 0),
    movementEvents: movementCount,
    delayedEvents: delayedCount,
    highestRiskLane: topInsight.rows[0]?.zone_pair ?? 'No bottleneck detected',
    automationReadiness: readiness,
    lostHoursPerShift: lostHours,
    throughputGain: Number(roi.rows[0]?.estimated_throughput_gain ?? 0)
  };
}

export async function getFacilitySnapshot(): Promise<FacilitySnapshot> {
  if (!hasDatabase()) return demoSnapshot;
  await ensureSchema();
  const pool = getPool();

  const facilityId = await getPrimaryFacilityId();
  if (!facilityId) return demoSnapshot;

  const facilityResult = await pool.query('SELECT * FROM facilities WHERE id = $1', [facilityId]);
  const zonesResult = await pool.query(
    `SELECT z.*,
      COALESCE(ROUND(AVG(me.duration_min)::numeric, 1), 0)::float AS avg_delay_min,
      CASE
        WHEN COALESCE(AVG(me.duration_min), 0) >= 40 THEN 'high'
        WHEN COALESCE(AVG(me.duration_min), 0) >= 20 THEN 'medium'
        ELSE 'low'
      END AS risk_level
     FROM zones z
     LEFT JOIN movement_events me ON me.from_zone_id = z.id OR me.to_zone_id = z.id
     WHERE z.facility_id = $1
     GROUP BY z.id
     ORDER BY z.sequence_order ASC`,
    [facilityId]
  );

  const eventsResult = await pool.query(
    `SELECT me.id, me.facility_id, a.asset_code, fz.name AS from_zone, tz.name AS to_zone,
      me.duration_min, me.status, me.occurred_at
     FROM movement_events me
     LEFT JOIN assets a ON a.id = me.asset_id
     LEFT JOIN zones fz ON fz.id = me.from_zone_id
     LEFT JOIN zones tz ON tz.id = me.to_zone_id
     WHERE me.facility_id = $1
     ORDER BY me.occurred_at DESC
     LIMIT 50`,
    [facilityId]
  );

  const insightsResult = await pool.query(
    `SELECT id, facility_id, zone_pair, avg_delay_min::float, lost_hours_per_shift::float, risk_level, recommendation, created_at
     FROM bottleneck_insights
     WHERE facility_id = $1
     ORDER BY CASE risk_level WHEN 'high' THEN 3 WHEN 'medium' THEN 2 ELSE 1 END DESC, avg_delay_min DESC
     LIMIT 10`,
    [facilityId]
  );

  const roiResult = await pool.query(
    `SELECT id, facility_id, automation_type, estimated_throughput_gain::float, estimated_labor_hours_saved::float, payback_months::float, created_at
     FROM roi_scenarios
     WHERE facility_id = $1
     ORDER BY created_at DESC
     LIMIT 10`,
    [facilityId]
  );

  return {
    facility: facilityResult.rows[0],
    zones: zonesResult.rows as Zone[],
    events: eventsResult.rows as MovementEvent[],
    insights: insightsResult.rows as BottleneckInsight[],
    roi: roiResult.rows as RoiScenario[]
  };
}

async function getOrCreateZone(client: PoolClient, facilityId: string, name: string, sequence = 99): Promise<string> {
  const existing = await client.query('SELECT id FROM zones WHERE facility_id = $1 AND name = $2 LIMIT 1', [facilityId, name]);
  if (existing.rows[0]?.id) return existing.rows[0].id;
  const created = await client.query(
    'INSERT INTO zones (facility_id, name, sequence_order, zone_type, current_load) VALUES ($1, $2, $3, $4, $5) RETURNING id',
    [facilityId, name, sequence, 'Operational', 50]
  );
  return created.rows[0].id;
}

async function getOrCreateAsset(client: PoolClient, facilityId: string, code: string): Promise<string> {
  const existing = await client.query('SELECT id FROM assets WHERE facility_id = $1 AND asset_code = $2 LIMIT 1', [facilityId, code]);
  if (existing.rows[0]?.id) return existing.rows[0].id;
  const created = await client.query(
    'INSERT INTO assets (facility_id, asset_code, asset_type, status) VALUES ($1, $2, $3, $4) RETURNING id',
    [facilityId, code, code.startsWith('AMR') ? 'AMR' : 'Forklift', 'active']
  );
  return created.rows[0].id;
}

export async function ingestMovementCsv(rawCsv: string): Promise<{ inserted: number; insights: BottleneckInsight[]; roi: RoiScenario | null; databaseMode: boolean }> {
  const rows = parseCsvMovementEvents(rawCsv);

  if (!hasDatabase()) {
    const syntheticEvents: MovementEvent[] = rows.map((row, index) => ({
      id: `local-${index}`,
      facility_id: demoSnapshot.facility.id,
      asset_code: row.asset_id,
      from_zone: row.from_zone,
      to_zone: row.to_zone,
      duration_min: row.duration_min,
      status: row.status,
      occurred_at: row.timestamp ?? new Date().toISOString()
    }));
    const insights = buildInsightsFromEvents(demoSnapshot.facility.id, syntheticEvents);
    return { inserted: rows.length, insights, roi: insights[0] ? buildRoiScenario(demoSnapshot.facility.id, insights[0]) : null, databaseMode: false };
  }

  await ensureSchema();
  const pool = getPool();
  let facilityId = await getPrimaryFacilityId();
  if (!facilityId) {
    const seeded = await seedDemoData();
    facilityId = seeded.facilityId;
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (let index = 0; index < rows.length; index += 1) {
      const row = rows[index];
      const fromZoneId = await getOrCreateZone(client, facilityId, row.from_zone, 100 + index * 2);
      const toZoneId = await getOrCreateZone(client, facilityId, row.to_zone, 101 + index * 2);
      const assetId = await getOrCreateAsset(client, facilityId, row.asset_id ?? `ASSET-${index + 1}`);

      await client.query(
        `INSERT INTO movement_events (facility_id, asset_id, from_zone_id, to_zone_id, duration_min, status, occurred_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [facilityId, assetId, fromZoneId, toZoneId, row.duration_min, row.status, row.timestamp ? new Date(row.timestamp) : new Date()]
      );
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }

  const regenerated = await regenerateInsightsAndRoi(facilityId);
  return { inserted: rows.length, insights: regenerated.insights, roi: regenerated.roi, databaseMode: true };
}

export async function regenerateInsightsAndRoi(facilityId?: string): Promise<{ insights: BottleneckInsight[]; roi: RoiScenario | null }> {
  if (!hasDatabase()) {
    const insights = buildInsightsFromEvents(demoSnapshot.facility.id, demoSnapshot.events);
    return { insights, roi: insights[0] ? buildRoiScenario(demoSnapshot.facility.id, insights[0]) : null };
  }

  await ensureSchema();
  const pool = getPool();
  const resolvedFacilityId = facilityId ?? (await getPrimaryFacilityId());
  if (!resolvedFacilityId) return { insights: [], roi: null };

  const result = await pool.query(
    `SELECT me.id, me.facility_id, a.asset_code, fz.name AS from_zone, tz.name AS to_zone,
      me.duration_min, me.status, me.occurred_at
     FROM movement_events me
     LEFT JOIN assets a ON a.id = me.asset_id
     LEFT JOIN zones fz ON fz.id = me.from_zone_id
     LEFT JOIN zones tz ON tz.id = me.to_zone_id
     WHERE me.facility_id = $1`,
    [resolvedFacilityId]
  );

  const events = result.rows as MovementEvent[];
  const insights = buildInsightsFromEvents(resolvedFacilityId, events).slice(0, 5);
  const roi = insights[0] ? buildRoiScenario(resolvedFacilityId, insights[0]) : null;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM bottleneck_insights WHERE facility_id = $1', [resolvedFacilityId]);
    await client.query('DELETE FROM roi_scenarios WHERE facility_id = $1', [resolvedFacilityId]);

    for (const insight of insights) {
      await client.query(
        `INSERT INTO bottleneck_insights (facility_id, zone_pair, avg_delay_min, lost_hours_per_shift, risk_level, recommendation)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [resolvedFacilityId, insight.zone_pair, insight.avg_delay_min, insight.lost_hours_per_shift, insight.risk_level, insight.recommendation]
      );
    }

    if (roi) {
      await client.query(
        `INSERT INTO roi_scenarios (facility_id, automation_type, estimated_throughput_gain, estimated_labor_hours_saved, payback_months)
         VALUES ($1, $2, $3, $4, $5)`,
        [resolvedFacilityId, roi.automation_type, roi.estimated_throughput_gain, roi.estimated_labor_hours_saved, roi.payback_months]
      );
    }

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }

  return { insights, roi };
}
