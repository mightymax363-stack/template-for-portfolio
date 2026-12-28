import { useEffect, useRef } from 'react';
import { Loader2 } from 'lucide-react';

export interface VenomButtonProps {
  label: string;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  loading?: boolean;
  disabled?: boolean;
  width?: number;
  height?: number;
  className?: string;
}

interface TendrilConfig {
  t: number; // 0..1 around pill perimeter
  baseLen: number;
  baseWidth: number;
  phase: number;
  freq: number;
  amp: number;
  reachFactor: number;
  bendBias: number;
}

const TENDRIL_COUNT = 12;
const CANVAS_PAD_X = 240;
const CANVAS_HEIGHT = 260;

function samplePillPerimeter(
  tNorm: number,
  halfW: number,
  halfH: number
): { x: number; y: number; nx: number; ny: number } {
  const r = Math.min(halfH, halfW);
  const straight = Math.max(0, (halfW - r) * 2);
  const arcLen = Math.PI * r;
  const perim = straight * 2 + arcLen * 2;
  let d = (((tNorm % 1) + 1) % 1) * perim;

  // Top straight edge (left -> right)
  if (d <= straight) {
    return { x: -straight / 2 + d, y: -halfH, nx: 0, ny: -1 };
  }
  d -= straight;

  // Right semicircle (-PI/2 -> +PI/2)
  if (d <= arcLen) {
    const a = -Math.PI / 2 + (d / arcLen) * Math.PI;
    return {
      x: straight / 2 + Math.cos(a) * r,
      y: Math.sin(a) * r,
      nx: Math.cos(a),
      ny: Math.sin(a),
    };
  }
  d -= arcLen;

  // Bottom straight edge (right -> left)
  if (d <= straight) {
    return { x: straight / 2 - d, y: halfH, nx: 0, ny: 1 };
  }
  d -= straight;

  // Left semicircle (+PI/2 -> 3*PI/2)
  const a = Math.PI / 2 + (d / arcLen) * Math.PI;
  return {
    x: -straight / 2 + Math.cos(a) * r,
    y: Math.sin(a) * r,
    nx: Math.cos(a),
    ny: Math.sin(a),
  };
}

function drawRoundedPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const r = Math.min(w, h) / 2;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(x + r, y + h);
  ctx.arc(x + r, y + r, r, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.closePath();
}

