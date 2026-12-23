'use client';

import { useState, type FormEvent } from 'react';
import { getCapOption, getCaskOption } from '@/lib/types';
import { useSceneStore } from '@/store/scene-store';

const EXPLORE_LINKS = [
  { label: 'Home', target: 'hero' },
  { label: 'Four Pillars', target: 'features' },
  { label: 'Our Story', target: 'story' },
  { label: 'Ingredients', target: 'ingredients' },
];

const EXPERIENCE_LINKS = [
  { label: 'Craft & Anatomy', target: 'craft' },
  { label: 'Specifications', target: 'specs' },
  { label: 'Bespoke Studio', target: 'cta' },
];

export function Footer() {
  const currentYear = new Date().getFullYear();
  const reduceMotion = useSceneStore((s) => s.reduceMotion);
  const customization = useSceneStore((s) => s.customization);
  const cask = getCaskOption(customization.caskId);
  const cap = getCapOption(customization.capId);

  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'subscribed'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  const handleSubscribe = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    if (!valid) {
      setStatus('error');
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    setErrorMsg('');
    setStatus('subscribed');
  };

  return (
    <footer
      id="footer"
      className="relative z-10 pointer-events-auto overflow-hidden bg-[#050505] text-white"
    >
      {/* Top architectural gold hairline with centered diamond crest */}
      <div className="relative h-px w-full bg-gradient-to-r from-transparent via-gold/45 to-transparent">
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rotate-45 border border-gold/70 bg-[#050505] shadow-[0_0_16px_rgba(212,175,55,0.45)]"
        />
      </div>

      {/* Subtle ambient golden halo from top center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
        style={{
          background:
            'radial-gradient(ellipse 55% 60% at 50% 0%, rgba(212, 175, 55, 0.08) 0%, rgba(160, 90, 20, 0.03) 40%, rgba(5, 5, 5, 0) 75%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-10 pt-24 lg:pt-28 pb-10">
        {/* Band 1: Private Allocation Dispatch (Newsletter) */}
        <div
          id="private-ledger"
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end pb-16 lg:pb-20 border-b border-white/[0.08]"
        >
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2.5 mb-5">
              <span className="w-6 h-px bg-gold/60" />
              <span className="eyebrow-label">The Private Ledger</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-medium leading-[1.08] tracking-tight text-white">
              First word of{' '}
              <span className="text-gold-shimmer">Release VIII</span>
            </h2>
            <p className="mt-4 text-sm sm:text-base font-light text-white/55 leading-relaxed max-w-md">
              Join our quiet dispatch for cask previews, private Speyside tastings,
              and early numbered allocations before public release.
            </p>
          </div>

          <div className="lg:col-span-6 lg:pl-8">
            {status === 'subscribed' ? (
              <div className="flex items-start gap-4 p-5 rounded-2xl border border-gold/35 bg-gold/[0.07] backdrop-blur-md">
                <span className="mt-0.5 flex-shrink-0 w-7 h-7 rounded-full border border-gold/60 bg-gold/15 flex items-center justify-center text-gold-light">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <div className="flex-1">
                  <p className="text-xs font-semibold tracking-[0.2em] uppercase text-gold-light">
                    Recorded on the Ledger
                  </p>
                  <p className="mt-1 text-xs font-light text-white/65 leading-relaxed">
                    Thank you. Private allocation notices will be sent to{' '}
                    <span className="text-white/90 font-medium">{email.trim()}</span>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('');
                    setStatus('idle');
                  }}
                  className="text-[10px] tracking-[0.2em] uppercase text-white/45 hover:text-gold-light transition-colors"
                >
                  Edit
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-3">
                  <label htmlFor="footer-dispatch-email" className="sr-only">
                    Email address for private release dispatch
                  </label>
                  <input
                    id="footer-dispatch-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === 'error') {
                        setStatus('idle');
                        setErrorMsg('');
                      }
                    }}
                    placeholder="Enter your email address"
                    className={`flex-1 px-5 py-3.5 rounded-full bg-white/[0.035] border text-sm text-white placeholder:text-white/30 backdrop-blur-md focus:outline-none transition-colors ${
                      status === 'error'
                        ? 'border-red-400/60 focus:border-red-400'
                        : 'border-white/12 focus:border-gold/60'
                    }`}
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-gold text-[#0b0804] text-[11px] font-semibold tracking-[0.2em] uppercase hover:bg-gold-light transition-all shadow-[0_10px_34px_rgba(212,175,55,0.2)] whitespace-nowrap"
                  >
                    Request Access
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
                <div className="flex items-center justify-between px-2">
                  {status === 'error' ? (
                    <p className="text-xs text-red-300/90" role="alert">
                      {errorMsg}
                    </p>
                  ) : (
                    <p className="text-[11px] font-light tracking-[0.14em] uppercase text-white/35">
                      Twice-yearly dispatch &bull; Unsubscribe anytime
                    </p>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Band 2: Brand Manifesto, Navigation & Concierge */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 py-16 lg:py-20">
          {/* Brand + Live Allocation Card */}
          <div className="lg:col-span-4 space-y-6">
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-3 text-white hover:opacity-90 transition-opacity"
            >
              <span className="w-2.5 h-2.5 rotate-45 border border-gold bg-gold/20 inline-block" />
              <span className="font-serif text-2xl tracking-[0.26em] font-medium">
                AURELIA
              </span>
            </button>

            <p className="text-sm font-light text-white/50 leading-[1.8] max-w-sm">
              Twelve winters in French Allier oak. Small-batch single malt whisky
              bottled at natural colour in numbered heavy-base crystal decanters.
            </p>

            {/* Live Bespoke Selection Card */}
            <button
              type="button"
              onClick={() => scrollTo('cta')}
              className="group w-full max-w-xs flex items-center gap-3.5 p-3.5 rounded-2xl border border-white/[0.08] bg-white/[0.025] hover:border-gold/40 hover:bg-gold/[0.05] text-left transition-all"
            >
              <span
                className="w-9 h-9 rounded-full flex-shrink-0 border border-white/20 shadow-inner"
                style={{ background: cask.swatchColor }}
              />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-medium tracking-[0.24em] uppercase text-gold-light/85">
                  Your Configuration
                </p>
                <p className="mt-0.5 text-xs text-white/75 truncate">
                  {cask.shortName} &bull; {cap.name.split(' ')[1] ?? cap.name} &bull; No.{' '}
                  {String(customization.bottleNumber).padStart(3, '0')}
                </p>
              </div>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="text-white/35 group-hover:text-gold-light group-hover:translate-x-0.5 transition-all"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* Explore column */}
          <div className="lg:col-span-2">
            <h3 className="text-[10px] font-semibold tracking-[0.28em] uppercase text-gold-light/85 mb-6">
              Explore
            </h3>
            <ul className="space-y-3.5">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.target}>
                  <button
                    type="button"
                    onClick={() => scrollTo(link.target)}
                    className="group inline-flex items-center gap-2 text-sm font-light text-white/55 hover:text-white transition-colors"
                  >
                    <span className="w-0 h-px bg-gold group-hover:w-3 transition-all duration-300" />
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Experience column */}
          <div className="lg:col-span-2">
            <h3 className="text-[10px] font-semibold tracking-[0.28em] uppercase text-gold-light/85 mb-6">
              Collection
            </h3>
            <ul className="space-y-3.5">
              {EXPERIENCE_LINKS.map((link) => (
                <li key={link.target}>
                  <button
                    type="button"
                    onClick={() => scrollTo(link.target)}
                    className="group inline-flex items-center gap-2 text-sm font-light text-white/55 hover:text-white transition-colors"
                  >
                    <span className="w-0 h-px bg-gold group-hover:w-3 transition-all duration-300" />
                    {link.label}
                  </button>
                </li>
              ))}
              <li className="pt-1">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/[0.03] text-[10px] tracking-[0.2em] uppercase text-white/45">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold/80" />
                  Release VII &bull; 247 Units
                </span>
              </li>
            </ul>
          </div>

          {/* Distillery & Concierge column */}
          <div className="lg:col-span-4 lg:pl-6">
            <h3 className="text-[10px] font-semibold tracking-[0.28em] uppercase text-gold-light/85 mb-6">
              Distillery &amp; Concierge
            </h3>
            <address className="not-italic space-y-2 text-sm font-light text-white/55 leading-relaxed">
              <p className="text-white/85 font-normal">Aurelia Distillery House</p>
              <p>Craigellachie, Speyside AB38 9RS, Scotland</p>
              <div className="pt-2 flex flex-col gap-1.5">
                <a
                  href="mailto:concierge@aurelia.example"
                  className="w-fit text-gold-light/90 hover:text-gold-light underline decoration-gold/30 underline-offset-4 hover:decoration-gold transition-colors"
                >
                  concierge@aurelia.example
                </a>
                <a
                  href="tel:+441340555012"
                  className="w-fit text-white/60 hover:text-white font-mono text-xs tracking-wider transition-colors"
                >
                  +44 (0)1340 555 012
                </a>
              </div>
            </address>

            {/* Minimal luxury social circles */}
            <div className="mt-7 flex items-center gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Aurelia on Instagram"
                className="w-10 h-10 rounded-full border border-white/12 bg-white/[0.03] flex items-center justify-center text-white/55 hover:border-gold/55 hover:text-gold-light hover:bg-gold/[0.08] transition-all"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Aurelia on X"
                className="w-10 h-10 rounded-full border border-white/12 bg-white/[0.03] flex items-center justify-center text-white/55 hover:border-gold/55 hover:text-gold-light hover:bg-gold/[0.08] transition-all"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="mailto:concierge@aurelia.example"
                aria-label="Email Aurelia Concierge"
                className="w-10 h-10 rounded-full border border-white/12 bg-white/[0.03] flex items-center justify-center text-white/55 hover:border-gold/55 hover:text-gold-light hover:bg-gold/[0.08] transition-all"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="2.5" y="4.5" width="19" height="15" rx="2" />
                  <path d="M3 6.5l9 6.5 9-6.5" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Band 3: Monumental Champagne-Gold Wordmark Showcase */}
        <div
          aria-hidden="true"
          className="relative py-8 sm:py-12 overflow-hidden flex flex-col items-center justify-center"
        >
          {/* Soft warm amber-gold backlight halo behind the letters */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[82%] max-w-4xl h-[130%]"
            style={{
              background:
                'radial-gradient(ellipse 60% 50% at 50% 52%, rgba(212, 175, 55, 0.18) 0%, rgba(180, 120, 30, 0.08) 42%, rgba(5, 5, 5, 0) 75%)',
            }}
          />

          {/* Engraved micro-caption above wordmark */}
          <div className="relative flex items-center gap-4 mb-3 sm:mb-4">
            <span className="w-8 sm:w-14 h-px bg-gradient-to-r from-transparent to-gold/55" />
            <span className="text-[10px] sm:text-[11px] font-medium tracking-[0.38em] uppercase text-gold-light/70">
              Speyside &bull; Est. 2012
            </span>
            <span className="w-8 sm:w-14 h-px bg-gradient-to-l from-transparent to-gold/55" />
          </div>

          {/* Perfectly centered, bright metallic champagne-gold display wordmark */}
          <div className="relative w-full flex justify-center">
            <span
              className="group relative inline-block select-none text-center font-serif font-medium uppercase leading-[0.95] text-[clamp(2.9rem,11.8vw,9.5rem)] tracking-[0.18em] bg-clip-text text-transparent transition-all duration-700"
              style={{
                marginRight: '-0.18em',
                backgroundImage:
                  'linear-gradient(180deg, rgba(255, 245, 212, 0.92) 0%, rgba(241, 211, 124, 0.78) 38%, rgba(201, 158, 56, 0.48) 72%, rgba(120, 86, 22, 0.16) 100%)',
                filter: 'drop-shadow(0 0 28px rgba(212, 175, 55, 0.22))',
              }}
            >
              AURELIA
            </span>
          </div>

          {/* Crisp bottom-engraved reflection rule */}
          <div className="relative mt-2 sm:mt-3 w-[72%] max-w-3xl h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
        </div>

        {/* Band 4: Legal, Responsible Enjoyment & Back to Top */}
        <div className="pt-8 border-t border-white/[0.12] flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-1 text-xs font-light text-white/55">
            <span>&copy; {currentYear} Aurelia Reserve Collection</span>
            <span className="hidden sm:inline text-white/25">&bull;</span>
            <span>Speyside, Scotland</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gold/25 bg-gold/[0.05] text-[10px] tracking-[0.22em] uppercase text-white/70">
              <span className="font-mono font-medium text-gold-light">21+</span>
              <span className="w-px h-2.5 bg-gold/30" />
              Enjoy Responsibly
            </span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex items-center gap-2.5 text-[10px] font-medium tracking-[0.24em] uppercase text-white/70 hover:text-gold-light transition-colors"
          >
            Back to Top
            <span className="w-8 h-8 rounded-full border border-white/25 bg-white/[0.04] flex items-center justify-center group-hover:border-gold/65 group-hover:bg-gold/15 transition-all">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="group-hover:-translate-y-0.5 transition-transform"
              >
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
