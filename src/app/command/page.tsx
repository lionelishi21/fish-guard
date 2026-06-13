'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

interface Vessel {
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

interface ActivityLog {
  time: string;
  type?: 'teal' | 'alert' | 'amber' | 'green' | 'muted';
  text: string;
}

interface Weather {
  wind: string;
  waves: string;
  visibility: string;
  temp: string;
  tide: string;
}

export default function CommandCentrePage() {
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [weather, setWeather] = useState<Weather | null>(null);

  // Operator UI states
  const [activeTab, setActiveTab] = useState<'fleet' | 'detail' | 'log'>('fleet');
  const [fleetFilter, setFleetFilter] = useState<'all' | 'sea' | 'overdue' | 'sos' | 'returned'>('all');
  const [selectedVesselId, setSelectedVesselId] = useState<number | null>(null);

  // Active SOS Banner
  const [dismissedSosId, setDismissedSosId] = useState<number | null>(null);

  // Modals
  const [activeModal, setActiveModal] = useState<'none' | 'notify' | 'depart'>('none');

  // Form states for Register Departure
  const [newFishermanName, setNewFishermanName] = useState('');
  const [newVesselId, setNewVesselId] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEC, setNewEC] = useState('');
  const [newDepTime, setNewDepTime] = useState('');
  const [newRetTime, setNewRetTime] = useState('');
  const [newArea, setNewArea] = useState('');
  const [newEquip, setNewEquip] = useState('');

  // Form states for Send Alert Message
  const [msgChannel, setMsgChannel] = useState<'sms' | 'whatsapp' | 'coastguard'>('sms');
  const [msgRecipient, setMsgRecipient] = useState('');
  const [msgBody, setMsgBody] = useState('');

  // Clock
  const [clockTime, setClockTime] = useState('--:--:--');

  // Toast
  const [toast, setToast] = useState<{ show: boolean; icon: string; msg: string; color: string }>({
    show: false,
    icon: '',
    msg: '',
    color: 'var(--teal)',
  });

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

  // Fetch all backend telemetry states
  const fetchState = async () => {
    try {
      const resV = await fetch('/api/vessels');
      if (resV.ok) {
        const dataV = await resV.json();
        setVessels(dataV);
      }

      const resL = await fetch('/api/logs');
      if (resL.ok) {
        const dataL = await resL.json();
        setLogs(dataL);
      }

      const resW = await fetch('/api/weather');
      if (resW.ok) {
        const dataW = await resW.json();
        setWeather(dataW);
      }
    } catch {
      // Silently ignore connection errors
    }
  };

