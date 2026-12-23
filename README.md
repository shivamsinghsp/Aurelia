# Aurelia — Interactive 3D Reserve Whisky Experience

https://aureliawhiskey.vercel.app/

An interactive luxury product showcase for the **Aurelia Reserve Collection**, built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and **React Three Fiber / Three.js**.

The experience pairs a persistent, scroll-choreographed 3D crystal decanter with procedural PBR label textures, studio softbox lighting, an exploded anatomy view, and a live bespoke bottle customizer.

---

## Features

- **Sculpted 3D Crystal Decanter** (`BottleModel.tsx`)
  - Heavy-base `LatheGeometry` decanter silhouette with concave punt dome and thick refractive-style base.
  - Bottom-pivoted spirit liquid mesh with animated meniscus surface so fill levels rise naturally from the bottle floor.
  - Fluted dark foil neck collar, brushed gold trim rings, natural cork stopper, and weighted metallic cap with an engraved crest medallion.
  - Floating dark obsidian plinth with inlaid gold rim and radial amber caustic glow.
- **Procedural PBR Label & Crest Textures** (`src/lib/label-texture.ts`)
  - Zero external image or HDR dependencies — Canvas 2D generates crisp 1024×1280 front label `map`, `roughnessMap`, and `bumpMap` textures so metallic gold foil lettering and borders react naturally to studio light.
  - Matching distiller's note back label, engraved cap medallion, and additive golden dust mote sprite.
- **Self-Contained Studio Lighting** (`Environment.tsx`)
  - Inline `<Lightformer>` softbox strips, overhead ring diffuser, warm cask-tinted backlight, `<ContactShadows>`, and animated floating dust motes.
- **Scroll-Driven 3D Choreography** (`ScrollController.tsx` & `BottleCanvas.tsx`)
  - Shared `scrollState` drives smooth section-to-section bottle glides, tilts, camera framing, and exploded anatomy transitions without triggering 60fps React re-renders.
  - Responsive layout places the bottle beside editorial columns on desktop and gracefully centers it behind text on mobile.
  - Drag to rotate 360°, hover parts for inspection labels, and click the stopper (or button) to twist & pop it open.
- **Live Bespoke Customizer (`#cta`)**
  - Switch **Cask Expression**: *Amber Reserve*, *Crimson Sherry*, *Golden Highland* (updates liquid colour, glow, ABV, and label text).
  - Switch **Stopper Finish**: *Brushed Gold*, *Matte Obsidian*, *Aged Copper* (updates cap geometry material and medallion engraving).
  - Switch **Label Paper**: *Ivory Parchment*, *Noir Edition*, *Highland Forest*.
  - Add a **Personal Label Name** and **Bottle Number (001–247)** rendered live onto the 3D bottle.
  - Quick controls for **Pop Stopper**, **Explode / Assemble**, and **Reset Angle**.
- **Editorial Sections & Premium Footer**
  - Frosted-glass navigation bar with active section indicator, motion toggle (`prefers-reduced-motion` aware), and mobile drawer.
  - **Hero**, **Four Pillars**, **Heritage Timeline**, **Pure Provenance Ingredients**, **Craft & Exploded Anatomy**, **Specifications & Tasting Profile**, **Bespoke Studio**, and **Footer** featuring the *Private Ledger* dispatch form, live configuration card, concierge details, champagne-gold `AURELIA` display wordmark, and Back to Top button.
- **Resilience & Performance**
  - React Error Boundary fallback around the WebGL `<Canvas>`.
  - Strict resource disposal for geometries, materials, and dynamically regenerated Canvas textures.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org/) (App Router, Turbopack) |
