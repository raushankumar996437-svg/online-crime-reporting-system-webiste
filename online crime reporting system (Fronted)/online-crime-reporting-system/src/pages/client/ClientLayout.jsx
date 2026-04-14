// src/pages/client/ClientLayout.jsx
import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { ParticleBg, Toast } from '../../components/shared/Toast.jsx';
import { useToast } from '../../hooks/useToast.js';
import { isLoggedIn, citizenLogout } from '../../services/api.js';

const NAV_LINKS = [
  { label: 'HOME',      path: '/'          },
  { label: 'REPORT',    path: '/report'    },
  { label: 'TRACK',     path: '/track'     },
  { label: 'DASHBOARD', path: '/dashboard' },
  { label: 'FAQ',       path: '/faq'       },
];

export default function ClientLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast, showToast, dismissToast } = useToast();
  const loggedIn = isLoggedIn('citizen');

  function logout() {
    citizenLogout();
    showToast('Logged out successfully.', 'info');
    navigate('/');
  }

  const isActive = (path) => location.pathname === path;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--navy)' }}>
      <ParticleBg variant="client" />

      {/* NAVBAR */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: 'rgba(2,11,24,0.96)',
        borderBottom: '1px solid var(--border)',
        backdropFilter: 'blur(20px)',
        padding: '0 2rem', height: '64px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        {/* Brand */}
        <div onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
          <div style={{
            width: '40px', height: '40px', border: '2px solid var(--cyan)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px',
            clipPath: 'polygon(10% 0%,90% 0%,100% 10%,100% 90%,90% 100%,10% 100%,0% 90%,0% 10%)',
            background: 'rgba(0,229,255,0.06)', animation: 'logoPulse 3s ease-in-out infinite', flexShrink: 0,
          }}>🛡️</div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, letterSpacing: '3px', color: 'var(--cyan)' }}>SURAKSHA</div>
            <div style={{ fontSize: '0.58rem', color: 'var(--text2)', letterSpacing: '2px', fontFamily: 'var(--font-mono)' }}>NATIONAL CRIME REPORTING PORTAL</div>
          </div>
        </div>

        {/* Links */}
        <div style={{ display: 'flex', gap: '1.75rem', alignItems: 'center' }}>
          {NAV_LINKS.map(l => (
            <span key={l.path} onClick={() => navigate(l.path)} style={{
              color: isActive(l.path) ? 'var(--cyan)' : 'var(--text2)',
              fontSize: '0.86rem', fontWeight: 500, letterSpacing: '1px',
              cursor: 'pointer', transition: 'color 0.3s',
              borderBottom: isActive(l.path) ? '1px solid var(--cyan)' : '1px solid transparent',
              paddingBottom: '2px',
            }}
              onMouseEnter={e => { if (!isActive(l.path)) e.target.style.color = 'var(--text)'; }}
              onMouseLeave={e => { if (!isActive(l.path)) e.target.style.color = 'var(--text2)'; }}
            >{l.label}</span>
          ))}
          <button style={{ background: 'var(--red)', color: '#fff', fontSize: '0.68rem', fontWeight: 700, padding: '4px 10px', letterSpacing: '1px', animation: 'badgePulse 1.5s ease-in-out infinite', fontFamily: 'var(--font-display)', cursor: 'pointer', border: 'none' }}>📞 112</button>
          {loggedIn ? (
            <button onClick={logout} style={{
              padding: '8px 20px', background: 'transparent', border: '1px solid var(--red)', color: 'var(--red)',
              fontFamily: 'var(--font-body)', fontSize: '0.86rem', fontWeight: 600, letterSpacing: '1px', cursor: 'pointer', transition: 'all 0.3s',
              clipPath: 'polygon(8px 0%,100% 0%,100% calc(100% - 8px),calc(100% - 8px) 100%,0% 100%,0% 8px)',
            }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,23,68,0.1)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
            >LOGOUT</button>
          ) : (
            <button onClick={() => navigate('/login')} style={{
              padding: '8px 20px', background: 'transparent', border: '1px solid var(--cyan)', color: 'var(--cyan)',
              fontFamily: 'var(--font-body)', fontSize: '0.86rem', fontWeight: 600, letterSpacing: '1px', cursor: 'pointer', transition: 'all 0.3s',
              clipPath: 'polygon(8px 0%,100% 0%,100% calc(100% - 8px),calc(100% - 8px) 100%,0% 100%,0% 8px)',
            }}
              onMouseEnter={e => { e.currentTarget.style.background = 'var(--cyan)'; e.currentTarget.style.color = 'var(--navy)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--cyan)'; }}
            >LOGIN / REGISTER</button>
          )}
        </div>
      </nav>

      {/* CONTENT */}
      <main style={{ paddingTop: '64px', position: 'relative', zIndex: 10 }}>
        <Outlet context={{ showToast }} />
      </main>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
