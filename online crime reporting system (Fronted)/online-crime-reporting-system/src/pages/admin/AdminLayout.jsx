// src/pages/admin/AdminLayout.jsx
import React, { useEffect, useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { ParticleBg, Toast } from '../../components/shared/Toast.jsx';
import { useToast } from '../../hooks/useToast.js';
import { officerLogout, isLoggedIn, getCurrentUser } from '../../services/api.js';

const NAV_TABS = [
  { label: '📊 OVERVIEW',  path: '/admin/portal/overview'   },
  { label: '👮 OFFICERS',  path: '/admin/portal/officers'   },
  { label: '📈 ANALYTICS', path: '/admin/portal/analytics'  },
  { label: '⚙️ SETTINGS',  path: '/admin/portal/settings'   },
];

const DEPT_BRAND = {
  'Cyber Crime Cell': 'CYBER CRIME CELL',
  'Homicide Division': 'HOMICIDE DIVISION',
  'Narcotics Bureau': 'NARCOTICS BUREAU',
  'Traffic Police': 'TRAFFIC POLICE',
  'Special Branch': 'SPECIAL BRANCH',
};

const DEPT_CASE_LABEL = {
  'Cyber Crime Cell': 'CYBER CRIME CASES',
  'Homicide Division': 'HOMICIDE CASES',
  'Narcotics Bureau': 'NARCOTICS CASES',
  'Traffic Police': 'TRAFFIC CASES',
  'Special Branch': 'SPECIAL BRANCH CASES',
};

const NAV_KPIS = [
  { icon: '📋', val: '2,847', label: 'TOTAL CASES',     trend: '↑ 12%',  up: true,  color: 'var(--cyan)'   },
  { icon: '🔴', val: '342',   label: 'OPEN',             trend: '↑ 8%',   up: false, color: 'var(--red)'    },
  { icon: '🟡', val: '1,204', label: 'INVESTIGATING',    trend: '↑ 5%',   up: true,  color: 'var(--yellow)' },
  { icon: '✅', val: '1,301', label: 'RESOLVED',         trend: '↑ 18%',  up: true,  color: 'var(--green)'  },
  { icon: '⚡', val: '47',    label: 'URGENT TODAY',     trend: '↑ 3',    up: false, color: 'var(--orange)' },
  { icon: '👮', val: '142',   label: 'OFFICERS ACTIVE',  trend: '/ 187',  up: null,  color: 'var(--purple)' },
  { icon: '⏱️', val: '2.4h',  label: 'AVG RESPONSE',    trend: '↓ 0.3h', up: true,  color: 'var(--cyan)'   },
  { icon: '📈', val: '91.2%', label: 'RESOLUTION RATE', trend: '↑ 2.1%', up: true,  color: 'var(--green)'  },
];

const NAV_H = 148; // total px height of the 3-row navbar

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast, showToast, dismissToast } = useToast();
  const [clock, setClock] = useState('');
  const user = getCurrentUser('officer');

  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString('en-IN', { hour12: false }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!isLoggedIn('officer')) {
      navigate('/admin');
    }
  }, [navigate]);

  function logout() {
    officerLogout();
    showToast('Logged out securely.', 'info');
    setTimeout(() => navigate('/admin'), 800);
  }

  const isActive = (p) => location.pathname === p;

  /* ─── shared cell style for KPI row ─── */
  const kpiCell = { display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0 1.4rem', height: '100%', borderRight: '1px solid rgba(0,229,255,0.07)', whiteSpace: 'nowrap', minWidth: 'fit-content' };

  const deptName = DEPT_BRAND[user?.department] || user?.department?.toUpperCase() || 'LAW ENFORCEMENT';
  const casesLabel = DEPT_CASE_LABEL[user?.department] || 'ALL CASES';
  const navTabs = [
    { label: '📊 OVERVIEW',   path: '/admin/portal/overview'   },
    { label: `📁 ${casesLabel}`, path: '/admin/portal/cases'   },
    { label: '👮 OFFICERS',   path: '/admin/portal/officers'   },
    { label: '📈 ANALYTICS',  path: '/admin/portal/analytics'  },
    { label: '⚙️ SETTINGS',   path: '/admin/portal/settings'   },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--navy)', position: 'relative' }}>
      <ParticleBg variant="admin" />

      {/* ══════════ TOP NAVBAR ══════════ */}
      <header style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200, background: 'rgba(2,10,24,0.98)', backdropFilter: 'blur(22px)', borderBottom: '1px solid rgba(0,229,255,0.12)' }}>

        {/* ROW 1 — Brand + controls */}
        <div style={{ padding: '0 1.5rem', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(0,229,255,0.07)' }}>

          {/* Brand */}
          <div onClick={() => navigate('/admin/portal/overview')} style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
            <div style={{ width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', border: '2px solid var(--cyan)', clipPath: 'polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)', background: 'rgba(0,229,255,0.08)', animation: 'shieldPulse 3s ease-in-out infinite', flexShrink: 0 }}>🛡️</div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: 700, letterSpacing: '2px', color: 'var(--cyan)' }}>{deptName} ADMIN</div>
              <div style={{ fontSize: '0.57rem', color: 'var(--text2)', letterSpacing: '2px', fontFamily: 'var(--font-mono)' }}>{deptName} COMMAND DASHBOARD</div>
            </div>
          </div>

          {/* Right controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
            {/* Live clock */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '5px 12px', background: 'rgba(0,229,255,0.04)', border: '1px solid rgba(0,229,255,0.12)', fontFamily: 'var(--font-mono)', fontSize: '0.68rem' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--green)', boxShadow: '0 0 6px var(--green)', display: 'block' }} />
              <span style={{ color: 'var(--text2)' }}>LIVE</span>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--cyan)', fontSize: '0.85rem', letterSpacing: '1px' }}>{clock}</span>
            </div>

            {/* Alerts */}
            <button style={{ background: 'none', border: '1px solid rgba(255,23,68,0.3)', padding: '6px 12px', color: 'var(--red)', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: '0.68rem', display: 'flex', alignItems: 'center', gap: '0.5rem', animation: 'alertPulse 2s ease-in-out infinite' }}
              onClick={() => showToast('7 active alerts — review cases tab', 'warning')}>
              🔔 ALERTS
              <span style={{ background: 'var(--red)', color: '#fff', borderRadius: '50%', width: '16px', height: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.58rem', fontWeight: 700 }}>7</span>
            </button>

            {/* Officer info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '34px', height: '34px', background: 'rgba(0,229,255,0.08)', border: '1px solid var(--cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', clipPath: 'polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)', flexShrink: 0 }}>👮</div>
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{user?.name || `Officer ${user?.badge || 'Unknown'}`}</div>
                <div style={{ fontSize: '0.62rem', color: 'var(--text2)', fontFamily: 'var(--font-mono)' }}>
                  BADGE: {user?.badge || 'UNKNOWN'} | {deptName}
                </div>
              </div>
            </div>

            {/* Logout */}
            <button onClick={logout} style={{ padding: '6px 14px', background: 'transparent', border: '1px solid rgba(255,23,68,0.3)', color: 'var(--red)', fontFamily: 'var(--font-mono)', fontSize: '0.68rem', cursor: 'pointer', transition: 'background 0.3s' }}
              onMouseEnter={e => e.target.style.background = 'rgba(255,23,68,0.1)'}
              onMouseLeave={e => e.target.style.background = 'transparent'}>LOGOUT</button>
          </div>
        </div>

        {/* ROW 2 — Live KPI pills */}
        <div style={{ padding: '0 1.5rem', height: '48px', display: 'flex', alignItems: 'center', overflowX: 'auto', borderBottom: '1px solid rgba(0,229,255,0.07)' }}>
          {NAV_KPIS.map((k, i) => (
            <div key={i} style={kpiCell}>
              <span style={{ fontSize: '0.9rem' }}>{k.icon}</span>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.92rem', color: k.color }}>{k.val}</span>
              <span style={{ fontSize: '0.6rem', color: 'var(--text2)', letterSpacing: '1px' }}>{k.label}</span>
              <span style={{ fontSize: '0.6rem', fontFamily: 'var(--font-mono)', color: k.up === true ? 'var(--green)' : k.up === false ? 'var(--red)' : 'var(--text2)', marginLeft: '-2px' }}>{k.trend}</span>
            </div>
          ))}
        </div>

        {/* ROW 3 — Section tabs */}
        <div style={{ padding: '0 1.5rem', height: '40px', display: 'flex', alignItems: 'center', gap: 0 }}>
          {navTabs.map(t => (
            <div key={t.path} onClick={() => navigate(t.path)} style={{
              padding: '0 1.25rem', height: '100%', display: 'flex', alignItems: 'center',
              fontSize: '0.77rem', fontWeight: 600, letterSpacing: '1px',
              cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'var(--font-body)',
              color: isActive(t.path) ? 'var(--cyan)' : 'var(--text2)',
              borderBottom: isActive(t.path) ? '2px solid var(--cyan)' : '2px solid transparent',
              transition: 'all 0.25s',
            }}
              onMouseEnter={e => { if (!isActive(t.path)) e.currentTarget.style.color = 'var(--text)'; }}
              onMouseLeave={e => { if (!isActive(t.path)) e.currentTarget.style.color = 'var(--text2)'; }}
            >{t.label}</div>
          ))}
        </div>
      </header>

      {/* CONTENT */}
      <main style={{ paddingTop: `${NAV_H}px`, padding: `${NAV_H}px 1.5rem 2.5rem`, position: 'relative', zIndex: 10, minHeight: '100vh' }}>
        <Outlet context={{ showToast }} />
      </main>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
