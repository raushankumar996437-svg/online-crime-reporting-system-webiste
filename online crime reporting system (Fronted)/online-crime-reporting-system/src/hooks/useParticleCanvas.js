// src/hooks/useParticleCanvas.js
import { useEffect, useRef } from 'react';

/**
 * Mounts a full-screen 3D particle canvas on the given canvas ref.
 * @param {'client'|'admin'} variant  - controls colour palette
 */
export function useParticleCanvas(canvasRef, variant = 'client') {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let W, H, animId;
    const pts = [];

    const COLORS = variant === 'admin'
      ? ['rgba(0,102,255,', 'rgba(170,0,255,', 'rgba(255,23,68,']
      : ['rgba(0,229,255,', 'rgba(0,102,255,', 'rgba(255,23,68,'];

    function resize() {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    class Particle {
      constructor() { this.reset(); }
      reset() {
        this.x  = Math.random() * W;
        this.y  = Math.random() * H;
        this.z  = Math.random() * 1200 + 200;
        this.vx = (Math.random() - 0.5) * 0.45;
        this.vy = (Math.random() - 0.5) * 0.45;
        this.vz = -Math.random() * 1.0 - 0.25;
        this.col= COLORS[Math.floor(Math.random() * COLORS.length)];
        this.a  = Math.random() * 0.6 + 0.2;
      }
      project() {
        const fov = 380;
        return {
          sx: ((this.x - W / 2) * fov / this.z) + W / 2,
          sy: ((this.y - H / 2) * fov / this.z) + H / 2,
          sc: fov / this.z,
        };
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.z += this.vz;
        if (this.z <= 1 || this.x < -200 || this.x > W + 200 || this.y < -200 || this.y > H + 200) {
          this.reset();
        }
      }
    }

    for (let i = 0; i < 180; i++) pts.push(new Particle());

    function drawGrid() {
      const col = variant === 'admin' ? 'rgba(0,102,255,0.03)' : 'rgba(0,229,255,0.025)';
      ctx.strokeStyle = col;
      ctx.lineWidth   = 0.5;
      for (let x = 0; x < W; x += 90) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    }

    function drawHexOverlay() {
      if (variant !== 'admin') return;
      ctx.strokeStyle = 'rgba(0,102,255,0.022)';
      ctx.lineWidth   = 0.6;
      for (let hx = 0; hx < W; hx += 160) {
        for (let hy = 0; hy < H; hy += 140) {
          const ox = hx + (Math.floor(hy / 140) % 2 === 0 ? 0 : 80);
          ctx.beginPath();
          for (let j = 0; j < 6; j++) {
            const a = j * Math.PI / 3;
            const px = ox + 45 * Math.cos(a), py = hy + 45 * Math.sin(a);
            j === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          }
          ctx.closePath(); ctx.stroke();
        }
      }
    }

    function drawCorners() {
      [[0, 0], [W, 0], [0, H], [W, H]].forEach(([cx, cy]) => {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 200);
        g.addColorStop(0, 'rgba(255,23,68,0.045)');
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.fillRect(cx - 200, cy - 200, 400, 400);
      });
    }

    let t = 0;
    function animate() {
      animId = requestAnimationFrame(animate);
      ctx.fillStyle = 'rgba(2,11,24,0.13)';
      ctx.fillRect(0, 0, W, H);
      drawGrid();
      drawHexOverlay();
      t += 0.005;

      // Connections
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const { sx, sy } = p.project();
        for (let j = i + 1; j < Math.min(i + 6, pts.length); j++) {
          const { sx: qx, sy: qy } = pts[j].project();
          const d = Math.hypot(sx - qx, sy - qy);
          if (d < 110) {
            ctx.beginPath();
            ctx.strokeStyle = `${p.col}${0.07 * (1 - d / 110)})`;
            ctx.lineWidth   = 0.5;
            ctx.moveTo(sx, sy); ctx.lineTo(qx, qy); ctx.stroke();
          }
        }
      }

      // Particles
      pts.forEach(p => {
        const { sx, sy, sc } = p.project();
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.4, sc * 1.8), 0, Math.PI * 2);
        ctx.fillStyle = `${p.col}${p.a * Math.min(sc * 2, 1)})`;
        ctx.fill();
        p.update();
      });

      // Pulse ring
      const r = (t * 140) % Math.max(W, H);
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,23,68,${Math.max(0, 0.04 * (1 - r / Math.max(W, H)))})`;
      ctx.lineWidth = 1; ctx.stroke();

      drawCorners();
    }
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [canvasRef, variant]);
}
