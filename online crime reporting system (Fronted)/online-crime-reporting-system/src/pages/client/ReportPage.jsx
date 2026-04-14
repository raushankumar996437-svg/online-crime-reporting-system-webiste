// src/pages/client/ReportPage.jsx
import React, { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { fileComplaint, isLoggedIn } from '../../services/api.js';

const inp = { width:'100%', padding:'11px 14px', background:'rgba(0,229,255,0.03)', border:'1px solid rgba(0,229,255,0.2)', color:'var(--text)', fontFamily:'var(--font-body)', fontSize:'0.95rem', outline:'none', clipPath:'polygon(5px 0,100% 0,100% calc(100% - 5px),calc(100% - 5px) 100%,0 100%,0 5px)', transition:'border-color 0.3s', WebkitAppearance:'none', MozAppearance:'none', appearance:'none' };
const lbl = { display:'block', fontSize:'0.74rem', color:'var(--text2)', letterSpacing:'2px', marginBottom:'6px', fontFamily:'var(--font-mono)' };
const grp = { marginBottom:'1.2rem' };

const CATEGORIES = ['Cybercrime','Vehicle Theft','Financial Fraud','Burglary','Assault / EVE Teasing','Missing Person','Drug Trafficking','Harassment / Stalking','Domestic Violence','Other'];
const URGENCIES  = [
  { val:'low',  label:'🟢 LOW — Not Urgent',         color:'var(--green)'  },
  { val:'med',  label:'🟡 MEDIUM — Needs Attention',  color:'var(--yellow)' },
  { val:'high', label:'🔴 HIGH — Emergency',          color:'var(--red)'    },
];

function ProgressStep({ num, label, state }) {
  const bg    = state==='active' ? 'rgba(0,229,255,0.1)' : state==='done' ? 'rgba(0,230,118,0.08)' : 'rgba(0,229,255,0.02)';
  const border= state==='active' ? 'var(--cyan)'          : state==='done' ? 'var(--green)'          : 'var(--border)';
  const color = state==='active' ? 'var(--cyan)'          : state==='done' ? 'var(--green)'          : 'var(--text2)';
  return (
    <div style={{ flex:1, padding:'0.75rem', textAlign:'center', background:bg, border:`1px solid ${border}`, fontSize:'0.78rem', letterSpacing:'1px', color, transition:'all 0.3s' }}>
      <span style={{ display:'block', fontFamily:'var(--font-display)', fontWeight:700, fontSize:'1.15rem' }}>{state==='done'?'✓':`0${num}`}</span>
      {label}
    </div>
  );
}

export default function ReportPage() {
  const navigate   = useNavigate();
  const { showToast } = useOutletContext();
  const loggedIn = isLoggedIn('citizen');
  const [step,     setStep]     = useState(1);
  const [urgency,  setUrgency]  = useState('');
  const [anon,     setAnon]     = useState(false);
  const [files,    setFiles]    = useState([]);
  const [caseId,   setCaseId]   = useState('');
  const [loading,  setLoading]  = useState(false);
  const [form, setForm] = useState({ cat:'', date:'', address:'', city:'', state:'', desc:'', name:'', phone:'', email:'', rel:'I am the victim', suspect:'', notes:'' });

  const set = (k,v) => setForm(f => ({...f,[k]:v}));

  function next1() {
    if (!form.cat || !form.address || !urgency) { showToast('Please fill all required fields', 'error'); return; }
    setStep(2);
  }
  function next2() {
    if (!anon && (!form.name || !form.phone)) { showToast('Please fill your contact details', 'error'); return; }
    setStep(3);
  }

  async function submit() {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('category',    form.cat);
      formData.append('incidentDate', form.date || new Date().toISOString());
      formData.append('description', form.desc);
      formData.append('urgency',     urgency);
      formData.append('isAnonymous', anon);
      formData.append('location[address]', form.address);
      formData.append('location[city]',    form.city);
      formData.append('location[state]',   form.state);
      if (!anon) {
        formData.append('reporterName',     form.name);
        formData.append('reporterPhone',    form.phone);
        formData.append('reporterEmail',    form.email);
        formData.append('reporterRelation', form.rel);
      }
      if (form.suspect) formData.append('suspectDescription', form.suspect);
      if (form.notes)   formData.append('additionalNotes',    form.notes);
      files.forEach(f  => formData.append('evidence', f));

      if (!loggedIn) {
        showToast('Please login first to file a complaint.', 'error');
        navigate('/login');
        return;
      }

      const data = await fileComplaint(formData);

      if (data.success) {
        setCaseId(data.data.caseId);
        setStep(4);
        showToast('Complaint filed successfully!', 'success');
      } else {
        showToast(data.message || 'Failed to file complaint', 'error');
      }
    } catch (err) {
      console.error('Complaint submission error:', err);
      const errorMsg = err.message || 'Server error. Please try again.';
      showToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  }

  const stepState = (n) => n===step ? 'active' : n<step ? 'done' : 'idle';

  if (!loggedIn) {
    return (
      <div style={{ padding:'4rem 1rem', maxWidth:'720px', margin:'0 auto', textAlign:'center' }}>
        <div style={{ fontFamily:'var(--font-display)', fontSize:'1.9rem', fontWeight:800, color:'var(--cyan)', letterSpacing:'2px', marginBottom:'0.75rem' }}>🚨 PLEASE LOGIN TO FILE A COMPLAINT</div>
        <div style={{ fontSize:'0.95rem', color:'var(--text2)', marginBottom:'1.5rem' }}>Only registered citizens can create complaints, download FIR documents and view assigned officer contact details.</div>
        <div style={{ display:'flex', justifyContent:'center', flexWrap:'wrap', gap:'1rem' }}>
          <button onClick={() => navigate('/login')} style={{ padding:'14px 30px', background:'var(--cyan)', color:'var(--navy)', border:'none', fontWeight:700, cursor:'pointer', letterSpacing:'1px' }}>LOGIN</button>
          <button onClick={() => navigate('/register')} style={{ padding:'14px 30px', background:'transparent', color:'var(--text)', border:'1px solid var(--border)', fontWeight:700, cursor:'pointer', letterSpacing:'1px' }}>REGISTER</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding:'2rem 1rem 3rem', maxWidth:'820px', margin:'0 auto' }}>
      <div style={{ textAlign:'center', marginBottom:'2.5rem' }}>
        <div style={{ fontFamily:'var(--font-display)', fontSize:'1.9rem', fontWeight:800, color:'var(--cyan)', letterSpacing:'2px' }}>🚨 FILE A COMPLAINT</div>
        <div style={{ fontSize:'0.88rem', color:'var(--text2)', marginTop:'0.3rem' }}>All information is confidential and secured with AES-256 encryption</div>
      </div>

      {step < 4 && (
        <div style={{ display:'flex', gap:0, marginBottom:'2rem' }}>
          <ProgressStep num={1} label="INCIDENT DETAILS" state={stepState(1)} />
          <ProgressStep num={2} label="PERSONAL INFO"    state={stepState(2)} />
          <ProgressStep num={3} label="EVIDENCE"         state={stepState(3)} />
        </div>
      )}

      <div style={{ background:'var(--card)', border:'1px solid var(--border)', padding:'2rem' }}>

        {/* STEP 1 */}
        {step===1 && (
          <>
            <div style={{ fontFamily:'var(--font-display)', fontSize:'0.95rem', color:'var(--cyan)', letterSpacing:'2px', marginBottom:'1.5rem', paddingBottom:'0.75rem', borderBottom:'1px solid var(--border)' }}>📋 INCIDENT INFORMATION</div>
            <div style={grp}>
              <label style={lbl}>CRIME CATEGORY *</label>
              <select style={{ ...inp, cursor:'pointer', color:'var(--text)', background:'rgba(0,229,255,0.03)', textShadow:'none' }} value={form.cat} onChange={e => set('cat', e.target.value)}>
                <option value="">Select Category</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div style={grp}>
              <label style={lbl}>DATE & TIME OF INCIDENT *</label>
              <input style={inp} type="datetime-local" value={form.date} onChange={e => set('date', e.target.value)} />
            </div>
            <div style={grp}>
              <label style={lbl}>FULL ADDRESS *</label>
              <input style={inp} placeholder="House no., Street, Area" value={form.address} onChange={e => set('address', e.target.value)} />
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
              <div style={grp}>
                <label style={lbl}>CITY</label>
                <input style={inp} placeholder="Delhi" value={form.city} onChange={e => set('city', e.target.value)} />
              </div>
              <div style={grp}>
                <label style={lbl}>STATE</label>
                <input style={inp} placeholder="Delhi" value={form.state} onChange={e => set('state', e.target.value)} />
              </div>
            </div>
            <div style={grp}>
              <label style={lbl}>INCIDENT DESCRIPTION *</label>
              <textarea style={{ ...inp, resize:'vertical', minHeight:'110px' }}
                placeholder="Describe what happened in detail..." value={form.desc} onChange={e => set('desc', e.target.value)} />
            </div>
            <div style={grp}>
              <label style={lbl}>URGENCY LEVEL *</label>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'0.75rem' }}>
                {URGENCIES.map(u => (
                  <button key={u.val} onClick={() => setUrgency(u.val)} style={{ padding:'0.75rem', border:`1px solid ${urgency===u.val ? u.color : 'var(--border)'}`, background: urgency===u.val ? `${u.color}15` : 'transparent', color: urgency===u.val ? u.color : 'var(--text)', cursor:'pointer', fontFamily:'var(--font-body)', fontSize:'0.85rem', fontWeight:600, transition:'all 0.3s' }}>{u.label}</button>
                ))}
              </div>
            </div>
            <div style={{ display:'flex', justifyContent:'flex-end', marginTop:'1.5rem', paddingTop:'1.5rem', borderTop:'1px solid var(--border)' }}>
              <button onClick={next1} style={{ padding:'10px 28px', background:'var(--cyan)', color:'var(--navy)', fontFamily:'var(--font-body)', fontSize:'0.9rem', fontWeight:700, border:'none', cursor:'pointer', letterSpacing:'1px', clipPath:'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)' }}>NEXT →</button>
            </div>
          </>
        )}

        {/* STEP 2 */}
        {step===2 && (
          <>
            <div style={{ fontFamily:'var(--font-display)', fontSize:'0.95rem', color:'var(--cyan)', letterSpacing:'2px', marginBottom:'1.5rem', paddingBottom:'0.75rem', borderBottom:'1px solid var(--border)' }}>👤 REPORTER INFORMATION</div>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'1rem', background:'rgba(0,229,255,0.03)', border:'1px solid var(--border)', marginBottom:'1rem' }}>
              <div>
                <div style={{ fontWeight:600, fontSize:'0.95rem' }}>File Anonymously</div>
                <div style={{ fontSize:'0.78rem', color:'var(--text2)', marginTop:'2px' }}>Your identity will be hidden from public records.</div>
              </div>
              <div onClick={() => setAnon(!anon)} style={{ width:'50px', height:'26px', background: anon ? 'rgba(0,229,255,0.25)' : 'rgba(255,255,255,0.08)', borderRadius:'13px', position:'relative', cursor:'pointer', border:`1px solid ${anon ? 'var(--cyan)' : 'var(--border)'}`, transition:'all 0.3s', flexShrink:0 }}>
                <div style={{ position:'absolute', top:'3px', left: anon ? '25px' : '3px', width:'18px', height:'18px', background: anon ? 'var(--cyan)' : '#fff', borderRadius:'50%', transition:'all 0.3s' }} />
              </div>
            </div>
            {!anon && (
              <>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                  <div style={grp}><label style={lbl}>FULL NAME *</label><input style={inp} placeholder="Your full name" value={form.name} onChange={e => set('name', e.target.value)} /></div>
                  <div style={grp}><label style={lbl}>MOBILE *</label><input style={inp} type="tel" placeholder="9876543210" value={form.phone} onChange={e => set('phone', e.target.value)} /></div>
                </div>
                <div style={grp}><label style={lbl}>EMAIL ADDRESS</label><input style={inp} type="email" placeholder="your@email.com" value={form.email} onChange={e => set('email', e.target.value)} /></div>
                <div style={grp}>
                  <label style={lbl}>RELATIONSHIP TO INCIDENT</label>
                  <select style={{ ...inp, cursor:'pointer' }} value={form.rel} onChange={e => set('rel', e.target.value)}>
                    <option>I am the victim</option><option>Witness</option><option>Reporting on behalf of victim</option><option>Informant</option>
                  </select>
                </div>
              </>
            )}
            <div style={{ display:'flex', justifyContent:'space-between', marginTop:'1.5rem', paddingTop:'1.5rem', borderTop:'1px solid var(--border)' }}>
              <button onClick={() => setStep(1)} style={{ padding:'10px 24px', background:'transparent', border:'1px solid var(--border)', color:'var(--text2)', fontFamily:'var(--font-body)', fontSize:'0.9rem', cursor:'pointer' }}>← BACK</button>
              <button onClick={next2} style={{ padding:'10px 28px', background:'var(--cyan)', color:'var(--navy)', fontFamily:'var(--font-body)', fontSize:'0.9rem', fontWeight:700, border:'none', cursor:'pointer', letterSpacing:'1px', clipPath:'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)' }}>NEXT →</button>
            </div>
          </>
        )}

        {/* STEP 3 */}
        {step===3 && (
          <>
            <div style={{ fontFamily:'var(--font-display)', fontSize:'0.95rem', color:'var(--cyan)', letterSpacing:'2px', marginBottom:'1.5rem', paddingBottom:'0.75rem', borderBottom:'1px solid var(--border)' }}>📎 EVIDENCE UPLOAD</div>
            <div onClick={() => document.getElementById('fileInput').click()}
              style={{ border:'2px dashed rgba(0,229,255,0.25)', padding:'2rem', textAlign:'center', cursor:'pointer', background:'rgba(0,229,255,0.02)', transition:'all 0.3s', marginBottom:'1rem' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor='var(--cyan)'; e.currentTarget.style.background='rgba(0,229,255,0.04)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(0,229,255,0.25)'; e.currentTarget.style.background='rgba(0,229,255,0.02)'; }}>
              <input type="file" id="fileInput" multiple accept="image/*,video/*,.pdf" style={{ display:'none' }}
                onChange={e => setFiles(Array.from(e.target.files))} />
              <span style={{ fontSize:'2.5rem', display:'block', marginBottom:'0.75rem', opacity:0.5 }}>📁</span>
              <p style={{ fontWeight:600, marginBottom:'0.3rem' }}>Click to Upload Evidence</p>
              <p style={{ fontSize:'0.8rem', color:'var(--text2)' }}>Images, Videos, PDF — Max 50MB each</p>
            </div>
            {files.length > 0 && (
              <div style={{ marginBottom:'1rem' }}>
                {files.map((f,i) => (
                  <div key={i} style={{ display:'flex', alignItems:'center', gap:'0.75rem', padding:'0.6rem', background:'rgba(0,229,255,0.03)', border:'1px solid var(--border)', marginBottom:'0.5rem' }}>
                    <span>📄</span>
                    <span style={{ flex:1, fontSize:'0.85rem' }}>{f.name}</span>
                    <span style={{ fontSize:'0.75rem', color:'var(--text2)' }}>{(f.size/1024).toFixed(1)} KB</span>
                    <span style={{ cursor:'pointer', color:'var(--red)' }} onClick={() => setFiles(files.filter((_,j) => j!==i))}>✕</span>
                  </div>
                ))}
              </div>
            )}
            <div style={grp}>
              <label style={lbl}>SUSPECT DESCRIPTION (IF KNOWN)</label>
              <textarea style={{ ...inp, resize:'vertical', minHeight:'80px' }} placeholder="Physical description, vehicle, name..." value={form.suspect} onChange={e => set('suspect', e.target.value)} />
            </div>
            <div style={grp}>
              <label style={lbl}>ADDITIONAL NOTES</label>
              <textarea style={{ ...inp, resize:'vertical', minHeight:'70px' }} placeholder="Any other information..." value={form.notes} onChange={e => set('notes', e.target.value)} />
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', marginTop:'1.5rem', paddingTop:'1.5rem', borderTop:'1px solid var(--border)' }}>
              <button onClick={() => setStep(2)} style={{ padding:'10px 24px', background:'transparent', border:'1px solid var(--border)', color:'var(--text2)', fontFamily:'var(--font-body)', fontSize:'0.9rem', cursor:'pointer' }}>← BACK</button>
              <button onClick={submit} disabled={loading} style={{ padding:'12px 28px', background: loading ? 'rgba(255,23,68,0.5)' : 'var(--red)', color:'#fff', fontFamily:'var(--font-body)', fontSize:'0.9rem', fontWeight:700, border:'none', cursor: loading ? 'not-allowed' : 'pointer', letterSpacing:'1px' }}>
                {loading ? '⏳ SUBMITTING...' : '🚨 SUBMIT COMPLAINT'}
              </button>
            </div>
          </>
        )}

        {/* STEP 4 — SUCCESS */}
        {step===4 && (
          <div style={{ textAlign:'center', padding:'2rem' }}>
            <span style={{ fontSize:'4rem', display:'block', marginBottom:'1rem' }}>✅</span>
            <div style={{ fontFamily:'var(--font-display)', fontSize:'1.5rem', color:'var(--green)', marginBottom:'0.5rem' }}>COMPLAINT SUBMITTED!</div>
            <p style={{ color:'var(--text2)', marginBottom:'0.5rem' }}>Your complaint has been registered. Use the Case ID below to track your case status.</p>
            <div style={{ fontFamily:'var(--font-mono)', fontSize:'1.8rem', color:'var(--cyan)', background:'rgba(0,229,255,0.08)', border:'1px solid rgba(0,229,255,0.3)', padding:'0.75rem 2rem', display:'inline-block', margin:'1rem 0', letterSpacing:'3px' }}>{caseId}</div>
            <p style={{ fontSize:'0.8rem', color:'var(--text2)', marginBottom:'1.5rem' }}>Save this Case ID. You can use it to track your complaint anytime.</p>
            <div style={{ display:'flex', gap:'1rem', justifyContent:'center', flexWrap:'wrap' }}>
              <button onClick={() => navigate(`/track?id=${caseId}`)} style={{ padding:'12px 28px', background:'var(--cyan)', color:'var(--navy)', fontFamily:'var(--font-display)', fontSize:'0.8rem', fontWeight:700, border:'none', cursor:'pointer', letterSpacing:'2px', clipPath:'polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)' }}>🔍 TRACK THIS CASE</button>
              <button onClick={() => navigate('/dashboard')} style={{ padding:'12px 28px', background:'transparent', color:'var(--text)', fontFamily:'var(--font-display)', fontSize:'0.8rem', fontWeight:700, border:'1px solid rgba(255,255,255,0.2)', cursor:'pointer', letterSpacing:'2px', clipPath:'polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)' }}>📊 MY DASHBOARD</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