| UI Library | [React 19](https://react.dev/) & TypeScript 5 |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/turbopack`) |
| 3D Rendering | [Three.js](https://threejs.org/), [React Three Fiber](https://r3f.docs.pmnd.rs/), [Drei](https://drei.docs.pmnd.rs/) |
| State Management | [Zustand](https://zustand-demo.pmnd.rs/) |
| Typography | `next/font/google` — *Playfair Display*, *DM Sans*, *JetBrains Mono* |

---

## Project Structure

```text
bottle-3d/
├── public/                        # Static assets
├── src/
│   ├── app/
│   │   ├── globals.css            # Tailwind v4 theme tokens, glass & shimmer styles
│   │   ├── layout.tsx             # Root layout, metadata, Google font variables
│   │   └── page.tsx               # Main page wiring 3D stage & scroll sections
│   ├── components/
│   │   ├── scene/
│   │   │   ├── BottleCanvas.tsx   # Fixed WebGL stage, choreography, drag & anatomy pins
│   │   │   ├── BottleModel.tsx    # Sculpted decanter, liquid, labels, cap, plinth
│   │   │   ├── Environment.tsx    # Lightformer studio HDRI, lights, dust motes, shadows
│   │   │   └── ScrollController.tsx # Passive scroll progress & active section tracker
│   │   └── ui/
│   │       ├── NavBar.tsx         # Glass navbar, active underline, mobile menu
│   │       ├── Hero.tsx           # Editorial hero with open 3D bottle stage
│   │       ├── FeatureStrip.tsx   # Four Pillars frosted card strip
│   │       ├── StorySection.tsx   # 2012–2024 heritage timeline
│   │       ├── IngredientsSection.tsx # Six core elements grid
│   │       ├── CraftSection.tsx   # Exploded anatomy view & controls
│   │       ├── SpecsPanel.tsx     # Dynamic decanter ledger & tasting profile
│   │       ├── CustomizerCTA.tsx  # Live 3D bottle configurator
│   │       └── Footer.tsx         # Private Ledger, live config card, gold wordmark
│   ├── lib/
│   │   ├── label-texture.ts       # Procedural Canvas 2D PBR label & medallion generator
│   │   ├── types.ts               # Customization presets, section poses, rig types
│   │   └── utils.ts               # Math & className helpers (`lerp`, `clamp`, `cn`)
│   └── store/
│       └── scene-store.ts         # Zustand store & shared high-frequency `scrollState`
├── next.config.ts                 # Turbopack CSS loader & asset configuration
├── package.json
└── tsconfig.json
```

---

## Getting Started

### Prerequisites

- **Node.js** 20 or later
- **npm** (or another compatible Node package manager)

### Installation & Local Development

```bash
git clone https://github.com/shivamsinghsp/Aurelia.git
cd Aurelia
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server with Turbopack |
| `npm run build` | Build the optimized production bundle |
| `npm run start` | Serve the production build locally |
| `npm run lint` | Run ESLint across the repository |

---

## Configuration Notes

- **Tailwind CSS v4 with Turbopack**: `next.config.ts` registers the `@tailwindcss/turbopack` loader for `*.css` files, and `src/app/globals.css` loads `@import "tailwindcss";` with custom `@theme inline` tokens (`--color-gold`, `--font-sans`, `--font-serif`, `--font-mono`).
- **Fonts**: Loaded through `next/font/google` in `src/app/layout.tsx` using distinct CSS variables (`--font-dm-sans`, `--font-playfair-display`, `--font-jetbrains-mono`).
- **Client-Side Forms**: The *Private Ledger* dispatch form in the footer validates email format and renders an inline confirmation state client-side; connect a backend endpoint or email service when deploying for production collection.

---

## Interactions

| Action | Effect |
| --- | --- |
| **Scroll** | Smoothly glides, rotates, fills, and explodes the 3D bottle across sections |
| **Drag on open canvas** | Orbits the bottle 360° to inspect front and back labels |
| **Hover bottle parts** | Displays the inspected component pill |
| **Click cap / Pop Stopper** | Animates a twist-and-pop cork reveal |
| **Pin Exploded View** | Locks the decanter components separated for closer inspection |
| **Bespoke Studio (`#cta`)** | Updates liquid, stopper finish, label paper, name, and bottle number live |

---

## Notes

- Please enjoy responsibly (21+ placeholder experience).
- Upstream `THREE.Clock` deprecation notices in development originate from `@react-three/fiber` paired with Three.js 0.188 and do not affect rendering or builds.
