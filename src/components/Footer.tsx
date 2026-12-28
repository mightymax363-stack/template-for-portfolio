import { BRAND, CONTACT } from '../data/portfolioData';

interface FooterProps {
  onNavigate: (href: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="relative z-20 border-t border-[#e8d5b7]/15 bg-[#090e1c]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-5 py-12 md:flex-row md:px-10">
        {/* Left Brand */}
        <div className="text-center md:text-left">
          <button
            type="button"
            onClick={() => onNavigate('#hero')}
            className="font-display text-3xl font-normal uppercase leading-none tracking-[0.02em] text-[#faf5ec]"
          >
            <span className="italic text-[#cfa96e] drop-shadow-[0_0_12px_rgba(207,169,110,0.45)]">
              {BRAND.firstLetter}
            </span>
            <span>{BRAND.restName}</span>
          </button>
          <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#d2cbbd]">
            {BRAND.roleLine}
          </p>
        </div>

        {/* Center Social Chips */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {CONTACT.socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              className="glass-chip rounded-full px-5 py-2 text-xs font-medium text-[#e8d5b7]"
            >
              {s.label}
            </a>
          ))}
        </div>

        {/* Right Nav & Copyright */}
        <div className="flex flex-col items-center gap-2.5 md:items-end">
          <nav className="flex flex-wrap items-center justify-center gap-5 whitespace-nowrap md:flex-nowrap">
            {BRAND.footerNavLinks.map((link) => (
              <button
                key={link.href}
                type="button"
                onClick={() => onNavigate(link.href)}
                className="text-xs font-medium uppercase tracking-[0.12em] text-[#d2cbbd] transition-colors hover:text-[#faf5ec]"
              >
                {link.label}
              </button>
            ))}
          </nav>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#d2cbbd]/70">
            © 2026 Aswin. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
