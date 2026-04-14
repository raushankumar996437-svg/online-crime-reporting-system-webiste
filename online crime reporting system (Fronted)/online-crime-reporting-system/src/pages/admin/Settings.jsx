// src/pages/admin/Settings.jsx
import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';

const NOTIFICATION_SETTINGS = [
  { key: 'new_complaint',   label: 'New Complaint Alerts',     desc: 'Get notified when new complaints are filed in your jurisdiction',          default: true  },
  { key: 'urgent',          label: 'Urgent Case Alerts',        desc: 'Immediate notifications for high-urgency cases',                           default: true  },
  { key: 'daily_summary',   label: 'Daily Summary Email',       desc: 'Receive daily digest of case statistics at 8 AM',                         default: false },
  { key: 'sms_alerts',      label: 'SMS Alerts',                desc: 'SMS notifications for critical updates on your registered mobile',         default: true  },
  { key: 'case_updates',    label: 'Case Status Updates',       desc: 'Notify when assigned cases change status',                                 default: true  },
  { key: 'officer_assign',  label: 'Officer Assignment Alerts', desc: 'Alert when new cases are assigned to you',                                default: false },
];

const SECURITY_SETTINGS = [
  { key: '2fa',          label: 'Two-Factor Authentication', desc: 'Require OTP on every login from unrecognized devices',            default: true  },
  { key: 'session',      label: 'Session Timeout',           desc: 'Auto-logout after 30 minutes of inactivity',                     default: true  },
  { key: 'login_log',    label: 'Login Activity Log',        desc: 'Record all login attempts and access logs for audit trail',      default: true  },
  { key: 'ip_whitelist', label: 'IP Whitelist',              desc: 'Only allow logins from registered department IP addresses',      default: false },
];

const ASSIGN_OPTIONS = ['Round Robin (Automatic)', 'Least Busy Officer', 'Manual Assignment Only', 'Department Head Review'];
const DEPTS = ['Cyber Crime Cell', 'Traffic Division', 'Narcotics Unit', 'Fraud Investigation', 'Forensics & Evidence'];

const inp = {
  width: '100%', padding: '11px 14px',
  background: 'rgba(0,229,255,0.03)',
  border: '1px solid rgba(0,229,255,0.15)',
  color: 'var(--text)', fontFamily: 'var(--font-body)',
  fontSize: '0.95rem', outline: 'none', transition: 'border-color 0.3s',
  clipPath: 'polygon(5px 0,100% 0,100% calc(100% - 5px),calc(100% - 5px) 100%,0 100%,0 5px)',
  WebkitAppearance:'none', MozAppearance:'none', appearance:'none',
};
const lbl = { display: 'block', fontSize: '0.72rem', color: 'var(--text2)', letterSpacing: '2px', marginBottom: '6px', fontFamily: 'var(--font-mono)' };

function Toggle({ on, onChange }) {
  return (
    <div onClick={onChange} style={{ width: '48px', height: '26px', background: on ? 'rgba(0,229,255,0.22)' : 'rgba(255,255,255,0.08)', borderRadius: '13px', position: 'relative', cursor: 'pointer', border: `1px solid ${on ? 'var(--cyan)' : 'rgba(255,255,255,0.15)'}`, transition: 'all 0.3s', flexShrink: 0 }}>
      <div style={{ position: 'absolute', top: '3px', left: on ? '23px' : '3px', width: '18px', height: '18px', background: on ? 'var(--cyan)' : '#fff', borderRadius: '50%', transition: 'all 0.3s' }} />
    </div>
  );
}

function SectionTitle({ children }) {
  return <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.8rem', color: 'var(--cyan)', marginBottom: '1rem', letterSpacing: '2px' }}>{children}</div>;
}

function SettingsBlock({ children }) {
  return <div style={{ background: 'var(--card)', border: '1px solid var(--border)', padding: '1.5rem', marginBottom: '1rem' }}>{children}</div>;
}

