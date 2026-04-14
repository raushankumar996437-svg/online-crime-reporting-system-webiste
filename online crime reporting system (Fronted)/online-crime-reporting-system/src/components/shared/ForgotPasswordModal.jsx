// src/components/shared/ForgotPasswordModal.jsx
import React, { useState, useRef } from 'react';

const S = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(2,11,24,0.96)',
    zIndex: 500, display: 'flex', alignItems: 'center', justifyContent: 'center',
    backdropFilter: 'blur(12px)',
  },
  card: {
    background: 'rgba(4,15,35,0.99)',
    border: '1px solid rgba(0,229,255,0.2)',
    padding: '2.5rem', width: '100%', maxWidth: '430px',
    clipPath: 'polygon(0 0,calc(100% - 22px) 0,100% 22px,100% 100%,0 100%)',
    position: 'relative',
  },
  title: {
    fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--cyan)',
    marginBottom: '0.4rem', letterSpacing: '2px',
  },
  sub: { color: 'var(--text2)', fontSize: '0.85rem', marginBottom: '1.5rem', lineHeight: 1.6 },
  closeBtn: {
    position: 'absolute', top: '1rem', right: '1rem',
    background: 'none', border: 'none', color: 'var(--text2)',
    fontSize: '1.2rem', cursor: 'pointer',
  },
  label: {
    display: 'block', fontSize: '0.75rem', color: 'var(--text2)',
    letterSpacing: '2px', marginBottom: '6px', fontFamily: 'var(--font-mono)',
  },
  input: {
    width: '100%', padding: '11px 14px',
    background: 'rgba(0,229,255,0.03)',
    border: '1px solid rgba(0,229,255,0.2)',
    color: 'var(--text)', fontFamily: 'var(--font-body)', fontSize: '0.95rem',
    outline: 'none', marginBottom: '1.2rem',
    clipPath: 'polygon(5px 0,100% 0,100% calc(100% - 5px),calc(100% - 5px) 100%,0 100%,0 5px)',
  },
  submit: {
    width: '100%', padding: '13px',
    background: 'linear-gradient(135deg,var(--blue),var(--cyan))',
    color: 'var(--navy)', fontFamily: 'var(--font-display)',
    fontSize: '0.85rem', fontWeight: 700, letterSpacing: '2px',
    border: 'none', cursor: 'pointer',
    clipPath: 'polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)',
  },
  otpRow: { display: 'flex', gap: '0.75rem', justifyContent: 'center', margin: '1.5rem 0' },
  otpBox: {
    width: '48px', height: '52px', textAlign: 'center', fontSize: '1.4rem',
    fontFamily: 'var(--font-display)', fontWeight: 700,
    background: 'rgba(0,229,255,0.05)', border: '1px solid rgba(0,229,255,0.3)',
    color: 'var(--cyan)', outline: 'none',
    clipPath: 'polygon(5px 0,100% 0,100% calc(100% - 5px),calc(100% - 5px) 100%,0 100%,0 5px)',
  },
  successScreen: { textAlign: 'center', padding: '1.5rem 0' },
};

