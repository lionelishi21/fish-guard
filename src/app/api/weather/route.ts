import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  return NextResponse.json(db.weather);
}

export async function POST(request: Request) {
  try {
    const { action } = await request.json();
    const jmTime = new Date().toLocaleTimeString('en-JM', { hour: '2-digit', minute: '2-digit', hour12: false });
    
    if (action === 'broadcast_storm') {
      db.logs.unshift({
        time: jmTime,
        type: 'amber',
        text: '<strong>Storm warning broadcasted</strong> — all active vessels alerted of incoming weather'
      });
      return NextResponse.json({ success: true });
    }
    
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
