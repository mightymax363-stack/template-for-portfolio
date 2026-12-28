import { MouseEvent, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { PROJECTS, ProjectItem } from '../data/portfolioData';

export interface ProjectsShowcaseProps {
  onDiscussProject: (title: string) => void;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

interface ProjectVisualProps {
  project: ProjectItem;
  expanded?: boolean;
}

function ProjectVisual({ project, expanded = false }: ProjectVisualProps) {
  const idPrefix = `${project.id}-${expanded ? 'modal' : 'card'}`;

  if (project.visualType === 'image' && project.image) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#0a090d]">
        <img
          src={project.image}
          alt={project.title}
          className={`h-full w-full object-cover object-center ${
            expanded ? '' : 'transition-transform duration-500 ease-out group-hover:scale-105'
          }`}
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07070a]/75 via-transparent to-[#07070a]/15" />
      </div>
    );
  }

  switch (project.visualType) {
    case 'benchmark':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full bg-[#09080c]" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id={`${idPrefix}-bar`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff2a3b" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#680915" stopOpacity="0.6" />
            </linearGradient>
            <linearGradient id={`${idPrefix}-bar2`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e4e4e7" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#52525b" stopOpacity="0.35" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill="#09080c" />
          {/* Top toolbar */}
          <rect x="14" y="12" width="292" height="22" rx="6" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.08)" />
          <circle cx="26" cy="23" r="3" fill="#ff2a3b" />
          <rect x="36" y="20" width="76" height="6" rx="3" fill="rgba(255,255,255,0.65)" />
          <rect x="206" y="17" width="44" height="12" rx="6" fill="rgba(255,42,59,0.2)" stroke="rgba(255,42,59,0.5)" />
          <text x="228" y="26" textAnchor="middle" fill="#ffccd2" fontSize="6.5" fontFamily="monospace">BUBBLE</text>
          <rect x="255" y="17" width="44" height="12" rx="6" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.16)" />
          <text x="277" y="26" textAnchor="middle" fill="#e4e4e7" fontSize="6.5" fontFamily="monospace">INSERT</text>
          {/* Main bar chart panel */}
          <rect x="14" y="42" width="198" height="90" rx="8" fill="rgba(255,255,255,0.025)" stroke="rgba(255,255,255,0.07)" />
          {[62, 82, 102, 122].map((y) => (
            <line key={y} x1="26" y1={y} x2="200" y2={y} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
          ))}
          {/* Comparison bars */}
          {[
            { x: 34, h1: 30, h2: 18 },
            { x: 68, h1: 44, h2: 26 },
            { x: 102, h1: 58, h2: 34 },
            { x: 136, h1: 72, h2: 40 },
            { x: 170, h1: 80, h2: 48 },
          ].map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={122 - b.h1} width="11" height={b.h1} rx="3" fill={`url(#${idPrefix}-bar)`} />
              <rect x={b.x + 14} y={122 - b.h2} width="11" height={b.h2} rx="3" fill={`url(#${idPrefix}-bar2)`} />
            </g>
          ))}
          {/* Side stats cards */}
          <rect x="220" y="42" width="86" height="42" rx="8" fill="rgba(163,21,21,0.16)" stroke="rgba(255,42,59,0.34)" />
          <text x="230" y="57" fill="#fca5a5" fontSize="6.5" fontFamily="monospace">MEAN TIME</text>
          <text x="230" y="75" fill="#ffffff" fontSize="14" fontWeight="700" fontFamily="sans-serif">14.8ms</text>
          <rect x="220" y="90" width="86" height="42" rx="8" fill="rgba(255,255,255,0.035)" stroke="rgba(255,255,255,0.09)" />
          <text x="230" y="105" fill="#a1a1aa" fontSize="6.5" fontFamily="monospace">STD DEV (σ)</text>
          <text x="230" y="123" fill="#e4e4e7" fontSize="14" fontWeight="700" fontFamily="sans-serif">±1.92</text>
          {/* Bottom metrics strip */}
          {[
            { x: 14, label: 'MEDIAN', val: '13.4ms' },
            { x: 89, label: 'MODE', val: '12.9ms' },
            { x: 164, label: 'VARIANCE', val: '3.68' },
            { x: 239, label: 'SAMPLES', val: '10,000' },
          ].map((m) => (
            <g key={m.label}>
              <rect x={m.x} y="140" width="67" height="28" rx="6" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.07)" />
              <text x={m.x + 8} y="151" fill="#71717a" fontSize="5.8" fontFamily="monospace">{m.label}</text>
              <text x={m.x + 8} y="162" fill="#f4f4f5" fontSize="8.5" fontWeight="600" fontFamily="monospace">{m.val}</text>
            </g>
          ))}
        </svg>
      );

    case 'agency':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full bg-[#09080c]" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id={`${idPrefix}-glow`} cx="74%" cy="46%" r="48%">
              <stop offset="0%" stopColor="#ff2a3b" stopOpacity="0.45" />
              <stop offset="60%" stopColor="#a31515" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#09080c" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="320" height="180" fill="#09080c" />
          <rect width="320" height="180" fill={`url(#${idPrefix}-glow)`} />
          {/* Perspective wireframe floor */}
          <g stroke="rgba(255,255,255,0.07)" strokeWidth="0.7">
            {[122, 134, 148, 164].map((y) => (
              <line key={y} x1="0" y1={y} x2="320" y2={y} />
            ))}
            {[20, 70, 120, 160, 200, 250, 300].map((x) => (
              <line key={x} x1={160 + (x - 160) * 0.45} y1="122" x2={x} y2="180" />
            ))}
          </g>
          {/* Floating browser frame */}
          <rect x="20" y="16" width="280" height="146" rx="10" fill="rgba(16,14,20,0.72)" stroke="rgba(255,255,255,0.14)" />
          <circle cx="34" cy="28" r="2.6" fill="#ff2a3b" />
          <circle cx="44" cy="28" r="2.6" fill="rgba(255,255,255,0.28)" />
          <circle cx="54" cy="28" r="2.6" fill="rgba(255,255,255,0.16)" />
          <line x1="20" y1="38" x2="300" y2="38" stroke="rgba(255,255,255,0.08)" />
          {/* Left hero wireframe copy */}
          <rect x="36" y="54" width="52" height="5" rx="2.5" fill="#ff2a3b" />
          <rect x="36" y="66" width="118" height="12" rx="3" fill="rgba(255,255,255,0.9)" />
          <rect x="36" y="83" width="94" height="12" rx="3" fill="rgba(255,255,255,0.58)" />
          <rect x="36" y="103" width="110" height="4" rx="2" fill="rgba(255,255,255,0.24)" />
          <rect x="36" y="111" width="84" height="4" rx="2" fill="rgba(255,255,255,0.16)" />
          <rect x="36" y="126" width="58" height="17" rx="8.5" fill="#d81e2f" />
          <text x="65" y="137" textAnchor="middle" fill="#ffffff" fontSize="6" fontWeight="700" fontFamily="monospace">START NOW</text>
          {/* Right 3D isometric wireframe cube */}
          <g transform="translate(230, 92)">
            <polygon points="0,-38 34,-18 34,20 0,40 -34,20 -34,-18" fill="rgba(255,42,59,0.1)" stroke="#ff2a3b" strokeWidth="1.2" />
            <polyline points="-34,-18 0,2 34,-18" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
            <line x1="0" y1="2" x2="0" y2="40" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
            <polygon points="0,-20 18,-9 18,11 0,22 -18,11 -18,-9" fill="rgba(255,255,255,0.06)" stroke="rgba(255,140,155,0.65)" strokeWidth="0.9" />
            <circle cx="0" cy="2" r="4" fill="#ff2a3b" />
          </g>
        </svg>
      );

    case 'cyber':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full bg-[#09080c]" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id={`${idPrefix}-radar`} cx="50%" cy="52%" r="48%">
              <stop offset="0%" stopColor="#ff2a3b" stopOpacity="0.48" />
              <stop offset="55%" stopColor="#a31515" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#09080c" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="320" height="180" fill="#09080c" />
          <rect width="320" height="180" fill={`url(#${idPrefix}-radar)`} />
          {/* Radar circles */}
          <g transform="translate(114, 92)">
            <circle r="66" fill="none" stroke="rgba(255,42,59,0.2)" strokeDasharray="4 4" />
            <circle r="44" fill="none" stroke="rgba(255,42,59,0.34)" />
            <circle r="22" fill="none" stroke="rgba(255,180,190,0.42)" />
            <line x1="-66" y1="0" x2="66" y2="0" stroke="rgba(255,255,255,0.08)" />
            <line x1="0" y1="-66" x2="0" y2="66" stroke="rgba(255,255,255,0.08)" />
            {/* Radar sweep wedge */}
            <path d="M0,0 L48,-46 A66,66 0 0,1 66,0 Z" fill="rgba(255,42,59,0.22)" />
            {/* Threat nodes */}
            <circle cx="-26" cy="-28" r="3.5" fill="#ff2a3b" />
            <circle cx="32" cy="-22" r="4" fill="#ff2a3b" />
            <circle cx="18" cy="36" r="3" fill="#ffffff" />
            <circle cx="-38" cy="24" r="3.2" fill="#fca5a5" />
            <circle cx="0" cy="0" r="4.5" fill="#ffffff" />
          </g>
          {/* Right ML classification matrix */}
          <rect x="202" y="20" width="102" height="140" rx="8" fill="rgba(16,12,18,0.78)" stroke="rgba(255,255,255,0.1)" />
          <text x="212" y="36" fill="#ff2a3b" fontSize="6.5" fontWeight="700" fontFamily="monospace">EDGE-IIOTSET</text>
          {/* 3x3 confusion matrix cells */}
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => {
              const diag = r === c;
              return (
                <rect
                  key={`${r}-${c}`}
                  x={214 + c * 27}
                  y={48 + r * 20}
                  width="23"
                  height="16"
                  rx="3"
                  fill={diag ? 'rgba(255,42,59,0.62)' : 'rgba(255,255,255,0.06)'}
                  stroke={diag ? 'rgba(255,150,165,0.5)' : 'rgba(255,255,255,0.08)'}
                />
              );
            })
          )}
          {/* ROC Curve sparkline */}
          <text x="212" y="122" fill="#a1a1aa" fontSize="5.8" fontFamily="monospace">LIGHTGBM / XGB</text>
          <polyline
            points="214,148 222,136 236,130 258,127 290,126"
            fill="none"
            stroke="#ff2a3b"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <polyline
            points="214,148 228,139 248,133 272,130 290,129"
            fill="none"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="1.2"
            strokeDasharray="3 2"
          />
        </svg>
      );

    case 'learning':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full bg-[#09080c]" preserveAspectRatio="xMidYMid slice">
          <rect width="320" height="180" fill="#09080c" />
          {/* Left sidebar */}
          <rect x="14" y="14" width="66" height="152" rx="8" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.08)" />
          <circle cx="30" cy="30" r="7" fill="#d81e2f" />
          <rect x="42" y="27" width="28" height="6" rx="3" fill="rgba(255,255,255,0.78)" />
          {[52, 70, 88, 106, 124].map((y, idx) => (
            <rect
              key={y}
              x="22"
              y={y}
              width="50"
              height="10"
              rx="4"
              fill={idx === 1 ? 'rgba(255,42,59,0.28)' : 'rgba(255,255,255,0.05)'}
              stroke={idx === 1 ? 'rgba(255,42,59,0.55)' : 'none'}
            />
          ))}
          {/* Main AI Mentor Chat panel */}
          <rect x="88" y="14" width="144" height="152" rx="8" fill="rgba(255,255,255,0.025)" stroke="rgba(255,255,255,0.08)" />
          <text x="100" y="32" fill="#ffffff" fontSize="8" fontWeight="700" fontFamily="sans-serif">AI Mentor</text>
          <rect x="172" y="22" width="48" height="12" rx="6" fill="rgba(255,42,59,0.22)" stroke="rgba(255,42,59,0.45)" />
          <text x="196" y="30.5" textAnchor="middle" fill="#ffccd2" fontSize="5.5" fontFamily="monospace">HF LIVE</text>
          {/* User bubble */}
          <rect x="128" y="48" width="92" height="24" rx="8" fill="rgba(255,255,255,0.08)" />
          <rect x="138" y="56" width="66" height="3.5" rx="1.75" fill="rgba(255,255,255,0.65)" />
          <rect x="138" y="63" width="44" height="3" rx="1.5" fill="rgba(255,255,255,0.35)" />
          {/* AI bubble */}
          <rect x="100" y="82" width="114" height="44" rx="8" fill="rgba(163,21,21,0.22)" stroke="rgba(255,42,59,0.42)" />
          <rect x="110" y="92" width="88" height="3.5" rx="1.75" fill="#ffd6dc" />
          <rect x="110" y="100" width="92" height="3" rx="1.5" fill="rgba(255,255,255,0.5)" />
          <rect x="110" y="108" width="70" height="3" rx="1.5" fill="rgba(255,255,255,0.38)" />
          {/* Input box */}
          <rect x="100" y="138" width="120" height="18" rx="9" fill="rgba(0,0,0,0.6)" stroke="rgba(255,255,255,0.14)" />
          <circle cx="210" cy="147" r="5.5" fill="#ff2a3b" />
          {/* Right progress panel */}
          <rect x="240" y="14" width="66" height="152" rx="8" fill="rgba(255,255,255,0.025)" stroke="rgba(255,255,255,0.08)" />
          <circle cx="273" cy="60" r="21" fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="4.5" />
          <circle
            cx="273"
            cy="60"
            r="21"
            fill="none"
            stroke="#ff2a3b"
            strokeWidth="4.5"
            strokeDasharray="104 132"
            strokeLinecap="round"
            transform="rotate(-90 273 60)"
          />
          <text x="273" y="63" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700" fontFamily="monospace">78%</text>
          <rect x="252" y="98" width="42" height="6" rx="3" fill="rgba(255,255,255,0.65)" />
          <rect x="252" y="112" width="42" height="16" rx="5" fill="rgba(255,42,59,0.14)" stroke="rgba(255,42,59,0.3)" />
          <rect x="252" y="134" width="42" height="16" rx="5" fill="rgba(255,255,255,0.05)" />
        </svg>
      );

    case 'events':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full bg-[#09080c]" preserveAspectRatio="xMidYMid slice">
          <rect width="320" height="180" fill="#09080c" />
          {/* Header bar */}
          <rect x="18" y="14" width="284" height="24" rx="6" fill="rgba(255,255,255,0.035)" stroke="rgba(255,255,255,0.08)" />
          <text x="30" y="29" fill="#ffffff" fontSize="9" fontWeight="700" fontFamily="sans-serif">ElevAIte</text>
          <rect x="76" y="20" width="52" height="12" rx="6" fill="rgba(255,42,59,0.22)" />
          <text x="102" y="28.5" textAnchor="middle" fill="#ffccd2" fontSize="5.6" fontFamily="monospace">NODE_EVENT</text>
          {/* Vertical glowing timeline spine */}
          <line x1="48" y1="54" x2="48" y2="156" stroke="rgba(255,42,59,0.55)" strokeWidth="1.6" />
          {[
            { y: 52, time: '10:00', title: 'AI KEYNOTE', tag: 'MAIN STAGE', active: true },
            { y: 92, time: '12:30', title: 'AGENT WORKFLOW LAB', tag: 'WORKSHOP', active: false },
            { y: 132, time: '15:00', title: 'LIVE DEMO SHOWCASE', tag: 'FEATURED', active: false },
          ].map((ev) => (
            <g key={ev.time}>
              <text x="36" y={ev.y + 16} textAnchor="end" fill="#a1a1aa" fontSize="6.5" fontFamily="monospace">{ev.time}</text>
              <circle cx="48" cy={ev.y + 13} r="5" fill={ev.active ? '#ff2a3b' : '#18181b'} stroke="#ff2a3b" strokeWidth="1.5" />
              <rect
                x="66"
                y={ev.y}
                width="236"
                height="29"
                rx="8"
                fill={ev.active ? 'rgba(163,21,21,0.22)' : 'rgba(255,255,255,0.035)'}
                stroke={ev.active ? 'rgba(255,42,59,0.52)' : 'rgba(255,255,255,0.09)'}
              />
              <text x="80" y={ev.y + 13} fill="#ffffff" fontSize="8" fontWeight="700" fontFamily="sans-serif">{ev.title}</text>
              <rect x="80" y={ev.y + 17} width="46" height="7" rx="3.5" fill={ev.active ? 'rgba(255,42,59,0.38)' : 'rgba(255,255,255,0.08)'} />
              <text x="103" y={ev.y + 22.5} textAnchor="middle" fill="#e4e4e7" fontSize="4.6" fontFamily="monospace">{ev.tag}</text>
              {/* Attendee avatars */}
              <circle cx="268" cy={ev.y + 14.5} r="5" fill="#3f3f46" stroke="#09080c" strokeWidth="1" />
              <circle cx="276" cy={ev.y + 14.5} r="5" fill="#7f1d1d" stroke="#09080c" strokeWidth="1" />
              <circle cx="284" cy={ev.y + 14.5} r="5" fill="#ff2a3b" stroke="#09080c" strokeWidth="1" />
            </g>
          ))}
        </svg>
      );

    case 'booking':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full bg-[#09080c]" preserveAspectRatio="xMidYMid slice">
          <rect width="320" height="180" fill="#09080c" />
          {/* Left turf pitch diagram */}
          <rect x="14" y="16" width="114" height="114" rx="10" fill="rgba(16,32,24,0.48)" stroke="rgba(255,255,255,0.12)" />
          <rect x="24" y="26" width="94" height="94" rx="4" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
          <line x1="24" y1="73" x2="118" y2="73" stroke="rgba(255,255,255,0.22)" />
          <circle cx="71" cy="73" r="14" fill="none" stroke="rgba(255,255,255,0.22)" />
          <circle cx="71" cy="73" r="2.5" fill="#ff2a3b" />
          <rect x="52" y="26" width="38" height="15" fill="none" stroke="rgba(255,255,255,0.2)" />
          <rect x="52" y="105" width="38" height="15" fill="none" stroke="rgba(255,255,255,0.2)" />
          {/* Right calendar & slot picker */}
          <rect x="138" y="16" width="168" height="114" rx="10" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.09)" />
          <text x="150" y="34" fill="#ffffff" fontSize="8" fontWeight="700" fontFamily="sans-serif">SELECT SLOT</text>
          {/* Day pills */}
          {['MON', 'TUE', 'WED', 'THU', 'FRI'].map((d, i) => (
            <g key={d}>
              <rect
                x={150 + i * 30}
                y="42"
                width="26"
                height="24"
                rx="5"
                fill={i === 2 ? 'rgba(255,42,59,0.26)' : 'rgba(255,255,255,0.04)'}
                stroke={i === 2 ? '#ff2a3b' : 'rgba(255,255,255,0.08)'}
              />
              <text x={163 + i * 30} y="53" textAnchor="middle" fill="#a1a1aa" fontSize="5" fontFamily="monospace">{d}</text>
              <text x={163 + i * 30} y="62" textAnchor="middle" fill="#ffffff" fontSize="7" fontWeight="700" fontFamily="monospace">{14 + i}</text>
            </g>
          ))}
          {/* Time slots */}
          {[
            { x: 150, y: 76, label: '05:00 PM', sel: false },
            { x: 200, y: 76, label: '06:00 PM', sel: true },
            { x: 250, y: 76, label: '07:00 PM', sel: false },
            { x: 150, y: 100, label: '08:00 PM', sel: false },
            { x: 200, y: 100, label: '09:00 PM', sel: false },
            { x: 250, y: 100, label: '10:00 PM', sel: false },
          ].map((s) => (
            <g key={s.label}>
              <rect
                x={s.x}
                y={s.y}
                width="45"
                height="18"
                rx="5"
                fill={s.sel ? '#d81e2f' : 'rgba(255,255,255,0.05)'}
                stroke={s.sel ? '#ff5c6c' : 'rgba(255,255,255,0.09)'}
              />
              <text x={s.x + 22.5} y={s.y + 11.5} textAnchor="middle" fill="#ffffff" fontSize="5.4" fontWeight={s.sel ? '700' : '500'} fontFamily="monospace">{s.label}</text>
            </g>
          ))}
          {/* Stripe Demo checkout bar */}
          <rect x="14" y="138" width="292" height="28" rx="8" fill="rgba(163,21,21,0.16)" stroke="rgba(255,42,59,0.38)" />
          <text x="28" y="155" fill="#e4e4e7" fontSize="7.2" fontWeight="600" fontFamily="monospace">STRIPE DEMO · WED 06:00 PM</text>
          <rect x="226" y="144" width="70" height="16" rx="8" fill="#d81e2f" />
          <text x="261" y="154.5" textAnchor="middle" fill="#ffffff" fontSize="6.5" fontWeight="700" fontFamily="monospace">PAY ₹1,200</text>
        </svg>
      );

    case 'spider':
    default:
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full bg-[#07070a]" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id={`${idPrefix}-sp`} cx="50%" cy="50%" r="54%">
              <stop offset="0%" stopColor="#ff2a3b" stopOpacity="0.45" />
              <stop offset="52%" stopColor="#680915" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#07070a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="320" height="180" fill="#07070a" />
          <rect width="320" height="180" fill={`url(#${idPrefix}-sp)`} />
          <g transform="translate(160, 90)">
            {/* Radial silk spokes */}
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <line
                  key={deg}
                  x1="0"
                  y1="0"
                  x2={Math.cos(rad) * 140}
                  y2={Math.sin(rad) * 95}
                  stroke="rgba(255,42,59,0.42)"
                  strokeWidth="0.9"
                />
              );
            })}
            {/* Concentric polygon web rings */}
            {[0.24, 0.48, 0.72, 0.96].map((scale, ri) => {
              const pts = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330]
                .map((deg) => {
                  const rad = (deg * Math.PI) / 180;
                  return `${(Math.cos(rad) * 130 * scale).toFixed(1)},${(Math.sin(rad) * 86 * scale).toFixed(1)}`;
                })
                .join(' ');
              return (
                <polygon
                  key={ri}
                  points={pts}
                  fill="none"
                  stroke={ri === 1 ? 'rgba(255,255,255,0.42)' : 'rgba(255,42,59,0.34)'}
                  strokeWidth={ri === 1 ? '1.1' : '0.85'}
                />
              );
            })}
            {/* Central spider geometric emblem */}
            <circle r="11" fill="#07070a" stroke="#ff2a3b" strokeWidth="1.8" />
            <ellipse cx="0" cy="-2" rx="4.2" ry="3.2" fill="#ff2a3b" />
            <ellipse cx="0" cy="4" rx="5.2" ry="4.5" fill="#d81e2f" />
            {/* Interactive hover anchor dots */}
            <circle cx="-64" cy="-28" r="3" fill="#ffffff" />
            <circle cx="72" cy="18" r="3.2" fill="#ff2a3b" />
            <circle cx="-48" cy="46" r="2.8" fill="#ff2a3b" />
            <circle cx="52" cy="-42" r="2.6" fill="#ffffff" />
          </g>
        </svg>
      );
  }
}

