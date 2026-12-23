'use client';

import { useSceneStore } from '@/store/scene-store';
import { getCaskOption } from '@/lib/types';

export function Hero() {
  const activeSection = useSceneStore((s) => s.activeSection);
  const reduceMotion = useSceneStore((s) => s.reduceMotion);
  const caskId = useSceneStore((s) => s.customization.caskId);
  const triggerCapPop = useSceneStore((s) => s.triggerCapPop);
  const cask = getCaskOption(caskId);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen w-full flex items-center pt-24 pb-16 px-6 lg:px-10"
    >
      {/* Subtle left-side readability gradient that keeps the right 3D bottle completely clear */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(5,5,5,0.82) 0%, rgba(5,5,5,0.48) 38%, rgba(5,5,5,0.0) 68%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left editorial column */}
        <div className="lg:col-span-6 pointer-events-auto animate-fade-up">
          <div className="inline-flex items-center gap-3 mb-7 px-4 py-1.5 rounded-full bg-white/[0.04] border border-gold/25 backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-gold shadow-[0_0_8px_#d4af37]" />
            <span className="text-[10px] font-medium tracking-[0.3em] uppercase text-gold-light">
              Est. 2012 &bull; Speyside, Scotland
            </span>
          </div>

          <h1 className="font-serif text-6xl sm:text-7xl lg:text-[5.5rem] xl:text-[6.5rem] font-medium leading-[0.94] tracking-[-0.02em]">
            <span className="text-gold-shimmer block">AURELIA</span>
          </h1>

          <p className="mt-4 text-xs sm:text-sm font-medium tracking-[0.42em] uppercase text-white/60">
            Reserve Collection &bull; Release VII
          </p>

          <p className="mt-8 text-base sm:text-lg font-light text-white/65 leading-[1.7] max-w-md">
            Twelve winters in French Allier oak. Bottled at natural colour, non-chill
            filtered, and presented in a hand-numbered crystal decanter.
          </p>

          {/* Key stats pills */}
          <div className="mt-9 flex flex-wrap items-center gap-3">
            {[
              { value: '2012', label: 'Vintage' },
              { value: cask.abv, label: 'ABV' },
              { value: '247', label: 'Bottles' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex items-center gap-2.5 px-4 py-2.5 rounded-full glass-panel"
              >
                <span className="font-mono text-xs font-medium text-gold">{stat.value}</span>
                <span className="w-px h-3 bg-white/15" />
                <span className="text-[10px] tracking-[0.22em] uppercase text-white/55">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>

          {/* Primary & secondary CTAs */}
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => scrollTo('cta')}
              className="inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-gold text-[#0b0804] text-xs font-semibold tracking-[0.2em] uppercase hover:bg-gold-light transition-all shadow-[0_10px_40px_rgba(212,175,55,0.28)]"
            >
              Design Your Bottle
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>

            <button
              type="button"
              onClick={triggerCapPop}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full border border-white/15 bg-white/[0.04] backdrop-blur-md text-xs font-medium tracking-[0.18em] uppercase text-white/85 hover:border-gold/45 hover:text-gold-light transition-all"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
                <path d="M21 3v5h-5" />
              </svg>
              Pop Stopper
            </button>
          </div>
        </div>

        {/* Right open stage — exposes the live 3D bottle unobstructed */}
        <div className="hidden lg:flex lg:col-span-6 h-[68vh] items-end justify-center pb-2">
          <div className="pointer-events-auto inline-flex items-center gap-3 px-4 py-2 rounded-full bg-black/55 border border-white/10 backdrop-blur-md text-[10px] tracking-[0.24em] uppercase text-white/55">
            <span className="w-1.5 h-1.5 rounded-full bg-gold/80" />
            Drag to rotate 360&deg; &bull; Click cap to unseal
          </div>
        </div>
      </div>

      {/* Single minimal scroll indicator */}
      <div
        className="pointer-events-none absolute bottom-7 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 transition-opacity duration-500"
        style={{ opacity: activeSection === 0 ? 1 : 0 }}
      >
        <span className="text-[10px] font-medium tracking-[0.38em] uppercase text-white/40">
          Scroll
        </span>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-gold/75 animate-gentle-bob"
        >
          <path d="M12 5v14M19 12l-7 7-7-7" />
        </svg>
      </div>
    </section>
  );
}