export default function ForgotPasswordModal({ isOpen, onClose, variant = 'citizen', showToast }) {
  const [step, setStep]   = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp]     = useState(['', '', '', '', '', '']);
  const [newPass, setNewPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [strength, setStrength] = useState({ pct: 0, label: '', color: '' });
  const otpRefs = useRef([]);

  const DEMO_OTP = variant === 'admin' ? '654321' : '123456';

  function calcStrength(val) {
    let s = 0;
    if (val.length >= 6)  s++;
    if (val.length >= 10) s++;
    if (/[A-Z]/.test(val)) s++;
    if (/[0-9]/.test(val)) s++;
    if (/[^A-Za-z0-9]/.test(val)) s++;
    const levels = [
      { label: '', color: '' },
      { label: 'Weak',       color: 'var(--red)' },
      { label: 'Fair',       color: 'var(--orange)' },
      { label: 'Good',       color: 'var(--yellow)' },
      { label: 'Strong',     color: 'var(--green)' },
      { label: 'Very Strong',color: 'var(--cyan)' },
    ];
    setStrength({ pct: s * 20, ...levels[Math.min(s, 5)] });
    setNewPass(val);
  }

  function handleOtpChange(val, idx) {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp]; next[idx] = val; setOtp(next);
    if (val && idx < 5) otpRefs.current[idx + 1]?.focus();
  }

  function sendOTP() {
    if (!email) { showToast('Enter email / Badge ID', 'error'); return; }
    showToast(`OTP sent! Demo OTP: ${DEMO_OTP}`, 'info');
    setStep(2);
  }
  function verifyOTP() {
    if (otp.join('') === DEMO_OTP) { showToast('OTP Verified!', 'success'); setStep(3); }
    else showToast(`Invalid OTP. Use ${DEMO_OTP} for demo.`, 'error');
  }
  function resetPass() {
    if (newPass.length < 6) { showToast('Password too short', 'error'); return; }
    if (newPass !== confirm) { showToast('Passwords do not match', 'error'); return; }
    showToast('Password reset successfully!', 'success');
    setStep(4);
  }
  function handleClose() {
    setStep(1); setEmail(''); setOtp(['','','','','','']);
    setNewPass(''); setConfirm(''); onClose();
  }

  if (!isOpen) return null;

  return (
    <div style={S.overlay} onClick={e => e.target === e.currentTarget && handleClose()}>
      <div style={S.card}>
        <button style={S.closeBtn} onClick={handleClose}>✕</button>

        {step === 1 && (
          <>
            <div style={S.title}>FORGOT PASSWORD</div>
            <div style={S.sub}>
              {variant === 'admin'
                ? 'Enter your Badge ID or registered official email address.'
                : 'Enter your registered email address. We\'ll send you an OTP.'}
            </div>
            <label style={S.label}>{variant === 'admin' ? 'BADGE ID OR EMAIL' : 'EMAIL ADDRESS'}</label>
            <input
              style={S.input} type="text"
              placeholder={variant === 'admin' ? 'DL-4782 or officer@police.gov.in' : 'citizen@example.com'}
              value={email} onChange={e => setEmail(e.target.value)}
            />
            <button style={S.submit} onClick={sendOTP}>SEND OTP</button>
          </>
        )}

        {step === 2 && (
          <>
            <div style={S.title}>VERIFY OTP</div>
            <div style={S.sub}>
              Enter the 6-digit OTP sent to your registered {variant === 'admin' ? 'official ' : ''}email.
            </div>
            <p style={{ color: 'var(--cyan)', fontFamily: 'var(--font-mono)', fontSize: '0.82rem', marginBottom: '0.5rem' }}>
              Demo OTP: <strong>{DEMO_OTP}</strong>
            </p>
            <div style={S.otpRow}>
              {otp.map((v, i) => (
                <input
                  key={i}
                  ref={el => otpRefs.current[i] = el}
                  style={S.otpBox} maxLength={1} value={v}
                  onChange={e => handleOtpChange(e.target.value, i)}
                  onKeyDown={e => e.key === 'Backspace' && !v && i > 0 && otpRefs.current[i - 1]?.focus()}
                />
              ))}
            </div>
            <button style={S.submit} onClick={verifyOTP}>VERIFY OTP</button>
            <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text2)' }}>
              Didn't receive?{' '}
              <span style={{ color: 'var(--cyan)', cursor: 'pointer' }}
                onClick={() => showToast('OTP resent!', 'info')}>Resend</span>
            </p>
          </>
        )}

        {step === 3 && (
          <>
            <div style={S.title}>NEW PASSWORD</div>
            <div style={S.sub}>Set a strong new password for your account.</div>
            <label style={S.label}>NEW PASSWORD</label>
            <input style={S.input} type="password" placeholder="••••••••"
              value={newPass} onChange={e => calcStrength(e.target.value)} />
            <div style={{ height: '4px', background: 'rgba(255,255,255,0.08)', marginTop: '-1rem', marginBottom: '4px', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${strength.pct}%`, background: strength.color, transition: 'all 0.4s', borderRadius: '2px' }} />
            </div>
            <p style={{ fontSize: '0.72rem', color: strength.color, marginBottom: '1rem' }}>
              {newPass ? `Strength: ${strength.label}` : 'Enter a password'}
            </p>
            <label style={S.label}>CONFIRM PASSWORD</label>
            <input style={S.input} type="password" placeholder="••••••••"
              value={confirm} onChange={e => setConfirm(e.target.value)} />
            <button style={S.submit} onClick={resetPass}>RESET PASSWORD</button>
          </>
        )}

        {step === 4 && (
          <div style={S.successScreen}>
            <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🔐</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', color: 'var(--green)', marginBottom: '0.5rem' }}>
              PASSWORD RESET!
            </div>
            <p style={{ color: 'var(--text2)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
              Your password has been updated successfully. Please login with your new credentials.
            </p>
            <button style={S.submit} onClick={handleClose}>BACK TO LOGIN</button>
          </div>
        )}
      </div>
    </div>
  );
}
