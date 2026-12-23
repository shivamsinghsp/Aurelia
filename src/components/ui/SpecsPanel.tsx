'use client';

import { useEffect, useRef, useState } from 'react';
import { getCaskOption } from '@/lib/types';
import { useSceneStore } from '@/store/scene-store';

const TASTING_NOTES = [
  {
    category: 'Nose',
    notes: ['Dried fig', 'Dark chocolate', 'Orange zest', 'Toasted oak', 'Madagascar vanilla'],
  },
  {
    category: 'Palate',
    notes: ['Rich molasses', 'Baking spice', 'Warm leather', 'Honeyed walnut', 'Seville marmalade'],
  },
  {
    category: 'Finish',
    notes: ['Long', 'Velvet warmth', 'Lingering oak', 'Subtle clove', 'Clean cocoa'],
  },
];

export function SpecsPanel() {
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  const caskId = useSceneStore((s) => s.customization.caskId);
  const bottleNumber = useSceneStore((s) => s.customization.bottleNumber);
  const reduceMotion = useSceneStore((s) => s.reduceMotion);
  const cask = getCaskOption(caskId);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setVisible(true);
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const specs = [
    { label: 'Alcohol by Volume', value: cask.abv },
    { label: 'Maturation', value: '12 Years' },
    { label: 'Cask Profile', value: cask.name },
    { label: 'Batch Allocation', value: `No. ${String(bottleNumber).padStart(3, '0')} / 247` },
    { label: 'Bottle Volume', value: '700 ml' },
    { label: 'Filtration', value: 'Non-Chill Filtered' },
    { label: 'Colour', value: '100% Natural' },
  ];

  const scrollToCTA = () => {
    const el = document.getElementById('cta');
    if (el) el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <section
      ref={sectionRef}
      id="specs"
      className="relative min-h-screen py-28 lg:py-36 px-6 lg:px-10 flex items-center"
    >
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left open showcase stage for slowly turning 3D bottle */}
        <div className="hidden lg:flex lg:col-span-5 h-[62vh] items-end justify-center pb-4">
          <p className="text-[10px] tracking-[0.3em] uppercase text-white/40 px-4 py-1.5 rounded-full bg-black/55 border border-white/10 backdrop-blur-md">
            360&deg; Profile &bull; Drag to Inspect Back Label
          </p>
        </div>

        {/* Right specs & tasting notes */}
        <div className="lg:col-span-7 pointer-events-auto">
          <div
            className="transition-all duration-700"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateY(0)' : 'translateY(24px)',
            }}
          >
            <p className="eyebrow-label mb-4">Technical Specifications</p>
            <h2 className="font-serif text-4xl sm:text-5xl font-medium tracking-tight text-white">
              Crafted Without Compromise
            </h2>
          </div>

          <div
            className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 transition-all duration-700 delay-100"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateY(0)' : 'translateY(24px)',
            }}
          >
            {/* Bottle specs card */}
            <div className="p-6 sm:p-7 rounded-2xl glass-panel">
              <h3 className="text-[11px] font-semibold tracking-[0.26em] uppercase text-gold-light mb-5">
                Decanter Ledger
              </h3>
              <dl className="divide-y divide-white/[0.08]">
                {specs.map((spec) => (
                  <div key={spec.label} className="flex items-center justify-between py-3 gap-4">
                    <dt className="text-xs font-light text-white/55">{spec.label}</dt>
                    <dd className="text-xs font-mono font-medium text-white text-right">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Tasting notes card */}
            <div className="p-6 sm:p-7 rounded-2xl glass-panel flex flex-col justify-between">
              <div className="space-y-6">
                <h3 className="text-[11px] font-semibold tracking-[0.26em] uppercase text-gold-light">
                  Tasting Profile
                </h3>
                {TASTING_NOTES.map((group) => (
                  <div key={group.category}>
                    <div className="flex items-center gap-2.5 mb-3">
                      <span className="w-1.5 h-1.5 rounded-full bg-gold" />
                      <span className="text-[10px] font-semibold tracking-[0.26em] uppercase text-white/75">
                        {group.category}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 pl-4">
                      {group.notes.map((flavor) => (
                        <span
                          key={flavor}
                          className="px-3 py-1 rounded-full text-[11px] font-light text-white/70 bg-white/[0.04] border border-white/10"
                        >
                          {flavor}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={scrollToCTA}
                className="mt-8 w-full inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-full border border-gold/35 bg-gold/10 text-gold-light text-xs font-semibold tracking-[0.2em] uppercase hover:bg-gold hover:text-[#0b0804] transition-all"
              >
                Personalize This Bottle
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
