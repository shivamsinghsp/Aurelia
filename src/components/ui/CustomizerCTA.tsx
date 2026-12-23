'use client';

import { useState } from 'react';
import {
  CAP_OPTIONS,
  CASK_OPTIONS,
  LABEL_THEMES,
  getCapOption,
  getCaskOption,
  getLabelTheme,
} from '@/lib/types';
import { useSceneStore } from '@/store/scene-store';

export function CustomizerCTA() {
  const customization = useSceneStore((s) => s.customization);
  const setCask = useSceneStore((s) => s.setCask);
  const setCapFinish = useSceneStore((s) => s.setCapFinish);
  const setLabelTheme = useSceneStore((s) => s.setLabelTheme);
  const setCustomName = useSceneStore((s) => s.setCustomName);
  const setBottleNumber = useSceneStore((s) => s.setBottleNumber);
  const triggerCapPop = useSceneStore((s) => s.triggerCapPop);
  const triggerResetView = useSceneStore((s) => s.triggerResetView);
  const forceExploded = useSceneStore((s) => s.forceExploded);
  const toggleExploded = useSceneStore((s) => s.toggleExploded);

  const [reserved, setReserved] = useState(false);

  const cask = getCaskOption(customization.caskId);
  const cap = getCapOption(customization.capId);
  const label = getLabelTheme(customization.labelTheme);

  return (
    <section
      id="cta"
      className="relative min-h-screen py-28 lg:py-36 px-6 lg:px-10 flex items-center border-t border-ink/[0.08]"
    >
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left live 3D configurator */}
        <div className="lg:col-span-6 pointer-events-auto">
          <p className="eyebrow-label mb-4">Bespoke Studio</p>
          <h2 className="font-serif text-4xl sm:text-5xl font-medium tracking-tight leading-[1.06] text-ink">
            Design Your <span className="text-copper-shimmer">Aurelia</span>
          </h2>
          <p className="mt-4 text-sm sm:text-base font-light text-ink-soft leading-relaxed max-w-lg">
            Customize the cask expression, stopper finish, foil label, and personal
            engraving—every change renders immediately on the 3D decanter.
          </p>

          <div className="mt-8 p-6 sm:p-8 rounded-3xl paper-panel space-y-7">
            {/* Cask Expression */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-semibold tracking-[0.26em] uppercase text-ink-muted">
                  Cask Expression
                </span>
                <span className="text-xs font-serif font-medium text-copper-deep">{cask.name}</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {CASK_OPTIONS.map((option) => {
                  const active = customization.caskId === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setCask(option.id);
                        setReserved(false);
                      }}
                      className={`group flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                        active
                          ? 'border-copper/60 bg-[#f2e4d8] shadow-[0_4px_14px_rgba(158,90,54,0.12)]'
                          : 'border-ink/10 bg-[#faf6f0]/80 hover:border-copper/35'
                      }`}
                    >
                      <span
                        className="w-6 h-6 rounded-full flex-shrink-0 border border-ink/20 shadow-inner"
                        style={{ background: option.swatchColor }}
                      />
                      <span className="text-[11px] font-medium text-ink truncate">
                        {option.shortName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stopper Finish */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-semibold tracking-[0.26em] uppercase text-ink-muted">
                  Stopper Finish
                </span>
                <span className="text-xs font-serif font-medium text-copper-deep">{cap.name}</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {CAP_OPTIONS.map((option) => {
                  const active = customization.capId === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setCapFinish(option.id);
                        setReserved(false);
                      }}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                        active
                          ? 'border-copper/60 bg-[#f2e4d8] shadow-[0_4px_14px_rgba(158,90,54,0.12)]'
                          : 'border-ink/10 bg-[#faf6f0]/80 hover:border-copper/35'
                      }`}
                    >
                      <span
                        className="w-6 h-6 rounded-full flex-shrink-0 border border-ink/20"
                        style={{ background: option.swatchColor }}
                      />
                      <span className="text-[11px] font-medium text-ink truncate">
                        {option.name.split(' ')[1] ?? option.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Label Theme */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-semibold tracking-[0.26em] uppercase text-ink-muted">
                  Label Paper
                </span>
                <span className="text-xs font-serif font-medium text-copper-deep">{label.name}</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {LABEL_THEMES.map((option) => {
                  const active = customization.labelTheme === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setLabelTheme(option.id);
                        setReserved(false);
                      }}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                        active
                          ? 'border-copper/60 bg-[#f2e4d8] shadow-[0_4px_14px_rgba(158,90,54,0.12)]'
                          : 'border-ink/10 bg-[#faf6f0]/80 hover:border-copper/35'
                      }`}
                    >
                      <span
                        className="w-6 h-6 rounded-full flex-shrink-0 border border-copper/50"
                        style={{ background: option.swatchColor }}
                      />
                      <span className="text-[11px] font-medium text-ink truncate">
                        {option.name.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Personalization inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="custom-label-name"
                  className="block text-[10px] font-semibold tracking-[0.26em] uppercase text-ink-muted mb-2"
                >
                  Personal Label Name
                </label>
                <input
                  id="custom-label-name"
                  type="text"
                  maxLength={22}
                  value={customization.customName}
                  onChange={(e) => {
                    setCustomName(e.target.value);
                    setReserved(false);
                  }}
                  placeholder="e.g. Rohan Mehta"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#fcfaf6] border border-ink/15 text-sm text-ink placeholder:text-ink-muted/50 focus:outline-none focus:border-copper/70 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="custom-bottle-number"
                  className="block text-[10px] font-semibold tracking-[0.26em] uppercase text-ink-muted mb-2"
                >
                  Bottle No.
                </label>
                <input
                  id="custom-bottle-number"
                  type="number"
                  min={1}
                  max={247}
                  value={customization.bottleNumber}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    if (!Number.isNaN(num)) {
                      setBottleNumber(num);
                      setReserved(false);
                    }
                  }}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#fcfaf6] border border-ink/15 text-sm font-mono text-ink focus:outline-none focus:border-copper/70 transition-colors"
                />
              </div>
            </div>

            {/* Quick 3D actions */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={triggerCapPop}
                className="px-4 py-2 rounded-full border border-ink/12 bg-[#fbf7f0] text-[10px] font-semibold tracking-[0.2em] uppercase text-ink-soft hover:border-copper/45 hover:text-copper-deep transition-all"
              >
                Pop Stopper
              </button>
              <button
                type="button"
                onClick={toggleExploded}
                className={`px-4 py-2 rounded-full border text-[10px] font-semibold tracking-[0.2em] uppercase transition-all ${
                  forceExploded
                    ? 'border-copper/60 bg-copper text-[#fcf8f2]'
                    : 'border-ink/12 bg-[#fbf7f0] text-ink-soft hover:border-copper/45 hover:text-copper-deep'
                }`}
              >
                {forceExploded ? 'Assemble' : 'Explode'}
              </button>
              <button
                type="button"
                onClick={triggerResetView}
                className="px-4 py-2 rounded-full border border-ink/12 bg-[#fbf7f0] text-[10px] font-semibold tracking-[0.2em] uppercase text-ink-soft hover:border-ink/35 hover:text-ink transition-all"
              >
                Reset Angle
              </button>
            </div>

            {/* Reserve CTA */}
            <div className="pt-2 border-t border-ink/[0.08]">
              {!reserved ? (
                <button
                  type="button"
                  onClick={() => setReserved(true)}
                  className="w-full inline-flex items-center justify-center gap-3 py-4 rounded-full bg-ink text-[#f7f2ea] text-xs font-semibold tracking-[0.22em] uppercase hover:bg-copper-deep transition-all shadow-[0_12px_32px_rgba(33,25,20,0.2)]"
                >
                  Reserve Bottle No. {String(customization.bottleNumber).padStart(3, '0')}
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </button>
              ) : (
                <div className="p-4 rounded-2xl border border-copper/40 bg-[#f2e5d9] text-center">
                  <p className="text-xs font-semibold tracking-[0.2em] uppercase text-copper-deep">
                    Allocation Preview Saved
                  </p>
                  <p className="mt-1.5 text-xs font-light text-ink-soft">
                    {cask.name} &bull; {cap.name} &bull; {label.name} &bull; No.{' '}
                    {String(customization.bottleNumber).padStart(3, '0')} / 247
                    {customization.customName.trim()
                      ? ` • “${customization.customName.trim()}”`
                      : ''}
                  </p>
                </div>
              )}
              <p className="mt-4 text-center text-[10px] font-medium tracking-[0.28em] uppercase text-ink-muted">
                Release No. VII &bull; 247 Bottles &bull; Individually Numbered
              </p>
            </div>
          </div>
        </div>

        {/* Right open stage for the live personalized 3D bottle */}
        <div className="hidden lg:flex lg:col-span-6 h-[68vh] items-end justify-center pb-4">
          <div className="pointer-events-auto inline-flex items-center gap-3 px-4 py-2 rounded-full cellar-sticker bg-[#fbf7f0]/90 text-[10px] font-medium tracking-[0.24em] uppercase text-ink-soft">
            <span className="w-1.5 h-1.5 rounded-full bg-copper" />
            Live 3D Preview &bull; Drag to inspect front &amp; back
          </div>
        </div>
      </div>
    </section>
  );
}
