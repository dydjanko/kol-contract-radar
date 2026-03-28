import { NextRequest, NextResponse } from 'next/server';
import { fetchAllChannels } from '@/lib/telegram';
import { getStats, ingestMessages } from '@/lib/db';

function isAuthorized(request: NextRequest) {
  const token = process.env.REFRESH_TOKEN;
  if (!token) return true;
  const auth = request.headers.get('authorization') || '';
  return auth === `Bearer ${token}`;
}

export async function GET() {
  return NextResponse.json({ ok: true, hint: 'POST this endpoint to refresh the cache.' });
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { messages, errors } = await fetchAllChannels();
  ingestMessages(messages);

  return NextResponse.json({
    ok: true,
    ingestedMessages: messages.length,
    stats: getStats(),
    errors,
    refreshedAt: new Date().toISOString(),
  });
}
