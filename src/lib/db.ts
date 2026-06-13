export interface Vessel {
  id: number;
  name: string;
  vessel: string;
  status: 'sea' | 'sos' | 'overdue' | 'returned';
  dep: string;
  ret: string;
  coords: string;
  phone: string;
  ec: string;
  area: string;
  x: number;
  y: number;
  lastPing?: string;
  pingCount?: number;
}

export interface ActivityLog {
  time: string;
  type?: 'teal' | 'alert' | 'amber' | 'green' | 'muted';
  text: string;
}

export interface Weather {
  wind: string;
  waves: string;
  visibility: string;
  temp: string;
  tide: string;
}

const initialVessels: Vessel[] = [
  { id: 1, name: 'Devon Campbell', vessel: 'Miss Paula · PB-2847', status: 'sos',      dep: '05:30', ret: '12:00', coords: '17°55′N 77°01′W', phone: '+1-876-555-0192', ec: '+1-876-555-0193', area: 'Portland Bight', x: 62, y: 55, lastPing: 'Just now', pingCount: 12 },
  { id: 2, name: 'Marcus Brown',   vessel: 'Sea Warrior · PB-1203', status: 'overdue', dep: '04:00', ret: '10:00', coords: '17°52′N 77°08′W', phone: '+1-876-555-0204', ec: '+1-876-555-0205', area: 'Old Harbour Bay Banks', x: 38, y: 68, lastPing: '45m ago', pingCount: 8 },
  { id: 3, name: 'Errol Johnson',  vessel: 'Blessing · PB-3301',    status: 'sea',     dep: '06:00', ret: '14:00', coords: '17°58′N 77°04′W', phone: '+1-876-555-0310', ec: '+1-876-555-0311', area: 'Goat Islands', x: 55, y: 38, lastPing: 'Just now', pingCount: 15 },
  { id: 4, name: 'Fitzroy Reid',   vessel: 'Glory · PB-0944',       status: 'sea',     dep: '05:00', ret: '13:00', coords: '17°54′N 77°12′W', phone: '+1-876-555-0420', ec: '+1-876-555-0421', area: 'Wreck Reef', x: 28, y: 60, lastPing: '12m ago', pingCount: 9 },
  { id: 5, name: 'Neville Clarke', vessel: 'Morning Star · PB-2100',status: 'sea',     dep: '06:30', ret: '15:00', coords: '17°59′N 76°58′W', phone: '+1-876-555-0530', ec: '+1-876-555-0531', area: 'Pedro Bank approach', x: 70, y: 32, lastPing: '5m ago', pingCount: 11 },
  { id: 6, name: 'Carlton Davis',  vessel: 'Providence · PB-1756',  status: 'sea',     dep: '07:00', ret: '16:00', coords: '17°57′N 77°06′W', phone: '+1-876-555-0640', ec: '+1-876-555-0641', area: 'Kingston Bay', x: 45, y: 45, lastPing: '8m ago', pingCount: 10 },
  { id: 7, name: 'Winston Grant',  vessel: 'Faith · PB-0512',       status: 'sea',     dep: '05:45', ret: '13:30', coords: '17°53′N 77°03′W', phone: '+1-876-555-0750', ec: '+1-876-555-0751', area: 'Portland Bight', x: 58, y: 70, lastPing: ' Just now', pingCount: 14 },
  { id: 8, name: 'Samuel Lee',     vessel: 'Redemption · PB-3890',  status: 'returned',dep: '04:30', ret: '11:00', coords: '17°56′N 77°00′W', phone: '+1-876-555-0860', ec: '+1-876-555-0861', area: 'Old Harbour Bay Beach', x: 75, y: 80, lastPing: 'Returned', pingCount: 5 },
];

const initialLogs: ActivityLog[] = [
  { time: '10:47', type: 'alert', text: '<strong>SOS RECEIVED</strong> — Devon Campbell · Miss Paula (PB-2847) · 17°55′N 77°01′W' },
  { time: '10:45', type: 'amber', text: '<strong>OVERDUE</strong> — Marcus Brown · Sea Warrior (PB-1203) expected return 10:00' },
  { time: '10:32', text: 'Check-in ping received — Errol Johnson · Blessing (PB-3301) · 17°58′N 77°04′W' },
  { time: '10:15', type: 'teal', text: 'Satellite ping acknowledged — all 7 active vessels responded' },
  { time: '09:58', text: 'Check-in ping received — Carlton Davis · Providence (PB-1756)' },
  { time: '09:41', text: 'Check-in ping received — Fitzroy Reid · Glory (PB-0944)' },
  { time: '09:30', type: 'green', text: '<strong>RETURNED SAFELY</strong> — Samuel Lee · Redemption (PB-3890) · SMS confirmation sent' },
  { time: '08:55', text: 'VHF broadcast sent — NE wind advisory 18–22 knots' },
  { time: '08:30', text: 'Check-in ping received — Winston Grant · Faith (PB-0512)' },
  { time: '07:00', type: 'teal', text: 'Departure registered — Carlton Davis · Providence (PB-1756) · Est. return 16:00' },
  { time: '06:30', type: 'teal', text: 'Departure registered — Neville Clarke · Morning Star (PB-2100) · Est. return 15:00' },
  { time: '06:00', type: 'teal', text: 'Departure registered — Errol Johnson · Blessing (PB-3301) · Est. return 14:00' },
];

const initialWeather: Weather = {
  wind: '18 kn NE',
  waves: '1.2 m',
  visibility: '12 km',
  temp: '29°C',
  tide: 'Rising · 0.8 m',
};

declare global {
  // eslint-disable-next-line no-var
  var __fishguardDb: {
    vessels: Vessel[];
    logs: ActivityLog[];
    weather: Weather;
  } | undefined;
}

if (!global.__fishguardDb) {
  global.__fishguardDb = {
    vessels: initialVessels,
    logs: initialLogs,
    weather: initialWeather,
  };
}

export const db = global.__fishguardDb;
