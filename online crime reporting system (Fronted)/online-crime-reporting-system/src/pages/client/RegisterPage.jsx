// src/pages/client/RegisterPage.jsx
import React, { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { citizenRegister } from '../../services/api.js';

const STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal'];

function calcStrength(val) {
  let s = 0;
  if (val.length >= 6) s++; if (val.length >= 10) s++;
  if (/[A-Z]/.test(val)) s++; if (/[0-9]/.test(val)) s++; if (/[^A-Za-z0-9]/.test(val)) s++;
  const lvl = [null,{l:'Weak',c:'var(--red)'},{l:'Fair',c:'var(--orange)'},{l:'Good',c:'var(--yellow)'},{l:'Strong',c:'var(--green)'},{l:'Very Strong',c:'var(--cyan)'}];
  return { pct: s * 20, ...(lvl[Math.min(s,5)] || {l:'',c:''}) };
}

function fmtAadhaar(raw) {
  const d = raw.replace(/\D/g,'').slice(0,12);
  return d.replace(/(\d{4})(?=\d)/g,'$1 ');
}

const baseInput = {
  width:'100%', padding:'11px 14px',
  background:'rgba(0,229,255,0.03)',
  border:'1px solid rgba(0,229,255,0.2)',
  color:'var(--text)', fontFamily:'var(--font-body)', fontSize:'0.95rem',
  outline:'none', transition:'border-color 0.3s',
  clipPath:'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)',
  WebkitAppearance:'none', MozAppearance:'none', appearance:'none',
};
const labelStyle = { display:'block', fontSize:'0.75rem', color:'var(--text2)', letterSpacing:'2px', marginBottom:'6px', fontFamily:'var(--font-mono)' };
const groupStyle  = { marginBottom:'1.2rem' };

export default function RegisterPage() {
  const navigate = useNavigate();
  const { showToast } = useOutletContext();
  const [step, setStep]       = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm]       = useState({ firstName:'', lastName:'', email:'', mobile:'', aadhaar:'', password:'', confirm:'', state:'' });
  const [strength, setStrength] = useState({ pct:0, l:'', c:'' });
  const [errors, setErrors]   = useState({});

  const set = (k,v) => setForm(f => ({...f,[k]:v}));

  function nextStep() {
    const e = {};
    if (!form.firstName.trim())                    e.firstName = 'First name required';
    if (!form.email || !form.email.includes('@'))  e.email     = 'Valid email required';
    if (!form.mobile || form.mobile.replace(/\D/g,'').length < 10) e.mobile = 'Valid 10-digit mobile required';
    setErrors(e);
    if (!Object.keys(e).length) setStep(2);
  }

  async function register() {
    const e = {};
    if (!form.password || form.password.length < 6) e.password = 'Min 6 characters';
    if (form.password !== form.confirm)             e.confirm  = 'Passwords do not match';
    if (!form.state)                                e.state    = 'Select your state';
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      const data = await citizenRegister({
        firstName: form.firstName,
        lastName:  form.lastName,
        email:     form.email,
        mobile:    form.mobile.replace(/\D/g,''),
        password:  form.password,
        aadhaar:   form.aadhaar,
        state:     form.state,
      });
      if (data.success) {
        showToast(`Welcome ${form.firstName}! Registration successful.`, 'success');
        setTimeout(() => navigate('/dashboard'), 900);
      } else {
        showToast(data.message || 'Registration failed', 'error');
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

  const stepStyle = (n) => ({
    flex:1, padding:'0.6rem', textAlign:'center', fontSize:'0.74rem', letterSpacing:'1px', fontFamily:'var(--font-mono)',
    background: step===n ? 'rgba(0,229,255,0.1)' : step>n ? 'rgba(0,230,118,0.08)' : 'rgba(0,229,255,0.02)',
    border: `1px solid ${step===n ? 'var(--cyan)' : step>n ? 'var(--green)' : 'var(--border)'}`,
    color:  step===n ? 'var(--cyan)' : step>n ? 'var(--green)' : 'var(--text2)',
    transition:'all 0.3s',
  });

  return (
    <div style={{ minHeight:'calc(100vh - 64px)', display:'flex', alignItems:'center', justifyContent:'center', padding:'3rem 1rem' }}>
      <div style={{ background:'rgba(4,15,32,0.92)', border:'1px solid var(--border)', padding:'2.5rem', width:'100%', maxWidth:'520px', clipPath:'polygon(0 0,calc(100% - 20px) 0,100% 20px,100% 100%,0 100%)', position:'relative' }}>
        <div style={{ position:'absolute', top:0, left:0, right:0, height:'1px', background:'linear-gradient(90deg,transparent,var(--cyan),transparent)' }} />
        <div style={{ fontFamily:'var(--font-display)', fontSize:'1.5rem', fontWeight:700, color:'var(--cyan)', marginBottom:'0.3rem', letterSpacing:'2px' }}>CITIZEN REGISTRATION</div>
        <div style={{ fontSize:'0.88rem', color:'var(--text2)', marginBottom:'1.5rem' }}>Create your secure portal account</div>

        <div style={{ display:'flex', gap:0, marginBottom:'1.8rem' }}>
          <div style={stepStyle(1)}>PERSONAL INFO</div>
          <div style={stepStyle(2)}>SECURITY SETUP</div>
        </div>

        {step === 1 && (
          <>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
              <div style={groupStyle}>
                <label style={labelStyle}>FIRST NAME *</label>
                <input style={{ ...baseInput, borderColor: errors.firstName ? 'var(--red)' : 'rgba(0,229,255,0.2)' }}
                  placeholder="Enter your first name" value={form.firstName} onChange={e => set('firstName', e.target.value)} />
                {errors.firstName && <div style={{ fontSize:'0.72rem', color:'var(--red)', marginTop:'4px' }}>{errors.firstName}</div>}
              </div>
              <div style={groupStyle}>
                <label style={labelStyle}>LAST NAME</label>
                <input style={baseInput} placeholder="Enter your last name" value={form.lastName} onChange={e => set('lastName', e.target.value)} />
              </div>
            </div>
            <div style={groupStyle}>
              <label style={labelStyle}>EMAIL ADDRESS *</label>
              <input style={{ ...baseInput, borderColor: errors.email ? 'var(--red)' : 'rgba(0,229,255,0.2)' }}
                type="email" placeholder="Enter your email address" value={form.email} onChange={e => set('email', e.target.value)} />
              {errors.email && <div style={{ fontSize:'0.72rem', color:'var(--red)', marginTop:'4px' }}>{errors.email}</div>}
            </div>
            <div style={groupStyle}>
              <label style={labelStyle}>MOBILE NUMBER *</label>
              <input style={{ ...baseInput, borderColor: errors.mobile ? 'var(--red)' : 'rgba(0,229,255,0.2)' }}
                type="tel" placeholder="Enter your mobile number" value={form.mobile} onChange={e => set('mobile', e.target.value)} />
              {errors.mobile && <div style={{ fontSize:'0.72rem', color:'var(--red)', marginTop:'4px' }}>{errors.mobile}</div>}
            </div>
            <div style={groupStyle}>
              <label style={labelStyle}>AADHAAR NUMBER (OPTIONAL)</label>
              <input style={baseInput} placeholder="XXXX XXXX XXXX" maxLength={14}
                value={form.aadhaar} onChange={e => set('aadhaar', fmtAadhaar(e.target.value))} />
              <div style={{ fontSize:'0.7rem', color:'var(--text2)', marginTop:'4px' }}>Encrypted and stored securely.</div>
            </div>
            <button onClick={nextStep} style={{ width:'100%', padding:'13px', background:'var(--cyan)', color:'var(--navy)', fontFamily:'var(--font-display)', fontSize:'0.88rem', fontWeight:700, letterSpacing:'2px', border:'none', cursor:'pointer', clipPath:'polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)' }}>
              NEXT: SECURITY SETUP →
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <div style={groupStyle}>
              <label style={labelStyle}>CREATE PASSWORD *</label>
              <input style={{ ...baseInput, borderColor: errors.password ? 'var(--red)' : 'rgba(0,229,255,0.2)' }}
                type="password" placeholder="Enter a secure password" value={form.password}
                onChange={e => { set('password', e.target.value); setStrength(calcStrength(e.target.value)); }} />
              <div style={{ height:'4px', background:'rgba(255,255,255,0.08)', marginTop:'6px', borderRadius:'2px', overflow:'hidden' }}>
                <div style={{ height:'100%', width:`${strength.pct}%`, background:strength.c, transition:'all 0.4s', borderRadius:'2px' }} />
              </div>
              <div style={{ fontSize:'0.72rem', color:strength.c, marginTop:'4px' }}>
                {form.password ? `Strength: ${strength.l}` : 'Enter a password'}
              </div>
              {errors.password && <div style={{ fontSize:'0.72rem', color:'var(--red)', marginTop:'4px' }}>{errors.password}</div>}
            </div>
            <div style={groupStyle}>
              <label style={labelStyle}>CONFIRM PASSWORD *</label>
              <input style={{ ...baseInput, borderColor: errors.confirm ? 'var(--red)' : 'rgba(0,229,255,0.2)' }}
                type="password" placeholder="Confirm your password" value={form.confirm} onChange={e => set('confirm', e.target.value)} />
              {errors.confirm && <div style={{ fontSize:'0.72rem', color:'var(--red)', marginTop:'4px' }}>{errors.confirm}</div>}
            </div>
            <div style={groupStyle}>
              <label style={labelStyle}>STATE *</label>
              <select style={{ ...baseInput, cursor:'pointer', color:'var(--text)', background:'rgba(0,229,255,0.03)', textShadow:'none', borderColor: errors.state ? 'var(--red)' : 'rgba(0,229,255,0.2)' }}
                value={form.state} onChange={e => set('state', e.target.value)}>
                <option value="">Select Your State</option>
                {STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              {errors.state && <div style={{ fontSize:'0.72rem', color:'var(--red)', marginTop:'4px' }}>{errors.state}</div>}
            </div>
            <div style={{ display:'flex', gap:'1rem', marginTop:'0.5rem' }}>
              <button onClick={() => setStep(1)} style={{ flex:0.4, padding:'13px', background:'transparent', border:'1px solid var(--border)', color:'var(--text2)', fontFamily:'var(--font-body)', fontSize:'0.9rem', cursor:'pointer' }}>← BACK</button>
              <button onClick={register} disabled={loading} style={{ flex:1, padding:'13px', background:'var(--cyan)', color:'var(--navy)', fontFamily:'var(--font-display)', fontSize:'0.88rem', fontWeight:700, letterSpacing:'2px', border:'none', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, clipPath:'polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)' }}>
                {loading ? 'REGISTERING...' : 'REGISTER →'}
              </button>
            </div>
          </>
        )}

        <div style={{ textAlign:'center', marginTop:'1.5rem', fontSize:'0.85rem', color:'var(--text2)' }}>
          Already registered?{' '}
          <span style={{ color:'var(--cyan)', cursor:'pointer', fontWeight:600 }} onClick={() => navigate('/login')}>Sign In Here</span>
        </div>
      </div>
    </div>
  );
}
