// src/pages/admin/AdminLogin.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ParticleBg, Toast } from '../../components/shared/Toast.jsx';
import { useToast } from '../../hooks/useToast.js';
import ForgotPasswordModal from '../../components/shared/ForgotPasswordModal.jsx';
import { officerLogin } from '../../services/api.js';

const DEPTS = [
  'Cyber Crime Cell',
  'Homicide Division',
  'Narcotics Bureau',
  'Traffic Police',
  'Special Branch',
  'General',       // ✅ FIX: Added "General" — was missing before, present in Officer model enum
];

const inp = (focus) => ({
  width: '100%', padding: '11px 14px',
  background: 'rgba(0,102,255,0.04)',
  border: `1px solid ${focus ? 'var(--cyan)' : 'rgba(0,229,255,0.15)'}`,
  color: 'var(--text)', fontFamily: 'var(--font-body)', fontSize: '0.95rem',
  outline: 'none', transition: 'border-color 0.3s',
  clipPath: 'polygon(5px 0,100% 0,100% calc(100% - 5px),calc(100% - 5px) 100%,0 100%,0 5px)',
  WebkitAppearance:'none', MozAppearance:'none', appearance:'none',
  boxSizing: 'border-box',
});
const lbl = { display: 'block', fontSize: '0.74rem', color: 'var(--text2)', letterSpacing: '2px', marginBottom: '6px', fontFamily: 'var(--font-mono)' };

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: '1.2rem' }}>
      <label style={lbl}>{label}</label>
      {children}
    </div>
  );
}

