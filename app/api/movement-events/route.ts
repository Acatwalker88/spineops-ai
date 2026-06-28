import { NextResponse } from 'next/server';
import { z } from 'zod';
import { ingestMovementCsv } from '@/lib/db';

export const dynamic = 'force-dynamic';

const BodySchema = z.object({ csv: z.string().min(20, 'CSV content is too short') });

export async function POST(request: Request) {
  try {
    const body = BodySchema.parse(await request.json());
    const result = await ingestMovementCsv(body.csv);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to ingest CSV';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
