// src/pages/admin/Officers.jsx
import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { OFFICERS_DATA } from '../../data/constants.js';

const STATUS_FILTER = ['ALL', 'On Duty', 'Field', 'Off Duty'];

const dotColor = {
  'On Duty':  { bg: 'var(--green)',  shadow: 'var(--green)' },
  'Field':    { bg: 'var(--yellow)', shadow: 'var(--yellow)' },
  'Off Duty': { bg: 'var(--text2)',  shadow: 'none' },
};

const inp = {
  padding: '8px 12px', background: 'rgba(0,229,255,0.03)',
  border: '1px solid rgba(0,229,255,0.15)', color: 'var(--text)',
  fontFamily: 'var(--font-body)', fontSize: '0.88rem', outline: 'none',
  WebkitAppearance:'none', MozAppearance:'none', appearance:'none',
};

export default function Officers() {
  const { showToast } = useOutletContext();
  const [search,       setSearch]       = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filtered = OFFICERS_DATA.filter(o => {
    const q = search.toLowerCase();
    const matchQ = !q || o.name.toLowerCase().includes(q) || o.badge.toLowerCase().includes(q) || o.dept.toLowerCase().includes(q);
    const matchS = statusFilter === 'ALL' || o.status === statusFilter;
    return matchQ && matchS;
  });

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, color: 'var(--cyan)', letterSpacing: '2px' }}>👮 OFFICER MANAGEMENT</div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            style={{ ...inp, minWidth: '220px' }}
            placeholder="Search officers, badge, dept..."
            value={search} onChange={e => setSearch(e.target.value)}
            onFocus={e => e.target.style.borderColor = 'var(--cyan)'}
            onBlur={e  => e.target.style.borderColor = 'rgba(0,229,255,0.15)'}
          />
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            style={{ ...inp, cursor: 'pointer' }}>
            {STATUS_FILTER.map(s => <option key={s}>{s}</option>)}
          </select>
          <button onClick={() => showToast('Add officer form coming soon', 'info')}
            style={{ padding: '8px 18px', background: 'var(--cyan)', color: 'var(--navy)', fontFamily: 'var(--font-body)', fontSize: '0.85rem', fontWeight: 700, border: 'none', cursor: 'pointer', letterSpacing: '1px', clipPath: 'polygon(4px 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%,0 4px)' }}>
            + ADD OFFICER
          </button>
        </div>
      </div>

      {/* Summary strip */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {[
          { label: 'TOTAL OFFICERS', val: OFFICERS_DATA.length, color: 'var(--cyan)' },
          { label: 'ON DUTY',        val: OFFICERS_DATA.filter(o => o.status === 'On Duty').length,  color: 'var(--green)' },
          { label: 'FIELD',          val: OFFICERS_DATA.filter(o => o.status === 'Field').length,    color: 'var(--yellow)' },
          { label: 'OFF DUTY',       val: OFFICERS_DATA.filter(o => o.status === 'Off Duty').length, color: 'var(--text2)' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--card)', border: '1px solid var(--border)', padding: '0.9rem 1.4rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 800, color: s.color }}>{s.val}</span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text2)', letterSpacing: '1px' }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Officers grid */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', background: 'var(--card)', border: '1px solid var(--border)', color: 'var(--text2)' }}>
          No officers match your filters.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: '1rem' }}>
          {filtered.map((o, i) => {
            const dot     = dotColor[o.status] || dotColor['Off Duty'];
            const rate    = Math.round((o.closed / (o.active + o.closed)) * 100);
            const stars   = Math.round(o.rating);
            return (
              <div key={i}
                style={{ background: 'var(--card)', border: '1px solid var(--border)', padding: '1.5rem', transition: 'all 0.3s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = 'rgba(0,229,255,0.3)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.borderColor = 'var(--border)'; }}>

                {/* Top row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <div style={{ width: '52px', height: '52px', border: '2px solid var(--cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', clipPath: 'polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)', background: 'rgba(0,229,255,0.07)', flexShrink: 0 }}>{o.icon}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.98rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{o.name}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--cyan)', fontFamily: 'var(--font-mono)', marginTop: '1px' }}>{o.badge}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text2)' }}>{o.dept}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
                      <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: dot.bg, boxShadow: dot.shadow !== 'none' ? `0 0 6px ${dot.shadow}` : undefined, flexShrink: 0 }} />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text2)' }}>{o.status}</span>
                    </div>
                  </div>
                </div>

                {/* Meta */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text2)' }}>{o.rank}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--yellow)' }}>{'⭐'.repeat(stars)} {o.rating.toFixed(1)}</span>
                </div>

                {/* Stats bar */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', padding: '0.85rem 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', marginBottom: '1rem', textAlign: 'center' }}>
                  {[
                    { num: o.active, lbl: 'ACTIVE',  col: 'var(--yellow)' },
                    { num: o.closed, lbl: 'CLOSED',  col: 'var(--green)' },
                    { num: `${rate}%`, lbl: 'RATE',  col: 'var(--cyan)' },
                  ].map(s => (
                    <div key={s.lbl}>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', color: s.col }}>{s.num}</div>
                      <div style={{ fontSize: '0.62rem', color: 'var(--text2)', letterSpacing: '1px' }}>{s.lbl}</div>
                    </div>
                  ))}
                </div>

                {/* Resolution bar */}
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text2)', marginBottom: '4px' }}>
                    <span>Resolution Rate</span><span style={{ color: 'var(--green)' }}>{rate}%</span>
                  </div>
                  <div style={{ height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${rate}%`, background: rate >= 90 ? 'var(--green)' : rate >= 70 ? 'var(--yellow)' : 'var(--orange)', borderRadius: '2px', transition: 'width 0.8s ease' }} />
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => showToast(`Opening profile: ${o.name}`, 'info')}
                    style={{ flex: 1, padding: '8px', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.5px', cursor: 'pointer', background: 'rgba(0,229,255,0.08)', border: '1px solid var(--cyan)', color: 'var(--cyan)', fontFamily: 'var(--font-body)', transition: 'all 0.2s' }}>Profile</button>
                  <button onClick={() => showToast(`Assigning case to ${o.name}`, 'info')}
                    style={{ flex: 1, padding: '8px', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.5px', cursor: 'pointer', background: 'rgba(255,109,0,0.08)', border: '1px solid var(--orange)', color: 'var(--orange)', fontFamily: 'var(--font-body)', transition: 'all 0.2s' }}>Assign</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
