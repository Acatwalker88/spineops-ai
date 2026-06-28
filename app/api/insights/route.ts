import { NextResponse } from 'next/server';
import { regenerateInsightsAndRoi } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    const result = await regenerateInsightsAndRoi();
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Failed to regenerate insights' }, { status: 500 });
  }
}
