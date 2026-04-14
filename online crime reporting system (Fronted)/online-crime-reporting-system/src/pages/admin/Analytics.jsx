// src/pages/admin/Analytics.jsx
import React, { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

/* ─── shared chart factory ─── */
function useChart(ref, type, labels, datasets, extra = {}) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const chart = new Chart(el.getContext('2d'), {
      type,
      data: { labels, datasets },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: 'rgba(144,164,174,0.85)', font: { family: "'Rajdhani',sans-serif", size: 11 } } } },
        scales: (type !== 'doughnut' && type !== 'pie' && type !== 'polarArea') ? {
          x: { grid: { color: 'rgba(0,229,255,0.06)' }, ticks: { color: 'rgba(144,164,174,0.8)', font: { family: "'Share Tech Mono'", size: 9 } } },
          y: { grid: { color: 'rgba(0,229,255,0.06)' }, ticks: { color: 'rgba(144,164,174,0.8)', font: { family: "'Share Tech Mono'", size: 9 } } },
        } : undefined,
        ...extra,
      },
    });
    return () => chart.destroy();
  }, []);
}

function Card({ title, sub, height = 220, children }) {
  return (
    <div style={{ background: 'var(--card)', border: '1px solid var(--border)', padding: '1.4rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.8rem', color: 'var(--cyan)', letterSpacing: '2px' }}>{title}</span>
        {sub && <span style={{ fontSize: '0.68rem', color: 'var(--text2)' }}>{sub}</span>}
      </div>
      <div style={{ position: 'relative', height }}>{children}</div>
    </div>
  );
}

const TOP_OFFICERS = [
  { name: 'Insp. Priya Kaur',   closed: 284, rate: 96.8, stars: 5 },
  { name: 'SI Amit Sharma',     closed: 261, rate: 94.2, stars: 5 },
  { name: 'Insp. Ramesh Kumar', closed: 247, rate: 92.1, stars: 4 },
  { name: 'SI Meena Patel',     closed: 223, rate: 88.9, stars: 4 },
];

const AK_KPIS = [
  { icon: '📊', val: '48,293', label: 'TOTAL COMPLAINTS (YTD)', pct: 78,   color: 'var(--cyan)' },
  { icon: '✅', val: '91.2%',  label: 'RESOLUTION RATE',        pct: 91.2, color: 'var(--green)' },
  { icon: '⏱️', val: '2.4 hrs',label: 'AVG FIRST RESPONSE',     pct: 65,   color: 'var(--yellow)' },
  { icon: '🎯', val: '87.6%',  label: 'CONVICTION RATE',        pct: 87.6, color: 'var(--purple)' },
];

