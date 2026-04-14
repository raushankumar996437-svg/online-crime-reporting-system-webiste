// src/pages/admin/AllCases.jsx
import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { ADMIN_CASES } from '../../data/constants.js';

const STATUS_OPTS  = ['ALL STATUS', 'OPEN', 'INVESTIGATING', 'RESOLVED', 'REJECTED'];
const CAT_OPTS     = ['ALL CATEGORIES', 'Cybercrime', 'Assault', 'Theft', 'Fraud', 'Drug Trafficking', 'Kidnapping', 'Harassment'];
const URGENCY_OPTS = ['ALL URGENCY', 'HIGH', 'MEDIUM', 'LOW'];

const statusStyle = {
  OPEN:          { bg: 'rgba(0,102,255,0.15)',  color: '#66BBFF' },
  INVESTIGATING: { bg: 'rgba(255,165,0,0.13)',  color: '#FFA500' },
  RESOLVED:      { bg: 'rgba(0,230,118,0.13)',  color: 'var(--green)' },
  REJECTED:      { bg: 'rgba(255,23,68,0.13)',  color: 'var(--red)' },
};
const urgencyStyle = {
  HIGH:   { bg: 'rgba(255,23,68,0.14)',  color: 'var(--red)' },
  MEDIUM: { bg: 'rgba(255,109,0,0.13)',  color: 'var(--orange)' },
  LOW:    { bg: 'rgba(0,230,118,0.10)',  color: 'var(--green)' },
};

const inp = {
  padding: '8px 12px', background: 'rgba(0,229,255,0.03)',
  border: '1px solid rgba(0,229,255,0.15)', color: 'var(--text)',
  fontFamily: 'var(--font-body)', fontSize: '0.88rem', outline: 'none',
  transition: 'border-color 0.3s',
  WebkitAppearance:'none', MozAppearance:'none', appearance:'none',
};

