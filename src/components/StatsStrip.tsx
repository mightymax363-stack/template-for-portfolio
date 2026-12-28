import { useEffect, useRef, type MouseEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STATS } from '../data/portfolioData';
import { MaskedHeadlineTransition } from './ScrollTextFX';

gsap.registerPlugin(ScrollTrigger);

export function StatsStrip() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const numberRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        STATS.forEach((stat, idx) => {
          const el = numberRefs.current[idx];
          if (el) el.textContent = String(stat.value);
        });
        return;
      }

      if (panelRef.current) {
        gsap.fromTo(
          panelRef.current,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 84%',
              once: true,
            },
          }
        );
      }

      STATS.forEach((stat, idx) => {
        const el = numberRefs.current[idx];
        if (!el) return;

        el.textContent = '0';
        const counter = { val: 0 };

        gsap.to(counter, {
          val: stat.value,
          duration: 1.5,
          delay: idx * 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 82%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = String(Math.round(counter.val));
          },
          onComplete: () => {
            el.textContent = String(stat.value);
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const panel = panelRef.current;
    if (!panel) return;
    const rect = panel.getBoundingClientRect();
    panel.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    panel.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <section
      id="stats"
      ref={sectionRef}
      className="relative z-20 py-20 md:py-24 px-4 md:px-10 lg:px-16 border-t border-[#e8d5b7]/10"
    >
      <MaskedHeadlineTransition eyebrow="Selected Impact" headline="CRAFTED TO SCALE" />

      <div
        ref={panelRef}
        onMouseMove={handleMouseMove}
        className="stat-panel glass glass-panel-card max-w-7xl mx-auto rounded-3xl"
      >
        <div className="stat-light" aria-hidden="true" />
        <div className="stat-rim" aria-hidden="true" />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#e8d5b7]/15">
          {STATS.map((stat, idx) => (
            <div
              key={stat.label}
              className="px-6 py-12 md:py-16 text-center flex flex-col items-center justify-center"
            >
              <div className="font-display font-light text-5xl sm:text-6xl md:text-7xl tracking-tight text-[#faf5ec] tabular-nums leading-none">
                <span
                  ref={(el) => {
                    numberRefs.current[idx] = el;
                  }}
                >
                  {stat.value}
                </span>
                <span className="text-[#cfa96e]">{stat.suffix}</span>
              </div>

              <div className="w-12 h-1 bg-[#cfa96e] rounded-full mx-auto my-4" />

              <p className="text-sm md:text-base font-medium text-[#d2cbbd] tracking-wide">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
