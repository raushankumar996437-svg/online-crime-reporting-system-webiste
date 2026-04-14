// src/pages/client/HomePage.jsx
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CRIME_CATEGORIES } from '../../data/constants.js';

const STATS = [
  { id: 'cnt1', target: 48293, label: 'COMPLAINTS FILED', suffix: '' },
  { id: 'cnt2', target: 31847, label: 'CASES RESOLVED',   suffix: '' },
  { id: 'cnt3', target: 12430, label: 'ACTIVE OFFICERS',  suffix: '' },
  { id: 'cnt4', target: 94,    label: 'RESPONSE RATE',    suffix: '%' },
];

const STEPS = [
  { num: '01', icon: '📝', title: 'Register / Login',   desc: 'Create a secure account with your Aadhaar-linked identity or file anonymously.' },
  { num: '02', icon: '📋', title: 'File Complaint',     desc: 'Fill the detailed complaint form with incident details, location, and evidence uploads.' },
  { num: '03', icon: '✅', title: 'Get Case ID',        desc: 'Receive a unique case reference number for real-time tracking of your complaint.' },
  { num: '04', icon: '👮', title: 'Police Action',      desc: 'Assigned officer reviews, investigates, and provides regular status updates.' },
];

const TICKER_ITEMS = [
  'ALERT: Cybercrime surge in metropolitan areas — Report suspicious activity immediately',
  'NOTICE: New online fraud schemes targeting senior citizens — Stay vigilant',
  'UPDATE: Missing person alert — Rajesh Kumar, 45, last seen Connaught Place, Delhi',
  'ADVISORY: Vehicle theft rise in Sector 9, 12, 18 — Secure your vehicles',
];

function useCounter(target, started) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!started) return;
    let cur = 0;
    const step = Math.ceil(target / 80);
    const t = setInterval(() => {
      cur = Math.min(cur + step, target);
      setVal(cur);
      if (cur >= target) clearInterval(t);
    }, 20);
    return () => clearInterval(t);
  }, [target, started]);
  return val;
}

