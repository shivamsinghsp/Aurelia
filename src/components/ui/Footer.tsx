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
      className="relative z-10 pointer-events-auto overflow-hidden bg-[#ebe2d3] text-ink"
    >
      {/* Subtle paper grain across warm stone-linen footer */}
      <div className="paper-grain absolute inset-0 pointer-events-none opacity-[0.06] mix-blend-multiply" />

      {/* Top architectural copper hairline with centered diamond crest */}
      <div className="relative h-px w-full bg-gradient-to-r from-transparent via-copper/50 to-transparent">
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rotate-45 border border-copper bg-[#ebe2d3]"
        />
      </div>

      {/* Subtle warm cream radial top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[360px]"
        style={{
          background:
            'radial-gradient(ellipse 55% 65% at 50% 0%, rgba(255, 251, 245, 0.72) 0%, rgba(235, 226, 211, 0) 75%)',
        }}
      />

      {/* Subtle footer stamp sticker */}
      <div
        aria-hidden="true"
        className="hidden lg:flex flex-col items-center justify-center absolute top-14 right-[4%] w-24 h-24 rounded-full cellar-sticker bg-[#fbf7f0]/88 opacity-85"
        style={{ transform: 'rotate(9deg)' }}
      >
        <div className="w-20 h-20 rounded-full border border-dashed border-copper/40 flex flex-col items-center justify-center text-center">
          <span className="text-[6.5px] font-semibold tracking-[0.22em] uppercase text-copper-deep">
            Cellar
          </span>
          <span className="font-serif text-sm text-ink/80 my-0.5">No. VII</span>
          <span className="text-[6px] tracking-[0.2em] uppercase text-ink-muted">
            Speyside
          </span>
        </div>
      </div>

      <div className="relative max-w-7xl mx-auto px-6 lg:px-10 pt-24 lg:pt-28 pb-10">
        {/* Band 1: Private Allocation Dispatch */}
        <div
          id="private-ledger"
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end pb-16 lg:pb-20 border-b border-ink/[0.1]"
        >
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2.5 mb-5">
              <span className="w-6 h-px bg-copper/70" />
              <span className="eyebrow-label">The Private Ledger</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-medium leading-[1.08] tracking-tight text-ink">
              First word of{' '}
              <span className="text-copper-shimmer">Release VIII</span>
            </h2>
            <p className="mt-4 text-sm sm:text-base font-light text-ink-soft leading-relaxed max-w-md">
              Join our quiet dispatch for cask previews, private Speyside tastings,
              and early numbered allocations before public release.
            </p>
          </div>

          <div className="lg:col-span-6 lg:pl-8">
            {status === 'subscribed' ? (
              <div className="flex items-start gap-4 p-5 rounded-2xl cellar-sticker bg-[#fbf7f0]">
                <span className="mt-0.5 flex-shrink-0 w-7 h-7 rounded-full border border-copper/55 bg-copper/12 flex items-center justify-center text-copper-deep">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <div className="flex-1">
                  <p className="text-xs font-semibold tracking-[0.2em] uppercase text-copper-deep">
                    Recorded on the Ledger
                  </p>
                  <p className="mt-1 text-xs font-light text-ink-soft leading-relaxed">
                    Thank you. Private allocation notices will be sent to{' '}
                    <span className="text-ink font-medium">{email.trim()}</span>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('');
                    setStatus('idle');
                  }}
                  className="text-[10px] font-semibold tracking-[0.2em] uppercase text-ink-muted hover:text-copper-deep transition-colors"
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
                    className={`flex-1 px-5 py-3.5 rounded-full bg-[#fcfaf5] border text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none transition-colors shadow-[inset_0_1px_2px_rgba(33,25,20,0.05)] ${
                      status === 'error'
                        ? 'border-red-600/60 focus:border-red-600'
                        : 'border-ink/15 focus:border-copper/70'
                    }`}
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-ink text-[#f7f2ea] text-[11px] font-semibold tracking-[0.2em] uppercase hover:bg-copper-deep transition-all shadow-[0_10px_28px_rgba(33,25,20,0.18)] whitespace-nowrap"
                  >
                    Request Access
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
                <div className="flex items-center justify-between px-2">
                  {status === 'error' ? (
                    <p className="text-xs text-red-700" role="alert">
                      {errorMsg}
                    </p>
                  ) : (
                    <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-ink-muted">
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
          <div className="lg:col-span-4 space-y-6">
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-3 text-ink hover:opacity-80 transition-opacity"
            >
              <span className="w-2.5 h-2.5 rotate-45 border border-copper bg-copper/20 inline-block" />
              <span className="font-serif text-2xl tracking-[0.26em] font-medium">
                AURELIA
              </span>
            </button>

            <p className="text-sm font-light text-ink-soft leading-[1.8] max-w-sm">
              Twelve winters in French Allier oak. Small-batch single malt whisky
              bottled at natural colour in numbered heavy-base crystal decanters.
            </p>

            {/* Live Bespoke Selection Card */}
            <button
              type="button"
              onClick={() => scrollTo('cta')}
              className="group w-full max-w-xs flex items-center gap-3.5 p-3.5 rounded-2xl cellar-sticker bg-[#fbf7f0]/95 hover:border-copper/45 text-left transition-all"
            >
              <span
                className="w-9 h-9 rounded-full flex-shrink-0 border border-ink/20 shadow-inner"
                style={{ background: cask.swatchColor }}
              />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold tracking-[0.24em] uppercase text-copper-deep">
                  Your Configuration
                </p>
                <p className="mt-0.5 text-xs text-ink font-medium truncate">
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
                className="text-ink-muted group-hover:text-copper-deep group-hover:translate-x-0.5 transition-all"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[10px] font-semibold tracking-[0.28em] uppercase text-copper-deep mb-6">
              Explore
            </h3>
            <ul className="space-y-3.5">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.target}>
                  <button
                    type="button"
                    onClick={() => scrollTo(link.target)}
                    className="group inline-flex items-center gap-2 text-sm font-light text-ink-soft hover:text-ink transition-colors"
                  >
                    <span className="w-0 h-px bg-copper group-hover:w-3 transition-all duration-300" />
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[10px] font-semibold tracking-[0.28em] uppercase text-copper-deep mb-6">
              Collection
            </h3>
            <ul className="space-y-3.5">
              {EXPERIENCE_LINKS.map((link) => (
                <li key={link.target}>
                  <button
                    type="button"
                    onClick={() => scrollTo(link.target)}
                    className="group inline-flex items-center gap-2 text-sm font-light text-ink-soft hover:text-ink transition-colors"
                  >
                    <span className="w-0 h-px bg-copper group-hover:w-3 transition-all duration-300" />
                    {link.label}
                  </button>
                </li>
              ))}
              <li className="pt-1">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full cellar-sticker bg-[#fbf7f0]/90 text-[10px] font-medium tracking-[0.2em] uppercase text-ink-soft">
                  <span className="w-1.5 h-1.5 rounded-full bg-copper" />
                  Release VII &bull; 247 Units
                </span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4 lg:pl-6">
            <h3 className="text-[10px] font-semibold tracking-[0.28em] uppercase text-copper-deep mb-6">
              Distillery &amp; Concierge
            </h3>
            <address className="not-italic space-y-2 text-sm font-light text-ink-soft leading-relaxed">
              <p className="text-ink font-medium">Aurelia Distillery House</p>
              <p>Craigellachie, Speyside AB38 9RS, Scotland</p>
              <div className="pt-2 flex flex-col gap-1.5">
                <a
                  href="mailto:concierge@aurelia.example"
                  className="w-fit font-medium text-copper-deep hover:text-ink underline decoration-copper/40 underline-offset-4 transition-colors"
                >
                  concierge@aurelia.example
                </a>
                <a
                  href="tel:+441340555012"
                  className="w-fit text-ink-soft hover:text-ink font-mono text-xs tracking-wider transition-colors"
                >
                  +44 (0)1340 555 012
                </a>
              </div>
            </address>

            <div className="mt-7 flex items-center gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Aurelia on Instagram"
                className="w-10 h-10 rounded-full cellar-sticker bg-[#fbf7f0] flex items-center justify-center text-ink-soft hover:border-copper/60 hover:text-copper-deep transition-all"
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
                className="w-10 h-10 rounded-full cellar-sticker bg-[#fbf7f0] flex items-center justify-center text-ink-soft hover:border-copper/60 hover:text-copper-deep transition-all"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="mailto:concierge@aurelia.example"
                aria-label="Email Aurelia Concierge"
                className="w-10 h-10 rounded-full cellar-sticker bg-[#fbf7f0] flex items-center justify-center text-ink-soft hover:border-copper/60 hover:text-copper-deep transition-all"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="2.5" y="4.5" width="19" height="15" rx="2" />
                  <path d="M3 6.5l9 6.5 9-6.5" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Band 3: Engraved Espresso & Aged Copper Wordmark */}
        <div
          aria-hidden="true"
          className="relative py-8 sm:py-12 overflow-hidden flex flex-col items-center justify-center"
        >
          <div className="relative flex items-center gap-4 mb-3 sm:mb-4">
            <span className="w-8 sm:w-14 h-px bg-gradient-to-r from-transparent to-copper/55" />
            <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.38em] uppercase text-copper-deep/85">
              Speyside &bull; Est. 2012
            </span>
            <span className="w-8 sm:w-14 h-px bg-gradient-to-l from-transparent to-copper/55" />
          </div>

          <div className="relative w-full flex justify-center">
            <span
              className="relative inline-block select-none text-center font-serif font-medium uppercase leading-[0.95] text-[clamp(2.9rem,11.8vw,9.5rem)] tracking-[0.18em] bg-clip-text text-transparent"
              style={{
                marginRight: '-0.18em',
                backgroundImage:
                  'linear-gradient(180deg, #2b1f18 0%, #7d4526 42%, #b5744a 76%, rgba(181, 116, 74, 0.25) 100%)',
              }}
            >
              AURELIA
            </span>
          </div>

          <div className="relative mt-2 sm:mt-3 w-[72%] max-w-3xl h-px bg-gradient-to-r from-transparent via-copper/40 to-transparent" />
        </div>

        {/* Band 4: Legal, Responsible Enjoyment & Back to Top */}
        <div className="pt-8 border-t border-ink/[0.12] flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-3 gap-y-1 text-xs font-light text-ink-soft">
            <span>&copy; {currentYear} Aurelia Reserve Collection</span>
            <span className="hidden sm:inline text-ink/25">&bull;</span>
            <span>Speyside, Scotland</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full cellar-sticker bg-[#fbf7f0]/90 text-[10px] font-semibold tracking-[0.22em] uppercase text-ink-soft">
              <span className="font-mono text-copper-deep">21+</span>
              <span className="w-px h-2.5 bg-copper/35" />
              Enjoy Responsibly
            </span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex items-center gap-2.5 text-[10px] font-semibold tracking-[0.24em] uppercase text-ink-soft hover:text-copper-deep transition-colors"
          >
            Back to Top
            <span className="w-8 h-8 rounded-full cellar-sticker bg-[#fbf7f0] flex items-center justify-center group-hover:border-copper/60 group-hover:text-copper-deep transition-all">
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

        {/* Centered Designer & Developer Credit */}
        <div className="mt-7 pt-6 border-t border-ink/[0.08] text-center">
          <p className="text-sm sm:text-[15px] font-light tracking-wide text-ink-soft">
            Designed and Developed by{' '}
            <a
              href="https://myportfolio-gilt-xi-63.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-serif font-medium text-base sm:text-[17px] text-copper-deep underline decoration-copper/45 underline-offset-4 hover:text-ink hover:decoration-ink transition-colors"
            >
              Shivam
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
