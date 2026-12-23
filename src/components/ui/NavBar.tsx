'use client';

import { useEffect, useState } from 'react';
import { useSceneStore } from '@/store/scene-store';

const NAV_ITEMS = [
  { id: 0, label: 'Home', target: 'hero' },
  { id: 1, label: 'Pillars', target: 'features' },
  { id: 2, label: 'Story', target: 'story' },
  { id: 3, label: 'Ingredients', target: 'ingredients' },
  { id: 4, label: 'Craft', target: 'craft' },
  { id: 5, label: 'Specs', target: 'specs' },
];

export function NavBar() {
  const activeSection = useSceneStore((s) => s.activeSection);
  const setActiveSection = useSceneStore((s) => s.setActiveSection);
  const reduceMotion = useSceneStore((s) => s.reduceMotion);
  const setReduceMotion = useSceneStore((s) => s.setReduceMotion);

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (index: number, id: string) => {
    setActiveSection(index);
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled || menuOpen
          ? 'bg-[#f6f1e8]/88 backdrop-blur-xl border-b border-ink/[0.09] shadow-[0_8px_30px_rgba(56,36,20,0.06)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-[76px] flex items-center justify-between gap-4">
        {/* Brand mark */}
        <button
          type="button"
          onClick={() => scrollTo(0, 'hero')}
          className="flex items-center gap-3 text-ink hover:opacity-80 transition-opacity"
        >
          <span className="w-2.5 h-2.5 rotate-45 border border-copper bg-copper/20 inline-block" />
          <span className="font-serif text-xl tracking-[0.26em] font-medium">AURELIA</span>
        </button>

        {/* Desktop nav */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.target}
                type="button"
                onClick={() => scrollTo(item.id, item.target)}
                className={`relative py-2 text-[11px] font-medium tracking-[0.22em] uppercase transition-colors ${
                  isActive ? 'text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
                <span
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-gradient-to-r from-transparent via-copper to-transparent transition-opacity duration-300 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setReduceMotion(!reduceMotion)}
            aria-pressed={reduceMotion}
            className={`hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[11px] font-medium tracking-[0.12em] uppercase border transition-all ${
              reduceMotion
                ? 'bg-copper/12 border-copper/45 text-copper-deep'
                : 'bg-[#fbf7f0]/75 border-ink/12 text-ink-soft hover:text-ink hover:border-copper/40'
            }`}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            <span className="hidden md:inline">{reduceMotion ? 'Motion Off' : 'Motion On'}</span>
          </button>

          <button
            type="button"
            onClick={() => scrollTo(6, 'cta')}
            className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink text-[#f7f2ea] text-[11px] font-semibold tracking-[0.18em] uppercase hover:bg-copper-deep transition-colors shadow-[0_8px_24px_rgba(33,25,20,0.18)]"
          >
            Design Yours
          </button>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-ink/15 bg-[#fbf7f0]/80 text-ink"
          >
            {menuOpen ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <div className="lg:hidden border-t border-ink/10 bg-[#f6f1e8]/96 backdrop-blur-2xl px-6 py-6">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => scrollTo(item.id, item.target)}
                  className={`text-left py-3 px-3 rounded-xl text-xs font-medium tracking-[0.22em] uppercase transition-colors ${
                    isActive
                      ? 'bg-copper/10 text-copper-deep border border-copper/25'
                      : 'text-ink-soft hover:text-ink hover:bg-ink/[0.04]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => scrollTo(6, 'cta')}
              className="mt-4 w-full py-3.5 rounded-full bg-ink text-[#f7f2ea] text-xs font-semibold tracking-[0.2em] uppercase"
            >
              Design Your Bottle
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
