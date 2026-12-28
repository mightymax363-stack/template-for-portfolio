import {
  useEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ABOUT } from '../data/portfolioData';
import { ColorSweepText } from './ScrollTextFX';

gsap.registerPlugin(ScrollTrigger);

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

export function AboutSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const leftColRef = useRef<HTMLDivElement | null>(null);
  const swingRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);

  // Physics state stored in refs so updates never trigger React re-renders
  const physicsRef = useRef({
    rz: 0,
    vrz: 0,
    targetRz: 0,
    ry: 0,
    vry: 0,
    targetRy: 0,
    rx: 0,
    vrx: 0,
    targetRx: 0,
    dragging: false,
    hovering: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    startRz: 0,
    lastX: 0,
    lastTime: 0,
    glareX: 50,
    glareY: 30,
  });
  const wakePhysicsRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion || !leftColRef.current) return;

      gsap.fromTo(
        leftColRef.current.children,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 78%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let prevTime = performance.now();

    const step = (now: number) => {
      const dt = clamp((now - prevTime) / 1000, 0.001, 0.04);
      prevTime = now;

      const p = physicsRef.current;

      if (!p.dragging) {
        const targetZ = p.hovering ? p.targetRz : 0;
        const targetY = p.hovering ? p.targetRy : 0;
        const targetX = p.hovering ? p.targetRx : 0;

        // Damped spring pendulum dynamics
        const stiffnessZ = 34;
        const dampingZ = 4.6;
        const accZ = (targetZ - p.rz) * stiffnessZ - p.vrz * dampingZ;
        p.vrz += accZ * dt;
        p.rz += p.vrz * dt;

        const stiffnessY = 48;
        const dampingY = 7.2;
        const accY = (targetY - p.ry) * stiffnessY - p.vry * dampingY;
        p.vry += accY * dt;
        p.ry += p.vry * dt;

        const stiffnessX = 48;
        const dampingX = 7.6;
        const accX = (targetX - p.rx) * stiffnessX - p.vrx * dampingX;
        p.vrx += accX * dt;
        p.rx += p.vrx * dt;
      }

      const swingEl = swingRef.current;
      if (swingEl) {
        swingEl.style.transform = `perspective(1200px) rotateZ(${p.rz.toFixed(
          3
        )}deg) rotateY(${p.ry.toFixed(3)}deg) rotateX(${p.rx.toFixed(3)}deg)`;
      }

      const glareEl = glareRef.current;
      if (glareEl) {
        const gx = clamp(50 - p.ry * 2.4 + p.rz * 0.8, 8, 92);
        const gy = clamp(32 + p.rx * 2.6, 8, 86);
        const intensity = p.hovering || p.dragging ? 0.24 : 0.11;
        glareEl.style.background = `radial-gradient(280px circle at ${gx.toFixed(
          1
        )}% ${gy.toFixed(1)}%, rgba(250, 245, 236, ${intensity}), rgba(207, 169, 110, ${(
          intensity * 0.42
        ).toFixed(3)}) 34%, transparent 72%)`;
      }

      const shadowEl = shadowRef.current;
      if (shadowEl) {
        const shiftX = -p.rz * 2.6;
        const scaleX = clamp(1 - Math.abs(p.ry) * 0.012 + Math.abs(p.rz) * 0.004, 0.84, 1.15);
        const opacity = clamp(0.88 - Math.abs(p.rz) * 0.012, 0.48, 0.92);
        shadowEl.style.transform = `translate3d(${shiftX.toFixed(1)}px, 0, 0) scaleX(${scaleX.toFixed(
          3
        )})`;
        shadowEl.style.opacity = opacity.toFixed(3);
      }

      const atRest =
        !p.dragging &&
        !p.hovering &&
        Math.abs(p.rz) < 0.01 &&
        Math.abs(p.vrz) < 0.002 &&
        Math.abs(p.ry) < 0.01 &&
        Math.abs(p.vry) < 0.002 &&
        Math.abs(p.rx) < 0.01 &&
        Math.abs(p.vrx) < 0.002;

      if (!atRest && !prefersReducedMotion) {
        rafId = window.requestAnimationFrame(step);
      } else {
        rafId = 0;
      }
    };

    const wake = () => {
      if (!rafId) {
        prevTime = performance.now();
        rafId = window.requestAnimationFrame(step);
      }
    };
    wakePhysicsRef.current = wake;
    wake();

    return () => {
      wakePhysicsRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    p.dragging = true;
    p.pointerId = e.pointerId;
    p.startX = e.clientX;
    p.startY = e.clientY;
    p.startRz = p.rz;
    p.lastX = e.clientX;
    p.lastTime = performance.now();
    p.vrz = 0;
    p.vry = 0;
    p.vrx = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    wakePhysicsRef.current?.();
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = rect.width ? (e.clientX - rect.left) / rect.width - 0.5 : 0;
    const ny = rect.height ? (e.clientY - rect.top) / rect.height - 0.5 : 0;

    if (p.dragging && p.pointerId === e.pointerId) {
      const dx = e.clientX - p.startX;
      const now = performance.now();
      const dt = Math.max((now - p.lastTime) / 1000, 0.008);
      const velocityX = (e.clientX - p.lastX) / dt;

      // Dragging left swings bottom left (positive rotateZ around top nail)
      const nextRz = clamp(p.startRz - dx * 0.125, -26, 26);
      p.vrz = clamp(-velocityX * 0.11, -180, 180);
      p.rz = nextRz;
      p.ry = clamp(dx * 0.055, -18, 18);
      p.rx = clamp(-ny * 10, -8, 8);
      p.lastX = e.clientX;
      p.lastTime = now;
      return;
    }

    p.hovering = true;
    p.targetRz = clamp(-nx * 5.2, -5, 5);
    p.targetRy = clamp(nx * 14, -10, 10);
    p.targetRx = clamp(-ny * 9, -7, 7);
    wakePhysicsRef.current?.();
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (p.dragging && p.pointerId === e.pointerId) {
      p.dragging = false;
      p.pointerId = -1;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      // Subtle bounce impulse when released
      p.vry = -p.ry * 2.2;
      wakePhysicsRef.current?.();
    }
  };

  const handlePointerLeave = () => {
    const p = physicsRef.current;
    if (p.dragging) return;
    p.hovering = false;
    p.targetRz = 0;
    p.targetRy = 0;
    p.targetRx = 0;
    wakePhysicsRef.current?.();
  };

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative z-20 py-24 md:py-32 border-t border-[#e8d5b7]/10"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
        {/* Left bio column */}
        <div ref={leftColRef} className="lg:col-span-7">
          <p className="text-[#cfa96e] text-xs font-semibold uppercase tracking-[0.22em]">
            {ABOUT.eyebrow}
          </p>

          <h2 className="mt-3 font-display font-light text-5xl md:text-7xl uppercase tracking-tight text-[#faf5ec] leading-[0.95]">
            ABOUT ME<span className="text-[#cfa96e]">.</span>
          </h2>

          <div className="mt-4 h-1.5 w-24 rounded-full bg-[#cfa96e]" />

          <div className="gold-halo mt-10">
            <div className="glass glass-panel-card rounded-3xl p-6 md:p-10 space-y-8">
              <ColorSweepText
                paragraphs={ABOUT.paragraphs}
                className="space-y-5 text-base md:text-lg"
              />

              <div className="pt-4 border-t border-[#e8d5b7]/15 space-y-6">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#c8bfa9] mb-3">
                    Technologies
                  </h3>
                  <div className="flex flex-wrap gap-2.5">
                    {ABOUT.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="glass-chip rounded-full px-4 py-1.5 text-sm font-medium"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#c8bfa9] mb-3">
                    Areas of Focus
                  </h3>
                  <div className="flex flex-wrap gap-2.5">
                    {ABOUT.focusAreas.map((area) => (
                      <span
                        key={area}
                        className="ring-1 ring-[#cfa96e]/40 bg-[#cfa96e]/12 text-[#f3e4cb] rounded-full px-4 py-1.5 text-sm font-medium"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right sticky nail-hung 3D pendulum frame */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 flex flex-col items-center">
          <div className="hang-rig w-full max-w-[360px]">
            {/* Metallic wall nail */}
            <div className="hang-nail" aria-hidden="true" />

            {/* Pivoting swing assembly */}
            <div
              ref={swingRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onPointerLeave={handlePointerLeave}
              className="hang-swing flex flex-col items-center"
              role="img"
              aria-label="Interactive portrait frame of Aswin — drag or hover to swing"
            >
              {/* V-strings + corner grommets */}
              <div className="relative w-[300px] sm:w-[340px] lg:w-[22.5rem] h-16 pointer-events-none">
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="w-full h-full overflow-visible"
                  aria-hidden="true"
                >
                  <defs>
                    <filter id="cordGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feDropShadow
                        dx="0"
                        dy="1"
                        stdDeviation="1.6"
                        floodColor="#cfa96e"
                        floodOpacity="0.42"
                      />
                    </filter>
                  </defs>
                  <line
                    x1="50"
                    y1="0"
                    x2="12"
                    y2="100"
                    stroke="#8f6f3b"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    filter="url(#cordGlow)"
                  />
                  <line
                    x1="50"
                    y1="0"
                    x2="88"
                    y2="100"
                    stroke="#8f6f3b"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    filter="url(#cordGlow)"
                  />
                  <line
                    x1="50"
                    y1="0"
                    x2="12"
                    y2="100"
                    stroke="#cfa96e"
                    strokeOpacity="0.82"
                    strokeWidth="0.75"
                    strokeLinecap="round"
                  />
                  <line
                    x1="50"
                    y1="0"
                    x2="88"
                    y2="100"
                    stroke="#cfa96e"
                    strokeOpacity="0.82"
                    strokeWidth="0.75"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Left & Right antique gold grommet rings */}
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-[12%] -translate-x-1/2 translate-y-1/2 z-20 w-3.5 h-3.5 rounded-full border-2 border-[#cfa96e] bg-[#090e1c] shadow-[0_0_0_2px_rgba(9,14,28,0.8),0_0_12px_rgba(207,169,110,0.42)]"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-[88%] -translate-x-1/2 translate-y-1/2 z-20 w-3.5 h-3.5 rounded-full border-2 border-[#cfa96e] bg-[#090e1c] shadow-[0_0_0_2px_rgba(9,14,28,0.8),0_0_12px_rgba(207,169,110,0.42)]"
                />
              </div>

              {/* Outer 24px frame with 10px padding -> inner 14px exact radius harmony */}
              <div className="hang-frame w-[300px] sm:w-[340px] lg:w-[22.5rem] p-2.5 rounded-[24px]">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[14px] bg-[#090e1c]">
                  <img
                    src={ABOUT.portrait}
                    alt={`${ABOUT.name} — ${ABOUT.role}`}
                    draggable={false}
                    className="w-full h-full object-cover object-top select-none pointer-events-none saturate-[0.76] sepia-[0.24] contrast-[1.04]"
                  />

                  {/* Subtle royal navy-gold bottom vignette scrim */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#090e1c]/95 via-[#0f1830]/60 to-transparent pointer-events-none"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-1/3 pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(ellipse 90% 80% at 50% 100%, rgba(207,169,110,0.22), transparent 72%)',
                    }}
                  />

                  {/* Specular sheen moving dynamically with tilt */}
                  <div ref={glareRef} className="hang-glare" aria-hidden="true" />

                  {/* Bottom identity overlay */}
                  <div className="absolute inset-x-0 bottom-0 z-10 p-5 flex flex-col gap-1">
                    <p className="font-display font-normal text-3xl tracking-tight text-[#faf5ec] leading-none">
                      {ABOUT.name}
                    </p>
                    <p className="text-[#e8d5b7] text-xs font-semibold tracking-[0.18em] uppercase">
                      {ABOUT.role}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Dynamic ellipse shadow */}
            <div ref={shadowRef} className="hang-shadow" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
