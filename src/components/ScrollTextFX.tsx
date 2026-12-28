import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* 1. COLLAPSING TITLE — trailing letters fade & collapse, initials form ASWIN. */
interface CollapsingTitleProps {
  words: string[];
  active: boolean;
  className?: string;
}

export function CollapsingTitle({ words, active, className = '' }: CollapsingTitleProps) {
  return (
    <div
      className={`font-display flex flex-wrap items-baseline justify-center text-center leading-none tracking-[-0.015em] ${
        active ? 'collapse-active' : ''
      } ${className}`}
      aria-label={active ? 'ASWIN.' : words.join(' ')}
    >
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-flex items-baseline whitespace-nowrap">
          <span
            className={`inline-block font-light transition-all duration-700 ${
              active
                ? 'scale-110 text-[#e8d5b7] drop-shadow-[0_0_28px_rgba(232,213,183,0.48)]'
                : 'text-[#faf5ec]'
            }`}
          >
            {word[0]}
          </span>
          <span className="collapse-tail italic font-light text-[#e8d5b7]/75">
            {word.slice(1)}
          </span>
          {idx < words.length - 1 && <span className="collapse-word-gap" />}
        </span>
      ))}
      <span
        className={`inline-block text-[#cfa96e] transition-all duration-500 ${
          active ? 'ml-1 scale-110 opacity-100' : 'w-0 overflow-hidden opacity-0'
        }`}
      >
        .
      </span>
    </div>
  );
}

/* 2. MASKED HEADLINE — golden silk gradient fills the serif letters & scales down */
interface MaskedHeadlineTransitionProps {
  eyebrow: string;
  headline: string;
}

export function MaskedHeadlineTransition({ eyebrow, headline }: MaskedHeadlineTransitionProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const title = titleRef.current;
    if (!wrap || !title) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        title,
        { scale: 1.42, opacity: 0.72, backgroundPosition: '0% 50%' },
        {
          scale: 1,
          opacity: 1,
          backgroundPosition: '100% 50%',
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 92%',
            end: 'bottom 58%',
            scrub: 0.6,
          },
        }
      );
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={wrapRef}
      className="relative mx-auto mb-10 flex min-h-[24vh] max-w-6xl flex-col items-center justify-center overflow-hidden px-4 text-center md:mb-12 md:min-h-[30vh]"
    >
      <div
        className="pointer-events-none absolute inset-x-8 inset-y-4 rounded-full opacity-30 blur-[80px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(232,213,183,0.34) 0%, rgba(37,55,102,0.28) 45%, transparent 78%)',
        }}
        aria-hidden="true"
      />
      <p className="relative z-10 text-xs font-semibold uppercase tracking-[0.28em] text-[#cfa96e]">
        {eyebrow}
      </p>
      <h2
        ref={titleRef}
        className="relative z-10 mt-2 origin-center bg-clip-text font-display text-[clamp(2.4rem,7vw,6.2rem)] font-light uppercase leading-[0.95] tracking-[0.04em] text-transparent will-change-transform"
        style={{
          backgroundImage:
            'linear-gradient(110deg, #faf5ec 0%, #e8d5b7 28%, #b99153 50%, #f4e7cf 74%, #2e4376 100%)',
          backgroundSize: '210% 100%',
        }}
      >
        {headline}
      </h2>
    </div>
  );
}

/* 3. SCATTER TYPE — text drifts horizontally as alternating letters enter from top/bottom */
interface ScatterTypeProps {
  text: string;
  accentDot?: boolean;
  className?: string;
}