export default function Analytics() {
  /* refs */
  const monthlyRef = useRef(null);
  const crimeRef   = useRef(null);
  const dowRef     = useRef(null);
  const ageRef     = useRef(null);
  const deptRef    = useRef(null);
  const respRef    = useRef(null);

  /* Monthly */
  useChart(monthlyRef, 'bar',
    ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
    [
      { label:'Filed',    data:[3241,2987,3542,3189,3847,4021,3756,3891,4234,3987,4521,4890], backgroundColor:'rgba(0,102,255,0.55)',  borderColor:'rgba(0,102,255,0.9)',  borderWidth:1, borderRadius:3 },
      { label:'Resolved', data:[2987,2743,3201,2945,3621,3789,3498,3654,4012,3742,4289,4612], backgroundColor:'rgba(0,230,118,0.45)', borderColor:'rgba(0,230,118,0.9)',  borderWidth:1, borderRadius:3 },
    ]
  );

  /* Crime type polar */
  useChart(crimeRef, 'polarArea',
    ['Cybercrime','Financial Fraud','Vehicle Theft','Assault','Drug Trafficking','Missing Person','Burglary','Harassment'],
    [{ data:[847,632,421,284,203,156,312,184], backgroundColor:['rgba(0,229,255,0.55)','rgba(255,23,68,0.55)','rgba(255,109,0,0.55)','rgba(170,0,255,0.5)','rgba(255,214,0,0.5)','rgba(0,230,118,0.5)','rgba(0,102,255,0.5)','rgba(0,229,255,0.3)'], borderColor:'rgba(2,11,24,0.7)', borderWidth:1 }]
  );

  /* DOW */
  useChart(dowRef, 'bar',
    ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    [{ label:'Resolutions', data:[48,62,57,71,83,44,38], backgroundColor:'rgba(0,229,255,0.5)', borderColor:'rgba(0,229,255,0.85)', borderWidth:1, borderRadius:4 }]
  );

  /* Case age */
  useChart(ageRef, 'pie',
    ['< 24h','1-3 days','4-7 days','8-30 days','> 30 days'],
    [{ data:[184,312,287,421,142], backgroundColor:['rgba(0,230,118,0.78)','rgba(0,229,255,0.68)','rgba(255,214,0,0.65)','rgba(255,109,0,0.65)','rgba(255,23,68,0.68)'], borderColor:'rgba(2,11,24,0.5)', borderWidth:2 }]
  );

  /* Dept performance */
  useChart(deptRef, 'bar',
    ['Cyber','Homicide','Narcotics','Traffic','Special'],
    [{ label:'Resolution %', data:[91.2,87.4,84.9,78.3,93.1], backgroundColor:['rgba(0,229,255,0.5)','rgba(255,23,68,0.5)','rgba(255,214,0,0.5)','rgba(0,102,255,0.5)','rgba(0,230,118,0.5)'], borderColor:['rgba(0,229,255,0.85)','rgba(255,23,68,0.85)','rgba(255,214,0,0.85)','rgba(0,102,255,0.85)','rgba(0,230,118,0.85)'], borderWidth:1, borderRadius:4 }],
    { scales: { y: { min: 0, max: 100, grid: { color: 'rgba(0,229,255,0.06)' }, ticks: { color: 'rgba(144,164,174,0.8)', font: { family: "'Share Tech Mono'", size: 9 } } }, x: { grid: { color: 'rgba(0,229,255,0.06)' }, ticks: { color: 'rgba(144,164,174,0.8)', font: { family: "'Share Tech Mono'", size: 9 } } } } }
  );

  /* Response time line */
  const days30 = Array.from({ length: 30 }, (_, i) => `D${i + 1}`);
  const respData = days30.map(() => +(1.5 + Math.random() * 2.8).toFixed(1));
  useChart(respRef, 'line', days30,
    [{ label:'Avg Response (hrs)', data: respData, borderColor:'rgba(255,109,0,0.85)', backgroundColor:'rgba(255,109,0,0.06)', fill:true, tension:0.35, pointRadius:0 }]
  );

  return (
    <div>
      {/* Top KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1rem', marginBottom: '1rem' }}>
        {AK_KPIS.map(k => (
          <div key={k.label} style={{ background: 'var(--card)', border: '1px solid var(--border)', padding: '1.2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ fontSize: '1.8rem', width: '52px', height: '52px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,229,255,0.04)', border: '1px solid rgba(0,229,255,0.1)', flexShrink: 0 }}>{k.icon}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', fontWeight: 800, color: k.color }}>{k.val}</div>
              <div style={{ fontSize: '0.67rem', color: 'var(--text2)', letterSpacing: '1px', marginBottom: '5px' }}>{k.label}</div>
              <div style={{ height: '4px', background: 'rgba(255,255,255,0.07)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${k.pct}%`, background: k.color, borderRadius: '2px' }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Monthly + Crime type */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
        <Card title="MONTHLY CASE VOLUME — 2024" height={280}><canvas ref={monthlyRef} /></Card>
        <Card title="CRIME TYPE DISTRIBUTION" height={280}><canvas ref={crimeRef} /></Card>
      </div>

      {/* DOW + Age + Dept */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
        <Card title="RESOLUTIONS BY DAY OF WEEK"><canvas ref={dowRef} /></Card>
        <Card title="CASE AGE DISTRIBUTION"><canvas ref={ageRef} /></Card>
        <Card title="DEPARTMENT PERFORMANCE"><canvas ref={deptRef} /></Card>
      </div>

      {/* Top officers + Response time */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        {/* Top performers table */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.82rem', color: 'var(--cyan)', letterSpacing: '2px' }}>🏆 TOP PERFORMING OFFICERS</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>{['OFFICER', 'CASES CLOSED', 'RESOLUTION %', 'RATING'].map(h => (
                  <th key={h} style={{ padding: '0.65rem 1rem', textAlign: 'left', fontSize: '0.67rem', letterSpacing: '2px', color: 'var(--text2)', borderBottom: '1px solid var(--border)', background: 'rgba(0,229,255,0.02)', fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {TOP_OFFICERS.map((o, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid rgba(0,229,255,0.05)' }}>
                    <td style={{ padding: '0.8rem 1rem', fontSize: '0.88rem', fontWeight: 600 }}>{o.name}</td>
                    <td style={{ padding: '0.8rem 1rem', fontFamily: 'var(--font-display)', color: 'var(--cyan)', fontWeight: 700 }}>{o.closed}</td>
                    <td style={{ padding: '0.8rem 1rem', color: o.rate >= 95 ? 'var(--green)' : o.rate >= 90 ? 'var(--green)' : 'var(--yellow)', fontWeight: 700 }}>{o.rate}%</td>
                    <td style={{ padding: '0.8rem 1rem', color: 'var(--yellow)', fontSize: '0.85rem' }}>{'⭐'.repeat(o.stars)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Response time */}
        <Card title="RESPONSE TIME TREND — LAST 30 DAYS"><canvas ref={respRef} /></Card>
      </div>
    </div>
  );
}