  // Mount effect
  useEffect(() => {
    // Set default departure times
    const d = new Date();
    setNewDepTime(d.toTimeString().slice(0, 5));
    d.setHours(d.getHours() + 8);
    setNewRetTime(d.toTimeString().slice(0, 5));

    // Clock
    const updateLocalClock = () => {
      setClockTime(
        new Date().toLocaleTimeString('en-JM', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        })
      );
    };
    updateLocalClock();
    const clockInterval = setInterval(updateLocalClock, 1000);

    // Initial state and polling
    fetchState();
    const pollingInterval = setInterval(fetchState, 3000);

    return () => {
      clearInterval(clockInterval);
      clearInterval(pollingInterval);
    };
  }, []);

  // Sync recipient selection changes for sending alerts
  useEffect(() => {
    if (msgRecipient.startsWith('Devon')) {
      setMsgBody(
        `⚠️ FISHGUARD ALERT: Devon Campbell aboard Miss Paula (PB-2847) is 47 minutes overdue. Last known coordinates: 17°55′N 77°01′W. Please contact command centre immediately: +1-876-555-0100`
      );
    } else if (msgRecipient === 'All Active Vessels') {
      setMsgBody(`⚠️ FISHGUARD ADVISORY: Marine broadcast warning. Incoming NE wind gusting up to 22 knots. Please check-in or head to port.`);
    } else {
      setMsgBody(`⚠️ FISHGUARD ESCALATION: Maritime emergency. Coast Guard response requested for overdue/distressed vessel at sea.`);
    }
  }, [msgRecipient]);

  // Determine active SOS vessel for banner
  const sosVessel = vessels.find((v) => v.status === 'sos');
  const showSosBanner = sosVessel && sosVessel.id !== dismissedSosId;

  // Status Filter Lists
  const filteredVessels = vessels.filter((v) => {
    if (fleetFilter === 'all') return true;
    return v.status === fleetFilter;
  });

  // Selected vessel
  const selectedVessel = vessels.find((v) => v.id === selectedVesselId);

  // Status badge converter
  const getStatusLabel = (s: string) => {
    return { sea: 'AT SEA', sos: '⚠ SOS', overdue: 'OVERDUE', returned: 'RETURNED' }[s] || s.toUpperCase();
  };

  // Actions
  const handleRegisterDeparture = async () => {
    if (!newFishermanName.trim() || !newVesselId.trim()) {
      showToast('⚠️', 'Please fill in fisherman name and vessel details', 'var(--amber)');
      return;
    }

    try {
      const res = await fetch('/api/vessels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'register',
          name: newFishermanName,
          vessel: newVesselId,
          phone: newPhone,
          ec: newEC,
          area: newArea || 'Portland Bight',
          dep: newDepTime,
          ret: newRetTime,
        }),
      });

      if (res.ok) {
        setActiveModal('none');
        showToast('⚓', 'Departure registered — tracking active');
        // Reset form
        setNewFishermanName('');
        setNewVesselId('');
        setNewPhone('');
        setNewEC('');
        setNewArea('');
        setNewEquip('');
        fetchState();
      } else {
        showToast('❌', 'Failed to register departure');
      }
    } catch {
      showToast('❌', 'Server error');
    }
  };

  const handleMarkReturned = async (id: number) => {
    try {
      const res = await fetch('/api/vessels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          id,
          status: 'returned',
        }),
      });

      if (res.ok) {
        showToast('✅', 'Vessel marked as returned safely', 'var(--green)');
        fetchState();
      } else {
        showToast('❌', 'Failed to update vessel');
      }
    } catch {
      showToast('❌', 'Server error');
    }
  };

  const handleBroadcastStorm = async () => {
    try {
      const res = await fetch('/api/weather', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'broadcast_storm' }),
      });
      if (res.ok) {
        showToast('⚠️', 'Storm warning broadcast to all vessels', 'var(--amber)');
        fetchState();
      }
    } catch {
      showToast('❌', 'Network error');
    }
  };

  const handleSendMessage = async () => {
    setActiveModal('none');
    try {
      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'teal',
          text: `Alert message sent to recipient: ${msgRecipient} via channel: ${msgChannel.toUpperCase()}`
        })
      });
      showToast('✅', 'Message sent via SMS + WhatsApp');
      fetchState();
    } catch {
      showToast('❌', 'Failed to send message logs');
    }
  };

  const handleSatellitePing = async () => {
    try {
      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'teal',
          text: 'Satellite ping acknowledged — all active vessels responded successfully'
        })
      });
      showToast('🛰️', 'Satellite ping sent to all active vessels');
      fetchState();
    } catch {
      // fallback
    }
  };

  const handleVhfBroadcast = async () => {
    try {
      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'muted',
          text: 'VHF Channel 16 general announcement broadcasted to maritime network'
        })
      });
      showToast('📻', 'VHF Channel 16 broadcast transmitted');
      fetchState();
    } catch {
      // fallback
    }
  };

  return (
    <>
      {/* TOP BAR */}
      <div className="topbar">
        <Link href="/" className="topbar-logo">
          <span className="shield-sm">🛡️</span>
          Fish<span className="accent">Guard</span>
        </Link>
        <span className="topbar-badge">COMMAND CENTRE</span>

        <div className="topbar-center">
          <div className="live-clock">{clockTime}</div>
          {weather && (
            <div className="weather-strip">
              <span>💨 <strong>{weather.wind}</strong></span>
              <span>🌊 <strong>{weather.waves}</strong></span>
              <span>👁️ <strong>{weather.visibility}</strong></span>
              <span>🌡️ <strong>{weather.temp}</strong></span>
              <span>🌊 <strong>{weather.tide}</strong></span>
            </div>
          )}
        </div>

        <div className="topbar-right">
          <span className="notif-count">{vessels.filter((v) => v.status === 'sos' || v.status === 'overdue').length}</span>
          <button className="btn-sm btn-amber" onClick={() => setActiveModal('depart')}>⚓ Register Departure</button>
          <button className="btn-sm btn-alert" onClick={() => showToast('🚁', 'Coast Guard alerted — Kingston Station', 'var(--alert)')}>🚁 Coast Guard</button>
          <Link href="/" className="home-link">← Home</Link>
        </div>
      </div>

      {/* SOS BANNER */}
      {showSosBanner && sosVessel && (
        <div className="sos-banner">
          <span className="sos-pill">⚠ SOS ACTIVE</span>
          <div className="sos-info">
            <strong>{sosVessel.name} · {sosVessel.vessel}</strong>
            <span>· Last signal: {sosVessel.coords} · emergency contact: {sosVessel.ec}</span>
          </div>
          <button className="btn-sm btn-alert" onClick={() => { setMsgRecipient(sosVessel.name); setActiveModal('notify'); }}>📤 Notify</button>
          <button className="btn-sm btn-outline" onClick={() => setDismissedSosId(sosVessel.id)}>Dismiss</button>
        </div>
      )}

      {/* MAIN LAYOUT */}
      <div className={`main ${showSosBanner ? 'with-sos-banner' : ''}`}>
        {/* SIDEBAR */}
        <div className="sidebar">
          <div className="sidebar-tabs">
            <div className={`sidebar-tab ${activeTab === 'fleet' ? 'active' : ''}`} onClick={() => setActiveTab('fleet')}>Fleet</div>
            <div className={`sidebar-tab ${activeTab === 'detail' ? 'active' : ''}`} onClick={() => setActiveTab('detail')}>Detail</div>
            <div className={`sidebar-tab ${activeTab === 'log' ? 'active' : ''}`} onClick={() => setActiveTab('log')}>Log</div>
          </div>

          {/* FLEET TAB */}
          {activeTab === 'fleet' && (
            <div className="tab-panel active" id="tab-fleet">
              <div className="fleet-filters">
                <button className={`filter-btn ${fleetFilter === 'all' ? 'active' : ''}`} onClick={() => setFleetFilter('all')}>All ({vessels.length})</button>
                <button className={`filter-btn ${fleetFilter === 'sea' ? 'active' : ''}`} onClick={() => setFleetFilter('sea')}>At Sea ({vessels.filter(v => v.status === 'sea').length})</button>
                <button className={`filter-btn amber-f ${fleetFilter === 'overdue' ? 'active' : ''}`} onClick={() => setFleetFilter('overdue')}>Overdue ({vessels.filter(v => v.status === 'overdue').length})</button>
                <button className={`filter-btn alert-f ${fleetFilter === 'sos' ? 'active' : ''}`} onClick={() => setFleetFilter('sos')}>SOS ({vessels.filter(v => v.status === 'sos').length})</button>
                <button className={`filter-btn ${fleetFilter === 'returned' ? 'active' : ''}`} onClick={() => setFleetFilter('returned')}>Returned ({vessels.filter(v => v.status === 'returned').length})</button>
              </div>
              <div className="fleet-list">
                {filteredVessels.map((v) => (
                  <div
                    key={v.id}
                    className={`vessel-card ${v.id === selectedVesselId ? 'selected' : ''} ${
                      v.status === 'sos' ? 'sos-card' : v.status === 'overdue' ? 'overdue-card' : ''
                    }`}
                    onClick={() => {
                      setSelectedVesselId(v.id);
                      setActiveTab('detail');
                    }}
                  >
                    <div className="vc-top">
                      <span className="vc-name">{v.name}</span>
                      <span className={`vc-status status-${v.status}`}>{getStatusLabel(v.status)}</span>
                    </div>
                    <div className="vc-vessel">⛵ {v.vessel}</div>
                    <div className="vc-meta">
                      <span className="vc-meta-item">🕐 <strong>{v.dep}</strong></span>
                      <span className="vc-meta-item">🏠 <strong>{v.ret}</strong></span>
                      <span className="vc-meta-item">📍 <strong>{v.coords.split(' ')[0]}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DETAIL TAB */}
          {activeTab === 'detail' && (
            <div className="tab-panel active" id="tab-detail">
              <div className="detail-panel">
                {selectedVessel ? (
                  <>
                    <div className="detail-header">
                      <div className="detail-name">{selectedVessel.name}</div>
                      <div className="detail-vessel">
                        ⛵ {selectedVessel.vessel} &nbsp;·&nbsp;
                        <span className={`vc-status status-${selectedVessel.status}`} style={{ display: 'inline-block' }}>
                          {getStatusLabel(selectedVessel.status)}
                        </span>
                      </div>
                    </div>
                    <div className="detail-section">
                      <div className="detail-label">Position &amp; Timing</div>
                      <div className="detail-row">
                        <span className="dk">Coordinates</span>
                        <span className="dv">{selectedVessel.coords}</span>
                      </div>
                      <div className="detail-row">
                        <span className="dk">Departure</span>
                        <span className="dv">{selectedVessel.dep}</span>
                      </div>
                      <div className="detail-row">
                        <span className="dk">Expected Return</span>
                        <span className="dv">{selectedVessel.ret}</span>
                      </div>
                      <div className="detail-row">
                        <span className="dk">Fishing Area</span>
                        <span className="dv">{selectedVessel.area}</span>
                      </div>
                    </div>
                    <div className="detail-section">
                      <div className="detail-label">Contact</div>
                      <div className="detail-row">
                        <span className="dk">Phone</span>
                        <span className="dv">{selectedVessel.phone}</span>
                      </div>
                      <div className="detail-row">
                        <span className="dk">Emergency Contact</span>
                        <span className="dv">{selectedVessel.ec}</span>
                      </div>
                    </div>
                    <div className="detail-actions">
                      <button className="btn-sm btn-teal" style={{ padding: '0.6rem' }} onClick={() => { setMsgRecipient(selectedVessel.name); setActiveModal('notify'); }}>
                        💬 Send Check-in Request
                      </button>
                      <button className="btn-sm btn-outline" style={{ padding: '0.6rem' }} onClick={() => showToast('📞', `Calling emergency contact: ${selectedVessel.ec}`)}>
                        📞 Call Emergency Contact
                      </button>
                      {selectedVessel.status === 'sos' && (
                        <button className="btn-sm btn-alert" style={{ padding: '0.6rem' }} onClick={() => showToast('🚁', 'Escalating emergency coordinates to Coast Guard rescue team', 'var(--alert)')}>
                          🚁 Escalate to Coast Guard
                        </button>
                      )}
                      <button className="btn-sm btn-outline" style={{ padding: '0.6rem' }} onClick={() => handleMarkReturned(selectedVessel.id)}>
                        ✅ Mark as Returned
                      </button>
                    </div>
                  </>
                ) : (
                  <p style={{ color: 'var(--muted)', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 1rem' }}>
                    Select a vessel from the Fleet tab to view details.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* LOG TAB */}
          {activeTab === 'log' && (
            <div className="tab-panel active" id="tab-log">
              <div className="activity-list">
                {logs.map((l, index) => (
                  <div key={index} className="activity-item">
                    <div className={`activity-dot dot-${l.type || 'muted'}`}></div>
                    <div>
                      <div className="ai-time">{l.time}</div>
                      <div className="ai-text" dangerouslySetInnerHTML={{ __html: l.text }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* MAP AREA */}
        <div className="map-area" id="map">
          <div className="ocean-grid"></div>

          {/* Depth contours */}
          <div className="depth-contour" style={{ width: '70%', height: '80%', top: '10%', left: '15%' }}></div>
          <div className="depth-contour" style={{ width: '45%', height: '55%', top: '22%', left: '27%' }}></div>
          <div className="depth-contour" style={{ width: '22%', height: '28%', top: '36%', left: '39%' }}></div>

          <div className="map-label" style={{ top: '8%', left: '5%' }}>CARIBBEAN SEA</div>
          <div className="map-label" style={{ bottom: '15%', right: '8%' }}>OLD HARBOUR BAY</div>
          <div className="map-label" style={{ top: '75%', left: '10%' }}>PORTLAND BIGHT</div>

          {/* Vessels on Map */}
          <div id="map-vessels">
            {vessels.map((v) => (
              <div
                key={v.id}
                className="map-vessel"
                style={{ left: `${v.x}%`, top: `${v.y}%` }}
                onClick={() => {
                  setSelectedVesselId(v.id);
                  setActiveTab('detail');
                }}
                title={`${v.name} (${v.vessel})`}
              >
                <div className={`mv-label ${v.status === 'sos' ? 'sos-lbl' : ''}`}>
                  {v.vessel.split(' · ')[0]}
                </div>
                <div
                  className={`mv-dot ${
                    v.status === 'sos' ? 'sos-dot' : v.status === 'overdue' ? 'overdue-dot' : v.status === 'returned' ? 'returned-dot' : ''
                  }`}
                ></div>
                <div className={`mv-ring ${v.status === 'sos' ? 'sos-ring' : ''}`}></div>
              </div>
            ))}
          </div>

          {/* Overlay TL: fleet summary */}
          <div className="map-overlay-tl">
            <div className="overlay-title">Fleet Status</div>
            <div className="fleet-count-row">
              <div className="fc">
                <div className="fc-num">{vessels.filter((v) => v.status === 'sea').length}</div>
                <div className="fc-lbl">At Sea</div>
              </div>
              <div className="fc">
                <div className="fc-num amber">{vessels.filter((v) => v.status === 'overdue').length}</div>
                <div className="fc-lbl">Overdue</div>
              </div>
              <div className="fc">
                <div className="fc-num red">{vessels.filter((v) => v.status === 'sos').length}</div>
                <div className="fc-lbl">SOS</div>
              </div>
              <div className="fc">
                <div className="fc-num green">{vessels.filter((v) => v.status === 'returned').length}</div>
                <div className="fc-lbl">Returned</div>
              </div>
            </div>
          </div>

          {/* Overlay TR: weather */}
          {weather && (
            <div className="map-overlay-tr">
              <div className="overlay-title">Weather — Old Harbour Bay</div>
              <div className="wc-row"><span className="wk">Wind</span><span className="wv">{weather.wind}</span></div>
              <div className="wc-row"><span className="wk">Waves</span><span className="wv">{weather.waves}</span></div>
              <div className="wc-row"><span className="wk">Visibility</span><span className="wv">{weather.visibility}</span></div>
              <div className="wc-row"><span className="wk">Temperature</span><span className="wv">{weather.temp}</span></div>
              <div className="wc-row"><span className="wk">Tide</span><span className="wv">{weather.tide}</span></div>
              <div style={{ marginTop: '0.6rem' }}>
                <button className="btn-sm btn-amber" style={{ width: '100%', fontSize: '0.72rem' }} onClick={handleBroadcastStorm}>
                  Broadcast Storm Warning
                </button>
              </div>
            </div>
          )}

          {/* Overlay BR: quick actions */}
          <div className="map-overlay-br">
            <div className="action-btns">
              <button className="btn-sm btn-teal" onClick={handleSatellitePing}>🛰️ Satellite Ping All</button>
              <button className="btn-sm btn-outline" onClick={handleVhfBroadcast}>📻 VHF Broadcast</button>
              <button className="btn-sm btn-outline" onClick={() => { setMsgRecipient('All Active Vessels'); setActiveModal('notify'); }}>💬 Send Message</button>
            </div>
          </div>

          {/* Legend */}
          <div className="map-legend">
            <div className="legend-row"><div className="leg-dot" style={{ background: 'var(--teal)' }}></div>At Sea</div>
            <div className="legend-row"><div className="leg-dot" style={{ background: 'var(--amber)' }}></div>Overdue</div>
            <div className="legend-row"><div className="leg-dot" style={{ background: 'var(--alert)' }}></div>SOS</div>
            <div className="legend-row"><div className="leg-dot" style={{ background: 'var(--green)' }}></div>Returned</div>
          </div>
        </div>
      </div>

      {/* NOTIFY MODAL */}
      {activeModal === 'notify' && (
        <div className="modal-overlay open" onClick={() => setActiveModal('none')}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>📤 Send Alert Message</h3>
            <div className="channel-row">
              <button className={`channel-btn ${msgChannel === 'sms' ? 'active' : ''}`} onClick={() => setMsgChannel('sms')}>📱 SMS</button>
              <button className={`channel-btn ${msgChannel === 'whatsapp' ? 'active' : ''}`} onClick={() => setMsgChannel('whatsapp')}>💬 WhatsApp</button>
              <button className={`channel-btn ${msgChannel === 'coastguard' ? 'active' : ''}`} onClick={() => setMsgChannel('coastguard')}>🚁 Coast Guard</button>
            </div>
            <div className="form-group">
              <label className="form-label">Recipient</label>
              <select className="form-select" value={msgRecipient} onChange={(e) => setMsgRecipient(e.target.value)}>
                <option value="All Active Vessels">All Active Vessels</option>
                <option value="Jamaica Coast Guard">Jamaica Coast Guard — Kingston</option>
                {sosVessel && <option value={`${sosVessel.name} (Emergency Contact)`}>{sosVessel.name} — Emergency Contact ({sosVessel.ec})</option>}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Message</label>
              <textarea className="form-textarea" value={msgBody} onChange={(e) => setMsgBody(e.target.value)} style={{ minHeight: '90px' }}></textarea>
            </div>
            <div className="modal-actions">
              <button className="btn-sm btn-teal" style={{ flex: 1, padding: '0.65rem' }} onClick={handleSendMessage}>Send Now</button>
              <button className="btn-sm btn-outline" onClick={() => setActiveModal('none')}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* REGISTER DEPARTURE MODAL */}
      {activeModal === 'depart' && (
        <div className="modal-overlay open" onClick={() => setActiveModal('none')}>
          <div className="modal depart-modal" onClick={(e) => e.stopPropagation()}>
            <h3>⚓ Register Departure</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
              <div className="form-group">
                <label className="form-label">Fisherman Name</label>
                <input className="form-input" type="text" placeholder="Full name" value={newFishermanName} onChange={(e) => setNewFishermanName(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Vessel Name / ID</label>
                <input className="form-input" type="text" placeholder="e.g. Miss Paula · PB-2847" value={newVesselId} onChange={(e) => setNewVesselId(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-input" type="tel" placeholder="+1-876-..." value={newPhone} onChange={(e) => setNewPhone(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Emergency Contact</label>
                <input className="form-input" type="tel" placeholder="+1-876-..." value={newEC} onChange={(e) => setNewEC(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Departure Time</label>
                <input className="form-input" type="time" value={newDepTime} onChange={(e) => setNewDepTime(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Expected Return</label>
                <input className="form-input" type="time" value={newRetTime} onChange={(e) => setNewRetTime(e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Fishing Area / Destination</label>
              <input className="form-input" type="text" placeholder="e.g. Portland Bight, 15 km offshore" value={newArea} onChange={(e) => setNewArea(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Equipment on Board</label>
              <input className="form-input" type="text" placeholder="e.g. VHF Radio, Life jackets ×2, Flares" value={newEquip} onChange={(e) => setNewEquip(e.target.value)} />
            </div>
            <div className="modal-actions">
              <button className="btn-sm btn-amber" style={{ flex: 1, padding: '0.65rem' }} onClick={handleRegisterDeparture}>Register &amp; Begin Tracking</button>
              <button className="btn-sm btn-outline" onClick={() => setActiveModal('none')}>Cancel</button>
            </div>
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