export default function AllCases() {
  const { showToast } = useOutletContext();
  const [search,  setSearch]  = useState('');
  const [status,  setStatus]  = useState('ALL STATUS');
  const [cat,     setCat]     = useState('ALL CATEGORIES');
  const [urgency, setUrgency] = useState('ALL URGENCY');

  const filtered = ADMIN_CASES.filter(c => {
    const q = search.toLowerCase();
    const matchQ = !q || c.id.toLowerCase().includes(q) || c.type.toLowerCase().includes(q) || c.reporter.toLowerCase().includes(q);
    const matchS = status  === 'ALL STATUS'     || c.status  === status;
    const matchC = cat     === 'ALL CATEGORIES' || c.type    === cat;
    const matchU = urgency === 'ALL URGENCY'    || c.urgency === urgency;
    return matchQ && matchS && matchC && matchU;
  });

  return (
    <div style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
      {/* Header */}
      <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, color: 'var(--cyan)', letterSpacing: '2px' }}>📁 ALL COMPLAINTS</div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            style={{ ...inp, flex: 1, minWidth: '200px' }}
            placeholder="Search case ID, type, reporter..."
            value={search} onChange={e => setSearch(e.target.value)}
            onFocus={e  => e.target.style.borderColor = 'var(--cyan)'}
            onBlur={e   => e.target.style.borderColor = 'rgba(0,229,255,0.15)'}
          />
          {[
            { val: status,  opts: STATUS_OPTS,  set: setStatus  },
            { val: cat,     opts: CAT_OPTS,     set: setCat     },
            { val: urgency, opts: URGENCY_OPTS, set: setUrgency },
          ].map(({ val, opts, set }, i) => (
            <select key={i} value={val} onChange={e => set(e.target.value)}
              style={{ ...inp, cursor: 'pointer' }}>
              {opts.map(o => <option key={o}>{o}</option>)}
            </select>
          ))}
          <button
            onClick={() => showToast('New case form coming soon', 'info')}
            style={{ padding: '8px 18px', background: 'var(--cyan)', color: 'var(--navy)', fontFamily: 'var(--font-body)', fontSize: '0.85rem', fontWeight: 700, border: 'none', cursor: 'pointer', letterSpacing: '1px', clipPath: 'polygon(4px 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%,0 4px)' }}>
            + NEW CASE
          </button>
        </div>
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['CASE ID', 'TYPE', 'REPORTED BY', 'DATE', 'URGENCY', 'STATUS', 'ASSIGNED TO', 'ACTIONS'].map(h => (
                <th key={h} style={{ padding: '0.7rem 1rem', textAlign: 'left', fontSize: '0.68rem', letterSpacing: '2px', color: 'var(--text2)', borderBottom: '1px solid var(--border)', background: 'rgba(0,229,255,0.02)', fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={8} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text2)', fontSize: '0.9rem' }}>No cases match your filters.</td></tr>
            ) : filtered.map(c => (
              <tr key={c.id}
                style={{ borderBottom: '1px solid rgba(0,229,255,0.05)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,229,255,0.025)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <td style={{ padding: '0.8rem 1rem', fontFamily: 'var(--font-mono)', color: 'var(--cyan)', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>{c.id}</td>
                <td style={{ padding: '0.8rem 1rem', fontSize: '0.88rem' }}>{c.type}</td>
                <td style={{ padding: '0.8rem 1rem', fontSize: '0.85rem' }}>{c.reporter}</td>
                <td style={{ padding: '0.8rem 1rem', fontSize: '0.82rem', fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>{c.date}</td>
                <td style={{ padding: '0.8rem 1rem' }}>
                  <span style={{ display: 'inline-flex', padding: '3px 9px', fontSize: '0.66rem', fontWeight: 700, letterSpacing: '1px', fontFamily: 'var(--font-mono)', ...urgencyStyle[c.urgency] }}>{c.urgency}</span>
                </td>
                <td style={{ padding: '0.8rem 1rem' }}>
                  <span style={{ display: 'inline-flex', padding: '3px 9px', fontSize: '0.66rem', fontWeight: 700, letterSpacing: '1px', fontFamily: 'var(--font-mono)', ...statusStyle[c.status] }}>{c.status}</span>
                </td>
                <td style={{ padding: '0.8rem 1rem', fontSize: '0.85rem' }}>{c.officer}</td>
                <td style={{ padding: '0.8rem 1rem' }}>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    {[
                      { label: 'View',   color: 'var(--cyan)',   bg: 'rgba(0,229,255,0.09)',   toast: `Viewing case ${c.id}` },
                      { label: 'Assign', color: 'var(--orange)', bg: 'rgba(255,109,0,0.09)',   toast: 'Assign officer dialog...' },
                      { label: 'Flag',   color: 'var(--red)',    bg: 'rgba(255,23,68,0.09)',    toast: `Case ${c.id} flagged!` },
                    ].map(btn => (
                      <button key={btn.label}
                        onClick={() => showToast(btn.toast, 'info')}
                        style={{ padding: '5px 11px', fontSize: '0.72rem', fontWeight: 600, letterSpacing: '1px', cursor: 'pointer', background: btn.bg, border: `1px solid ${btn.color}`, color: btn.color, fontFamily: 'var(--font-body)', transition: 'all 0.2s', whiteSpace: 'nowrap' }}>
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div style={{ padding: '0.75rem 1.5rem', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '0.78rem', color: 'var(--text2)', fontFamily: 'var(--font-mono)' }}>
          Showing <strong style={{ color: 'var(--cyan)' }}>{filtered.length}</strong> of <strong style={{ color: 'var(--cyan)' }}>{ADMIN_CASES.length}</strong> cases
        </span>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['← PREV', 'NEXT →'].map(l => (
            <button key={l} onClick={() => showToast('Pagination coming soon', 'info')}
              style={{ padding: '5px 14px', background: 'transparent', border: '1px solid var(--border)', color: 'var(--text2)', fontFamily: 'var(--font-body)', fontSize: '0.78rem', cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={e => { e.target.style.borderColor = 'var(--cyan)'; e.target.style.color = 'var(--cyan)'; }}
              onMouseLeave={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.color = 'var(--text2)'; }}>{l}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
