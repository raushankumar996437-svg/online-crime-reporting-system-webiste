// src/pages/admin/Overview.jsx
import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Chart, registerables } from 'chart.js';
import { ACTIVITY_FEED, ADMIN_CASES } from '../../data/constants.js';
Chart.register(...registerables);

const KPI_CARDS = [
  { icon: '🚨', num: '342',   label: 'OPEN COMPLAINTS',       trend: '↑ 28 from yesterday', color: 'var(--red)' },
  { icon: '🔍', num: '1,204', label: 'UNDER INVESTIGATION',   trend: '↑ 5.2% this week',    color: 'var(--yellow)' },
  { icon: '✅', num: '1,301', label: 'CASES RESOLVED',        trend: '↑ 18.3% this month',  color: 'var(--green)' },
  { icon: '⚡', num: '47',    label: 'HIGH URGENCY TODAY',    trend: '+3 in last hour',       color: 'var(--orange)' },
  { icon: '⏱️', num: '2.4h',  label: 'AVG RESPONSE TIME',    trend: '↓ 0.3h improvement',   color: 'var(--cyan)' },
  { icon: '👮', num: '142',   label: 'OFFICERS ON DUTY',      trend: '76% of total force',    color: 'var(--blue)' },
];

function useChart(ref, type, labels, datasets, extra = {}) {
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    const chart = new Chart(ctx, {
      type,
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: 'rgba(144,164,174,0.85)', font: { family: "'Rajdhani',sans-serif", size: 11 } } } },
        scales: (type !== 'doughnut' && type !== 'pie' && type !== 'polarArea') ? {
          x: { grid: { color: 'rgba(0,229,255,0.06)' }, ticks: { color: 'rgba(144,164,174,0.8)', font: { family: "'Share Tech Mono'", size: 10 } } },
          y: { grid: { color: 'rgba(0,229,255,0.06)' }, ticks: { color: 'rgba(144,164,174,0.8)', font: { family: "'Share Tech Mono'", size: 10 } } },
        } : undefined,
        ...extra,
      },
    });
    return () => chart.destroy();
  }, []);
}

