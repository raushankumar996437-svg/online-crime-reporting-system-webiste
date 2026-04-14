// src/pages/client/FaqPage.jsx
import React, { useState } from 'react';
import { FAQ_DATA } from '../../data/constants.js';

export default function FaqPage() {
  const [open, setOpen] = useState(null);

  return (
    <div style={{ padding: '2rem 1rem 3rem', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem', fontWeight: 800, color: 'var(--cyan)', letterSpacing: '2px' }}>❓ FREQUENTLY ASKED QUESTIONS</div>
        <div style={{ fontSize: '0.88rem', color: 'var(--text2)', marginTop: '0.3rem' }}>Everything you need to know about SURAKSHA portal</div>
      </div>

      {FAQ_DATA.map((f, i) => (
        <div key={i} style={{ border: '1px solid var(--border)', marginBottom: '0.5rem', overflow: 'hidden' }}>
          <div
            onClick={() => setOpen(open === i ? null : i)}
            style={{ padding: '1.1rem 1.5rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 600, fontSize: '0.95rem', background: 'var(--card)', transition: 'all 0.3s', color: open === i ? 'var(--cyan)' : 'var(--text)' }}
          >
            <span>{f.q}</span>
            <span style={{ fontSize: '1.2rem', color: 'var(--cyan)', transform: open === i ? 'rotate(45deg)' : 'none', transition: 'transform 0.3s', flexShrink: 0, marginLeft: '1rem' }}>+</span>
          </div>
          <div style={{ maxHeight: open === i ? '300px' : 0, overflow: 'hidden', transition: 'max-height 0.4s ease', background: 'rgba(0,229,255,0.02)' }}>
            <div style={{ padding: '1rem 1.5rem', fontSize: '0.9rem', color: 'var(--text2)', lineHeight: 1.75 }}>{f.a}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