// Per-card choreography keyframes for the 4-phase scroll-scrubbed 3D sequence
// Phase 1 (0.05 -> 0.30): 3D Perspective Depth Arc Entry from left/deep Z-space
// Phase 2 (0.30 -> 0.56): 3D Orbital Spread across left, center, and right
// Phase 3 (0.56 -> 0.78): Grid Convergence (Row 1 + 04 settle first, Rows 2 & 3 glide forward)
// Phase 4 (0.78 -> 1.00): Locked flat 3x3 bento grid
const ORBIT_CONFIGS = [
  { x: -120, y: -42, z: 120, ry: 22, rx: 6, rz: -2, scale: 0.96 },
  { x: 0, y: -64, z: 210, ry: 0, rx: 4, rz: 0, scale: 1.04 },
  { x: 120, y: -42, z: 120, ry: -22, rx: 6, rz: 2, scale: 0.96 },
  { x: -185, y: 8, z: 65, ry: 28, rx: 2, rz: -3, scale: 0.92 },
  { x: 0, y: 12, z: 145, ry: 0, rx: -2, rz: 0, scale: 1.0 },
  { x: 185, y: 8, z: 65, ry: -28, rx: 2, rz: 3, scale: 0.92 },
  { x: -140, y: 58, z: -20, ry: 20, rx: -8, rz: 2, scale: 0.88 },
  { x: 0, y: 74, z: 40, ry: 0, rx: -10, rz: 0, scale: 0.9 },
  { x: 140, y: 58, z: -20, ry: -20, rx: -8, rz: -2, scale: 0.88 },
];

