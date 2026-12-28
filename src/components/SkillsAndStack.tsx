import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SKILLS, TECH_STACK, type TechStackItem } from '../data/portfolioData';
import { ElasticType } from './ScrollTextFX';

gsap.registerPlugin(ScrollTrigger);

function TechIcon({ item }: { item: TechStackItem }) {
  const { id, color } = item;

  switch (id) {
    case 'react':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="4.6" fill={color} />
          <ellipse cx="32" cy="32" rx="24" ry="9.5" stroke={color} strokeWidth="2.4" />
          <ellipse
            cx="32"
            cy="32"
            rx="24"
            ry="9.5"
            stroke={color}
            strokeWidth="2.4"
            transform="rotate(60 32 32)"
          />
          <ellipse
            cx="32"
            cy="32"
            rx="24"
            ry="9.5"
            stroke={color}
            strokeWidth="2.4"
            transform="rotate(120 32 32)"
          />
        </svg>
      );

    case 'javascript':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none" aria-hidden="true">
          <rect x="8" y="8" width="48" height="48" rx="9" fill={color} />
          <path
            d="M32 28v17.2c0 4.6-2.7 6.8-6.8 6.8-3.4 0-5.4-1.8-6.5-4l4.1-2.5c.8 1.4 1.5 2.5 3.1 2.5 1.6 0 2.5-.6 2.5-3.1V28H32zm13.4 24c-4.3 0-7.1-2.1-8.4-4.8l4.1-2.4c1.1 1.8 2.5 3.1 4.9 3.1 2.1 0 3.4-1 3.4-2.5 0-1.7-1.4-2.4-3.7-3.4l-1.3-.5c-3.7-1.6-6.2-3.6-6.2-7.8 0-3.9 3-6.8 7.6-6.8 3.3 0 5.7 1.1 7.4 4.2l-4 2.6c-.9-1.6-1.9-2.2-3.4-2.2-1.5 0-2.5 1-2.5 2.2 0 1.6 1 2.2 3.2 3.2l1.3.5c4.4 1.9 6.9 3.8 6.9 8.1 0 4.6-3.6 7.2-9.3 7.2z"
            fill="#111114"
          />
        </svg>
      );

    case 'python':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none" aria-hidden="true">
          <path
            d="M31.6 8c-12 0-11.2 5.2-11.2 5.2l.01 5.4h11.4v1.6H15.8S8 19.3 8 31.4c0 12 6.8 11.6 6.8 11.6h4.1v-5.6s-.2-6.8 6.7-6.8h11.5s6.4.1 6.4-6.2V14.1S44.5 8 31.6 8zm-6.4 3.5a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2z"
            fill={color}
          />
          <path
            d="M32.4 56c12 0 11.2-5.2 11.2-5.2l-.01-5.4H32.2v-1.6h16S56 44.7 56 32.6c0-12-6.8-11.6-6.8-11.6h-4.1v5.6s.2 6.8-6.7 6.8H26.9s-6.4-.1-6.4 6.2v10.3S19.5 56 32.4 56zm6.4-3.5a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2z"
            fill="#ffd43b"
          />
        </svg>
      );

    case 'fastapi':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="24" fill={color} />
          <path
            d="M34.8 14L19 35.8h11.6L28.8 50 45 27.6H33.2L34.8 14z"
            fill="#0b1514"
          />
        </svg>
      );

    case 'postgresql':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="17" rx="18" ry="7" stroke={color} strokeWidth="2.8" />
          <path
            d="M14 17v14c0 3.9 8.1 7 18 7s18-3.1 18-7V17"
            stroke={color}
            strokeWidth="2.8"
          />
          <path
            d="M14 31v15c0 3.9 8.1 7 18 7s18-3.1 18-7V31"
            stroke={color}
            strokeWidth="2.8"
          />
          <circle cx="25" cy="17" r="1.5" fill={color} />
          <circle cx="39" cy="17" r="1.5" fill={color} />
          <path d="M32 38v15" stroke={color} strokeWidth="2.2" strokeOpacity="0.45" />
        </svg>
      );

    case 'supabase':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none" aria-hidden="true">
          <path
            d="M35.8 55.1c-1.5 1.9-4.5.8-4.6-1.6l-.8-21.5h19.7c3.6 0 5.6 4.1 3.4 6.9L35.8 55.1z"
            fill={color}
          />
          <path
            d="M28.2 8.9c1.5-1.9 4.5-.8 4.6 1.6l.8 21.5H13.9c-3.6 0-5.6-4.1-3.4-6.9L28.2 8.9z"
            fill={color}
            fillOpacity="0.72"
          />
        </svg>
      );

    case 'sqlite':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none" aria-hidden="true">
          <rect
            x="10"
            y="10"
            width="44"
            height="44"
            rx="10"
            stroke={color}
            strokeWidth="2.6"
            fill={color}
            fillOpacity="0.12"
          />
          <path
            d="M20 44c4-11 10-20 24-25-6 8-11 16-14 25"
            stroke={color}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M23 36l8 1M28 28l9 1.5"
            stroke={color}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="44" cy="19" r="2.2" fill={color} />
        </svg>
      );

    case 'threejs':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none" aria-hidden="true">
          <path
            d="M12 14l40 11.2L22.8 52 12 14z"
            stroke={color}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M12 14l20 18.6L52 25.2M32 32.6L22.8 52M21.8 23.1l9.9-4.5M26.7 36.8l-4.2-13.7M38 28.8l-6.3-10.2"
            stroke={color}
            strokeWidth="1.9"
            strokeLinejoin="round"
            strokeOpacity="0.82"
          />
        </svg>
      );

    case 'gsap':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="23" stroke={color} strokeWidth="2.6" strokeOpacity="0.45" />
          <path
            d="M15 39c6-17 15-21 21-10s10 4 13-9"
            stroke={color}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="15" cy="39" r="3" fill={color} />
          <circle cx="49" cy="20" r="3.4" fill={color} />
          <path
            d="M32 45l8-8m0 0h-6m6 0v6"
            stroke={color}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none" aria-hidden="true">
          <rect x="14" y="14" width="36" height="36" rx="10" stroke={color} strokeWidth="2.5" />
        </svg>
      );
  }
}

