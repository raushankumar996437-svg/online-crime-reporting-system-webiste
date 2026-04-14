// src/pages/client/NotFoundPage.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div style={{
      minHeight: 'calc(100vh - 64px)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      textAlign: 'center', padding: '2rem',
    }}>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(5rem,15vw,10rem)', fontWeight: 900, color: 'rgba(0,229,255,0.15)', lineHeight: 1 }}>404</div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--cyan)', marginBottom: '0.5rem', letterSpacing: '3px' }}>PAGE NOT FOUND</div>
      <p style={{ color: 'var(--text2)', marginBottom: '2rem', maxWidth: '400px', lineHeight: 1.7 }}>
        The page you are looking for doesn't exist or has been moved.
      </p>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button onClick={() => navigate('/')} style={{
          padding: '12px 28px', background: 'var(--cyan)', color: 'var(--navy)',
          fontFamily: 'var(--font-display)', fontSize: '0.82rem', fontWeight: 700,
          letterSpacing: '2px', border: 'none', cursor: 'pointer',
          clipPath: 'polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)',
        }}>🏠 GO HOME</button>
        <button onClick={() => navigate(-1)} style={{
          padding: '12px 28px', background: 'transparent', color: 'var(--text)',
          fontFamily: 'var(--font-display)', fontSize: '0.82rem', fontWeight: 700,
          letterSpacing: '2px', border: '1px solid rgba(255,255,255,0.2)', cursor: 'pointer',
          clipPath: 'polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)',
        }}>← GO BACK</button>
      </div>
    </div>
  );
}
