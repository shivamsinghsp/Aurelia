'use client';

import { useEffect, useRef, useState } from 'react';

const MILESTONES = [
  {
    year: '2012',
    title: 'Distilled',
    desc: 'New-make spirit drawn off copper pot stills and filled into first-fill Allier oak.',
  },
  {
    year: '2015',
    title: 'First Inspection',
    desc: 'Early stone fruit and toasted almond notes emerge inside the cool earthen warehouse.',
  },
  {
    year: '2019',
    title: 'Deep Integration',
    desc: 'Seven winters build warm dark chocolate, dried fig, and delicate baking spice.',
  },
  {
    year: '2024',
    title: 'Hand Bottled',
    desc: '247 numbered crystal decanters filled, sealed in natural cork, and stamped in gold.',
  },
];

export function StorySection() {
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
      id="story"
      className="relative min-h-screen py-28 lg:py-36 px-6 lg:px-10 flex items-center"
    >
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left open stage for the 3D bottle */}
        <div className="hidden lg:flex lg:col-span-5 h-[62vh] items-end justify-center pb-4">
          <p className="text-[10px] tracking-[0.32em] uppercase text-white/40 px-4 py-1.5 rounded-full bg-black/55 border border-white/10 backdrop-blur-md">
            First-Fill French Oak &bull; Cask 047
          </p>
        </div>

        {/* Right heritage narrative & vertical timeline */}
        <div className="lg:col-span-7 pointer-events-auto">
          <div
            className="transition-all duration-700"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateY(0)' : 'translateY(24px)',
            }}
          >
            <p className="eyebrow-label mb-4">The Journey</p>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight leading-[1.06] text-white">
              Twelve Years of <span className="text-gold-shimmer">Patience</span>
            </h2>
            <p className="mt-6 text-base font-light text-white/60 leading-[1.8] max-w-xl">
              Every drop of Aurelia begins in the quiet mist of Speyside. Drawn from
              hand-selected barley and rested undisturbed in French oak barriques, our
              spirit takes on natural amber brilliance with zero artificial colouring.
            </p>
          </div>

          <div className="mt-12 space-y-4">
            {MILESTONES.map((item, idx) => (
              <div
                key={item.year}
                className="relative flex items-start gap-6 p-5 sm:p-6 rounded-2xl glass-panel glass-panel-hover"
                style={{
                  opacity: visible ? 1 : 0,
                  transform: visible ? 'translateX(0)' : 'translateX(24px)',
                  transition: `opacity 0.65s ease ${120 + idx * 95}ms, transform 0.65s ease ${120 + idx * 95}ms, border-color 0.4s ease`,
                }}
              >
                <div className="flex-shrink-0 w-20 text-right">
                  <span className="font-serif text-2xl sm:text-3xl text-white">
                    {item.year}
                  </span>
                </div>
                <div className="flex flex-col items-center pt-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-gold shadow-[0_0_12px_rgba(212,175,55,0.65)]" />
                  {idx < MILESTONES.length - 1 && (
                    <span className="w-px h-10 bg-gradient-to-b from-gold/40 to-transparent mt-1.5" />
                  )}
                </div>
                <div className="flex-1 pt-0.5">
                  <p className="text-[11px] font-semibold tracking-[0.26em] uppercase text-gold-light mb-1.5">
                    {item.title}
                  </p>
                  <p className="text-sm font-light text-white/60 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
