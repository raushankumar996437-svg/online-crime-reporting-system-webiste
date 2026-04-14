// src/pages/client/TrackPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useOutletContext, useLocation } from 'react-router-dom';
import { trackComplaint, isLoggedIn } from '../../services/api.js';

export default function TrackPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useOutletContext();
  const loggedIn = isLoggedIn('citizen');
  const [query,    setQuery]    = useState('');
  const [result,   setResult]   = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [loading,  setLoading]  = useState(false);

  // Auto-search if coming from dashboard with ?id=
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    if (id) { setQuery(id); searchCase(id); }
  }, []);

  async function searchCase(caseId) {
    const q = (caseId || query).trim().toUpperCase();
    if (!q) return;
    setResult(null); setNotFound(false); setLoading(true);
    try {
      const data = await trackComplaint(q);
      if (data.success) setResult(data.data);
      else              setNotFound(true);
    } catch (err) {
      showToast('Error fetching case. Try again.', 'error');
    } finally {
      setLoading(false);
    }
  }

  const statusColor = { INVESTIGATING:'#FFA500', RESOLVED:'var(--green)', OPEN:'#66BBFF', 'UNDER REVIEW':'#66BBFF', CLOSED:'var(--green)', REJECTED:'var(--red)' };
  const downloadUrl = result ? (result.firUrl || result.caseFileUrl || result.documentUrl || result.firDocument || result.caseDocument || result.document?.url) : null;

  return (
    <div style={{ padding:'2rem 1rem 3rem', maxWidth:'720px', margin:'0 auto' }}>
      <div style={{ textAlign:'center', marginBottom:'2.5rem' }}>
        <div style={{ fontFamily:'var(--font-display)', fontSize:'1.9rem', fontWeight:800, color:'var(--cyan)', letterSpacing:'2px' }}>🔍 TRACK YOUR CASE</div>
        <div style={{ fontSize:'0.88rem', color:'var(--text2)', marginTop:'0.3rem' }}>Enter your Case Reference ID to view real-time status</div>
      </div>

      <div style={{ display:'flex', marginBottom:'1rem' }}>
        <input value={query} onChange={e => setQuery(e.target.value.toUpperCase())}
          onKeyDown={e => e.key === 'Enter' && searchCase()}
          placeholder="Enter Case ID  e.g. SUK-2024-000001"
          style={{ flex:1, padding:'14px 18px', background:'rgba(0,229,255,0.03)', border:'1px solid rgba(0,229,255,0.2)', borderRight:'none', color:'var(--text)', fontFamily:'var(--font-mono)', fontSize:'0.95rem', outline:'none' }} />
        <button onClick={() => searchCase()} disabled={loading}
          style={{ padding:'14px 28px', background:'var(--cyan)', color:'var(--navy)', fontFamily:'var(--font-display)', fontSize:'0.78rem', fontWeight:700, border:'none', cursor:'pointer', letterSpacing:'1px' }}>
          {loading ? '...' : 'SEARCH'}
        </button>
      </div>

      {loading && (
        <div style={{ textAlign:'center', padding:'3rem', color:'var(--cyan)', fontFamily:'var(--font-display)', letterSpacing:'3px' }}>SEARCHING...</div>
      )}

      {result && (
        <div>
          <div style={{ background:'rgba(0,229,255,0.04)', border:'1px solid var(--border)', padding:'1.5rem', marginBottom:'1.5rem' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'1rem' }}>
              <div>
                <div style={{ fontFamily:'var(--font-display)', fontSize:'1.2rem', color:'var(--cyan)', fontWeight:700 }}>{result.caseId}</div>
                <div style={{ fontSize:'0.88rem', color:'var(--text2)', marginTop:'2px' }}>{result.category}</div>
              </div>
              <div style={{ padding:'6px 14px', fontSize:'0.78rem', fontWeight:700, letterSpacing:'1px', fontFamily:'var(--font-mono)', background:`${statusColor[result.status]}20`, color:statusColor[result.status], border:`1px solid ${statusColor[result.status]}50` }}>{result.status}</div>
            </div>
          </div>

          <div style={{ background:'var(--card)', border:'1px solid var(--border)', padding:'1.5rem', marginBottom:'1.5rem' }}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem', marginBottom:'1.5rem' }}>
              {[
                ['FILED ON', new Date(result.createdAt).toLocaleDateString('en-IN')],
                ['URGENCY',  result.urgency?.toUpperCase()],
                ['LOCATION', result.location?.city || result.location?.address || '—'],
                ['NEXT HEARING', result.nextHearing ? new Date(result.nextHearing).toLocaleDateString('en-IN') : 'TBD'],
              ].map(([k,v]) => (
                <div key={k}>
                  <div style={{ fontSize:'0.68rem', color:'var(--text2)', letterSpacing:'2px', marginBottom:'3px' }}>{k}</div>
                  <div style={{ fontWeight:600, fontSize:'0.9rem' }}>{v || '—'}</div>
                </div>
              ))}
            </div>

            {result.assignedOfficer && (
              <div style={{ background:'rgba(0,229,255,0.04)', border:'1px solid rgba(0,229,255,0.15)', padding:'1rem', marginBottom:'1.5rem', borderRadius:'4px' }}>
                <div style={{ fontFamily:'var(--font-display)', fontSize:'0.8rem', color:'var(--cyan)', marginBottom:'0.75rem', letterSpacing:'1px' }}>👮 ASSIGNED OFFICER</div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem' }}>
                  {[
                    ['NAME',       `${result.assignedOfficer.rank || ''} ${result.assignedOfficer.name}`],
                    ['BADGE',      result.assignedOfficer.badgeId],
                    ['DEPARTMENT', result.assignedOfficer.department],
                    ['STATION',    result.assignedOfficer.station],
                    ['CONTACT',    result.assignedOfficer.mobile || result.assignedOfficer.contactNumber || result.assignedOfficer.phone || 'Available at station'],
                  ].map(([k,v]) => (
                    <div key={k}>
                      <div style={{ fontSize:'0.65rem', color:'var(--text2)', letterSpacing:'1px', marginBottom:'2px' }}>{k}</div>
                      <div style={{ fontSize:'0.85rem', color: k==='CONTACT' ? 'var(--cyan)' : 'var(--text)', fontFamily: k==='CONTACT'||k==='BADGE' ? 'var(--font-mono)' : undefined }}>
                        {k === 'CONTACT' && result.assignedOfficer.mobile ? (
                          <a href={`tel:${result.assignedOfficer.mobile.replace(/\s+/g,'')}`} style={{ color:'var(--cyan)', textDecoration:'none' }}>{result.assignedOfficer.mobile}</a>
                        ) : k === 'CONTACT' && result.assignedOfficer.contactNumber ? (
                          <a href={`tel:${result.assignedOfficer.contactNumber.replace(/\s+/g,'')}`} style={{ color:'var(--cyan)', textDecoration:'none' }}>{result.assignedOfficer.contactNumber}</a>
                        ) : k === 'CONTACT' && result.assignedOfficer.phone ? (
                          <a href={`tel:${result.assignedOfficer.phone.replace(/\s+/g,'')}`} style={{ color:'var(--cyan)', textDecoration:'none' }}>{result.assignedOfficer.phone}</a>
                        ) : v }
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ padding:'1rem', border:'1px dashed var(--border)', borderRadius:'6px', background:'rgba(0,229,255,0.02)' }}>
              {loggedIn ? (
                downloadUrl ? (
                  <a href={downloadUrl} target="_blank" rel="noreferrer" style={{ display:'inline-flex', alignItems:'center', gap:'0.6rem', padding:'0.9rem 1.2rem', background:'var(--cyan)', color:'var(--navy)', fontWeight:700, textDecoration:'none', borderRadius:'6px' }}>
                    📥 Download FIR / Case Document
                  </a>
                ) : (
                  <div style={{ color:'var(--text2)' }}>FIR or case document is not yet available. It will appear here once your case is processed.</div>
                )
              ) : (
                <div style={{ color:'var(--text2)' }}>
                  Please <span style={{ color:'var(--cyan)', cursor:'pointer' }} onClick={() => navigate('/login')}>login</span> to download the FIR or case file for this complaint.
                </div>
              )}
            </div>
          </div>

          <div style={{ fontFamily:'var(--font-display)', fontSize:'0.8rem', color:'var(--cyan)', marginBottom:'1rem', letterSpacing:'1px' }}>📋 INVESTIGATION TIMELINE</div>
          <div style={{ position:'relative', paddingLeft:'2rem' }}>
            <div style={{ position:'absolute', left:0, top:0, bottom:0, width:'2px', background:'linear-gradient(180deg,var(--cyan),transparent)' }} />
            {(result.timeline || []).map((item, i) => {
              const isLast   = i === result.timeline.length - 1;
              const isDone   = !isLast;
              return (
                <div key={i} style={{ position:'relative', marginBottom:'1.5rem', paddingLeft:'1.5rem' }}>
                  <div style={{ position:'absolute', left:'-2.35rem', top:'4px', width:'14px', height:'14px', borderRadius:'50%', border:`2px solid ${isLast ? 'var(--cyan)' : 'var(--green)'}`, background: isLast ? 'var(--cyan)' : 'var(--green)', boxShadow: isLast ? '0 0 10px var(--cyan)' : 'none' }} />
                  <div style={{ fontFamily:'var(--font-mono)', fontSize:'0.7rem', color:'var(--cyan)', marginBottom:'3px' }}>{new Date(item.date).toLocaleString('en-IN')}</div>
                  <div style={{ fontWeight:600, fontSize:'0.92rem', marginBottom:'3px' }}>{item.title}</div>
                  <div style={{ fontSize:'0.83rem', color:'var(--text2)' }}>{item.description}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {notFound && (
        <div style={{ textAlign:'center', padding:'3rem', background:'var(--card)', border:'1px solid rgba(255,23,68,0.2)' }}>
          <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>🔍</div>
          <div style={{ fontFamily:'var(--font-display)', fontSize:'1.1rem', color:'var(--red)', marginBottom:'0.5rem' }}>CASE NOT FOUND</div>
          <p style={{ color:'var(--text2)' }}>No case found with ID <strong style={{ color:'var(--cyan)', fontFamily:'var(--font-mono)' }}>{query}</strong>. Please check and try again.</p>
        </div>
      )}
    </div>
  );
}
