'use client';

import { useEffect, useRef, useState } from 'react';

const INGREDIENTS = [
  {
    title: 'Malted Barley',
    origin: 'Speyside Estate',
    desc: 'Floor-malted and gently turned by hand to unlock crisp cereal sweetness.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
  },
  {
    title: 'Spring Water',
    origin: 'Cairngorm Granite',
    desc: 'Naturally soft glacial water filtered for centuries beneath highland rock.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M12 2.7l5.7 5.7a8 8 0 1 1-11.4 0z" />
      </svg>
    ),
  },
  {
    title: "Distiller's Yeast",
    origin: 'Heritage Strain 1898',
    desc: 'Slow 96-hour fermentation yields layered orchard ester aromatics.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1" />
      </svg>
    ),
  },
  {
    title: 'French Oak',
    origin: 'Allier Forest',
    desc: 'Tight-grained staves air-seasoned for 36 months and finished at medium toast.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M12 21V9" />
        <path d="M12 13c-4 0-7-2.5-7-6 3.5 0 7 2 7 6z" />
        <path d="M12 11c4 0 7-2.5 7-6-3.5 0-7 2-7 6z" />
      </svg>
    ),
  },
  {
    title: 'Time',
    origin: '4,383 Quiet Nights',
    desc: 'Twelve full Scottish seasons breathe depth and structure through every stave.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <circle cx="12" cy="12" r="9" />
        <polyline points="12 6.5 12 12 15.5 14" />
      </svg>
    ),
  },
  {
    title: 'Human Touch',
    origin: 'Master Distiller',
    desc: 'Every single cask is nosed, evaluated, and married solely by human palate.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M12 2l2.9 6.1L21 9.2l-4.5 4.4 1.1 6.4L12 17l-5.6 3 1.1-6.4L3 9.2l6.1-1.1L12 2z" />
      </svg>
    ),
  },
];

export function IngredientsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setVisible(true);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="ingredients"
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
          <p className="eyebrow-label mb-4">Pure Provenance</p>
          <h2 className="font-serif text-4xl md:text-5xl font-medium tracking-tight text-ink">
            Nothing Added, Nothing Removed
          </h2>
          <p className="mt-4 text-sm sm:text-base font-light text-ink-soft">
            Six timeless elements brought together in complete balance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pointer-events-auto">
          {INGREDIENTS.map((item, idx) => (
            <article
              key={item.title}
              className="group p-8 rounded-2xl paper-panel paper-panel-hover"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(24px)',
                transition: `opacity 0.65s ease ${idx * 75}ms, transform 0.65s ease ${idx * 75}ms, border-color 0.4s ease, box-shadow 0.4s ease`,
              }}
            >
              <div className="flex items-start justify-between mb-6 gap-3">
                <div className="w-12 h-12 rounded-xl border border-ink/10 bg-[#efe6da]/80 flex items-center justify-center text-copper-deep group-hover:border-copper/45 transition-colors">
                  {item.icon}
                </div>
                <span className="px-3 py-1 rounded-full bg-[#efe7da]/80 border border-ink/[0.08] text-[9.5px] font-medium tracking-[0.2em] uppercase text-ink-muted">
                  {item.origin}
                </span>
              </div>
              <h3 className="font-serif text-xl font-medium text-ink mb-2.5">
                {item.title}
              </h3>
              <p className="text-sm font-light text-ink-soft leading-relaxed">
                {item.desc}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
