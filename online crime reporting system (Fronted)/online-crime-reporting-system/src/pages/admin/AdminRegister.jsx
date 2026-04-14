// src/pages/admin/AdminRegister.jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useToast } from '../../hooks/useToast.js';
import { Toast } from '../../components/shared/Toast.jsx';
import { officerRegister } from '../../services/api.js';

const RANKS = [
  'Constable', 'Head Constable', 'ASI', 'SI',
  'Inspector', 'DSP', 'SP', 'SSP'
];

const DEPTS = [
  'Cyber Crime Cell',
  'Homicide Division',
  'Narcotics Bureau',
  'Traffic Police',
  'Special Branch',
  'General'
];

const inp = (focus) => ({
  width: '100%',
  padding: '11px 14px',
  background: 'rgba(0,102,255,0.04)',
  border: `1px solid ${focus ? 'var(--cyan)' : 'rgba(0,229,255,0.15)'}`,
  color: 'var(--text)',
  fontFamily: 'var(--font-body)',
  fontSize: '0.95rem',
  outline: 'none',
  transition: 'border-color 0.3s',
  clipPath: 'polygon(5px 0,100% 0,100% calc(100% - 5px),calc(100% - 5px) 100%,0 100%,0 5px)',
  WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none',
  boxSizing: 'border-box',
});

const lbl = {
  display: 'block',
  fontSize: '0.74rem',
  color: 'var(--text2)',
  letterSpacing: '2px',
  marginBottom: '6px',
  fontFamily: 'var(--font-mono)'
};

const errStyle = { fontSize: '0.72rem', color: '#ff4d4d', marginTop: '4px' };

function Field({ label, error, children }) {
  return (
    <div style={{ marginBottom: '1.2rem' }}>
      <label style={lbl}>{label}</label>
      {children}
      {error && <div style={errStyle}>{error}</div>}
    </div>
  );
}

