// src/pages/client/LoginPage.jsx
import React, { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import ForgotPasswordModal from '../../components/shared/ForgotPasswordModal.jsx';
import { citizenLogin } from '../../services/api.js';

const S = {
  wrap: { minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 1rem' },
  card: {
    background: 'rgba(4,15,32,0.92)', border: '1px solid var(--border)',
    padding: '2.5rem', width: '100%', maxWidth: '460px',
    backdropFilter: 'blur(20px)',
    clipPath: 'polygon(0 0,calc(100% - 20px) 0,100% 20px,100% 100%,0 100%)',
    position: 'relative',
  },
  topLine: { position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg,transparent,var(--cyan),transparent)' },
  title: { fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700, color: 'var(--cyan)', marginBottom: '0.3rem', letterSpacing: '2px' },
  sub:   { fontSize: '0.88rem', color: 'var(--text2)', marginBottom: '2rem' },
  label: { display: 'block', fontSize: '0.75rem', color: 'var(--text2)', letterSpacing: '2px', marginBottom: '6px', fontFamily: 'var(--font-mono)' },
  input: (err) => ({
    width: '100%', padding: '11px 14px',
    background: 'rgba(0,229,255,0.03)',
    border: `1px solid ${err ? 'var(--red)' : 'rgba(0,229,255,0.2)'}`,
    color: 'var(--text)', fontFamily: 'var(--font-body)', fontSize: '0.95rem',
    outline: 'none', transition: 'all 0.3s',
    clipPath: 'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)',
  }),
  err: { fontSize: '0.72rem', color: 'var(--red)', marginTop: '4px' },
  submit: {
    width: '100%', padding: '13px', background: 'var(--cyan)', color: 'var(--navy)',
    fontFamily: 'var(--font-display)', fontSize: '0.88rem', fontWeight: 700,
    letterSpacing: '2px', border: 'none', cursor: 'pointer', marginTop: '0.5rem',
    clipPath: 'polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)',
    transition: 'all 0.3s',
  },
  google: {
    width: '100%', padding: '11px',
    background: 'transparent', border: '1px solid rgba(255,255,255,0.14)',
    color: 'var(--text)', fontFamily: 'var(--font-body)', fontSize: '0.95rem',
    fontWeight: 600, cursor: 'pointer', transition: 'all 0.3s',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem',
  },
};

export default function LoginPage() {
  const navigate = useNavigate();
  const { showToast } = useOutletContext();
  const [email,      setEmail]      = useState('');
  const [pass,       setPass]       = useState('');
  const [errors,     setErrors]     = useState({});
  const [loading,    setLoading]    = useState(false);
  const [showForgot, setShowForgot] = useState(false);

  function validate() {
    const e = {};
    if (!email || !email.includes('@')) e.email = 'Please enter a valid email';
    if (!pass) e.pass = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function doLogin() {
    if (!validate()) return;
    setLoading(true);
    try {
      const data = await citizenLogin(email, pass);
      if (data.success) {
        showToast('Login successful! Welcome back.', 'success');
        setTimeout(() => navigate('/dashboard'), 900);
      } else {
        showToast(data.message || 'Invalid email or password', 'error');
      }
    } catch (err) {
      const message = err.details?.length ? err.details[0].message : err.message || 'Server error. Please try again.';
      const toastMessage = message.includes('Failed to fetch')
        ? 'Network error. Check backend server and API URL.'
        : message;
      showToast(toastMessage, 'error');
    } finally {
      setLoading(false);
    }
  }

  function googleLogin() {
    showToast('Google Sign-In: Redirecting...', 'info');
  }

  return (
    <div style={S.wrap}>
      <div style={S.card}>
        <div style={S.topLine} />
        <div style={S.title}>CITIZEN LOGIN</div>
        <div style={S.sub}>Secure access to your complaint dashboard</div>

        <div style={{ marginBottom: '1.2rem' }}>
          <label style={S.label}>EMAIL / MOBILE</label>
          <input style={S.input(errors.email)} type="email" placeholder="Enter your email address"
            value={email} onChange={e => setEmail(e.target.value)}
            onFocus={e => { e.target.style.borderColor = 'var(--cyan)'; e.target.style.boxShadow = '0 0 14px rgba(0,229,255,0.14)'; }}
            onBlur={e  => { e.target.style.borderColor = errors.email ? 'var(--red)' : 'rgba(0,229,255,0.2)'; e.target.style.boxShadow = 'none'; }}
          />
          {errors.email && <div style={S.err}>{errors.email}</div>}
        </div>

        <div style={{ marginBottom: '0.75rem' }}>
          <label style={S.label}>PASSWORD</label>
          <input style={S.input(errors.pass)} type="password" placeholder="Enter your password"
            value={pass} onChange={e => setPass(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && doLogin()}
            onFocus={e => { e.target.style.borderColor = 'var(--cyan)'; }}
            onBlur={e  => { e.target.style.borderColor = errors.pass ? 'var(--red)' : 'rgba(0,229,255,0.2)'; }}
          />
          {errors.pass && <div style={S.err}>{errors.pass}</div>}
        </div>

        <div style={{ textAlign: 'right', marginBottom: '1rem' }}>
          <span style={{ color: 'var(--cyan)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}
            onClick={() => setShowForgot(true)}>Forgot Password?</span>
        </div>

        <button style={{ ...S.submit, opacity: loading ? 0.7 : 1 }} onClick={doLogin} disabled={loading}
          onMouseEnter={e => e.target.style.boxShadow = '0 0 25px rgba(0,229,255,0.5)'}
          onMouseLeave={e => e.target.style.boxShadow = 'none'}>
          {loading ? 'LOGGING IN...' : 'LOGIN TO PORTAL'}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '1.2rem 0' }}>
          <span style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
          <span style={{ fontSize: '0.75rem', color: 'var(--text2)' }}>OR</span>
          <span style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
        </div>

        <button style={S.google} onClick={googleLogin}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.35)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.14)'}>
          <svg width="18" height="18" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
          </svg>
          Continue with Google
        </button>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text2)' }}>
          Don't have an account?{' '}
          <span style={{ color: 'var(--cyan)', cursor: 'pointer', fontWeight: 600 }} onClick={() => navigate('/register')}>Register Here</span>
        </div>
        <div style={{ textAlign: 'center', marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--text2)' }}>
          Are you law enforcement?{' '}
          <span style={{ color: 'var(--cyan)', cursor: 'pointer', fontWeight: 600 }} onClick={() => navigate('/admin')}>Admin Login →</span>
        </div>
      </div>

      <ForgotPasswordModal
        isOpen={showForgot} onClose={() => setShowForgot(false)}
        variant="citizen" showToast={showToast}
      />
    </div>
  );
}
