import { NextResponse } from 'next/server';
import { db, Vessel } from '@/lib/db';

export async function GET() {
  return NextResponse.json(db.vessels);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, id, name, vessel, phone, ec, area, dep, ret, status, coords, pingCount, lastPing } = body;

    const jmTime = new Date().toLocaleTimeString('en-JM', { hour: '2-digit', minute: '2-digit', hour12: false });

    if (action === 'register') {
      const newVessel: Vessel = {
        id: db.vessels.length > 0 ? Math.max(...db.vessels.map(v => v.id)) + 1 : 1,
        name,
        vessel,
        phone: phone || '',
        ec: ec || '',
        area: area || 'Open sea',
        dep: dep || jmTime,
        ret: ret || '18:00',
        status: 'sea',
        coords: coords || '17°55.231′N 77°01.847′W',
        x: 45 + Math.random() * 20, // default random map placement
        y: 40 + Math.random() * 20,
        pingCount: 1,
        lastPing: 'Just now'
      };
      db.vessels.push(newVessel);
      db.logs.unshift({
        time: jmTime,
        type: 'teal',
        text: `<strong>Departure registered</strong> — ${name} · ${vessel} · Est. return ${newVessel.ret}`
      });
      return NextResponse.json({ success: true, vessel: newVessel });
    }

    if (action === 'update') {
      const vIndex = db.vessels.findIndex(v => v.id === Number(id));
      if (vIndex === -1) {
        return NextResponse.json({ error: 'Vessel not found' }, { status: 404 });
      }

      const current = db.vessels[vIndex];
      if (status !== undefined) {
        current.status = status;
        if (status === 'sos') {
          db.logs.unshift({
            time: jmTime,
            type: 'alert',
            text: `<strong>SOS RECEIVED</strong> — ${current.name} · ${current.vessel} · Last known position: ${current.coords}`
          });
        } else if (status === 'returned') {
          current.lastPing = 'Returned';
          db.logs.unshift({
            time: jmTime,
            type: 'green',
            text: `<strong>RETURNED SAFELY</strong> — ${current.name} · ${current.vessel} · SMS confirmation sent`
          });
        }
      }
      if (coords !== undefined) current.coords = coords;
      if (pingCount !== undefined) current.pingCount = pingCount;
      if (lastPing !== undefined) current.lastPing = lastPing;
      
      // slightly drift coordinates on map to simulate real movement
      if (status !== 'returned' && current.status !== 'returned') {
        current.x = Math.max(10, Math.min(90, current.x + (Math.random() - 0.5) * 1.5));
        current.y = Math.max(10, Math.min(90, current.y + (Math.random() - 0.5) * 1.5));
      }

      return NextResponse.json({ success: true, vessel: current });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