export function VenomButton({
  label,
  href,
  onClick,
  type = 'button',
  loading = false,
  disabled = false,
  width = 210,
  height = 58,
  className = '',
}: VenomButtonProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hoverStateRef = useRef({
    hovered: false,
    hoverLevel: 0,
    cursorX: 0,
    cursorY: 0,
    targetX: 0,
    targetY: 0,
  });

  const canvasW = width + CANVAS_PAD_X;
  const canvasH = CANVAS_HEIGHT;

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(canvasW * dpr);
    canvas.height = Math.floor(canvasH * dpr);
    canvas.style.width = `${canvasW}px`;
    canvas.style.height = `${canvasH}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = canvasW / 2;
    const cy = canvasH / 2;
    const halfW = width / 2;
    const halfH = height / 2;

    const tendrils: TendrilConfig[] = Array.from({ length: TENDRIL_COUNT }, (_, i) => {
      const seed = (i * 1.6180339) % 1;
      return {
        t: (i + 0.35 * (seed - 0.5)) / TENDRIL_COUNT,
        baseLen: 22 + (i % 3) * 7 + seed * 10,
        baseWidth: 5.8 + (i % 2) * 2.4 + seed * 2.2,
        phase: i * 1.15,
        freq: 1.4 + seed * 1.1,
        amp: 7 + seed * 7,
        reachFactor: 0.72 + seed * 0.44,
        bendBias: (i % 2 === 0 ? 1 : -1) * (0.45 + seed * 0.45),
      };
    });

    const onEnter = (e: MouseEvent) => {
      const rect = wrap.getBoundingClientRect();
      hoverStateRef.current.hovered = true;
      hoverStateRef.current.targetX = e.clientX - (rect.left + rect.width / 2);
      hoverStateRef.current.targetY = e.clientY - (rect.top + rect.height / 2);
    };

    const onMove = (e: MouseEvent) => {
      const rect = wrap.getBoundingClientRect();
      hoverStateRef.current.targetX = e.clientX - (rect.left + rect.width / 2);
      hoverStateRef.current.targetY = e.clientY - (rect.top + rect.height / 2);
    };

    const onLeave = () => {
      hoverStateRef.current.hovered = false;
      hoverStateRef.current.targetX = 0;
      hoverStateRef.current.targetY = 0;
    };

    wrap.addEventListener('mouseenter', onEnter);
    wrap.addEventListener('mousemove', onMove);
    wrap.addEventListener('mouseleave', onLeave);

    let rafId = 0;
    let disposed = false;
    const start = performance.now();

    const drawTendril = (cfg: TendrilConfig, time: number, hover: number, mx: number, my: number) => {
      const anchor = samplePillPerimeter(cfg.t, halfW - 3, halfH - 3);
      const ax = cx + anchor.x;
      const ay = cy + anchor.y;

      const toMx = mx - anchor.x;
      const toMy = my - anchor.y;
      const distToMouse = Math.hypot(toMx, toMy) || 1;
      const mdx = toMx / distToMouse;
      const mdy = toMy / distToMouse;

      const alignment = Math.max(0, anchor.nx * mdx + anchor.ny * mdy);
      const influence = hover * Math.pow(alignment, 0.85);

      const waveA = Math.sin(time * cfg.freq + cfg.phase);
      const waveB = Math.cos(time * (cfg.freq * 0.72) + cfg.phase * 1.4);

      const reach =
        cfg.baseLen * (0.78 + 0.28 * Math.sin(time * 0.9 + cfg.phase)) +
        influence * Math.min(78, 30 + distToMouse * 0.56) * cfg.reachFactor;

      const dirX = anchor.nx * (1 - influence * 0.62) + mdx * (influence * 0.62);
      const dirY = anchor.ny * (1 - influence * 0.62) + mdy * (influence * 0.62);
      const dirMag = Math.hypot(dirX, dirY) || 1;
      const ux = dirX / dirMag;
      const uy = dirY / dirMag;
      const px = -uy;
      const py = ux;

      const segments = 9;
      const pts: Array<{ x: number; y: number; w: number }> = [];

      for (let s = 0; s <= segments; s++) {
        const f = s / segments;
        const sway =
          (Math.sin(time * (cfg.freq + 0.6) + cfg.phase - f * 3.1) * cfg.amp +
            waveA * 3.2 +
            waveB * 2.1 * cfg.bendBias) *
          Math.pow(f, 1.35) *
          (1 + influence * 0.5);

        const curveLift = cfg.bendBias * 6 * Math.sin(f * Math.PI) * (1 - influence * 0.45);
        const x = ax + ux * (reach * f) + px * (sway + curveLift);
        const y = ay + uy * (reach * f) + py * (sway + curveLift);
        const w = cfg.baseWidth * Math.pow(1 - f, 1.55) + 0.65 * (1 - f);
        pts.push({ x, y, w });
      }

      const leftEdge: Array<{ x: number; y: number }> = [];
      const rightEdge: Array<{ x: number; y: number }> = [];

      for (let s = 0; s < pts.length; s++) {
        const prev = pts[Math.max(0, s - 1)];
        const next = pts[Math.min(pts.length - 1, s + 1)];
        const tx = next.x - prev.x;
        const ty = next.y - prev.y;
        const len = Math.hypot(tx, ty) || 1;
        const nx = -ty / len;
        const ny = tx / len;

        leftEdge.push({ x: pts[s].x + nx * pts[s].w, y: pts[s].y + ny * pts[s].w });
        rightEdge.push({ x: pts[s].x - nx * pts[s].w, y: pts[s].y - ny * pts[s].w });
      }

      ctx.beginPath();
      ctx.moveTo(leftEdge[0].x, leftEdge[0].y);
      for (let s = 1; s < leftEdge.length; s++) {
        const prev = leftEdge[s - 1];
        const curr = leftEdge[s];
        ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
      }
      const tip = pts[pts.length - 1];
      ctx.lineTo(tip.x, tip.y);
      for (let s = rightEdge.length - 1; s >= 0; s--) {
        const curr = rightEdge[s];
        const next = rightEdge[Math.max(0, s - 1)];
        ctx.quadraticCurveTo(curr.x, curr.y, (curr.x + next.x) * 0.5, (curr.y + next.y) * 0.5);
      }
      ctx.closePath();

      // Glossy royal navy obsidian symbiote body
      const bodyGrad = ctx.createLinearGradient(ax, ay, tip.x, tip.y);
      bodyGrad.addColorStop(0, '#090e1c');
      bodyGrad.addColorStop(0.55, '#0c1428');
      bodyGrad.addColorStop(1, influence > 0.25 ? '#24201f' : '#14203b');
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      // Subtle burnished champagne-gold rim sheen along tendril edge
      ctx.strokeStyle = `rgba(232, 213, 183, ${0.24 + influence * 0.52 + hover * 0.1})`;
      ctx.lineWidth = 0.8 + influence * 0.55;
      ctx.stroke();
    };

    const render = (now: number) => {
      if (disposed) return;

      const t = (now - start) * 0.001;
      const st = hoverStateRef.current;
      const targetHover = st.hovered ? 1 : 0;
      st.hoverLevel += (targetHover - st.hoverLevel) * 0.1;
      st.cursorX += (st.targetX - st.cursorX) * 0.16;
      st.cursorY += (st.targetY - st.cursorY) * 0.16;

      const hover = st.hoverLevel;
      ctx.clearRect(0, 0, canvasW, canvasH);

      // 1. Outer warm golden-champagne ambient halo behind the pill
      const breathe = 0.94 + Math.sin(t * 2.1) * 0.06;
      const haloRx = (halfW + 76 + hover * 28) * breathe;
      const haloRy = (halfH + 46 + hover * 22) * breathe;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, haloRy / haloRx);
      const halo = ctx.createRadialGradient(0, 0, halfH * 0.35, 0, 0, haloRx);
      halo.addColorStop(0, `rgba(207, 169, 110, ${0.3 + hover * 0.26})`);
      halo.addColorStop(0.42, `rgba(232, 213, 183, ${0.15 + hover * 0.16})`);
      halo.addColorStop(0.75, `rgba(168, 130, 70, ${0.06 + hover * 0.08})`);
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, haloRx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2. 12 organic articulated royal navy obsidian tendrils
      for (let i = 0; i < tendrils.length; i++) {
        drawTendril(tendrils[i], t, hover, st.cursorX, st.cursorY);
      }

      // 3. Glossy deep royal navy liquid pill
      const pillX = cx - halfW;
      const pillY = cy - halfH;

      ctx.save();
      ctx.shadowColor = `rgba(207, 169, 110, ${0.38 + hover * 0.3})`;
      ctx.shadowBlur = 18 + hover * 18;
      drawRoundedPill(ctx, pillX, pillY, width, height);
      const pillGrad = ctx.createLinearGradient(0, pillY, 0, pillY + height);
      pillGrad.addColorStop(0, '#162447');
      pillGrad.addColorStop(0.38, '#0f1933');
      pillGrad.addColorStop(1, '#0b1328');
      ctx.fillStyle = pillGrad;
      ctx.fill();
      ctx.restore();

      // Subtle inner champagne-gold base glow clipped to pill
      ctx.save();
      drawRoundedPill(ctx, pillX, pillY, width, height);
      ctx.clip();

      const bottomGlow = ctx.createRadialGradient(
        cx,
        pillY + height + 6,
        2,
        cx,
        pillY + height + 6,
        width * 0.56
      );
      bottomGlow.addColorStop(0, `rgba(207, 169, 110, ${0.28 + hover * 0.24})`);
      bottomGlow.addColorStop(0.55, `rgba(168, 130, 70, ${0.12 + hover * 0.12})`);
      bottomGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bottomGlow;
      ctx.fillRect(pillX, pillY, width, height);

      // Crisp top pearl-ivory specular highlight arc
      const specGrad = ctx.createLinearGradient(pillX + 18, pillY, pillX + width - 18, pillY);
      specGrad.addColorStop(0, 'rgba(250, 245, 236, 0)');
      specGrad.addColorStop(0.28, `rgba(250, 245, 236, ${0.28 + hover * 0.18})`);
      specGrad.addColorStop(0.5, `rgba(250, 245, 236, ${0.52 + hover * 0.24})`);
      specGrad.addColorStop(0.72, `rgba(250, 245, 236, ${0.26 + hover * 0.16})`);
      specGrad.addColorStop(1, 'rgba(250, 245, 236, 0)');
      ctx.strokeStyle = specGrad;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(pillX + halfH * 0.72, pillY + 1.5);
      ctx.lineTo(pillX + width - halfH * 0.72, pillY + 1.5);
      ctx.stroke();

      ctx.restore();

      // Golden champagne rim border
      drawRoundedPill(ctx, pillX + 0.5, pillY + 0.5, width - 1, height - 1);
      const rimGrad = ctx.createLinearGradient(pillX, pillY, pillX + width, pillY + height);
      rimGrad.addColorStop(0, `rgba(232, 213, 183, ${0.62 + hover * 0.3})`);
      rimGrad.addColorStop(0.5, `rgba(207, 169, 110, ${0.68 + hover * 0.26})`);
      rimGrad.addColorStop(1, `rgba(232, 213, 183, ${0.56 + hover * 0.34})`);
      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = 1.35 + hover * 0.35;
      ctx.stroke();

      if (inView && !document.hidden) {
        rafId = requestAnimationFrame(render);
      } else {
        rafId = 0;
      }
    };

    let inView = true;
    const startLoop = () => {
      if (!disposed && inView && !document.hidden && !rafId) {
        rafId = requestAnimationFrame(render);
      }
    };
    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        if (inView) startLoop();
        else stopLoop();
      },
      { rootMargin: '120px' }
    );
    observer.observe(wrap);

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    rafId = requestAnimationFrame(render);

    return () => {
      disposed = true;
      stopLoop();
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      wrap.removeEventListener('mouseenter', onEnter);
      wrap.removeEventListener('mousemove', onMove);
      wrap.removeEventListener('mouseleave', onLeave);
    };
  }, [canvasW, canvasH, width, height]);

  const innerStyle = { width: `${width}px`, height: `${height}px` };
  const innerClassName =
    'relative z-10 inline-flex items-center justify-center gap-2 rounded-full bg-transparent font-sans text-[12px] font-semibold uppercase tracking-[0.14em] text-[#faf5ec] transition-transform duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60';

  const content = loading ? (
    <>
      <Loader2 className="h-4 w-4 animate-spin text-[#e8d5b7]" aria-hidden="true" />
      <span>Sending...</span>
    </>
  ) : (
    <span>{label}</span>
  );

  return (
    <div
      ref={wrapRef}
      className={`relative inline-flex items-center justify-center ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        aria-hidden="true"
      />
      {href && !disabled && !loading ? (
        <a
          href={href}
          onClick={onClick}
          style={innerStyle}
          className={innerClassName}
        >
          {content}
        </a>
      ) : (
        <button
          type={type}
          onClick={onClick}
          disabled={disabled || loading}
          style={innerStyle}
          className={innerClassName}
        >
          {content}
        </button>
      )}
    </div>
  );
}
