import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  return NextResponse.json(db.logs);
}

export async function POST(request: Request) {
  try {
    const { type, text } = await request.json();
    const jmTime = new Date().toLocaleTimeString('en-JM', { hour: '2-digit', minute: '2-digit', hour12: false });
    const logItem = { time: jmTime, type, text };
    db.logs.unshift(logItem);
    return NextResponse.json({ success: true, log: logItem });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
