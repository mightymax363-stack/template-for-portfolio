import { useEffect, useRef } from 'react';

interface BokehParticle {
  x: number;
  y: number;
  z: number;
  radius: number;
  vx: number;
  vy: number;
  baseAlpha: number;
  phase: number;
  swayAmp: number;
  swaySpeed: number;
  tone: 'champagne' | 'gold' | 'ivory';
}

const PARTICLE_COUNT = 75;

export function AtmosphereCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let rafId = 0;
    let disposed = false;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = Math.max(window.innerWidth, 1);
      height = Math.max(window.innerHeight, 1);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const pointer = {
      x: 0.5,
      y: 0.5,
      tx: 0.5,
      ty: 0.5,
    };

    let targetScrollY = window.scrollY;
    let smoothScrollY = window.scrollY;

    const onMouseMove = (e: MouseEvent) => {
      pointer.tx = e.clientX / Math.max(width, 1);
      pointer.ty = e.clientY / Math.max(height, 1);
    };

    const onScroll = () => {
      targetScrollY = window.scrollY;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const particles: BokehParticle[] = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const pick = Math.random();
      const isLargeBokeh = i % 7 === 0;
      const tone: BokehParticle['tone'] =
        i % 9 === 0 ? 'ivory' : pick > 0.36 ? 'champagne' : 'gold';

      return {
        x: Math.random(),
        y: Math.random(),
        z: 0.35 + Math.random() * 0.85,
        radius: isLargeBokeh ? 4.2 + Math.random() * 2.8 : 1.5 + Math.random() * 2.8,
        vx: (Math.random() - 0.38) * 0.00014,
        vy: -0.00008 - Math.random() * 0.00018,
        baseAlpha: isLargeBokeh ? 0.12 + Math.random() * 0.16 : 0.2 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
        swayAmp: 0.00006 + Math.random() * 0.00008,
        swaySpeed: 0.00045 + Math.random() * 0.00065,
        tone,
      };
    });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const motionScale = reducedMotion ? 0.2 : 1;

    const render = (now: number) => {
      if (disposed) return;

      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;
      smoothScrollY += (targetScrollY - smoothScrollY) * 0.07;

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      const pxOffset = (pointer.x - 0.5) * 44;
      const pyOffset = (pointer.y - 0.5) * 34;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        p.x += (p.vx + Math.sin(now * p.swaySpeed + p.phase) * p.swayAmp) * motionScale;
        p.y += p.vy * (0.7 + p.z * 0.55) * motionScale;

        if (p.y < -0.06) {
          p.y = 1.06;
          p.x = Math.random();
        } else if (p.y > 1.08) {
          p.y = -0.06;
          p.x = Math.random();
        }

        if (p.x < -0.05) p.x = 1.05;
        if (p.x > 1.05) p.x = -0.05;

        const scrollShift = ((smoothScrollY * 0.00018 * p.z) % 1.12);
        let ny = (p.y - scrollShift) % 1.12;
        if (ny < -0.06) ny += 1.12;

        const sx = p.x * width - pxOffset * p.z;
        const sy = ny * height - pyOffset * p.z;

        const twinkle = 0.68 + Math.sin(now * 0.0014 + p.phase) * 0.32;
        const alpha = p.baseAlpha * twinkle;
        const haloRadius = p.radius * (p.radius > 4 ? 3.8 : 3.2);

        const coreRgb =
          p.tone === 'ivory'
            ? '250, 245, 236'
            : p.tone === 'gold'
              ? '207, 169, 110'
              : '232, 213, 183';
        const haloRgb =
          p.tone === 'ivory'
            ? '232, 213, 183'
            : p.tone === 'gold'
              ? '108, 130, 188'
              : '168, 130, 70';
        const outerHaloRgb =
          p.tone === 'ivory' ? '168, 130, 70' : '64, 88, 152';

        const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, haloRadius);
        grad.addColorStop(0, `rgba(${coreRgb}, ${Math.min(0.78, alpha * 1.05)})`);
        grad.addColorStop(0.28, `rgba(${coreRgb}, ${alpha * 0.48})`);
        grad.addColorStop(0.62, `rgba(${haloRgb}, ${alpha * 0.16})`);
        grad.addColorStop(0.84, `rgba(${outerHaloRgb}, ${alpha * 0.08})`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, haloRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = 'source-over';
      if (!reducedMotion && !document.hidden) {
        rafId = requestAnimationFrame(render);
      } else {
        rafId = 0;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!disposed && !reducedMotion && !rafId) {
        rafId = requestAnimationFrame(render);
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    rafId = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <>
      <div className="ambient" aria-hidden="true">
        <div className="o1" />
        <div className="o3" />
      </div>
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
      />
    </>
  );
}