export function ProjectsShowcase({ onDiscussProject }: ProjectsShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true
  );

  // Track breakpoint cleanly
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Scroll-scrubbed 4-phase 3D arc-to-grid choreography on desktop
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (!isDesktop) {
      // Ensure clean flat cards on mobile
      cardRefs.current.forEach((el) => {
        if (!el) return;
        el.style.transform = '';
        el.style.opacity = '1';
      });
      if (headingRef.current) {
        headingRef.current.style.transform = '';
        headingRef.current.style.opacity = '1';
      }
      return;
    }

    let rafId = 0;
    let currentP = 0;
    let targetP = 0;

    const computeTarget = () => {
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      targetP = clamp(-rect.top / scrollable, 0, 1);
    };

    const tick = () => {
      computeTarget();
      currentP = lerp(currentP, targetP, 0.16);
      const p = currentP;

      // Heading settle & crimson glow pulse
      if (headingRef.current) {
        const hT = easeOutCubic(clamp(p / 0.08, 0, 1));
        headingRef.current.style.opacity = lerp(0.86, 1, hT).toFixed(3);
        headingRef.current.style.transform = `translate3d(0, ${lerp(18, 0, hT).toFixed(1)}px, 0)`;
      }

      if (glowRef.current) {
        const orbitGlow = Math.sin(clamp((p - 0.08) / 0.68, 0, 1) * Math.PI);
        glowRef.current.style.opacity = (0.18 + orbitGlow * 0.28).toFixed(3);
        glowRef.current.style.transform = `translate(-50%, -50%) scale(${(0.85 + orbitGlow * 0.32).toFixed(3)})`;
      }

      cardRefs.current.forEach((card, idx) => {
        if (!card) return;
        const orb = ORBIT_CONFIGS[idx];
        const col = idx % 3;
        const row = Math.floor(idx / 3);

        // Arc start state (left/deep Z-space curve)
        const arcOffset = idx - 4;
        const startX = -520 + col * 110 - row * 40;
        const startY = arcOffset * 38;
        const startZ = -980 - idx * 80;
        const startRY = 46 - col * 6;
        const startRX = 14 - row * 4;
        const startRZ = -8 + idx * 1.4;
        const startScale = 0.62;

        // Mid-arc sweep position (at p = 0.30)
        const midX = (col - 1) * 90 - (1 - col) * 45;
        const midY = (row - 1) * 26 - Math.sin((idx / 8) * Math.PI) * 32;
        const midZ = -260 + Math.sin((idx / 8) * Math.PI) * 280;
        const midRY = 24 - col * 24;
        const midRX = 8 - row * 6;
        const midRZ = (col - 1) * -3;
        const midScale = 0.88 + Math.sin((idx / 8) * Math.PI) * 0.08;

        let x = 0;
        let y = 0;
        let z = 0;
        let rx = 0;
        let ry = 0;
        let rz = 0;
        let scale = 1;
        let opacity = 1;

        // Stagger timing for Phase 3 convergence: Row 1 (0-2) & 04 (3) settle first!
        const settleStart = idx <= 3 ? 0.54 : idx <= 5 ? 0.58 : 0.62;
        const settleEnd = idx <= 3 ? 0.72 : idx <= 5 ? 0.75 : 0.78;

        if (p < 0.05) {
          // 0.00 -> 0.05: heading & crimson backdrop moment
          x = startX;
          y = startY;
          z = startZ;
          rx = startRX;
          ry = startRY;
          rz = startRZ;
          scale = startScale;
          opacity = lerp(0.0, 0.22, p / 0.05);
        } else if (p < 0.30) {
          // 0.05 -> 0.30: 3D Perspective Depth Arc Entry
          const stagger = idx * 0.012;
          const localT = easeOutCubic(clamp((p - 0.05 - stagger) / (0.25 - stagger * 0.4), 0, 1));
          x = lerp(startX, midX, localT);
          y = lerp(startY, midY, localT);
          z = lerp(startZ, midZ, localT);
          rx = lerp(startRX, midRX, localT);
          ry = lerp(startRY, midRY, localT);
          rz = lerp(startRZ, midRZ, localT);
          scale = lerp(startScale, midScale, localT);
          opacity = lerp(0.22, 0.96, clamp(localT * 1.35, 0, 1));
        } else if (p < settleStart) {
          // 0.30 -> 0.56: 3D Orbital Spread
          const localT = easeInOutCubic(clamp((p - 0.30) / Math.max(0.01, settleStart - 0.30), 0, 1));
          x = lerp(midX, orb.x, localT);
          y = lerp(midY, orb.y, localT);
          z = lerp(midZ, orb.z, localT);
          rx = lerp(midRX, orb.rx, localT);
          ry = lerp(midRY, orb.ry, localT);
          rz = lerp(midRZ, orb.rz, localT);
          scale = lerp(midScale, orb.scale, localT);
          opacity = lerp(0.96, 1, localT);
        } else if (p < settleEnd) {
          // 0.56 -> 0.78: Grid Convergence (Row 1 + 04 settle first, Rows 2 & 3 glide forward)
          const localT = easeInOutCubic(clamp((p - settleStart) / (settleEnd - settleStart), 0, 1));
          x = lerp(orb.x, 0, localT);
          y = lerp(orb.y, 0, localT);
          z = lerp(orb.z, 0, localT);
          rx = lerp(orb.rx, 0, localT);
          ry = lerp(orb.ry, 0, localT);
          rz = lerp(orb.rz, 0, localT);
          scale = lerp(orb.scale, 1, localT);
          opacity = 1;
        } else {
          // 0.78 -> 1.00: Locked flat 3x3 bento grid dwell
          card.style.transform = 'translate3d(0px, 0px, 0px) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1)';
          card.style.opacity = '1';
          card.style.zIndex = '1';
          return;
        }

        card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = `${Math.round(50 + z / 10)}`;
      });

      if (Math.abs(targetP - currentP) > 0.0004) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onScroll = () => {
      computeTarget();
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    computeTarget();
    currentP = targetP;
    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [isDesktop]);

  // Modal keyboard controls (ArrowLeft, ArrowRight, Escape) + body scroll lock
  useEffect(() => {
    if (selectedIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIndex(null);
      } else if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) => (prev === null ? null : (prev - 1 + PROJECTS.length) % PROJECTS.length));
      } else if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % PROJECTS.length));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedIndex]);

  const handleCardTiltMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    el.style.transform = `perspective(800px) rotateX(${(-py * 5.5).toFixed(2)}deg) rotateY(${(px * 6.5).toFixed(2)}deg)`;
  };

  const handleCardTiltLeave = (e: MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg)';
  };

  const selected = selectedIndex !== null ? PROJECTS[selectedIndex] : null;

  return (
    <>
      <section
        id="projects"
        ref={sectionRef}
        className="relative z-20 w-full"
        style={isDesktop ? { height: '420vh' } : undefined}
      >
        <div className="relative md:sticky md:top-0 md:h-screen md:overflow-hidden flex flex-col justify-center px-5 py-16 md:py-0 md:px-8 lg:px-10">
          {/* Crimson ambient backdrop */}
          <div
            ref={glowRef}
            className="pointer-events-none absolute left-1/2 top-[54%] h-[62vh] w-[72vw] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-[130px] will-change-transform"
            style={{
              background: 'radial-gradient(circle, #ff2a3b 0%, #a31515 44%, transparent 74%)',
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto w-full max-w-[1160px] md:h-full md:flex md:flex-col md:justify-center md:pt-[76px] md:pb-4">
            {/* Heading cleanly below floating navbar */}
            <div ref={headingRef} className="pt-4 md:pt-0 mb-5 md:mb-3.5 text-center will-change-transform">
              <p className="text-[#a31515] text-[11px] font-semibold uppercase tracking-[0.25em]">
                Featured Works
              </p>
              <h2 className="mt-1 text-4xl sm:text-5xl md:text-[clamp(2.35rem,5.2vh,3.4rem)] font-bold uppercase tracking-tight text-white leading-none">
                PROJECTS<span className="text-[#ff2a3b]">.</span>
              </h2>
              <div className="mx-auto mt-2 h-1 w-14 rounded-full bg-[#a31515]" />
            </div>

            {/* 3D Perspective Stage -> Locked Flat 3x3 Bento Grid */}
            <div
              className="relative w-full"
              style={isDesktop ? { perspective: '1500px' } : undefined}
            >
              <div
                className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-3"
                style={isDesktop ? { transformStyle: 'preserve-3d' } : undefined}
              >
                {PROJECTS.map((project, idx) => (
                  <button
                    key={project.id}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    className="group relative block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff2a3b] rounded-2xl will-change-transform"
                  >
                    <div
                      onMouseMove={handleCardTiltMove}
                      onMouseLeave={handleCardTiltLeave}
                      className="glass glass-grid-card rounded-2xl p-2 transition-transform duration-200 ease-out"
                    >
                      {/* Inner thumbnail — responsive viewport height so all 3 rows fit cleanly on 800px & 900px heights */}
                      <div className="relative aspect-[16/9] md:aspect-auto md:h-[clamp(86px,13.5vh,126px)] w-full overflow-hidden rounded-[10px] border border-white/[0.06] bg-[#0a090d]">
                        <ProjectVisual project={project} />
                      </div>

                      {/* Metadata row — single index numeral, no duplicate watermark */}
                      <div className="px-1.5 pb-1 pt-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-[#ff2a3b]">
                            {project.category}
                          </span>
                          <span className="font-mono text-[11px] font-semibold tabular-nums text-zinc-400">
                            {project.index}
                          </span>
                        </div>
                        <h3 className="mt-1 line-clamp-1 text-sm font-semibold text-white transition-colors group-hover:text-[#ffd6dc]">
                          {project.title}
                        </h3>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Project Detail Modal */}
      {selected && selectedIndex !== null && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 pt-20 backdrop-blur-md"
          onClick={() => setSelectedIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
        >
          <div
            className="glass relative w-full max-w-2xl overflow-hidden rounded-3xl border border-white/15 bg-[#0c0a0f]/95 shadow-[0_32px_90px_-20px_rgba(216,30,47,0.5)] max-h-[calc(100vh-6rem)] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/70 text-zinc-200 backdrop-blur-md transition-colors hover:border-[#ff2a3b] hover:bg-[#d81e2f] hover:text-white"
              aria-label="Close project modal"
            >
              <X size={16} />
            </button>

            {/* 16:9 Large Product Preview */}
            <div className="relative aspect-video w-full shrink-0 overflow-hidden border-b border-white/10 bg-[#09080c]">
              <ProjectVisual project={selected} expanded />
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto p-6 md:p-7">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#ff2a3b]">
                  {selected.category}
                </span>
                <span className="font-mono text-xs font-semibold tabular-nums text-zinc-400">
                  {selected.index} / {String(PROJECTS.length).padStart(2, '0')}
                </span>
              </div>

              <h3 className="mt-2 text-2xl sm:text-3xl font-bold text-white leading-tight">
                {selected.title}
              </h3>
              {selected.subtitle && (
                <p className="mt-1 text-sm font-medium text-zinc-400">{selected.subtitle}</p>
              )}

              <p className="mt-4 text-sm sm:text-base leading-relaxed text-zinc-300">
                {selected.description}
              </p>

              {/* Tech Tags */}
              <div className="mt-5 flex flex-wrap gap-2">
                {selected.tags.map((tag) => (
                  <span
                    key={tag}
                    className="glass-chip rounded-full px-3 py-1 text-xs font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Footer Controls: Previous / Next + Discuss Project CTA */}
              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex((selectedIndex - 1 + PROJECTS.length) % PROJECTS.length)
                    }
                    className="glass glass-hover inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider text-zinc-200"
                    aria-label="Previous project"
                  >
                    <ChevronLeft size={14} />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIndex((selectedIndex + 1) % PROJECTS.length)}
                    className="glass glass-hover inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider text-zinc-200"
                    aria-label="Next project"
                  >
                    <span>Next</span>
                    <ChevronRight size={14} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const title = selected.title;
                    setSelectedIndex(null);
                    onDiscussProject(title);
                  }}
                  className="glass-red rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-wider"
                >
                  Discuss Project
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