export default function Settings() {
  const { showToast } = useOutletContext();

  const [notif, setNotif] = useState(
    Object.fromEntries(NOTIFICATION_SETTINGS.map(s => [s.key, s.default]))
  );
  const [sec, setSec] = useState(
    Object.fromEntries(SECURITY_SETTINGS.map(s => [s.key, s.default]))
  );
  const STORAGE_KEY = 'assigned_officer_badges';
  const [portal, setPortal] = useState({
    station: 'Cyber Crime Cell — Delhi District',
    jurisdiction: 'Delhi, NCR',
    code: 'DL-CYBER-01',
    assign: 'Round Robin (Automatic)',
    maxCases: '25',
    escalateHrs: '48',
  });
  const [badgeForm, setBadgeForm] = useState({ name: '', rank: 'Inspector', department: 'Cyber Crime Cell', badge: '' });
  const [badgeList, setBadgeList] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  });

  const setP = (k, v) => setPortal(p => ({ ...p, [k]: v }));
  const setBadgeField = (k, v) => setBadgeForm(f => ({ ...f, [k]: v }));

  function saveBadgeAssignment() {
    if (!badgeForm.name.trim()) return showToast('Officer name is required', 'error');
    if (!badgeForm.rank.trim()) return showToast('Officer rank is required', 'error');
    if (!badgeForm.department.trim()) return showToast('Department is required', 'error');
    if (!badgeForm.badge.trim()) return showToast('Badge ID is required', 'error');

    const updated = [...badgeList, { ...badgeForm }];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setBadgeList(updated);
    setBadgeForm({ name: '', rank: 'Inspector', department: 'Cyber Crime Cell', badge: '' });
    showToast('Badge assigned successfully!', 'success');
  }

  function removeBadge(index) {
    const updated = badgeList.filter((_, i) => i !== index);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setBadgeList(updated);
    showToast('Assigned badge removed.', 'info');
  }

  async function copyBadge(badge) {
    try {
      await navigator.clipboard.writeText(badge);
      showToast('Badge ID copied to clipboard.', 'success');
    } catch {
      showToast('Unable to copy badge. Please copy manually.', 'warning');
    }
  }

  function saveSettings() {
    showToast('Settings saved successfully!', 'success');
  }

  return (
    <div style={{ maxWidth: '820px' }}>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, color: 'var(--cyan)', letterSpacing: '2px', marginBottom: '1.5rem' }}>⚙️ PORTAL SETTINGS</div>

      {/* Notifications */}
      <SettingsBlock>
        <SectionTitle>🔔 NOTIFICATIONS</SectionTitle>
        {NOTIFICATION_SETTINGS.map(s => (
          <div key={s.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 0', borderBottom: '1px solid rgba(0,229,255,0.05)' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '0.93rem' }}>{s.label}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text2)', marginTop: '2px' }}>{s.desc}</div>
            </div>
            <Toggle on={notif[s.key]} onChange={() => setNotif(n => ({ ...n, [s.key]: !n[s.key] }))} />
          </div>
        ))}
      </SettingsBlock>

      {/* Security */}
      <SettingsBlock>
        <SectionTitle>🔒 SECURITY</SectionTitle>
        {SECURITY_SETTINGS.map(s => (
          <div key={s.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 0', borderBottom: '1px solid rgba(0,229,255,0.05)' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '0.93rem' }}>{s.label}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text2)', marginTop: '2px' }}>{s.desc}</div>
            </div>
            <Toggle on={sec[s.key]} onChange={() => setSec(n => ({ ...n, [s.key]: !n[s.key] }))} />
          </div>
        ))}
      </SettingsBlock>

      {/* Portal Configuration */}
      <SettingsBlock>
        <SectionTitle>🏛️ PORTAL CONFIGURATION</SectionTitle>
        <div style={{ marginBottom: '1.2rem' }}>
          <label style={lbl}>STATION NAME</label>
          <input style={inp} value={portal.station} onChange={e => setP('station', e.target.value)}
            onFocus={e => e.target.style.borderColor = 'var(--cyan)'}
            onBlur={e  => e.target.style.borderColor = 'rgba(0,229,255,0.15)'} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.2rem' }}>
          <div>
            <label style={lbl}>JURISDICTION</label>
            <input style={inp} value={portal.jurisdiction} onChange={e => setP('jurisdiction', e.target.value)}
              onFocus={e => e.target.style.borderColor = 'var(--cyan)'}
              onBlur={e  => e.target.style.borderColor = 'rgba(0,229,255,0.15)'} />
          </div>
          <div>
            <label style={lbl}>STATION CODE</label>
            <input style={inp} value={portal.code} onChange={e => setP('code', e.target.value)}
              onFocus={e => e.target.style.borderColor = 'var(--cyan)'}
              onBlur={e  => e.target.style.borderColor = 'rgba(0,229,255,0.15)'} />
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.2rem' }}>
          <div>
            <label style={lbl}>MAX CASES PER OFFICER</label>
            <input style={inp} type="number" value={portal.maxCases} onChange={e => setP('maxCases', e.target.value)}
              onFocus={e => e.target.style.borderColor = 'var(--cyan)'}
              onBlur={e  => e.target.style.borderColor = 'rgba(0,229,255,0.15)'} />
          </div>
          <div>
            <label style={lbl}>ESCALATE AFTER (HOURS)</label>
            <input style={inp} type="number" value={portal.escalateHrs} onChange={e => setP('escalateHrs', e.target.value)}
              onFocus={e => e.target.style.borderColor = 'var(--cyan)'}
              onBlur={e  => e.target.style.borderColor = 'rgba(0,229,255,0.15)'} />
          </div>
        </div>
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={lbl}>AUTO-ASSIGN NEW CASES TO</label>
          <select style={{ ...inp, cursor: 'pointer' }} value={portal.assign} onChange={e => setP('assign', e.target.value)}>
            {ASSIGN_OPTIONS.map(o => <option key={o}>{o}</option>)}
          </select>
        </div>
        <button onClick={saveSettings} style={{ padding: '12px 28px', background: 'linear-gradient(135deg,var(--blue),var(--cyan))', color: 'var(--navy)', fontFamily: 'var(--font-display)', fontSize: '0.82rem', fontWeight: 700, letterSpacing: '2px', border: 'none', cursor: 'pointer', clipPath: 'polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)', transition: 'all 0.3s' }}
          onMouseEnter={e => e.target.style.boxShadow = '0 0 22px rgba(0,229,255,0.4)'}
          onMouseLeave={e => e.target.style.boxShadow = 'none'}>
          💾 SAVE SETTINGS
        </button>
      </SettingsBlock>

      <SettingsBlock>
        <SectionTitle>🪪 BADGE ASSIGNMENTS</SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={lbl}>OFFICER NAME</label>
            <input style={inp} value={badgeForm.name} onChange={e => setBadgeField('name', e.target.value)}
              onFocus={e => e.target.style.borderColor = 'var(--cyan)'}
              onBlur={e => e.target.style.borderColor = 'rgba(0,229,255,0.15)'} />
          </div>
          <div>
            <label style={lbl}>RANK</label>
            <input style={inp} value={badgeForm.rank} onChange={e => setBadgeField('rank', e.target.value)}
              onFocus={e => e.target.style.borderColor = 'var(--cyan)'}
              onBlur={e => e.target.style.borderColor = 'rgba(0,229,255,0.15)'} />
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={lbl}>DEPARTMENT</label>
            <select style={{ ...inp, cursor: 'pointer' }} value={badgeForm.department} onChange={e => setBadgeField('department', e.target.value)}>
              {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label style={lbl}>BADGE ID</label>
            <input style={inp} value={badgeForm.badge} onChange={e => setBadgeField('badge', e.target.value)}
              onFocus={e => e.target.style.borderColor = 'var(--cyan)'}
              onBlur={e => e.target.style.borderColor = 'rgba(0,229,255,0.15)'} />
          </div>
        </div>
        <button onClick={saveBadgeAssignment} style={{ padding: '12px 24px', background: 'var(--cyan)', color: 'var(--navy)', fontFamily: 'var(--font-display)', fontSize: '0.82rem', fontWeight: 700, border: 'none', cursor: 'pointer', clipPath: 'polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)' }}>Assign Badge</button>

        {badgeList.length > 0 && (
          <div style={{ marginTop: '1.5rem' }}>
            <div style={{ fontWeight: 700, color: 'var(--cyan)', marginBottom: '1rem' }}>Saved Officer Badges</div>
            <div style={{ display: 'grid', gap: '0.85rem' }}>
              {badgeList.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', padding: '1rem', background: 'rgba(0,229,255,0.03)', border: '1px solid rgba(0,229,255,0.1)', borderRadius: '12px' }}>
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text)' }}>{item.name} • {item.rank}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text2)', marginTop: '2px' }}>{item.department} | {item.badge}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => copyBadge(item.badge)} style={{ padding: '8px 12px', background: 'var(--cyan)', color: 'var(--navy)', border: 'none', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700, clipPath: 'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)' }}>Copy</button>
                    <button onClick={() => removeBadge(idx)} style={{ padding: '8px 12px', background: 'rgba(255,23,68,0.12)', color: 'var(--red)', border: 'none', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700, clipPath: 'polygon(6px 0,100% 0,100% calc(100% - 6px),calc(100% - 6px) 100%,0 100%,0 6px)' }}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </SettingsBlock>

      {/* Danger zone */}
      <div style={{ background: 'rgba(255,23,68,0.04)', border: '1px solid rgba(255,23,68,0.2)', padding: '1.5rem' }}>
        <SectionTitle>⚠️ DANGER ZONE</SectionTitle>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {[
            { label: 'Export All Data',     color: 'var(--yellow)', bg: 'rgba(255,214,0,0.08)'   },
            { label: 'Reset Portal Config', color: 'var(--orange)', bg: 'rgba(255,109,0,0.08)'   },
            { label: 'Clear Audit Logs',    color: 'var(--red)',    bg: 'rgba(255,23,68,0.08)'    },
          ].map(b => (
            <button key={b.label} onClick={() => showToast(`${b.label} — confirm in full app`, 'warning')}
              style={{ padding: '10px 20px', background: b.bg, border: `1px solid ${b.color}`, color: b.color, fontFamily: 'var(--font-body)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.3s' }}>
              {b.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