function ChartCard({ title, sub, height = 220, children }) {
  return (
    <div style={{ background: 'var(--card)', border: '1px solid var(--border)', padding: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.82rem', color: 'var(--cyan)', letterSpacing: '2px' }}>{title}</span>
        {sub && <span style={{ fontSize: '0.68rem', color: 'var(--text2)' }}>{sub}</span>}
      </div>
      <div style={{ position: 'relative', height }}>{children}</div>
    </div>
  );
}

export default function Overview() {
  const navigate   = useNavigate();
  const catRef     = useRef(null);
  const trendRef   = useRef(null);
  const hourlyRef  = useRef(null);

  useChart(catRef, 'doughnut',
    ['Cybercrime','Fraud','Theft','Assault','Missing','Narcotics','Other'],
    [{ data:[847,632,421,284,156,203,304], backgroundColor:['rgba(0,229,255,0.75)','rgba(255,23,68,0.7)','rgba(255,109,0,0.75)','rgba(170,0,255,0.65)','rgba(0,230,118,0.65)','rgba(255,214,0,0.65)','rgba(0,102,255,0.65)'], borderColor:'rgba(2,11,24,0.5)', borderWidth:2 }]
  );
  useChart(trendRef, 'line',
    ['W1','W2','W3','W4','W5','W6','W7','W8'],
    [
      { label:'Filed',    data:[312,289,341,298,367,342,389,421], borderColor:'rgba(0,229,255,1)',  backgroundColor:'rgba(0,229,255,0.08)', fill:true, tension:0.4, pointBackgroundColor:'rgba(0,229,255,1)',  pointRadius:4 },
      { label:'Resolved', data:[280,265,320,285,345,318,361,398], borderColor:'rgba(0,230,118,1)',  backgroundColor:'rgba(0,230,118,0.05)', fill:true, tension:0.4, pointBackgroundColor:'rgba(0,230,118,1)',  pointRadius:4 },
    ]
  );
  useChart(hourlyRef, 'bar',
    ['00','02','04','06','08','10','12','14','16','18','20','22'],
    [{ label:'Complaints', data:[4,2,1,3,12,28,34,41,38,31,22,18], backgroundColor:Array(12).fill(0).map((_,i)=>i>=7&&i<=9?'rgba(255,23,68,0.7)':'rgba(0,229,255,0.5)'), borderColor:Array(12).fill(0).map((_,i)=>i>=7&&i<=9?'rgba(255,23,68,1)':'rgba(0,229,255,0.8)'), borderWidth:1, borderRadius:3 }]
  );

  const urgentCases = ADMIN_CASES.filter(c => c.urgency === 'HIGH' || c.status === 'OPEN').slice(0, 5);

  return (
    <div>
      {/* KPI Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {KPI_CARDS.map(k => (
          <div key={k.label} style={{ background: 'var(--card)', border: '1px solid var(--border)', padding: '1.4rem', position: 'relative', overflow: 'hidden', cursor: 'default', transition: 'all 0.3s' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = 'rgba(0,229,255,0.3)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.borderColor = 'var(--border)'; }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: k.color }} />
            <div style={{ position: 'absolute', bottom: '-20px', right: '-20px', width: '80px', height: '80px', borderRadius: '50%', background: k.color, opacity: 0.04 }} />
            <span style={{ fontSize: '1.4rem', display: 'block', marginBottom: '0.5rem' }}>{k.icon}</span>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, color: k.color }}>{k.num}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text2)', letterSpacing: '1px', marginTop: '2px' }}>{k.label}</div>
            <div style={{ fontSize: '0.72rem', marginTop: '4px', fontFamily: 'var(--font-mono)', color: k.color }}>{k.trend}</div>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
        <ChartCard title="CASES BY CATEGORY" sub="THIS MONTH">
          <canvas ref={catRef} />
        </ChartCard>
        <ChartCard title="WEEKLY CASE TRENDS" sub="LAST 8 WEEKS">
          <canvas ref={trendRef} />
        </ChartCard>
      </div>

      {/* Recent urgent + Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
        {/* Urgent cases */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.82rem', color: 'var(--cyan)' }}>🔴 RECENT URGENT CASES</span>
            <button onClick={() => navigate('/admin/portal/cases')} style={{ padding: '6px 14px', background: 'var(--cyan)', color: 'var(--navy)', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 700, border: 'none', cursor: 'pointer', clipPath: 'polygon(4px 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%,0 4px)' }}>VIEW ALL</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr>
                {['CASE ID','TYPE','URGENCY','STATUS'].map(h => <th key={h} style={{ padding: '0.65rem 1rem', textAlign: 'left', fontSize: '0.68rem', letterSpacing: '2px', color: 'var(--text2)', borderBottom: '1px solid var(--border)', background: 'rgba(0,229,255,0.02)', fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>{h}</th>)}
              </tr></thead>
              <tbody>
                {urgentCases.map(c => (
                  <tr key={c.id} style={{ borderBottom: '1px solid rgba(0,229,255,0.05)' }}>
                    <td style={{ padding: '0.75rem 1rem', fontFamily: 'var(--font-mono)', color: 'var(--cyan)', fontSize: '0.8rem' }}>{c.id}</td>
                    <td style={{ padding: '0.75rem 1rem', fontSize: '0.85rem' }}>{c.type}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span style={{ display: 'inline-flex', padding: '2px 8px', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '1px', fontFamily: 'var(--font-mono)', background: c.urgency === 'HIGH' ? 'rgba(255,23,68,0.14)' : c.urgency === 'MEDIUM' ? 'rgba(255,109,0,0.13)' : 'rgba(0,230,118,0.1)', color: c.urgency === 'HIGH' ? 'var(--red)' : c.urgency === 'MEDIUM' ? 'var(--orange)' : 'var(--green)' }}>{c.urgency}</span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span style={{ display: 'inline-flex', padding: '2px 8px', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '1px', fontFamily: 'var(--font-mono)', background: c.status === 'OPEN' ? 'rgba(0,102,255,0.15)' : c.status === 'INVESTIGATING' ? 'rgba(255,165,0,0.12)' : 'rgba(0,230,118,0.12)', color: c.status === 'OPEN' ? '#66BBFF' : c.status === 'INVESTIGATING' ? '#FFA500' : 'var(--green)' }}>{c.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Activity Feed */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.82rem', color: 'var(--cyan)' }}>⚡ LIVE ACTIVITY FEED</span>
          </div>
          {ACTIVITY_FEED.map((a, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '0.85rem 1rem', borderBottom: '1px solid rgba(0,229,255,0.05)', transition: 'background 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,229,255,0.02)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <div style={{ width: '32px', height: '32px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', borderRadius: '50%', background: a.bg }}>{a.icon}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{a.title}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text2)', marginTop: '1px' }}>{a.sub}</div>
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text2)', whiteSpace: 'nowrap', fontFamily: 'var(--font-mono)' }}>{a.time}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Hourly chart */}
      <ChartCard title="HOURLY COMPLAINTS TODAY" height={200}>
        <canvas ref={hourlyRef} />
      </ChartCard>
    </div>
  );
}
