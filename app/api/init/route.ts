import { NextResponse } from 'next/server';
import { hasDatabase, seedDemoData } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const token = process.env.INIT_TOKEN;
    if (token) {
      const incoming = request.headers.get('x-init-token');
      if (incoming !== token) {
        return NextResponse.json({ error: 'Invalid initialization token' }, { status: 401 });
      }
    }

    const result = await seedDemoData();
    return NextResponse.json({ ...result, databaseMode: hasDatabase() });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Initialization failed' }, { status: 500 });
  }
}
