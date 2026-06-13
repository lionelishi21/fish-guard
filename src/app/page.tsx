'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Vessel {
  id: number;
  name: string;
  vessel: string;
  status: string;
  coords: string;
}

export default function HomePage() {
  const [activeSos, setActiveSos] = useState<Vessel | null>(null);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    // Scroll reveal observer
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

    // Nav background shift on scroll
    const handleScroll = () => {
      const nav = document.querySelector('nav');
      if (nav) {
        nav.style.background =
          window.scrollY > 60 ? 'rgba(10,22,40,0.97)' : 'rgba(10,22,40,0.82)';
      }
    };
    window.addEventListener('scroll', handleScroll);

    // Online status check
    const updateOnline = () => setOffline(!navigator.onLine);
    window.addEventListener('online', updateOnline);
    window.addEventListener('offline', updateOnline);
    updateOnline();

    // Fetch active SOS vessels
    const fetchSos = async () => {
      try {
        const res = await fetch('/api/vessels');
        if (res.ok) {
          const data = await res.json();
          const sos = data.find((v: Vessel) => v.status === 'sos');
          setActiveSos(sos || null);
        }
      } catch {
        // Fallback silently
      }
    };
    fetchSos();
    const interval = setInterval(fetchSos, 5000);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('online', updateOnline);
      window.removeEventListener('offline', updateOnline);
      clearInterval(interval);
    };
  }, []);

  return (
    <>
      {/* NAV */}
      <nav>
        <Link href="/" className="nav-logo">
          <span className="shield">🛡️</span>
          Fish<span className="accent">Guard</span>
        </Link>
        <ul className="nav-links">
          <li><a href="#how">How It Works</a></li>
          <li><a href="#features">Features</a></li>
          <li><a href="#apps">Apps</a></li>
          <li><Link href="/command" className="nav-cta">Command Centre</Link></li>
        </ul>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="hero-bg"></div>

        {/* Radar signature element */}
        <div className="radar-wrap" aria-hidden="true">
          <div className="radar">
            <div className="radar-ring"></div>
            <div className="radar-ring"></div>
            <div className="radar-ring"></div>
            <div className="radar-ring"></div>
            <div className="radar-ring"></div>
            <div className="radar-glow"></div>
            <div className="radar-line"></div>
            {/* Vessel blips */}
            <div className="blip" style={{ top: '38%', left: '62%' }}></div>
            <div className="blip" style={{ top: '55%', left: '45%' }}></div>
            <div className="blip" style={{ top: '30%', left: '35%' }}></div>
            <div className="blip sos" style={{ top: '65%', left: '70%' }}></div>
            <div className="blip" style={{ top: '44%', left: '28%' }}></div>
          </div>
        </div>

        <div className="hero-content">
          <div className="hero-eyebrow">
            <span className="dot"></span>
            Live Fleet Monitoring — Old Harbour Bay, Jamaica
          </div>

          <h1 className="hero-title">
            Every fisherman<br />
            <span className="teal">comes home safe.</span>
          </h1>

          <p className="hero-sub">
            FishGuard gives artisanal fishing communities real-time SOS alerts, GPS tracking,
            and coast guard coordination — protecting the people who feed our shores.
          </p>

          <div className="hero-actions">
            <Link href="/command" className="btn-primary">⚓ Launch Command Centre</Link>
            <a href="#how" className="btn-outline">See How It Works →</a>
          </div>

          {/* Dynamic live SOS alert strip */}
          <div className="sos-strip">
            <span className="sos-badge">SOS</span>
            {activeSos ? (
              <p className="sos-text">
                <strong>{activeSos.name} · {activeSos.vessel.split(' · ')[0]}</strong> — emergency broadcast active &nbsp;·&nbsp;
                Position: {activeSos.coords} &nbsp;·&nbsp; Coast Guard notified
              </p>
            ) : (
              <p className="sos-text">
                <strong>Devon Campbell · Miss Paula</strong> — overdue 47 minutes &nbsp;·&nbsp;
                Last signal: 17°55′N 77°01′W &nbsp;·&nbsp; Coast Guard notified
              </p>
            )}
          </div>
        </div>

        <div className="hero-stats">
          <div className="stat"><div className="stat-num">3<span>s</span></div><div className="stat-label">SOS to Alert</div></div>
          <div className="stat"><div className="stat-num">24<span>/7</span></div><div className="stat-label">Monitoring</div></div>
          <div className="stat"><div className="stat-num">98<span>%</span></div><div className="stat-label">Signal Coverage</div></div>
          <div className="stat"><div className="stat-num">5<span>km</span></div><div className="stat-label">Vessel Detect Range</div></div>
        </div>
      </section>

      {/* WAVE DIVIDER */}
      <svg className="wave-divider" viewBox="0 0 1440 60" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0,30 C360,60 1080,0 1440,30 L1440,60 L0,60 Z" fill="#F0F8FF" />
      </svg>

      {/* HOW IT WORKS */}
      <section className="how" id="how">
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <p className="section-label">The Safety Flow</p>
          <h2 className="section-title">From shore to sea and back.</h2>
          <p className="section-sub">Five steps that have already saved lives in fishing communities across the Caribbean.</p>

          <div className="steps">
            <div className="step reveal">
              <div className="step-icon-wrap">🧾</div>
              <p className="step-num">01</p>
              <p className="step-name">Register Departure</p>
              <p className="step-desc">Log name, vessel, phone, emergency contact, departure time, and expected return before leaving the beach.</p>
            </div>
            <div className="step reveal">
              <div className="step-icon-wrap">📡</div>
              <p className="step-num">02</p>
              <p className="step-name">Track at Sea</p>
              <p className="step-desc">GPS pings every 5 minutes from the companion app. Works offline — syncs automatically when signal returns.</p>
            </div>
            <div className="step reveal">
              <div className="step-icon-wrap">🚨</div>
              <p className="step-num">03</p>
              <p className="step-name">Instant Alert</p>
              <p className="step-desc">Overdue or SOS triggers automatic SMS, WhatsApp, and VHF broadcast to command centre and coast guard.</p>
            </div>
            <div className="step reveal">
              <div className="step-icon-wrap">🚁</div>
              <p className="step-num">04</p>
              <p className="step-name">Rescue Response</p>
              <p className="step-desc">Last known coordinates displayed on fleet map. One tap connects shore operator directly to coast guard.</p>
            </div>
            <div className="step reveal">
              <div className="step-icon-wrap">🏠</div>
              <p className="step-num">05</p>
              <p className="step-name">Safe Return</p>
              <p className="step-desc">Fisherman taps &quot;Returned safely&quot; — family gets instant confirmation via SMS and WhatsApp.</p>
            </div>
          </div>
        </div>
      </section>

      {/* WAVE DIVIDER (inverse) */}
      <svg className="wave-divider" viewBox="0 0 1440 60" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0,0 C360,60 1080,0 1440,30 L1440,0 Z" fill="#F0F8FF" />
      </svg>

      {/* FEATURES */}
      <section className="features" id="features">
        <div className="features-inner">
          <div className="features-header reveal">
            <p className="section-label">Built for the Caribbean</p>
            <h2 className="section-title" style={{ color: 'var(--white)' }}>Safety tools that work in the real world.</h2>
            <p className="section-sub" style={{ color: 'var(--muted)' }}>Designed for fishermen who face intermittent signal, rough seas, and language barriers — not Silicon Valley offices.</p>
          </div>

          <div className="feature-grid">
            <div className="feature-card alert-card reveal">
              <div className="feat-icon red-icon">🆘</div>
              <p className="feat-title">Giant SOS Button</p>
              <p className="feat-desc">5-second cancel window prevents false alarms. Once triggered, activates broadcast to command centre, family, and coast guard simultaneously.</p>
            </div>
            <div className="feature-card reveal">
              <div className="feat-icon">🗺️</div>
              <p className="feat-title">Live Fleet Map</p>
              <p className="feat-desc">Visual ocean chart showing all vessel positions. Overdue vessels highlighted in amber, SOS in red with animated alert rings.</p>
            </div>
            <div className="feature-card reveal">
              <div className="feat-icon">📴</div>
              <p className="feat-title">Offline Mode</p>
              <p className="feat-desc">GPS pings queue locally when out of range. Auto-sync flushes the full track log the moment signal is restored — no gaps in coverage.</p>
            </div>
            <div className="feature-card reveal">
              <div className="feat-icon amber-icon">⏱️</div>
              <p className="feat-title">Return Countdown</p>
              <p className="feat-desc">Timer turns orange one hour before expected return, red when overdue. Both the fisherman and shore operator see the same countdown.</p>
            </div>
            <div className="feature-card reveal">
              <div className="feat-icon">💬</div>
              <p className="feat-title">SMS &amp; WhatsApp Alerts</p>
              <p className="feat-desc">Command centre can message any vessel&apos;s emergency contact or coast guard directly — composable messages with one-tap send.</p>
            </div>
            <div className="feature-card reveal">
              <div className="feat-icon">🌦️</div>
              <p className="feat-title">Live Weather Panel</p>
              <p className="feat-desc">Wind speed, wave height, visibility, tide level, and temperature — all in one glance. Storm warnings broadcast to all active vessels instantly.</p>
            </div>
            <div className="feature-card reveal">
              <div className="feat-icon">🚢</div>
              <p className="feat-title">Nearby Vessel Detection</p>
              <p className="feat-desc">Command centre identifies other registered vessels within range of a distressed fisherman — enabling peer-to-peer rescue coordination.</p>
            </div>
            <div className="feature-card reveal">
              <div className="feat-icon">📋</div>
              <p className="feat-title">Activity Log</p>
              <p className="feat-desc">Timestamped record of every SOS, return, check-in, and advisory — a full incident trail for after-action review and coast guard handoff.</p>
            </div>
          </div>
        </div>
      </section>

      {/* APPS */}
      <section className="apps-section" id="apps">
        <div className="apps-inner">
          <div className="reveal">
            <p className="section-label">Three Tools, One System</p>
            <h2 className="section-title" style={{ color: 'var(--white)' }}>The right app for<br />every person in the chain.</h2>
            <p style={{ color: 'var(--muted)', lineHeight: 1.7, marginTop: '1rem', fontSize: '1rem' }}>
              FishGuard is three connected apps working as one — a public site for community awareness,
              a command centre for shore operators, and a pocket app for fishermen at sea.
            </p>
          </div>

          <div className="app-card-stack">
            <Link href="/" className="app-card reveal">
              <span className="app-card-icon">🌐</span>
              <div className="app-card-info">
                <p className="app-card-name">Community Landing Page</p>
                <p className="app-card-desc">Public awareness site for fisherfolk families and community leaders.</p>
              </div>
              <span className="app-card-badge">Public</span>
            </Link>
            <Link href="/command" className="app-card reveal">
              <span className="app-card-icon">🖥️</span>
              <div className="app-card-info">
                <p className="app-card-name">Command Centre</p>
                <p className="app-card-desc">Shore operator dashboard — fleet map, SOS management, alerts.</p>
              </div>
              <span className="app-card-badge">Operator</span>
            </Link>
            <Link href="/companion" className="app-card reveal">
              <span className="app-card-icon">📱</span>
              <div className="app-card-info">
                <p className="app-card-name">Companion App</p>
                <p className="app-card-desc">Fisherman&apos;s pocket tool — GPS tracking, SOS, offline sync.</p>
              </div>
              <span className="app-card-badge">Fisherman</span>
            </Link>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="testimonials">
        <div className="testimonials-inner">
          <div className="testimonials-header reveal">
            <p className="section-label">From the Community</p>
            <h2 className="section-title" style={{ color: 'var(--white)' }}>Trusted by artisanal fishing communities.</h2>
          </div>
          <div className="testi-grid">
            <div className="testi-card reveal">
              <p className="testi-quote">&quot;Before FishGuard, when a fisherman was late we had no way to know if it was engine trouble or something worse. Now the command centre calls us before we even start to worry.&quot;</p>
              <div className="testi-author">
                <div className="testi-avatar">🎣</div>
                <div>
                  <p className="testi-name">Miss Eulah Thompson</p>
                  <p className="testi-role">Fisherman&apos;s Wife · Old Harbour Bay, Jamaica</p>
                </div>
              </div>
            </div>
            <div className="testi-card reveal">
              <p className="testi-quote">&quot;The SOS button gave me peace of mind I never had before. I know if something go wrong, help is coming. That is everything when you&apos;re alone on the water.&quot;</p>
              <div className="testi-author">
                <div className="testi-avatar">⚓</div>
                <div>
                  <p className="testi-name">Clinton Reid</p>
                  <p className="testi-role">Artisanal Fisherman · Old Harbour Bay, Jamaica</p>
                </div>
              </div>
            </div>
            <div className="testi-card reveal">
              <p className="testi-quote">&quot;Coordination with the coast guard used to mean phone calls and guesswork. Now I have coordinates, vessel ID, and last signal on one screen. Response time has improved dramatically.&quot;</p>
              <div className="testi-author">
                <div className="testi-avatar">🛟</div>
                <div>
                  <p className="testi-name">Chief Petty Officer Brown</p>
                  <p className="testi-role">Jamaica Coast Guard · Kingston Station</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="final-cta" id="get-started">
        <div className="final-cta-bg"></div>
        <div className="final-cta-inner reveal">
          <span className="section-label">Ready to protect your fleet?</span>
          <h2 className="section-title" style={{ marginBottom: '1rem' }}>No fisherman should be unreachable at sea.</h2>
          <p>FishGuard is built for communities like Old Harbour Bay — small-scale, high-risk, and deserving of the same safety standards as any maritime operation in the world.</p>
          <div className="cta-actions">
            <Link href="/command" className="btn-primary">🖥️ Open Command Centre</Link>
            <Link href="/companion" className="btn-outline">📱 Companion App</Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <Link href="/" className="nav-logo">
          <span className="shield">🛡️</span>
          Fish<span className="accent">Guard</span>
        </Link>
        <p>Protecting artisanal fishing communities · Old Harbour Bay, Jamaica</p>
        <p style={{ fontSize: '0.75rem', color: '#2a4a6a' }}>Built with care by the Old Harbour Bay community</p>
      </footer>

      {/* Offline banner */}
      {offline && <div id="offline-banner" style={{ display: 'block' }}>📡 You&apos;re offline — FishGuard data may not be current</div>}
    </>
  );
}
