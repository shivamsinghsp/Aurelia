'use client';

import { useEffect, useRef, useState } from 'react';
import { useSceneStore } from '@/store/scene-store';

const CRAFT_DETAILS = [
  {
    num: '01',
    title: 'Copper Pot Stills',
    desc: 'Traditional onion-shaped stills hand-hammered by Scottish coppersmiths cultivate rich orchard fruit aromatics.',
  },
  {
    num: '02',
    title: 'Dunnage Warehouse',
    desc: 'Cool earthen floors maintain natural humidity so the angel’s share remains a gentle 1.2% each year.',
  },
  {
    num: '03',
    title: 'Hand-Sealed Decanter',
    desc: 'Every heavy-base crystal bottle is hand-filled, sealed with natural Portuguese cork, and capped with engraved metal.',
  },
];

export function CraftSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  const forceExploded = useSceneStore((s) => s.forceExploded);
  const toggleExploded = useSceneStore((s) => s.toggleExploded);
  const triggerCapPop = useSceneStore((s) => s.triggerCapPop);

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
      id="craft"
      className="relative min-h-screen py-28 lg:py-36 px-6 lg:px-10 flex items-center"
    >
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left craft story & interactive anatomy controls */}
        <div className="lg:col-span-6 pointer-events-auto">
          <div
            className="transition-all duration-700"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateY(0)' : 'translateY(24px)',
            }}
          >
            <p className="eyebrow-label mb-4">Anatomy &amp; Craft</p>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight leading-[1.06] text-ink">
              Craftsmanship in <span className="text-copper-shimmer">Every Layer</span>
            </h2>
            <p className="mt-5 text-base font-light text-ink-soft leading-[1.75] max-w-lg">
              As you enter this gallery, the Aurelia decanter gently separates into its
              signature components—weighted stopper, natural cork, foil seal, embossed
              label, and thick crystal glass.
            </p>
          </div>

          <div className="mt-10 space-y-4">
            {CRAFT_DETAILS.map((item, idx) => (
              <article
                key={item.num}
                className="p-6 rounded-2xl paper-panel paper-panel-hover"
                style={{
                  opacity: visible ? 1 : 0,
                  transform: visible ? 'translateY(0)' : 'translateY(22px)',
                  transition: `opacity 0.65s ease ${120 + idx * 90}ms, transform 0.65s ease ${120 + idx * 90}ms, border-color 0.4s ease`,
                }}
              >
                <div className="flex items-baseline gap-4 mb-2">
                  <span className="font-mono text-xs font-semibold text-copper">{item.num}</span>
                  <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-ink">
                    {item.title}
                  </h3>
                </div>
                <p className="pl-8 text-sm font-light text-ink-soft leading-relaxed">
                  {item.desc}
                </p>
              </article>
            ))}
          </div>

          {/* Interactive 3D inspection triggers */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={toggleExploded}
              className={`inline-flex items-center gap-2.5 px-6 py-3 rounded-full text-xs font-semibold tracking-[0.18em] uppercase transition-all ${
                forceExploded
                  ? 'bg-ink text-[#f7f2ea] shadow-[0_10px_28px_rgba(33,25,20,0.22)]'
                  : 'cellar-sticker bg-[#fbf7f0]/92 text-copper-deep border-copper/40 hover:bg-copper hover:text-[#fcf8f2]'
              }`}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
              {forceExploded ? 'Lock Exploded View' : 'Pin Exploded View'}
            </button>

            <button
              type="button"
              onClick={triggerCapPop}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full cellar-sticker bg-[#fbf7f0]/90 text-xs font-semibold tracking-[0.18em] uppercase text-ink hover:border-copper/45 hover:text-copper-deep transition-all"
            >
              Twist &amp; Pop Cap
            </button>
          </div>
        </div>

        {/* Right open stage for the exploded 3D bottle */}
        <div className="hidden lg:flex lg:col-span-6 h-[68vh] items-end justify-center pb-4">
          <p className="text-[10px] font-medium tracking-[0.3em] uppercase text-ink-soft px-4 py-1.5 rounded-full cellar-sticker bg-[#fbf7f0]/88">
            Exploded Decanter Inspection
          </p>
        </div>
      </div>
    </section>
  );
}
