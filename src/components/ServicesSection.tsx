import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { SERVICES, SERVICES_DISCLAIMER } from '../data/portfolioData';
import { HighlightFlicker } from './ScrollTextFX';

gsap.registerPlugin(ScrollTrigger);

interface ServicesSectionProps {
  onSelectService: (serviceTitle: string) => void;
}

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const list = listRef.current;
    if (!section || !list) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        list.children,
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: list,
            start: 'top 82%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative z-20 py-24 md:py-28 px-5 md:px-12 lg:px-20"
    >
      <div className="max-w-4xl mx-auto mb-12">
        <HighlightFlicker
          kicker="Precision Crafted Digital Systems"
          title="SERVICES & PRICING"
          accentDot
        />
        <div className="mt-3 h-1 w-14 rounded-full bg-[#cfa96e]" />
      </div>

      <div ref={listRef} className="grid-blur max-w-4xl mx-auto flex flex-col gap-3.5">
        {SERVICES.map((service) => (
          <button
            key={service.id}
            type="button"
            onClick={() => onSelectService(service.title)}
            className="glass glass-grid-card w-full rounded-2xl px-5 py-5 sm:px-7 sm:py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-left group transition-transform duration-300 hover:-translate-y-0.5"
          >
            <div className="flex items-start sm:items-center gap-4 min-w-0">
              <span className="font-mono text-sm text-[#cfa96e] tabular-nums shrink-0 pt-1 sm:pt-0">
                {service.index}
              </span>
              <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                <h3 className="font-semibold text-lg sm:text-xl text-[#faf5ec] transition-colors duration-300 group-hover:text-[#e8d5b7]">
                  {service.title}
                </h3>
                {service.badge && (
                  <span className="glass-chip-gold rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide shrink-0">
                    {service.badge}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-5 pl-8 sm:pl-0 shrink-0">
              <div className="sm:text-right">
                <p className="text-xs text-[#c8bfa9] leading-tight">{service.priceLabel}</p>
                <p className="font-display text-2xl sm:text-[1.7rem] font-normal text-[#faf5ec] tabular-nums leading-tight mt-0.5">
                  {service.price}
                </p>
              </div>

              <span
                aria-hidden="true"
                className="relative w-10 h-10 rounded-full border border-[#e8d5b7]/20 bg-[#0f1830]/60 flex items-center justify-center overflow-hidden shrink-0 transition-colors duration-300 group-hover:border-[#f3e4cb]/80"
              >
                <span
                  className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{
                    background: 'linear-gradient(135deg, #f3e4cb, #b58d4f)',
                  }}
                />
                <ArrowUpRight className="relative z-10 w-4 h-4 text-[#e8d5b7] transition-all duration-300 group-hover:text-[#090e1c] group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
              </span>
            </div>
          </button>
        ))}
      </div>

      <p className="max-w-4xl mx-auto mt-6 text-xs text-[#c8bfa9]">{SERVICES_DISCLAIMER}</p>
    </section>
  );
}
