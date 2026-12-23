'use client';

/**
 * Subtle light-toned heritage whisky cellar stickers & embossed seals
 * placed cleanly behind the editorial flow to give the warm parchment
 * canvas an authentic, tactile distillery-label character.
 */
export function StickerBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-0"
    >
      {/* Sticker 1: Top-left Speyside circular bonded seal */}
      <div
        className="hidden sm:flex flex-col items-center justify-center absolute top-[6.5rem] left-[2.5%] lg:left-[3.5%] w-28 h-28 rounded-full cellar-sticker bg-[#fbf7f0]/90 opacity-85"
        style={{ transform: 'rotate(-11deg)' }}
      >
        <div className="w-[94px] h-[94px] rounded-full border border-dashed border-copper/45 flex flex-col items-center justify-center text-center px-2">
          <span className="text-[7px] font-semibold tracking-[0.26em] uppercase text-copper/85">
            Speyside
          </span>
          <span className="font-serif text-lg font-medium leading-none text-ink/80 my-1">
            XII
          </span>
          <span className="text-[6.5px] font-medium tracking-[0.22em] uppercase text-ink-muted/85">
            Est. 2012
          </span>
        </div>
      </div>

      {/* Sticker 2: Subtle sage-stone pill sticker near upper Features margin */}
      <div
        className="hidden md:flex items-center gap-2.5 absolute top-[15%] right-[4%] px-4 py-2 rounded-full cellar-sticker bg-[#e6ebe4]/88 opacity-85"
        style={{ transform: 'rotate(5deg)' }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-[#4a6054]">
          <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 6.1 17 16.5 12 18" />
          <path d="M9 13c-3 1-3 3.5-3 5" />
        </svg>
        <span className="text-[8.5px] font-semibold tracking-[0.24em] uppercase text-[#374a40]">
          Single Estate &bull; Barley
        </span>
      </div>

      {/* Sticker 3: Pale blush-copper cask tag sticker on left edge of Features */}
      <div
        className="hidden lg:flex flex-col absolute top-[19%] left-[2.5%] w-40 p-3 rounded-xl cellar-sticker bg-[#f4e8e0]/90 opacity-85"
        style={{ transform: 'rotate(-6deg)' }}
      >
        <div className="flex items-center justify-between border-b border-copper/25 pb-1.5 mb-1.5">
          <span className="text-[7px] font-semibold tracking-[0.24em] uppercase text-copper-deep">
            Bonded Tag
          </span>
          <span className="w-2 h-2 rounded-full border border-copper/45 bg-[#f6f1e8]" />
        </div>
        <span className="font-mono text-[10px] font-medium text-ink/80">
          CASK NO. 047
        </span>
        <span className="text-[7px] tracking-[0.2em] uppercase text-ink-muted mt-0.5">
          French Oak &bull; Allier
        </span>
      </div>

      {/* Sticker 4: Delicate oval monogram stamp near Story transition */}
      <div
        className="hidden md:flex flex-col items-center justify-center absolute top-[32%] right-[3.5%] w-32 h-20 rounded-[50%] cellar-sticker bg-[#fdfaf4]/92 opacity-80"
        style={{ transform: 'rotate(7deg)' }}
      >
        <div className="w-[114px] h-[66px] rounded-[50%] border border-copper/35 flex flex-col items-center justify-center">
          <span className="font-serif text-sm tracking-[0.18em] text-ink/80">A &bull; VII</span>
          <span className="text-[6.5px] font-semibold tracking-[0.24em] uppercase text-copper mt-0.5">
            First Fill Oak
          </span>
        </div>
      </div>

      {/* Sticker 5: Soft dove-linen batch strip sticker near Ingredients */}
      <div
        className="hidden lg:flex items-center gap-3 absolute top-[45%] left-[3%] px-4 py-2.5 rounded-lg cellar-sticker bg-[#ebe6de]/92 opacity-85"
        style={{ transform: 'rotate(-4deg)' }}
      >
        <span className="w-1.5 h-6 rounded-full bg-copper/55" />
        <div className="flex flex-col">
          <span className="text-[7px] font-semibold tracking-[0.24em] uppercase text-copper-deep">
            Small Batch
          </span>
          <span className="font-mono text-[9.5px] text-ink/80 tracking-wider">
            247 DECANTERS
          </span>
        </div>
      </div>

      {/* Sticker 6: Circular botanical rosette sticker near Ingredients right */}
      <div
        className="hidden md:flex flex-col items-center justify-center absolute top-[52%] right-[3%] w-24 h-24 rounded-full cellar-sticker bg-[#eaece6]/90 opacity-85"
        style={{ transform: 'rotate(12deg)' }}
      >
        <div className="w-20 h-20 rounded-full border border-[#4a6054]/30 flex flex-col items-center justify-center text-center">
          <span className="text-[6.5px] font-semibold tracking-[0.22em] uppercase text-[#3c5045]">
            Natural
          </span>
          <span className="font-serif italic text-xs text-ink/75 my-0.5">Colour</span>
          <span className="text-[6px] tracking-[0.2em] uppercase text-ink-muted">
            Non-Chill
          </span>
        </div>
      </div>

      {/* Sticker 7: Heritage wax-paper seal near Craft */}
      <div
        className="hidden lg:flex flex-col items-center justify-center absolute top-[63%] left-[3.5%] w-28 h-28 rounded-2xl cellar-sticker bg-[#f7efe6]/90 opacity-85"
        style={{ transform: 'rotate(6deg)' }}
      >
        <div className="w-[96px] h-[96px] rounded-xl border border-copper/30 flex flex-col items-center justify-center gap-1 text-center px-2">
          <span className="w-3 h-3 rotate-45 border border-copper/60 bg-copper/15" />
          <span className="text-[6.5px] font-semibold tracking-[0.24em] uppercase text-copper-deep mt-1">
            Copper Still
          </span>
          <span className="font-serif text-[11px] text-ink/75">
            Hand Hammered
          </span>
        </div>
      </div>

      {/* Sticker 8: Tasting profile ribbon sticker near Specs */}
      <div
        className="hidden md:flex items-center gap-2.5 absolute top-[75%] right-[3.5%] px-4 py-2 rounded-md cellar-sticker bg-[#f3e7de]/90 opacity-85"
        style={{ transform: 'rotate(-5deg)' }}
      >
        <span className="font-mono text-[9px] font-semibold text-copper-deep tracking-wider">
          43.2%
        </span>
        <span className="w-px h-3 bg-copper/35" />
        <span className="text-[7.5px] font-semibold tracking-[0.24em] uppercase text-ink/75">
          700 ml &bull; Reserve
        </span>
      </div>

      {/* Sticker 9: Delicate vintage postage-style corner sticker near Bespoke Studio */}
      <div
        className="hidden lg:flex flex-col items-center justify-center absolute top-[86%] left-[2.8%] w-36 py-3 px-3 rounded-lg cellar-sticker bg-[#fbf7f0]/92 opacity-85"
        style={{ transform: 'rotate(-8deg)' }}
      >
        <div className="w-full border border-dashed border-ink/20 rounded-md py-2 px-2 text-center">
          <span className="block text-[6.5px] font-semibold tracking-[0.28em] uppercase text-copper">
            Bespoke Press
          </span>
          <span className="block font-serif text-sm text-ink/80 mt-0.5">
            Aurelia Reserve
          </span>
          <span className="block font-mono text-[7px] tracking-[0.2em] text-ink-muted mt-0.5">
            || ||| | || ||||
          </span>
        </div>
      </div>

      {/* Sticker 10: Tiny floating round copper wafer seal near bottom right */}
      <div
        className="hidden sm:flex items-center justify-center absolute top-[91%] right-[5%] w-16 h-16 rounded-full cellar-sticker bg-[#efe3d8]/92 opacity-90"
        style={{ transform: 'rotate(14deg)' }}
      >
        <div className="w-12 h-12 rounded-full border border-copper/45 flex items-center justify-center">
          <span className="font-serif text-xs font-medium text-copper-deep">XII</span>
        </div>
      </div>
    </div>
  );
}