export function ScatterType({ text, accentDot = true, className = '' }: ScatterTypeProps) {
  const wrapRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const chars = el.querySelectorAll<HTMLSpanElement>('.scatter-char');
      gsap.fromTo(
        el,
        { x: 32 },
        {
          x: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 95%',
            end: 'top 35%',
            scrub: 0.65,
          },
        }
      );

      chars.forEach((char, idx) => {
        const fromTop = idx % 2 === 0;
        gsap.fromTo(
          char,
          { y: fromTop ? -36 : 36, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 95%',
              end: 'top 38%',
              scrub: 0.65,
            },
          }
        );
      });
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  return (
    <h2 ref={wrapRef} aria-label={`${text}${accentDot ? '.' : ''}`} className={className}>
      {text.split('').map((ch, idx) => (
        <span
          key={`${ch}-${idx}`}
          aria-hidden="true"
          className="scatter-char inline-block will-change-transform"
        >
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
      {accentDot && (
        <span
          aria-hidden="true"
          className="scatter-char inline-block text-[#cfa96e] will-change-transform"
        >
          .
        </span>
      )}
    </h2>
  );
}

/* 4. COLOR SWEEP — warm champagne-gold gradient fills text word-by-word on scroll */
interface ColorSweepTextProps {
  paragraphs: string[];
  className?: string;
}

export function ColorSweepText({ paragraphs, className = '' }: ColorSweepTextProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.querySelectorAll<HTMLSpanElement>('.sweep-word-fill').forEach((w) => {
        w.style.opacity = '1';
      });
      return;
    }

    const ctx = gsap.context(() => {
      const fills = gsap.utils.toArray<HTMLSpanElement>(el.querySelectorAll('.sweep-word-fill'));
      gsap.fromTo(
        fills,
        { opacity: 0.08 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 82%',
            end: 'bottom 46%',
            scrub: 0.55,
          },
        }
      );
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapRef} className={className}>
      {paragraphs.map((paragraph, pIdx) => (
        <p key={pIdx} className="leading-relaxed" aria-label={paragraph}>
          {paragraph.split(' ').map((word, wIdx) => (
            <span key={`${pIdx}-${wIdx}`} aria-hidden="true" className="relative mr-[0.28em] inline-block">
              <span className="text-[#f5efe6]/28">{word}</span>
              <span
                className="sweep-word-fill absolute inset-0 bg-clip-text text-transparent"
                style={{
                  backgroundImage: 'linear-gradient(90deg, #faf5ec 0%, #e8d5b7 55%, #cfa96e 100%)',
                }}
              >
                {word}
              </span>
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}

/* 5. HIGHLIGHT FLICKER — staggered radiant champagne-gold word illumination */
interface HighlightFlickerProps {
  kicker: string;
  title: string;
  accentDot?: boolean;
}

export function HighlightFlicker({ kicker, title, accentDot = true }: HighlightFlickerProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const words = el.querySelectorAll<HTMLSpanElement>('.flicker-word');
      gsap.fromTo(
        words,
        { opacity: 0.28, textShadow: '0 0 0 rgba(232,213,183,0)' },
        {
          opacity: 1,
          keyframes: [
            { opacity: 1, textShadow: '0 0 26px rgba(232,213,183,0.75)', duration: 0.16 },
            { opacity: 0.45, textShadow: '0 0 4px rgba(232,213,183,0.1)', duration: 0.12 },
            { opacity: 1, textShadow: '0 0 18px rgba(207,169,110,0.45)', duration: 0.22 },
            { opacity: 1, textShadow: '0 0 0 rgba(232,213,183,0)', duration: 0.28 },
          ],
          stagger: 0.14,
          scrollTrigger: {
            trigger: el,
            start: 'top 84%',
            once: true,
          },
        }
      );
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapRef}>
      <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#cfa96e]">
        {kicker.split(' ').map((word, idx) => (
          <span key={`${word}-${idx}`} className="flicker-word mr-[0.38em] inline-block">
            {word}
          </span>
        ))}
      </p>
      <h2 className="mt-2 font-display text-4xl font-light uppercase tracking-tight text-[#faf5ec] sm:text-5xl md:text-6xl">
        {title.split(' ').map((word, idx) => (
          <span
            key={`${word}-${idx}`}
            className={`flicker-word mr-[0.22em] inline-block ${
              word === '&' ? 'italic text-[#e8d5b7]' : ''
            }`}
          >
            {word}
          </span>
        ))}
        {accentDot && <span className="flicker-word text-[#cfa96e]">.</span>}
      </h2>
    </div>
  );
}

/* 6. ELASTIC TYPE — dynamic vertical stretch settle on scroll + subtle hover bounce */
interface ElasticTypeProps {
  text: string;
  accentDot?: boolean;
  className?: string;
}

export function ElasticType({ text, accentDot = true, className = '' }: ElasticTypeProps) {
  const wrapRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const chars = el.querySelectorAll<HTMLSpanElement>('.elastic-char');
      gsap.fromTo(
        chars,
        { scaleY: 1.55, y: 22, opacity: 0 },
        {
          scaleY: 1,
          y: 0,
          opacity: 1,
          duration: 0.95,
          stagger: 0.032,
          ease: 'elastic.out(1, 0.48)',
          transformOrigin: '50% 100%',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        }
      );
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  return (
    <h2 ref={wrapRef} aria-label={`${text}${accentDot ? '.' : ''}`} className={className}>
      {text.split('').map((ch, idx) => (
        <span
          key={`${ch}-${idx}`}
          aria-hidden="true"
          className="elastic-char inline-block origin-bottom transition-transform duration-300 ease-out hover:-translate-y-1 hover:scale-y-125 hover:text-[#e8d5b7]"
        >
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
      {accentDot && (
        <span aria-hidden="true" className="elastic-char inline-block origin-bottom text-[#cfa96e]">
          .
        </span>
      )}
    </h2>
  );
}

/* 7. FLY THROUGH — oversized display serif scales up into the next section's royal canvas */
interface FlyThroughTransitionProps {
  text: string;
}

export function FlyThroughTransition({ text }: FlyThroughTransitionProps) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const washRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const runway = runwayRef.current;
    const word = wordRef.current;
    const wash = washRef.current;
    if (!runway || !word || !wash) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', () => {
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: runway,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.7,
          },
        });

        tl.fromTo(
          word,
          { scale: 0.92, opacity: 0.95, letterSpacing: '0.02em' },
          { scale: 9.5, opacity: 0, letterSpacing: '-0.05em', ease: 'power2.in' },
          0
        );

        tl.fromTo(
          wash,
          { opacity: 0 },
          { opacity: 0.58, ease: 'power2.in' },
          0.32
        );
        tl.to(wash, { opacity: 0, ease: 'power2.out' }, 0.72);
      }, runwayRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <div
      ref={runwayRef}
      className="relative -mb-28 hidden h-[92vh] w-full md:block"
      aria-hidden="true"
    >
      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden">
        <div
          ref={washRef}
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at center, rgba(232,213,183,0.42) 0%, rgba(207,169,110,0.22) 38%, rgba(9,14,28,0.92) 82%)',
            opacity: 0,
          }}
        />
        <div
          ref={wordRef}
          className="select-none bg-clip-text font-display text-[clamp(4rem,10vw,9rem)] font-light italic uppercase leading-none text-transparent will-change-transform"
          style={{
            backgroundImage: 'linear-gradient(120deg, #faf5ec 0%, #e8d5b7 52%, #cfa96e 100%)',
          }}
        >
          {text}
        </div>
      </div>
    </div>
  );
}
