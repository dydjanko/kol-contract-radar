import { NextResponse } from 'next/server';
import { getDashboardMentions, getStats } from '@/lib/db';

export async function GET() {
  return NextResponse.json({
    stats: getStats(),
    mentions: getDashboardMentions(250),
    generatedAt: new Date().toISOString(),
  });
}
