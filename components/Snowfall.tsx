import React, { useEffect, useRef } from 'react';

// Light snow over the whole page. Never blocks clicks, stays under the navbar and pop-ups,
// and is skipped for visitors who ask their device for less motion.
const Snowfall: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // One pre-drawn flake: a very pale blue so it also shows on white sections.
    const flake = document.createElement('canvas');
    flake.width = flake.height = 32;
    const f = flake.getContext('2d')!;
    const g = f.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(240,247,255,1)');
    g.addColorStop(0.45, 'rgba(214,231,250,.95)');
    g.addColorStop(0.75, 'rgba(190,214,242,.5)');
    g.addColorStop(1, 'rgba(190,214,242,0)');
    f.fillStyle = g;
    f.fillRect(0, 0, 32, 32);

    let w = 0;
    let h = 0;
    const make = (anywhere: boolean) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -12,
      size: 4 + Math.random() * 8,
      speed: 22 + Math.random() * 45, // px per second
      sway: 8 + Math.random() * 22,
      phase: Math.random() * Math.PI * 2,
    });
    let flakes: ReturnType<typeof make>[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const widthChanged = window.innerWidth !== w;
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Phones resize constantly as the address bar hides; only re-seed on a real width change.
      if (widthChanged) {
        flakes = Array.from({ length: Math.min(90, Math.max(30, Math.round(w / 14))) }, () => make(true));
      }
    };
    resize();
    window.addEventListener('resize', resize);

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      flakes.forEach((p, i) => {
        p.y += p.speed * dt;
        p.phase += dt * 0.8;
        if (p.y > h + 12) flakes[i] = make(false);
        ctx.globalAlpha = 0.45 + p.size / 24;
        ctx.drawImage(flake, p.x + Math.sin(p.phase) * p.sway, p.y, p.size, p.size);
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="fixed inset-0 w-full h-full z-[55] pointer-events-none" />;
};

export default Snowfall;