export default function AdminLogin() {
  const navigate = useNavigate();
  const { toast, showToast, dismissToast } = useToast();

  const [badge,      setBadge]      = useState('');
  const [dept,       setDept]       = useState('');
  const [pass,       setPass]       = useState('');
  const [errors,     setErrors]     = useState({});
  const [loading,    setLoading]    = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [focusField, setFocusField] = useState('');
  const [savedBadges, setSavedBadges] = useState(() => {
    const stored = localStorage.getItem('assigned_officer_badges');
    return stored ? JSON.parse(stored) : [];
  });

  useEffect(() => {
    const handler = () => {
      const stored = localStorage.getItem('assigned_officer_badges');
      setSavedBadges(stored ? JSON.parse(stored) : []);
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  function validate() {
    const e = {};
    if (!badge.trim()) e.badge = 'Badge ID is required';
    if (!dept)         e.dept  = 'Please select your department';
    if (!pass)         e.pass  = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function login() {
    if (!validate()) return;
    setLoading(true);
    try {
      // ✅ FIX: Correct argument order — officerLogin(badgeId, password, department)
      // Previously rank was passed as 4th arg but function only accepted 3 params,
      // causing department to be undefined in the API call body.
      const data = await officerLogin(badge, pass, dept);
      if (data.success) {
        showToast('Authentication successful. Loading portal...', 'success');
        setTimeout(() => navigate('/admin/portal/overview'), 900);
      } else {
        showToast(data.message || 'Invalid Badge ID, department, or password', 'error');
      }
    } catch (err) {
      showToast(err.message || 'Server error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  }

  // Allow login on Enter key press
  function handleKeyDown(e) {
    if (e.key === 'Enter') login();
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--navy)', position: 'relative' }}>
      <ParticleBg variant="admin" />

      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem', position: 'relative', zIndex: 10 }}>
        <div style={{
          background: 'rgba(4,15,35,0.97)', border: '1px solid rgba(0,229,255,0.2)',
          padding: '3rem', width: '100%', maxWidth: '470px', position: 'relative',
          clipPath: 'polygon(0 0,calc(100% - 25px) 0,100% 25px,100% 100%,0 100%)',
        }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,transparent,var(--blue),var(--cyan),transparent)' }} />

          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', padding: '1rem', background: 'rgba(0,102,255,0.07)', border: '1px solid rgba(0,102,255,0.2)' }}>
            <div style={{ width: '52px', height: '52px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', border: '2px solid var(--cyan)', flexShrink: 0, clipPath: 'polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)', background: 'rgba(0,229,255,0.08)', animation: 'shieldPulse 2.5s ease-in-out infinite' }}>🛡️</div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 800, color: 'var(--cyan)', letterSpacing: '2px' }}>SURAKSHA ADMIN</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text2)', letterSpacing: '2px', marginTop: '2px' }}>LAW ENFORCEMENT PORTAL</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--cyan)', background: 'rgba(0,229,255,0.07)', padding: '2px 8px', border: '1px solid rgba(0,229,255,0.15)', marginTop: '5px', display: 'inline-block' }}>RESTRICTED — AUTHORIZED PERSONNEL ONLY</div>
            </div>
          </div>

          {/* Badge ID */}
          <Field label="BADGE ID / OFFICER ID">
            <input
              style={inp(focusField === 'badge')}
              placeholder="Enter your badge ID"
              value={badge}
              onChange={e => setBadge(e.target.value)}
              onFocus={() => setFocusField('badge')}
              onBlur={() => setFocusField('')}
              onKeyDown={handleKeyDown}
            />
            {errors.badge && <div style={{ fontSize: '0.72rem', color: 'var(--red)', marginTop: '4px' }}>{errors.badge}</div>}
          </Field>

          {/* Department */}
          <Field label="DEPARTMENT">
            <select style={{ ...inp(focusField === 'dept'), cursor: 'pointer', color: dept ? 'var(--text)' : 'var(--text2)' }}
              value={dept} onChange={e => setDept(e.target.value)}
              onFocus={() => setFocusField('dept')}
              onBlur={() => setFocusField('')}>
              <option value="">Select Department</option>
              {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            {errors.dept && <div style={{ fontSize: '0.72rem', color: 'var(--red)', marginTop: '4px' }}>{errors.dept}</div>}
          </Field>

          {/* Password */}
          <Field label="PASSWORD">
            <input
              style={inp(focusField === 'pass')}
              type="password" placeholder="Enter your password"
              value={pass}
              onChange={e => setPass(e.target.value)}
              onFocus={() => setFocusField('pass')}
              onBlur={() => setFocusField('')}
              onKeyDown={handleKeyDown}
            />
            {errors.pass && <div style={{ fontSize: '0.72rem', color: 'var(--red)', marginTop: '4px' }}>{errors.pass}</div>}
          </Field>

          {/* Forgot password */}
          <div style={{ textAlign: 'right', marginBottom: '1.5rem', marginTop: '-0.6rem' }}>
            <button
              onClick={() => setShowForgot(true)}
              style={{ background: 'none', border: 'none', color: 'var(--cyan)', cursor: 'pointer', fontSize: '0.78rem', padding: 0 }}>
              Forgot password?
            </button>
          </div>

          {/* Login Button */}
          <button
            onClick={login}
            disabled={loading}
            style={{
              width: '100%', padding: '13px',
              background: loading ? 'rgba(0,102,255,0.3)' : 'linear-gradient(135deg, var(--blue), var(--cyan))',
              border: 'none', color: '#fff',
              fontFamily: 'var(--font-mono)', fontSize: '0.9rem',
              letterSpacing: '2px', cursor: loading ? 'not-allowed' : 'pointer',
              clipPath: 'polygon(5px 0,100% 0,100% calc(100% - 5px),calc(100% - 5px) 100%,0 100%,0 5px)',
              transition: 'opacity 0.2s',
            }}
          >
            {loading ? '⏳ AUTHENTICATING...' : '🔐 ACCESS PORTAL'}
          </button>

          {/* ✅ NEW: Register link */}
          <div style={{ textAlign: 'center', marginTop: '1.2rem', fontSize: '0.82rem', color: 'var(--text2)' }}>
            New officer? No account yet?{' '}
            <Link to="/admin/register" style={{ color: 'var(--cyan)', textDecoration: 'none', fontWeight: 600 }}>
              Register here
            </Link>
          </div>
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onDismiss={dismissToast} />}

      {showForgot && (
        <ForgotPasswordModal
          userType="officer"
          onClose={() => setShowForgot(false)}
        />
      )}
    </div>
  );
}