export function SkillsAndStack() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const skillsGridRef = useRef<HTMLDivElement | null>(null);
  const stackGridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (skillsGridRef.current) {
        gsap.fromTo(
          skillsGridRef.current.children,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.07,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: skillsGridRef.current,
              start: 'top 82%',
              once: true,
            },
          }
        );
      }

      if (stackGridRef.current) {
        gsap.fromTo(
          stackGridRef.current.children,
          { opacity: 0, y: 26, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            stagger: 0.055,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: stackGridRef.current,
              start: 'top 84%',
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative z-20 py-24 md:py-32 px-5 md:px-12 lg:px-20"
    >
      {/* Subsection 1 — Technical Skills */}
      <div className="max-w-6xl mx-auto">
        <p className="text-[#cfa96e] text-xs font-semibold uppercase tracking-[0.22em]">
          What I Work With
        </p>
        <ElasticType
          text="TECHNICAL SKILLS"
          accentDot
          className="mt-2 font-display text-4xl sm:text-5xl md:text-6xl font-light uppercase tracking-tight text-[#faf5ec]"
        />
        <div className="mt-4 h-1.5 w-20 bg-[#cfa96e] rounded-full" />
      </div>

      <div className="gold-halo grid-blur max-w-6xl mx-auto mt-12">
        <div
          ref={skillsGridRef}
          className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-7"
        >
          {SKILLS.map((skill) => {
            const isAdvanced = skill.level === 'Advanced';
            return (
              <div
                key={skill.name}
                className="glass glass-grid-card rounded-2xl p-6 md:p-7 flex items-center justify-between gap-4 group transition-transform duration-300 hover:-translate-y-0.5"
              >
                <div className="min-w-0">
                  <h3 className="text-lg md:text-xl font-semibold text-[#faf5ec] transition-colors duration-300 group-hover:text-[#e8d5b7]">
                    {skill.name}
                  </h3>
                  <p className="text-sm text-[#c8bfa9] mt-1">{skill.subtitle}</p>
                </div>

                <span
                  className={`${
                    isAdvanced ? 'glass-chip-gold' : 'glass-chip'
                  } rounded-full px-3.5 py-1 text-xs font-semibold shrink-0`}
                >
                  {skill.level}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Subsection 2 — My Tech Stack */}
      <div className="mt-24 max-w-7xl mx-auto">
        <div className="text-center">
          <p className="text-[#cfa96e] text-xs font-semibold uppercase tracking-[0.22em]">
            Languages &amp; Tools
          </p>
          <ElasticType
            text="MY TECH STACK"
            accentDot
            className="mt-2 font-display text-4xl sm:text-5xl md:text-6xl font-light uppercase tracking-tight text-[#faf5ec]"
          />
          <div className="mx-auto mt-3 h-1.5 w-16 bg-[#cfa96e] rounded-full" />
        </div>

        <div
          ref={stackGridRef}
          className="flex flex-wrap justify-center gap-4 md:gap-5 mt-12"
        >
          {TECH_STACK.map((item) => (
            <div
              key={item.id}
              className="glass glass-grid-card rounded-3xl w-[132px] h-[184px] sm:w-[144px] sm:h-[200px] md:w-[148px] md:h-[214px] flex flex-col items-center justify-center gap-4 group transition-transform duration-300 hover:-translate-y-1"
            >
              {/* Ambient warm champagne hover glow + subtle icon tint */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none opacity-20 transition-opacity duration-300 group-hover:opacity-45"
                style={{
                  background: `radial-gradient(120px circle at 50% 42%, ${item.color}38, transparent 70%)`,
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                  background:
                    'radial-gradient(130px circle at 50% 85%, rgba(232,213,183,0.18), transparent 72%)',
                }}
              />

              <div className="relative z-10 transition-transform duration-300 group-hover:scale-110">
                <TechIcon item={item} />
              </div>

              <span className="relative z-10 text-sm font-medium text-[#e8dfd0] transition-colors duration-300 group-hover:text-[#faf5ec] text-center px-2">
                {item.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