function StatBox({ target, label, suffix, started }) {
  const val = useCounter(target, started);
  return (
    <div style={{
      background: 'var(--card)', padding: '1.5rem', textAlign: 'center',
      position: 'relative', overflow: 'hidden', flex: 1,
    }}>
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: '2px',
        background: 'linear-gradient(90deg,transparent,var(--cyan),transparent)',
      }} />
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 800, color: 'var(--cyan)' }}>
        {val.toLocaleString()}{suffix}
      </div>
      <div style={{ fontSize: '0.72rem', color: 'var(--text2)', letterSpacing: '2px', marginTop: '4px' }}>{label}</div>
    </div>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const [statsStarted, setStatsStarted] = useState(false);
  const statsRef = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStatsStarted(true); }, { threshold: 0.3 });
    if (statsRef.current) obs.observe(statsRef.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div>
      {/* Ticker */}
      <div style={{ background: 'rgba(255,23,68,0.08)', borderTop: '1px solid rgba(255,23,68,0.25)', borderBottom: '1px solid rgba(255,23,68,0.25)', padding: '10px 0', overflow: 'hidden' }}>
        <div style={{ display: 'flex', gap: '4rem', whiteSpace: 'nowrap', animation: 'ticker 22s linear infinite' }}>
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((t, i) => (
            <span key={i} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--red)', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ width: '6px', height: '6px', background: 'var(--red)', borderRadius: '50%', flexShrink: 0, animation: 'badgePulse 1s infinite' }} />
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* HERO */}
      <section style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '4rem 2rem 3rem' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--cyan)', letterSpacing: '4px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ width: '50px', height: '1px', background: 'rgba(0,229,255,0.4)' }} />
          GOVERNMENT OF INDIA — MINISTRY OF HOME AFFAIRS
          <span style={{ width: '50px', height: '1px', background: 'rgba(0,229,255,0.4)' }} />
        </div>

        <h1 style={{
          fontFamily: 'var(--font-display)', fontSize: 'clamp(3rem,8vw,6.5rem)',
          fontWeight: 900, lineHeight: 0.95, letterSpacing: '-2px', marginBottom: '1rem',
          background: 'linear-gradient(135deg,#ffffff 0%,var(--cyan) 40%,var(--blue) 100%)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
        }}>SURAKSHA</h1>

        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem', color: 'var(--text2)', letterSpacing: '3px', marginBottom: '0.5rem' }}>
          ONLINE CRIME REPORTING SYSTEM
        </p>
        <p style={{ fontSize: '1.7rem', color: 'var(--cyan)', opacity: 0.7, marginBottom: '2rem', letterSpacing: '2px', fontWeight: 300 }}>
          सुरक्षा — Protection. Justice. Transparency.
        </p>
        <p style={{ maxWidth: '600px', fontSize: '1.05rem', color: 'var(--text2)', lineHeight: 1.75, marginBottom: '3rem' }}>
          File complaints, track investigations, and connect with law enforcement — all from the safety of your device. Available 24/7 for every citizen of India.
        </p>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '4rem' }}>
          <button onClick={() => navigate('/report')} style={{
            padding: '14px 36px', background: 'var(--cyan)', color: 'var(--navy)',
            fontFamily: 'var(--font-display)', fontSize: '0.82rem', fontWeight: 700,
            letterSpacing: '2px', cursor: 'pointer', border: 'none',
            clipPath: 'polygon(10px 0%,100% 0%,100% calc(100% - 10px),calc(100% - 10px) 100%,0% 100%,0% 10px)',
            transition: 'all 0.3s',
          }}>🚨 FILE A REPORT</button>
          <button onClick={() => navigate('/track')} style={{
            padding: '14px 36px', background: 'transparent', color: 'var(--text)',
            fontFamily: 'var(--font-display)', fontSize: '0.82rem', fontWeight: 700,
            letterSpacing: '2px', cursor: 'pointer',
            border: '1px solid rgba(255,255,255,0.2)',
            clipPath: 'polygon(10px 0%,100% 0%,100% calc(100% - 10px),calc(100% - 10px) 100%,0% 100%,0% 10px)',
            transition: 'all 0.3s',
          }}>🔍 TRACK CASE</button>
        </div>

        {/* Stats */}
        <div ref={statsRef} style={{ display: 'flex', maxWidth: '900px', width: '100%', border: '1px solid var(--border)', background: 'var(--border)', gap: '1px' }}>
          {STATS.map(s => <StatBox key={s.id} {...s} started={statsStarted} />)}
        </div>
      </section>

      {/* Crime Categories */}
      <section style={{ background: 'rgba(255,23,68,0.04)', borderTop: '1px solid rgba(255,23,68,0.15)', borderBottom: '1px solid rgba(255,23,68,0.15)', padding: '4rem 2rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--cyan)', letterSpacing: '4px', display: 'block', marginBottom: '0.5rem' }}>CRIME CATEGORIES</span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700 }}>WHAT CAN YOU REPORT?</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '1rem' }}>
            {CRIME_CATEGORIES.map(c => (
              <div key={c.name} onClick={() => navigate('/report')} style={{
                background: 'var(--card)', border: '1px solid var(--border)',
                padding: '1.5rem', cursor: 'pointer', transition: 'all 0.3s',
                clipPath: 'polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,0 100%)',
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.borderColor = 'rgba(0,229,255,0.4)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.borderColor = 'var(--border)'; }}>
                <span style={{ fontSize: '2rem', display: 'block', marginBottom: '0.75rem' }}>{c.icon}</span>
                <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '4px' }}>{c.name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text2)', fontFamily: 'var(--font-mono)' }}>{c.count} this month</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: '5rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--cyan)', letterSpacing: '4px', display: 'block', marginBottom: '0.5rem' }}>PROCESS</span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700 }}>HOW IT WORKS</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '1.5rem' }}>
          {STEPS.map(s => (
            <div key={s.num} style={{ background: 'var(--card)', border: '1px solid var(--border)', padding: '2rem', position: 'relative', textAlign: 'center' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '3rem', fontWeight: 900, color: 'rgba(0,229,255,0.08)', position: 'absolute', top: '1rem', right: '1rem' }}>{s.num}</span>
              <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '1rem' }}>{s.icon}</span>
              <div style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: '0.5rem' }}>{s.title}</div>
              <div style={{ fontSize: '0.88rem', color: 'var(--text2)', lineHeight: 1.65 }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: 'rgba(2,8,16,0.97)', borderTop: '1px solid var(--border)', padding: '2rem', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: '1200px', margin: '0 auto 1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--cyan)' }}>🛡️ SURAKSHA</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--cyan)' }}>SECURE PORTAL v3.1.0 — HTTPS ENCRYPTED</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          {['Privacy Policy', 'Terms of Use', 'Accessibility', 'RTI', 'Contact Us'].map(l => (
            <span key={l} style={{ cursor: 'pointer', transition: 'color 0.3s' }}
              onMouseEnter={e => e.target.style.color = 'var(--cyan)'}
              onMouseLeave={e => e.target.style.color = 'var(--text2)'}>{l}</span>
          ))}
        </div>
        <p>© 2024 Government of India — Ministry of Home Affairs. All rights reserved. | National Cyber Crime Helpline: <strong style={{ color: 'var(--cyan)' }}>1930</strong></p>
      </footer>
    </div>
  );
}
