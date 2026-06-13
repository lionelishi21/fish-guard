'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

interface Vessel {
  id: number;
  name: string;
  vessel: string;
  phone: string;
  ec: string;
  area: string;
  dep: string;
  ret: string;
  status: 'sea' | 'sos' | 'overdue' | 'returned';
  coords: string;
  x: number;
  y: number;
}

export default function CompanionPage() {
  // Navigation / Screens
  const [screen, setScreen] = useState<'register' | 'tracking' | 'countdown' | 'sos-active' | 'returned'>('register');

  // Form states
  const [name, setName] = useState('');
  const [vessel, setVessel] = useState('');
  const [phone, setPhone] = useState('');
  const [ec, setEc] = useState('');
  const [area, setArea] = useState('');
  const [depTime, setDepTime] = useState('');
  const [retTime, setRetTime] = useState('');

  // Active tracking state
  const [activeVessel, setActiveVessel] = useState<Vessel | null>(null);
  const [latitude, setLatitude] = useState('17°55.231′N');
  const [longitude, setLongitude] = useState('77°01.847′W');
  const [pingCount, setPingCount] = useState(1);
  const [lastPingTime, setLastPingTime] = useState('Just now');
  const [isOffline, setIsOffline] = useState(false);
  const [queuedPings, setQueuedPings] = useState(0);

  // Countdown timer / clock details
  const [timeRemaining, setTimeRemaining] = useState('--:--:--');
  const [countdownClass, setCountdownClass] = useState('countdown-card');
  const [countdownSubtext, setCountdownSubtext] = useState('');
  const [pingCountdown, setPingCountdown] = useState(5);

  // SOS Countdown states
  const [sosCountdownNumber, setSosCountdownNumber] = useState(5);

  // Toast notification
  const [toast, setToast] = useState<{ show: boolean; icon: string; msg: string; color: string }>({
    show: false,
    icon: '',
    msg: '',
    color: 'var(--teal)',
  });

  // Timers and Refs
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const pingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const sosTimerRef = useRef<NodeJS.Timeout | null>(null);
  const activeVesselRef = useRef<Vessel | null>(null);
  const isOfflineRef = useRef(false);

  // Keep references updated for intervals
  useEffect(() => {
    activeVesselRef.current = activeVessel;
  }, [activeVessel]);

  useEffect(() => {
    isOfflineRef.current = isOffline;
  }, [isOffline]);

  // Set default times on mount
  useEffect(() => {
    document.body.classList.add('companion-body');
    const now = new Date();
    const ret = new Date(now);
    ret.setHours(now.getHours() + 8);
    setDepTime(now.toTimeString().slice(0, 5));
    setRetTime(ret.toTimeString().slice(0, 5));

    return () => {
      document.body.classList.remove('companion-body');
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
      if (pingIntervalRef.current) clearInterval(pingIntervalRef.current);
      if (sosTimerRef.current) clearInterval(sosTimerRef.current);
    };
  }, []);

  // Show toast notification helper
  const showToast = (icon: string, msg: string, color?: string) => {
    setToast({
      show: true,
      icon,
      msg,
      color: color || 'var(--teal)',
    });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 3000);
  };

  // GPS drifting simulator
  const simCoords = () => {
    const baseLat = 17.921;
    const baseLon = -77.031;
    const drift = () => (Math.random() - 0.5) * 0.004;
    const la = baseLat + drift();
    const lo = baseLon + drift();
    return {
      lat: `${Math.floor(la)}°${((la % 1) * 60).toFixed(3)}′N`,
      lon: `${Math.abs(Math.floor(lo))}°${((Math.abs(lo) % 1) * 60).toFixed(3)}′W`,
    };
  };

  // Register Departure
  const handleStartTracking = async () => {
    if (!name.trim() || !vessel.trim() || !retTime) {
      showToast('⚠️', 'Please fill in name, vessel, and return time', 'var(--amber)');
      return;
    }

    try {
      const res = await fetch('/api/vessels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'register',
          name,
          vessel,
          phone,
          ec,
          area,
          dep: depTime,
          ret: retTime,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setActiveVessel(data.vessel);
        setPingCount(1);
        setQueuedPings(0);
        setIsOffline(false);
        setScreen('tracking');
        showToast('✅', 'Tracking started — command centre notified');
        startCountdown(data.vessel.ret);
        startPingLoop(data.vessel.id);
      } else {
        showToast('❌', 'Error starting tracking');
      }
    } catch {
      showToast('❌', 'Connection error');
    }
  };

  // Countdown clock loop
  const startCountdown = (expectedReturn: string) => {
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);

    const updateClock = () => {
      if (!expectedReturn) return;
      const [rh, rm] = expectedReturn.split(':').map(Number);
      const now = new Date();
      const ret = new Date(now);
      ret.setHours(rh, rm, 0, 0);
      const diff = ret.getTime() - now.getTime();

      if (diff <= 0) {
        const over = Math.abs(diff);
        const om = String(Math.floor(over / 60000)).padStart(2, '0');
        const os = String(Math.floor((over % 60000) / 1000)).padStart(2, '0');
        setTimeRemaining(`+${om}:${os}`);
        setCountdownClass('countdown-card danger');
        setCountdownSubtext('You are overdue — tap SOS if you need help');
      } else {
        const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
        const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
        const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
        setTimeRemaining(`${h}:${m}:${s}`);
        if (diff < 3600000) {
          setCountdownClass('countdown-card warning');
          setCountdownSubtext('Less than 1 hour to return — start heading back');
        } else {
          setCountdownClass('countdown-card');
          setCountdownSubtext(`Expected return: ${expectedReturn}`);
        }
      }
    };

    updateClock();
    countdownIntervalRef.current = setInterval(updateClock, 1000);
  };

  // Ping Loop
  const startPingLoop = (vesselId: number) => {
    if (pingIntervalRef.current) clearInterval(pingIntervalRef.current);
    let count = 5;
    setPingCountdown(count);

    pingIntervalRef.current = setInterval(async () => {
      count--;
      setPingCountdown(count);
      if (count <= 0) {
        count = 5;
        setPingCountdown(count);
        await triggerPing(vesselId);
      }
    }, 1000);
  };

  // Send single ping
  const triggerPing = async (vesselId: number) => {
    const coordsObj = simCoords();
    const formattedCoords = `${coordsObj.lat} ${coordsObj.lon}`;

    if (isOfflineRef.current) {
      setQueuedPings((q) => q + 1);
      showToast('📴', 'Ping queued locally — simulated offline');
    } else {
      setLatitude(coordsObj.lat);
      setLongitude(coordsObj.lon);
      setLastPingTime('Just now');
      setPingCount((c) => {
        const next = c + 1;
        // notify API
        fetch('/api/vessels', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'update',
            id: vesselId,
            coords: formattedCoords,
            pingCount: next,
            lastPing: 'Just now',
          }),
        }).catch(() => {});
        return next;
      });
    }
  };

  // Toggle Simulated Offline
  const toggleOffline = async () => {
    const nextOffline = !isOffline;
    setIsOffline(nextOffline);

    if (!nextOffline && queuedPings > 0 && activeVessel) {
      const synced = queuedPings;
      const nextPingCount = pingCount + synced;
      setPingCount(nextPingCount);
      setQueuedPings(0);
      showToast('📡', `Online — ${synced} queued pings synced to command centre`);

      try {
        await fetch('/api/vessels', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'update',
            id: activeVessel.id,
            pingCount: nextPingCount,
            lastPing: 'Just now',
          }),
        });
      } catch {
        // Silent catch
      }
    }
  };

  // Trigger SOS button hold
  const triggerSOS = () => {
    setScreen('countdown');
    setSosCountdownNumber(5);

    if (sosTimerRef.current) clearInterval(sosTimerRef.current);
    let count = 5;

    sosTimerRef.current = setInterval(async () => {
      count--;
      setSosCountdownNumber(count);
      if (count <= 0) {
        if (sosTimerRef.current) clearInterval(sosTimerRef.current);
        await activateSOS();
      }
    }, 1000);
  };

  // SOS Activation
  const activateSOS = async () => {
    if (!activeVessel) return;
    setScreen('sos-active');
    showToast('🚨', 'SOS Alert broadcasted!');

    try {
      await fetch('/api/vessels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          id: activeVessel.id,
          status: 'sos',
        }),
      });
    } catch {
      // Fallback
    }
  };

  // Cancel SOS
  const cancelSOS = async () => {
    if (sosTimerRef.current) clearInterval(sosTimerRef.current);
    setScreen('tracking');
    showToast('✅', 'SOS cancelled — marked safe');

    if (activeVessel) {
      try {
        await fetch('/api/vessels', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'update',
            id: activeVessel.id,
            status: 'sea',
          }),
        });
      } catch {
        // Silent catch
      }
    }
  };

  // Safe Return Safely button clicked
  const safeReturn = async () => {
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    if (pingIntervalRef.current) clearInterval(pingIntervalRef.current);
    if (sosTimerRef.current) clearInterval(sosTimerRef.current);

    setScreen('returned');
    showToast('🏠', 'Welcome back!');

    if (activeVessel) {
      try {
        await fetch('/api/vessels', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'update',
            id: activeVessel.id,
            status: 'returned',
          }),
        });
      } catch {
        // Silent catch
      }
    }
  };

  // Register next trip
  const newTrip = () => {
    setName('');
    setVessel('');
    setPhone('');
    setEc('');
    setArea('');
    setActiveVessel(null);
    setScreen('register');
  };

  // Quick Action Buttons
  const sendCheckin = () => {
    showToast('📡', 'Check-in ping sent to command centre');
    if (activeVessel) {
      fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'teal',
          text: `Check-in ping received — ${activeVessel.name} · ${activeVessel.vessel.split(' · ')[0]}`
        })
      }).catch(() => {});
    }
  };

  const callEC = () => {
    showToast('📞', `Calling ${ec || 'emergency contact'}...`);
  };

  const getWeather = () => {
    showToast('🌦️', 'Wind: 18 kn NE · Waves: 1.2 m · Visibility: 12 km', 'var(--teal)');
  };

  const nearbyVessels = () => {
    showToast('🚢', '3 vessels within 10 km: Blessing, Glory, Faith', 'var(--teal)');
  };

  return (
    <>
      {/* SCREEN 1: REGISTER DEPARTURE */}
      {screen === 'register' && (
        <div className="screen active" id="screen-register">
          <div className="reg-header">
            <Link href="/" className="app-logo">
              <span className="shield-sm">🛡️</span>
              Fish<span className="accent">Guard</span>
              <span className="badge">COMPANION</span>
            </Link>
            <div className="reg-title">Register your departure</div>
            <div className="reg-sub">Fill in your details before heading to sea.</div>
          </div>

          <div className="reg-body">
            <div className="form-group">
              <label className="form-label">Your Name</label>
              <input
                className="form-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Vessel Name / ID</label>
              <input
                className="form-input"
                type="text"
                value={vessel}
                onChange={(e) => setVessel(e.target.value)}
                placeholder="e.g. Miss Paula · PB-2847"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Your Phone Number</label>
              <input
                className="form-input"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1-876-..."
              />
            </div>
            <div className="form-group">
              <label className="form-label">Emergency Contact Number</label>
              <input
                className="form-input"
                type="tel"
                value={ec}
                onChange={(e) => setEc(e.target.value)}
                placeholder="+1-876-..."
              />
            </div>
            <div className="form-group">
              <label className="form-label">Fishing Area</label>
              <select className="form-select" value={area} onChange={(e) => setArea(e.target.value)}>
                <option value="">Select area...</option>
                <option>Portland Bight</option>
                <option>Old Harbour Bay Banks</option>
                <option>Goat Islands</option>
                <option>Wreck Reef</option>
                <option>Pedro Bank approach</option>
                <option>Kingston Bay</option>
                <option>Other</option>
              </select>
            </div>
            <div className="time-row">
              <div className="form-group">
                <label className="form-label">Departure Time</label>
                <input
                  className="form-input"
                  type="time"
                  value={depTime}
                  onChange={(e) => setDepTime(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Expected Return</label>
                <input
                  className="form-input"
                  type="time"
                  value={retTime}
                  onChange={(e) => setRetTime(e.target.value)}
                />
              </div>
            </div>

            <button className="btn-full btn-teal" onClick={handleStartTracking}>
              ⚓ Set Off &amp; Start Tracking
            </button>
            <Link
              href="/"
              style={{
                display: 'block',
                textAlign: 'center',
                color: 'var(--muted)',
                fontSize: '0.8rem',
                marginTop: '1rem',
                textDecoration: 'none',
              }}
            >
              ← Back to FishGuard Home
            </Link>
          </div>
        </div>
      )}

      {/* SCREEN 2: AT SEA TRACKING */}
      {screen === 'tracking' && activeVessel && (
        <div className="screen active" id="screen-tracking">
          <div className="track-header">
            <div className="app-logo" style={{ marginBottom: '0.5rem' }}>
              <span className="shield-sm">🛡️</span>
              Fish<span className="accent">Guard</span>
              <span className="badge">COMPANION</span>
            </div>
            <div className="track-name">{activeVessel.name}</div>
            <div className="track-vessel">⛵ {activeVessel.vessel} · {activeVessel.area}</div>
          </div>

          <div className="status-bar">
            {!isOffline ? (
              <div className="status-live">
                <span className="live-dot"></span> TRACKING LIVE
              </div>
            ) : (
              <div className="status-offline show">
                📴 OFFLINE
              </div>
            )}
            {queuedPings > 0 && <span className="queue-count">{queuedPings} queued</span>}
            <span style={{ flex: 1 }}></span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--muted)' }}>
              Ping in {pingCountdown}s
            </span>
          </div>

          <div className="track-body">
            {/* Countdown */}
            <div className={countdownClass}>
              <div className="cd-label">Time until expected return</div>
              <div className="cd-time">{timeRemaining}</div>
              <div className="cd-sub">
                Expected return: <span>{activeVessel.ret}</span>
              </div>
            </div>

            {/* GPS */}
            <div className="gps-card">
              <div className="gps-card-title">📡 GPS Position</div>
              <div className="gps-row">
                <span className="gk">Latitude</span>
                <span className="gv teal">{latitude}</span>
              </div>
              <div className="gps-row">
                <span className="gk">Longitude</span>
                <span className="gv teal">{longitude}</span>
              </div>
              <div className="gps-row">
                <span className="gk">Last Ping</span>
                <span className="gv">{lastPingTime}</span>
              </div>
              <div className="gps-row">
                <span className="gk">Pings Sent</span>
                <span className="gv">{pingCount}</span>
              </div>
              <div className="gps-row">
                <span className="gk">Signal</span>
                <span className="gv">{isOffline ? 'No signal —' : 'Strong ▪▪▪▪'}</span>
              </div>
            </div>

            {/* Quick actions */}
            <div className="quick-actions">
              <div className="qa-btn" onClick={sendCheckin}>
                <span className="qa-icon">📡</span>Check-in Ping
              </div>
              <div className="qa-btn" onClick={callEC}>
                <span className="qa-icon">📞</span>Call Family
              </div>
              <div className="qa-btn" onClick={getWeather}>
                <span className="qa-icon">🌦️</span>Weather
              </div>
              <div className="qa-btn" onClick={nearbyVessels}>
                <span className="qa-icon">🚢</span>Nearby Vessels
              </div>
            </div>

            {/* Offline toggle */}
            <div className="offline-toggle">
              <div className="ot-left">
                <div className="ot-label">Simulate Offline Mode</div>
                <div className="ot-sub">
                  {isOffline
                    ? `${queuedPings} pings queued — will sync on reconnect`
                    : 'Pings will queue and sync when back online'}
                </div>
              </div>
              <div className={`toggle-switch ${isOffline ? 'on' : ''}`} onClick={toggleOffline}>
                <div className="toggle-thumb"></div>
              </div>
            </div>

            {/* Return safely button */}
            <button className="btn-full btn-green" onClick={safeReturn}>
              ✅ I&apos;m Back — Return Safely
            </button>
          </div>

          {/* SOS BUTTON */}
          <div className="sos-section">
            <div className="sos-btn-wrap">
              <div className="sos-ring-outer">
                <button className="sos-btn" onClick={triggerSOS}>
                  <span className="sos-icon">🆘</span>
                  SOS
                </button>
              </div>
            </div>
            <p style={{ textAlign: 'center', fontSize: '0.72rem', color: 'var(--muted)', marginTop: '0.6rem' }}>
              Hold for 5 seconds to activate emergency broadcast
            </p>
          </div>
        </div>
      )}

      {/* SCREEN 3: SOS COUNTDOWN */}
      {screen === 'countdown' && (
        <div className="screen active" id="screen-sos-countdown">
          <div className="sos-countdown-screen">
            <div className="sos-cd-number">{sosCountdownNumber}</div>
            <div className="sos-cd-title">⚠️ SOS Activating</div>
            <div className="sos-cd-sub">
              Your location will be broadcast to the<br />
              command centre, coast guard, and your<br />
              emergency contact.
            </div>
            <button className="cancel-btn" onClick={cancelSOS}>✕ Cancel — I&apos;m OK</button>
          </div>
        </div>
      )}

      {/* SCREEN 4: SOS ACTIVE */}
      {screen === 'sos-active' && activeVessel && (
        <div className="screen active" id="screen-sos-active">
          <div className="sos-active-screen">
            <div className="sos-active-icon">🆘</div>
            <div className="sos-active-title">SOS ACTIVE</div>
            <div className="sos-active-sub">
              Help is on the way. Your position is broadcasting every 30 seconds. Stay with your vessel if possible.
            </div>
            <div className="broadcast-list">
              <div className="broadcast-item">
                <span className="bi-check">✅</span>
                <div className="bi-text"><strong>Command Centre</strong> — alerted with your GPS coordinates</div>
              </div>
              <div className="broadcast-item">
                <span className="bi-check">✅</span>
                <div className="bi-text"><strong>Jamaica Coast Guard</strong> — Kingston Station notified</div>
              </div>
              <div className="broadcast-item">
                <span className="bi-check">✅</span>
                <div className="bi-text"><strong>Emergency Contact</strong> — SMS &amp; WhatsApp sent</div>
              </div>
              <div className="broadcast-item">
                <span className="bi-check">📡</span>
                <div className="bi-text"><strong>VHF Channel 16</strong> — broadcast in progress</div>
              </div>
            </div>
            <div className="gps-card" style={{ width: '100%', marginBottom: '1.2rem' }}>
              <div className="gps-card-title">📍 Your Last Known Position</div>
              <div className="gps-row">
                <span className="gk">Coordinates</span>
                <span className="gv teal">{latitude} {longitude}</span>
              </div>
              <div className="gps-row">
                <span className="gk">Broadcast</span>
                <span className="gv">{pingCount} pings sent</span>
              </div>
            </div>
            <button className="btn-full btn-outline" onClick={cancelSOS}>✕ Cancel SOS — I&apos;m Safe</button>
          </div>
        </div>
      )}

      {/* SCREEN 5: RETURNED SAFELY */}
      {screen === 'returned' && (
        <div className="screen active" id="screen-returned">
          <div className="returned-screen">
            <div className="ret-icon">🏠</div>
            <div className="ret-title">Welcome Home!</div>
            <div className="ret-sub">
              Your safe return has been confirmed. Tracking has stopped and your family has been notified.
            </div>
            <div className="ret-confirmations">
              <div className="ret-item"><span>✅ Tracking stopped — GPS pings ended</span></div>
              <div className="ret-item"><span>📱 SMS sent to your emergency contact</span></div>
              <div className="ret-item"><span>💬 WhatsApp confirmation sent to family</span></div>
              <div className="ret-item"><span>🖥️ Command centre updated — marked returned</span></div>
            </div>
            <button className="btn-full btn-teal" onClick={newTrip}>⚓ Register Next Trip</button>
            <Link href="/" style={{ display: 'block', textAlign: 'center', color: 'var(--muted)', fontSize: '0.8rem', marginTop: '1rem', textDecoration: 'none' }}>
              ← FishGuard Home
            </Link>
          </div>
        </div>
      )}

      {/* TOAST */}
      <div className={`toast ${toast.show ? 'show' : ''}`} style={{ borderColor: toast.color }}>
        <span>{toast.icon}</span>
        <span>{toast.msg}</span>
      </div>
    </>
  );
}
