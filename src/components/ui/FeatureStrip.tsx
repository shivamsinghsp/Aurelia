'use client';

import { useEffect, useRef, useState } from 'react';

const FEATURES = [
  {
    num: '01',
    title: 'Single Estate',
    description: 'Floor-malted Scottish barley harvested at peak ripeness in the Speyside valley.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 6.1 17 16.5 12 18" />
        <path d="M9 13c-3 1-3 3.5-3 5" />
      </svg>
    ),
  },
  {
    num: '02',
    title: 'Twelve Years',
    description: 'Patiently matured in first-fill French Allier oak barriques through four distinct seasons.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <circle cx="12" cy="12" r="9" />
        <polyline points="12 7 12 12 15.5 14" />
      </svg>
    ),
  },
  {
    num: '03',
    title: 'Master Craft',
    description: 'Slowly distilled in hand-hammered copper pot stills for rich orchard fruit character.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M12 2l2.9 6.1L21 9.2l-4.5 4.4 1.1 6.4L12 17l-5.6 3 1.1-6.4L3 9.2l6.1-1.1L12 2z" />
      </svg>
    ),
  },
  {
    num: '04',
    title: 'Pure Character',
    description: 'Natural colour, non-chill filtered, and hand-sealed with zero shortcuts or additives.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M12 2.7l5.7 5.7a8 8 0 1 1-11.4 0z" />
      </svg>
    ),
  },
];

export function FeatureStrip() {
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setVisible(true);
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="features"
      className="relative py-28 lg:py-36 px-6 lg:px-10 border-y border-ink/[0.08]"
    >
      <div className="max-w-7xl mx-auto">
        <div
          className="text-center max-w-2xl mx-auto mb-16 transition-all duration-700"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? 'translateY(0)' : 'translateY(24px)',
          }}
        >
          <p className="eyebrow-label mb-4">Pillars of Excellence</p>
          <h2 className="font-serif text-4xl md:text-5xl font-medium tracking-tight text-ink">
            Four Pillars, One Promise
          </h2>
          <p className="mt-4 text-sm sm:text-base font-light text-ink-soft leading-relaxed">
            Every decision from grain to glass follows the unhurried rhythm of traditional whisky making.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pointer-events-auto">
          {FEATURES.map((item, index) => (
            <article
              key={item.num}
              className="group relative p-8 rounded-2xl paper-panel paper-panel-hover"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(28px)',
                transition: `opacity 0.7s ease ${index * 100}ms, transform 0.7s ease ${index * 100}ms, border-color 0.4s ease, box-shadow 0.4s ease`,
              }}
            >
              <span className="absolute top-6 right-6 font-serif text-3xl text-ink/[0.09] group-hover:text-copper/35 transition-colors">
                {item.num}
              </span>
              <div className="w-12 h-12 rounded-xl border border-copper/25 bg-[#f2e7de]/75 flex items-center justify-center text-copper-deep mb-7 group-hover:border-copper/55 transition-colors">
                {item.icon}
              </div>
              <h3 className="text-xs font-semibold tracking-[0.22em] uppercase text-ink mb-3">
                {item.title}
              </h3>
              <p className="text-sm font-light text-ink-soft leading-relaxed">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
