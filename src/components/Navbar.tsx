import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BRAND } from '../data/portfolioData';

interface NavbarProps {
  onNavigate: (href: string) => void;
}

export function Navbar({ onNavigate }: NavbarProps) {
  const [active, setActive] = useState('#projects');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const sectionIds = BRAND.navLinks.map((l) => l.href.replace('#', ''));
      const viewportMid = window.innerHeight * 0.42;

      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const node = document.getElementById(sectionIds[i]);
        if (node) {
          const rect = node.getBoundingClientRect();
          if (rect.top <= viewportMid) {
            setActive(`#${sectionIds[i]}`);
            return;
          }
        }
      }
      setActive('');
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLink = (href: string) => {
    setMenuOpen(false);
    setActive(href);
    onNavigate(href);
  };

  return (
    <header className="fixed left-0 top-0 z-50 w-full px-3 pt-3 md:px-6">
      <div className="glass mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-5 py-3 md:px-8 md:py-3.5">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleLink('#hero')}
          className="font-display text-3xl font-normal uppercase leading-none tracking-[0.02em] text-[#faf5ec] focus:outline-none"
          aria-label="Scroll to top"
        >
          <span className="italic text-[#cfa96e] drop-shadow-[0_0_14px_rgba(207,169,110,0.45)]">
            {BRAND.firstLetter}
          </span>
          <span>{BRAND.restName}</span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
          {BRAND.navLinks.map((link) => {
            const isActive = active === link.href;
            return (
              <button
                key={link.href}
                type="button"
                onClick={() => handleLink(link.href)}
                className={`group relative py-1 font-sans text-xs font-semibold uppercase tracking-[0.15em] transition-colors duration-200 md:text-[13px] ${
                  isActive ? 'text-[#faf5ec]' : 'text-zinc-300 hover:text-[#faf5ec]'
                }`}
              >
                {link.label}
                <span
                  className={`absolute -bottom-0.5 left-0 h-[2px] rounded-full bg-[#cfa96e] shadow-[0_0_10px_rgba(207,169,110,0.7)] transition-all duration-300 ${
                    isActive ? 'w-full opacity-100' : 'w-0 opacity-0 group-hover:w-full group-hover:opacity-80'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Right CTA & Mobile Toggle */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleLink('#contact')}
            className="glass-gold hidden rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#090e1c] sm:inline-flex"
          >
            Let’s Talk
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="glass-chip inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#faf5ec] md:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="glass mx-auto mt-2 max-w-7xl rounded-2xl p-4 md:hidden">
          <nav className="flex flex-col gap-2">
            {BRAND.navLinks.map((link) => (
              <button
                key={link.href}
                type="button"
                onClick={() => handleLink(link.href)}
                className="flex items-center justify-between rounded-xl px-4 py-3 text-left font-sans text-xs font-semibold uppercase tracking-[0.18em] text-zinc-300 transition-colors hover:bg-[#e8d5b7]/[0.08] hover:text-[#faf5ec]"
              >
                <span>{link.label}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#cfa96e]" />
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleLink('#contact')}
              className="glass-gold mt-2 rounded-full py-3 text-xs font-semibold uppercase tracking-wider text-[#090e1c]"
            >
              Let’s Talk
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
