// src/pages/client/DashboardPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { citizenLogout, getCitizenDashboard, getMyCases, getCurrentUser, isLoggedIn } from '../../services/api.js';

const STATUS_STYLE = {
  INVESTIGATING: { bg:'rgba(255,165,0,0.13)',  color:'#FFA500' },
  RESOLVED:      { bg:'rgba(0,230,118,0.13)',  color:'var(--green)' },
  OPEN:          { bg:'rgba(0,102,255,0.15)',  color:'#66BBFF' },
  'UNDER REVIEW':{ bg:'rgba(0,102,255,0.15)',  color:'#66BBFF' },
  CLOSED:        { bg:'rgba(0,230,118,0.13)',  color:'var(--green)' },
  REJECTED:      { bg:'rgba(255,23,68,0.13)',  color:'var(--red)' },
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const { showToast } = useOutletContext();
  const [data,    setData]    = useState(null);
  const [cases,   setCases]   = useState([]);
  const [loading, setLoading] = useState(true);

  const user = getCurrentUser('citizen');

  useEffect(() => {
    if (!isLoggedIn('citizen')) {
      showToast('Please login to view dashboard', 'error');
      navigate('/login');
      return;
    }
    loadData();
  }, []);

  async function loadData() {
    try {
      const [dashRes, casesRes] = await Promise.all([
        getCitizenDashboard(),
        getMyCases('?limit=10')
      ]);
      if (dashRes.success)  setData(dashRes.data);
      if (casesRes.success) setCases(casesRes.data);
    } catch (err) {
      showToast('Failed to load dashboard', 'error');
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    citizenLogout();
    showToast('Logged out successfully.', 'info');
    navigate('/');
  }

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'60vh' }}>
      <div style={{ fontFamily:'var(--font-display)', color:'var(--cyan)', fontSize:'1.2rem', letterSpacing:'3px' }}>LOADING...</div>
    </div>
  );

  const stats = data?.stats || { total:0, investigating:0, resolved:0, open:0 };

  return (
    <div style={{ padding:'2rem 1rem 3rem', maxWidth:'1100px', margin:'0 auto' }}>
      {/* Welcome */}
      <div style={{ background:'var(--card)', border:'1px solid var(--border)', padding:'1.5rem 2rem', marginBottom:'1.5rem', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'1rem' }}>
        <div>
          <div style={{ fontFamily:'var(--font-display)', fontSize:'1.15rem', color:'var(--cyan)' }}>
            👤 Welcome, {user?.firstName} {user?.lastName}
          </div>
          <div style={{ fontSize:'0.82rem', color:'var(--text2)', marginTop:'2px' }}>
            {user?.email} | {user?.state || 'India'}
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', flexWrap:'wrap', justifyContent:'flex-end' }}>
          <div style={{ fontFamily:'var(--font-mono)', fontSize:'0.78rem', color:'var(--text2)', background:'rgba(0,229,255,0.04)', padding:'6px 12px', border:'1px solid var(--border)' }}>
            CID: {user?.citizenId || 'N/A'}
          </div>
          <button onClick={logout} style={{ padding:'8px 16px', background:'transparent', border:'1px solid var(--red)', color:'var(--red)', fontSize:'0.82rem', fontWeight:700, cursor:'pointer', letterSpacing:'1px' }}>
            LOGOUT
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:'1rem', marginBottom:'1.5rem' }}>
        {[
          { num: stats.total,         label:'TOTAL CASES',          color:'var(--cyan)'   },
          { num: stats.investigating,  label:'UNDER INVESTIGATION',  color:'var(--yellow)' },
          { num: stats.resolved,       label:'RESOLVED',             color:'var(--green)'  },
          { num: stats.open,           label:'PENDING REVIEW',       color:'var(--red)'    },
        ].map(s => (
          <div key={s.label} style={{ background:'var(--card)', border:'1px solid var(--border)', padding:'1.3rem', position:'relative', overflow:'hidden' }}>
            <div style={{ position:'absolute', bottom:0, left:0, right:0, height:'2px', background:s.color }} />
            <div style={{ fontFamily:'var(--font-display)', fontSize:'2rem', fontWeight:800, color:s.color }}>{s.num}</div>
            <div style={{ fontSize:'0.75rem', color:'var(--text2)', marginTop:'2px', letterSpacing:'1px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Cases Table */}
      <div style={{ background:'var(--card)', border:'1px solid var(--border)', marginBottom:'1rem' }}>
        <div style={{ padding:'1rem 1.5rem', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ fontFamily:'var(--font-display)', fontSize:'0.92rem', color:'var(--cyan)' }}>📁 MY COMPLAINTS</div>
          <button onClick={() => navigate('/report')} style={{ padding:'8px 18px', background:'transparent', border:'1px solid var(--cyan)', color:'var(--cyan)', fontFamily:'var(--font-body)', fontSize:'0.85rem', fontWeight:600, cursor:'pointer', letterSpacing:'1px' }}>+ FILE NEW</button>
        </div>
        <div style={{ overflowX:'auto' }}>
          {cases.length === 0 ? (
            <div style={{ padding:'3rem', textAlign:'center', color:'var(--text2)' }}>
              <div style={{ fontSize:'2rem', marginBottom:'1rem' }}>📋</div>
              <p>No complaints filed yet.</p>
              <button onClick={() => navigate('/report')} style={{ marginTop:'1rem', padding:'10px 24px', background:'var(--cyan)', color:'var(--navy)', border:'none', cursor:'pointer', fontFamily:'var(--font-display)', fontSize:'0.8rem', fontWeight:700, letterSpacing:'2px' }}>FILE YOUR FIRST COMPLAINT</button>
            </div>
          ) : (
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead>
                <tr>
                  {['CASE ID','CATEGORY','DATE FILED','STATUS','OFFICER','ACTION'].map(h => (
                    <th key={h} style={{ padding:'0.7rem 1rem', textAlign:'left', fontSize:'0.7rem', letterSpacing:'2px', color:'var(--text2)', borderBottom:'1px solid var(--border)', background:'rgba(0,229,255,0.02)', fontFamily:'var(--font-mono)', whiteSpace:'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cases.map(c => (
                  <tr key={c._id} style={{ borderBottom:'1px solid rgba(0,229,255,0.06)' }}>
                    <td style={{ padding:'0.85rem 1rem', fontFamily:'var(--font-mono)', color:'var(--cyan)', fontSize:'0.85rem' }}>{c.caseId}</td>
                    <td style={{ padding:'0.85rem 1rem', fontSize:'0.88rem' }}>{c.category}</td>
                    <td style={{ padding:'0.85rem 1rem', fontSize:'0.85rem', fontFamily:'var(--font-mono)' }}>{new Date(c.createdAt).toLocaleDateString('en-IN')}</td>
                    <td style={{ padding:'0.85rem 1rem' }}>
                      <span style={{ ...STATUS_STYLE[c.status], display:'inline-flex', padding:'3px 10px', fontSize:'0.68rem', fontWeight:700, letterSpacing:'1px', fontFamily:'var(--font-mono)' }}>{c.status}</span>
                    </td>
                    <td style={{ padding:'0.85rem 1rem', fontSize:'0.85rem', display:'flex', flexDirection:'column', gap:'0.25rem' }}>
                      {c.assignedOfficer ? `${c.assignedOfficer.rank || ''} ${c.assignedOfficer.name}` : '—'}
                      {c.assignedOfficer?.mobile && (
                        <a href={`tel:${c.assignedOfficer.mobile.replace(/\s+/g,'')}`} style={{ color:'var(--cyan)', fontSize:'0.78rem', textDecoration:'none' }}>📞 {c.assignedOfficer.mobile}</a>
                      )}
                    </td>
                    <td style={{ padding:'0.85rem 1rem' }}>
                      <span style={{ color:'var(--cyan)', cursor:'pointer', fontSize:'0.85rem', fontWeight:600 }}
                        onClick={() => navigate(`/track?id=${c.caseId}`)}>Track</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
        <div style={{ background:'var(--card)', border:'1px solid var(--border)', padding:'1.5rem' }}>
          <div style={{ fontFamily:'var(--font-display)', fontSize:'0.88rem', color:'var(--cyan)', marginBottom:'1rem' }}>⚡ QUICK ACTIONS</div>
          <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
            {[
              { label:'🚨 File New Complaint', action:() => navigate('/report'), primary:true },
              { label:'🔍 Track Existing Case', action:() => navigate('/track') },
              { label:'📞 Emergency: 112',      action:() => window.open('tel:112') },
              { label:'❓ FAQ & Help',           action:() => navigate('/faq') },
            ].map((a,i) => (
              <button key={i} onClick={a.action} style={{ width:'100%', padding:'10px', background: a.primary ? 'var(--cyan)' : 'transparent', color: a.primary ? 'var(--navy)' : 'var(--text2)', border:`1px solid ${a.primary ? 'var(--cyan)' : 'var(--border)'}`, fontFamily:'var(--font-body)', fontSize:'0.9rem', fontWeight:600, cursor:'pointer', textAlign:'center', transition:'all 0.3s' }}>{a.label}</button>
            ))}
          </div>
        </div>
        <div style={{ background:'var(--card)', border:'1px solid var(--border)', padding:'1.5rem' }}>
          <div style={{ fontFamily:'var(--font-display)', fontSize:'0.88rem', color:'var(--cyan)', marginBottom:'1rem' }}>📞 IMPORTANT NUMBERS</div>
          {[
            { label:'Emergency', num:'112', color:'var(--red)' },
            { label:'Police', num:'100', color:'var(--cyan)' },
            { label:'Women Helpline', num:'1091', color:'var(--yellow)' },
            { label:'Cyber Crime', num:'1930', color:'var(--green)' },
            { label:'Child Helpline', num:'1098', color:'var(--blue)' },
          ].map(n => (
            <div key={n.num} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0.6rem 0', borderBottom:'1px solid rgba(0,229,255,0.06)' }}>
              <span style={{ fontSize:'0.88rem', color:'var(--text2)' }}>{n.label}</span>
              <span style={{ fontFamily:'var(--font-display)', fontSize:'1rem', fontWeight:700, color:n.color, cursor:'pointer' }} onClick={() => window.open(`tel:${n.num}`)}>{n.num}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