export default function AdminRegister() {
  const navigate = useNavigate();
  const { toast, showToast, dismissToast } = useToast();

  const [form, setForm] = useState({
    name: '', email: '', badgeId: '',
    password: '', confirmPassword: '',
    rank: '', department: '',
    station: '', mobile: ''
  });
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [focus, setFocus]     = useState('');

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  function validate() {
    const e = {};
    if (!form.name.trim())        e.name        = 'Full name is required';
    if (!form.email.trim())       e.email       = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.badgeId.trim())     e.badgeId     = 'Badge ID is required';
    if (!form.password)           e.password    = 'Password is required';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    if (!form.rank)               e.rank        = 'Please select a rank';
    if (!form.department)         e.department  = 'Please select a department';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        name:       form.name.trim(),
        email:      form.email.trim(),
        badgeId:    form.badgeId.trim(),
        password:   form.password,
        rank:       form.rank,
        department: form.department,
        station:    form.station.trim(),
        mobile:     form.mobile.trim(),
        role:       'officer'   // backend assigns 'admin' automatically if first officer
      };

      const data = await officerRegister(payload);

      if (data.success) {
        // Save token so they are logged in immediately after registration
        localStorage.setItem('officer_token', data.token);
        localStorage.setItem('officer_user', JSON.stringify(data.user));
        showToast(
          `Registration successful! Welcome, ${data.user.name}. Role: ${data.user.role.toUpperCase()}`,
          'success'
        );
        setTimeout(() => navigate('/admin/portal/overview'), 1200);
      } else {
        showToast(data.message || 'Registration failed. Please try again.', 'error');
      }
    } catch (err) {
      showToast(err.message || 'Server error. Make sure backend is running.', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--navy)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem' }}>

      {toast && (
        <Toast message={toast.message} type={toast.type} onDismiss={dismissToast} />
      )}

      <div style={{
        background: 'rgba(4,15,35,0.97)',
        border: '1px solid rgba(0,229,255,0.2)',
        padding: '2.5rem',
        width: '100%',
        maxWidth: '520px',
        position: 'relative',
        clipPath: 'polygon(0 0,calc(100% - 25px) 0,100% 25px,100% 100%,0 100%)',
      }}>
        {/* Top accent bar */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,transparent,var(--blue),var(--cyan),transparent)' }} />

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', padding: '1rem', background: 'rgba(0,102,255,0.07)', border: '1px solid rgba(0,102,255,0.2)' }}>
          <div style={{ fontSize: '2rem', flexShrink: 0 }}>🛡️</div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 800, color: 'var(--cyan)', letterSpacing: '2px' }}>
              OFFICER REGISTRATION
            </div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text2)', letterSpacing: '2px', marginTop: '2px' }}>
              SURAKSHA LAW ENFORCEMENT PORTAL
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--cyan)', background: 'rgba(0,229,255,0.07)', padding: '2px 8px', border: '1px solid rgba(0,229,255,0.15)', marginTop: '5px', display: 'inline-block' }}>
              FIRST REGISTERED OFFICER BECOMES ADMIN
            </div>
          </div>
        </div>

        {/* Form — 2-column grid for compact layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>

          {/* Full Name — spans full width */}
          <div style={{ gridColumn: '1 / -1' }}>
            <Field label="FULL NAME" error={errors.name}>
              <input style={inp(focus === 'name')} placeholder="Enter full name"
                value={form.name} onChange={set('name')}
                onFocus={() => setFocus('name')} onBlur={() => setFocus('')} />
            </Field>
          </div>

          {/* Email — spans full width */}
          <div style={{ gridColumn: '1 / -1' }}>
            <Field label="EMAIL ADDRESS" error={errors.email}>
              <input style={inp(focus === 'email')} placeholder="officer@police.gov.in" type="email"
                value={form.email} onChange={set('email')}
                onFocus={() => setFocus('email')} onBlur={() => setFocus('')} />
            </Field>
          </div>

          {/* Badge ID */}
          <Field label="BADGE ID" error={errors.badgeId}>
            <input style={inp(focus === 'badgeId')} placeholder="e.g. ADM-001"
              value={form.badgeId} onChange={set('badgeId')}
              onFocus={() => setFocus('badgeId')} onBlur={() => setFocus('')} />
          </Field>

          {/* Mobile */}
          <Field label="MOBILE (optional)" error={errors.mobile}>
            <input style={inp(focus === 'mobile')} placeholder="10-digit mobile"
              value={form.mobile} onChange={set('mobile')}
              onFocus={() => setFocus('mobile')} onBlur={() => setFocus('')} />
          </Field>

          {/* Rank */}
          <Field label="RANK" error={errors.rank}>
            <select style={{ ...inp(focus === 'rank'), cursor: 'pointer', color: form.rank ? 'var(--text)' : 'var(--text2)' }}
              value={form.rank} onChange={set('rank')}
              onFocus={() => setFocus('rank')} onBlur={() => setFocus('')}>
              <option value="">Select Rank</option>
              {RANKS.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </Field>

          {/* Department */}
          <Field label="DEPARTMENT" error={errors.department}>
            <select style={{ ...inp(focus === 'dept'), cursor: 'pointer', color: form.department ? 'var(--text)' : 'var(--text2)' }}
              value={form.department} onChange={set('department')}
              onFocus={() => setFocus('dept')} onBlur={() => setFocus('')}>
              <option value="">Select Department</option>
              {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </Field>

          {/* Station — spans full width */}
          <div style={{ gridColumn: '1 / -1' }}>
            <Field label="STATION (optional)" error={errors.station}>
              <input style={inp(focus === 'station')} placeholder="Police station name"
                value={form.station} onChange={set('station')}
                onFocus={() => setFocus('station')} onBlur={() => setFocus('')} />
            </Field>
          </div>

          {/* Password */}
          <Field label="PASSWORD" error={errors.password}>
            <input style={inp(focus === 'password')} type="password" placeholder="Min 6 characters"
              value={form.password} onChange={set('password')}
              onFocus={() => setFocus('password')} onBlur={() => setFocus('')} />
          </Field>

          {/* Confirm Password */}
          <Field label="CONFIRM PASSWORD" error={errors.confirmPassword}>
            <input style={inp(focus === 'confirm')} type="password" placeholder="Repeat password"
              value={form.confirmPassword} onChange={set('confirmPassword')}
              onFocus={() => setFocus('confirm')} onBlur={() => setFocus('')} />
          </Field>
        </div>

        {/* Info note */}
        <div style={{ background: 'rgba(0,229,255,0.05)', border: '1px solid rgba(0,229,255,0.15)', padding: '0.75rem 1rem', marginBottom: '1.5rem', fontSize: '0.78rem', color: 'var(--text2)', lineHeight: 1.5 }}>
          ℹ️ <strong style={{ color: 'var(--cyan)' }}>Note:</strong> Agar yeh system ka <strong>pehla officer account</strong> hai, toh aapko automatically <strong style={{ color: '#00e5ff' }}>ADMIN</strong> role milega. Baaki sab officers ka role <strong>OFFICER</strong> hoga.
        </div>

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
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
          {loading ? '⏳ REGISTERING...' : '🛡️ REGISTER OFFICER'}
        </button>

        {/* Back to login */}
        <div style={{ textAlign: 'center', marginTop: '1.2rem', fontSize: '0.82rem', color: 'var(--text2)' }}>
          Already have an account?{' '}
          <Link to="/admin" style={{ color: 'var(--cyan)', textDecoration: 'none', fontWeight: 600 }}>
            Login here
          </Link>
        </div>
      </div>
    </div>
  );
}
