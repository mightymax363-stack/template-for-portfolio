import { useEffect, useRef, useState } from 'react';
import { CollapsingTitle } from './ScrollTextFX';
import { BRAND } from '../data/portfolioData';

interface PreloaderProps {
  onComplete: () => void;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const PHASE_ONE_MS = 1100;
const PHASE_TWO_MS = 650;
const HOLD_DURATION_MS = 550;
const EXIT_DURATION_MS = 700;

function easeOutQuad(t: number): number {
  return 1 - (1 - t) * (1 - t);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [visible, setVisible] = useState(true);
  const [collapsing, setCollapsing] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [progress, setProgress] = useState(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(false);
      onCompleteRef.current();
      return;
    }

    setVisible(true);
    setCollapsing(false);
    setExiting(false);
    setProgress(0);

    document.body.style.overflow = 'hidden';

    let rafId = 0;
    let holdTimer = 0;
    let exitTimer = 0;
    let disposed = false;
    let lastShown = -1;
    let collapseTriggered = false;
    const totalCountMs = PHASE_ONE_MS + PHASE_TWO_MS;
    const startTime = performance.now();

    const tick = (now: number) => {
      if (disposed) return;

      const elapsed = now - startTime;
      let next = 0;

      if (elapsed < PHASE_ONE_MS) {
        const raw = Math.min(1, elapsed / PHASE_ONE_MS);
        next = Math.round(easeOutQuad(raw) * 65);
      } else {
        if (!collapseTriggered) {
          collapseTriggered = true;
          setCollapsing(true);
        }
        const raw = Math.min(1, (elapsed - PHASE_ONE_MS) / PHASE_TWO_MS);
        next = Math.round(65 + easeInOutCubic(raw) * 35);
      }

      if (next !== lastShown) {
        lastShown = next;
        setProgress(next);
      }

      if (elapsed < totalCountMs) {
        rafId = requestAnimationFrame(tick);
      } else {
        setProgress(100);
        if (!collapseTriggered) {
          collapseTriggered = true;
          setCollapsing(true);
        }

        holdTimer = window.setTimeout(() => {
          if (disposed) return;
          setExiting(true);

          exitTimer = window.setTimeout(() => {
            if (disposed) return;
            document.body.style.overflow = '';
            setVisible(false);
            onCompleteRef.current();
          }, EXIT_DURATION_MS);
        }, HOLD_DURATION_MS);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(holdTimer);
      window.clearTimeout(exitTimer);
      document.body.style.overflow = '';
    };
  }, []);

  if (!visible) return null;

  const padded = String(progress).padStart(3, '0');
  const d0 = Number(padded[0]);
  const d1 = Number(padded[1]);
  const d2 = Number(padded[2]);
  const showHundreds = progress >= 100;

  return (
    <div
      className={`fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#090e1c] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        exiting ? 'pointer-events-none -translate-y-4 opacity-0' : 'translate-y-0 opacity-100'
      }`}
      role="progressbar"
      aria-label="Loading portfolio"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
    >
      {/* Subtle radial champagne & sapphire glow behind title */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 58% 46% at 50% 50%, rgba(232,213,183,0.13) 0%, rgba(207,169,110,0.06) 36%, rgba(24,37,71,0.16) 64%, rgba(9,14,28,0) 85%)',
        }}
        aria-hidden="true"
      />

      {/* Top-left refined editorial rolling digit counter (00 -> 100) */}
      <div
        className="absolute left-6 top-6 z-10 flex items-center gap-0.5 font-display text-[clamp(2.1rem,3.6vw,3.2rem)] font-light leading-none tracking-[-0.02em] text-[#e8d5b7] tabular-nums md:left-10 md:top-8"
        aria-hidden="true"
      >
        <span
          className={`inline-block h-[1em] overflow-hidden align-top transition-[max-width,opacity] duration-300 ${
            showHundreds ? 'max-w-[0.72em] opacity-100' : 'max-w-0 opacity-0'
          }`}
        >
          <span
            className="flex flex-col transition-transform duration-300 ease-out will-change-transform"
            style={{ transform: `translateY(-${d0 * 10}%)` }}
          >
            {DIGITS.map((n) => (
              <span key={n} className="flex h-[1em] items-center justify-center">
                {n}
              </span>
            ))}
          </span>
        </span>

        <span className="inline-block h-[1em] overflow-hidden align-top">
          <span
            className="flex flex-col transition-transform duration-200 ease-out will-change-transform"
            style={{ transform: `translateY(-${d1 * 10}%)` }}
          >
            {DIGITS.map((n) => (
              <span key={n} className="flex h-[1em] items-center justify-center">
                {n}
              </span>
            ))}
          </span>
        </span>

        <span className="inline-block h-[1em] overflow-hidden align-top">
          <span
            className="flex flex-col transition-transform duration-150 ease-out will-change-transform"
            style={{ transform: `translateY(-${d2 * 10}%)` }}
          >
            {DIGITS.map((n) => (
              <span key={n} className="flex h-[1em] items-center justify-center">
                {n}
              </span>
            ))}
          </span>
        </span>
      </div>

      {/* Centered Collapsing Title */}
      <div className="relative z-10 flex w-full max-w-6xl flex-col items-center justify-center">
        <CollapsingTitle
          words={BRAND.preloaderCollapseWords}
          active={collapsing}
          className="px-6 text-[clamp(1.8rem,4.6vw,4.4rem)]"
        />

        {/* Delicate champagne hairline progress rule */}
        <div className="mt-8 h-px w-40 overflow-hidden bg-[#e8d5b7]/15 sm:w-56" aria-hidden="true">
          <div
            className="h-full origin-left bg-gradient-to-r from-[#a88246] via-[#e8d5b7] to-[#faf5ec] transition-transform duration-150 ease-out"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>
      </div>
    </div>
  );
}
