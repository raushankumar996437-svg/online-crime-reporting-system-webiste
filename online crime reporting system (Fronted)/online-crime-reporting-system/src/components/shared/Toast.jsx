// src/components/shared/Toast.jsx
// ─── exports: Toast, ParticleBg ───────────────────────────────────────────────
import React, { useEffect, useRef } from 'react';
import { useParticleCanvas } from '../../hooks/useParticleCanvas.js';

/* ════════════════════════════════════════════════
   Toast notification
════════════════════════════════════════════════ */
export function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onDismiss, 3500);
    return () => clearTimeout(t);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const ICONS  = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  const COLORS = { success: 'var(--green)', error: 'var(--red)', info: 'var(--cyan)', warning: 'var(--yellow)' };
  const color  = COLORS[toast.type] || 'var(--cyan)';

  return (
    <div style={{
      position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 9999,
      background: 'rgba(4,15,35,0.98)',
      border: `1px solid ${color}`,
      padding: '1rem 1.5rem', minWidth: '280px', maxWidth: '380px',
      clipPath: 'polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)',
      display: 'flex', alignItems: 'center', gap: '0.75rem',
      animation: 'toastIn 0.4s ease forwards',
      fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--text)',
      boxShadow: `0 0 24px ${color}44`,
    }}>
      <span style={{ fontSize: '1.2rem', flexShrink: 0 }}>{ICONS[toast.type] || 'ℹ️'}</span>
      <span style={{ lineHeight: 1.4 }}>{toast.msg}</span>
      <span onClick={onDismiss} style={{ marginLeft: 'auto', cursor: 'pointer', opacity: 0.5, fontSize: '0.9rem', flexShrink: 0 }}>✕</span>
    </div>
  );
}

/* ════════════════════════════════════════════════
   3-D particle background canvas
════════════════════════════════════════════════ */
export function ParticleBg({ variant = 'client' }) {
  const ref = useRef(null);
  useParticleCanvas(ref, variant);
  return (
    <>
      <canvas ref={ref} className="bg-canvas" />
      <div className="danger-overlay" />
      {variant === 'client' ? <div className="scan-h" /> : <div className="scan-v" />}
    </>
  );
}
