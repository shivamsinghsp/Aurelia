'use client';

import dynamic from 'next/dynamic';
import { useEffect } from 'react';
import { NavBar } from '@/components/ui/NavBar';
import { Hero } from '@/components/ui/Hero';
import { FeatureStrip } from '@/components/ui/FeatureStrip';
import { StorySection } from '@/components/ui/StorySection';
import { IngredientsSection } from '@/components/ui/IngredientsSection';
import { CraftSection } from '@/components/ui/CraftSection';
import { SpecsPanel } from '@/components/ui/SpecsPanel';
import { CustomizerCTA } from '@/components/ui/CustomizerCTA';
import { Footer } from '@/components/ui/Footer';
import { StickerBackdrop } from '@/components/ui/StickerBackdrop';
import { ScrollController } from '@/components/scene/ScrollController';
import { useSceneStore } from '@/store/scene-store';

const BottleCanvas = dynamic(
  () => import('@/components/scene/BottleCanvas').then((mod) => mod.BottleCanvas),
  { ssr: false }
);

export default function HomePage() {
  const setReduceMotion = useSceneStore((s) => s.setReduceMotion);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [setReduceMotion]);

  return (
    <div className="relative min-h-screen bg-[#f4efe6] text-[#211914]">
      {/* Fixed full-viewport interactive 3D bottle scene on warm parchment studio */}
      <BottleCanvas />
      <ScrollController />

      {/* Fixed frosted-paper navigation */}
      <NavBar />

      {/* Scroll narrative with subtle heritage cellar stickers */}
      <main className="relative z-10 pointer-events-none">
        <StickerBackdrop />
        <div className="relative z-10">
          <Hero />
          <FeatureStrip />
          <StorySection />
          <IngredientsSection />
          <CraftSection />
          <SpecsPanel />
          <CustomizerCTA />
        </div>
      </main>

      <Footer />
    </div>
  );
}
