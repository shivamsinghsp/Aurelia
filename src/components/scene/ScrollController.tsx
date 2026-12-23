'use client';

import { useEffect } from 'react';
import { SECTION_IDS } from '@/lib/types';
import { scrollState, useSceneStore } from '@/store/scene-store';

/**
 * Lightweight passive scroll observer that maps page scroll progress smoothly
 * onto [0..1] for the 3D bottle choreography without triggering 60fps React re-renders.
 */
export function ScrollController() {
  const setActiveSection = useSceneStore((s) => s.setActiveSection);

  useEffect(() => {
    let rafId = 0;

    const computeScroll = () => {
      const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
        (el): el is HTMLElement => el !== null
      );
      if (elements.length === 0) return;

      const viewportCenter = window.scrollY + window.innerHeight * 0.5;
      const centers = elements.map((el) => {
        const rect = el.getBoundingClientRect();
        return window.scrollY + rect.top + rect.height * 0.5;
      });

      const first = centers[0];
      const last = centers[centers.length - 1];

      if (viewportCenter <= first) {
        scrollState.progress = 0;
        if (useSceneStore.getState().activeSection !== 0) setActiveSection(0);
        return;
      }

      if (viewportCenter >= last) {
        scrollState.progress = 1;
        const lastIdx = centers.length - 1;
        if (useSceneStore.getState().activeSection !== lastIdx) setActiveSection(lastIdx);
        return;
      }

      // Compute continuous fractional section index for buttery pose interpolation
      let segIndex = 0;
      for (let i = 0; i < centers.length - 1; i++) {
        if (viewportCenter >= centers[i] && viewportCenter <= centers[i + 1]) {
          segIndex = i;
          break;
        }
      }

      const span = Math.max(1, centers[segIndex + 1] - centers[segIndex]);
      const localT = (viewportCenter - centers[segIndex]) / span;
      scrollState.progress = (segIndex + localT) / (centers.length - 1);
      scrollState.sectionProgress = localT;

      const nearest = localT < 0.5 ? segIndex : segIndex + 1;
      if (useSceneStore.getState().activeSection !== nearest) {
        setActiveSection(nearest);
      }
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        computeScroll();
      });
    };

    computeScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [setActiveSection]);

  return null;
}
