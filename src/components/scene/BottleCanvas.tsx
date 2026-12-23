'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { BottleModel, BOTTLE_DIMS } from './BottleModel';
import { SceneEnvironment } from './Environment';
import { clamp, lerp } from '@/lib/utils';
import {
  getCaskOption,
  SECTION_POSES,
  type BottleRigHandles,
  type StagePose,
} from '@/lib/types';
import { scrollState, useSceneStore } from '@/store/scene-store';

function interpolatePose(normalizedProgress: number): StagePose {
  const count = SECTION_POSES.length;
  const scaled = clamp(normalizedProgress, 0, 1) * (count - 1);
  const idx = Math.floor(scaled);
  const nextIdx = Math.min(idx + 1, count - 1);
  const t = scaled - idx;
  // Smoothstep easing for graceful cinematic camera/bottle glide
  const e = t * t * (3 - 2 * t);

  const a = SECTION_POSES[idx];
  const b = SECTION_POSES[nextIdx];

  return {
    section: e < 0.5 ? a.section : b.section,
    bottleX: lerp(a.bottleX, b.bottleX, e),
    bottleY: lerp(a.bottleY, b.bottleY, e),
    bottleZ: lerp(a.bottleZ, b.bottleZ, e),
    rotY: lerp(a.rotY, b.rotY, e),
    rotX: lerp(a.rotX, b.rotX, e),
    rotZ: lerp(a.rotZ, b.rotZ, e),
    scale: lerp(a.scale, b.scale, e),
    liquidFill: lerp(a.liquidFill, b.liquidFill, e),
    exploded: lerp(a.exploded, b.exploded, e),
    opacity: lerp(a.opacity, b.opacity, e),
    cameraY: lerp(a.cameraY, b.cameraY, e),
    cameraZ: lerp(a.cameraZ, b.cameraZ, e),
  };
}

function BottleStage() {
  const handlesRef = useRef<BottleRigHandles | null>(null);
  const { size, gl } = useThree();

  const customization = useSceneStore((s) => s.customization);
  const reduceMotion = useSceneStore((s) => s.reduceMotion);
  const forceExploded = useSceneStore((s) => s.forceExploded);
  const activeSection = useSceneStore((s) => s.activeSection);
  const capPopCount = useSceneStore((s) => s.capPopCount);
  const resetViewCount = useSceneStore((s) => s.resetViewCount);
  const setIsSceneReady = useSceneStore((s) => s.setIsSceneReady);
  const setHoveredPart = useSceneStore((s) => s.setHoveredPart);
  const triggerCapPop = useSceneStore((s) => s.triggerCapPop);

  // Smooth animation state held purely in refs
  const animRef = useRef({
    x: SECTION_POSES[0].bottleX,
    y: SECTION_POSES[0].bottleY,
    z: SECTION_POSES[0].bottleZ,
    rotY: SECTION_POSES[0].rotY,
    rotX: SECTION_POSES[0].rotX,
    rotZ: SECTION_POSES[0].rotZ,
    scale: SECTION_POSES[0].scale,
    liquid: SECTION_POSES[0].liquidFill,
    exploded: 0,
    capPopTime: -10,
    lastCapPopCount: 0,
    lastResetCount: 0,
    mouseX: 0,
    mouseY: 0,
    pointerYaw: 0,
    pointerPitch: 0,
    autoSpin: 0,
    prevX: SECTION_POSES[0].bottleX,
    prevRotY: SECTION_POSES[0].rotY,
    prevRotX: SECTION_POSES[0].rotX,
    prevRotZ: SECTION_POSES[0].rotZ,
    sloshX: 0,
    sloshZ: 0,
    sloshVelX: 0,
    sloshVelZ: 0,
    waveEnergy: 0,
  });

  const handleReady = useCallback(
    (handles: BottleRigHandles) => {
      handlesRef.current = handles;
      setIsSceneReady(true);
    },
    [setIsSceneReady]
  );

  const handleBottleSwirl = useCallback(() => {
    if (reduceMotion) return;
    animRef.current.sloshVelX += 0.95;
    animRef.current.sloshVelZ -= 0.72;
    animRef.current.waveEnergy = Math.max(animRef.current.waveEnergy, 0.022);
  }, [reduceMotion]);

  // Pointer drag-to-orbit + gentle mouse parallax
  useEffect(() => {
    const dom = gl.domElement;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      // Only engage drag when clicking on the canvas itself
      if (e.target !== dom) return;
      scrollState.isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      animRef.current.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      animRef.current.mouseY = (e.clientY / window.innerHeight) * 2 - 1;

      if (scrollState.isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        scrollState.userYaw += dx * 0.008;
        scrollState.userPitch = clamp(scrollState.userPitch + dy * 0.004, -0.35, 0.35);
      }
    };

    const onPointerUp = () => {
      scrollState.isDragging = false;
    };

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [gl]);

  useFrame((state, rawDelta) => {
    const handles = handlesRef.current;
    if (!handles) return;

    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const anim = animRef.current;

    // Trigger cap pop + twist animation whenever capPopCount increments
    if (capPopCount !== anim.lastCapPopCount) {
      anim.lastCapPopCount = capPopCount;
      anim.capPopTime = t;
    }

    if (resetViewCount !== anim.lastResetCount) {
      anim.lastResetCount = resetViewCount;
      anim.pointerYaw = 0;
      anim.pointerPitch = 0;
    }

    // Responsive adjustments so mobile centers the bottle cleanly behind text
    const isMobile = size.width < 1024;
    const pose = interpolatePose(scrollState.progress);

    const targetX = isMobile ? 0 : pose.bottleX;
    const targetY = isMobile ? 0.12 : pose.bottleY;
    const targetZ = isMobile ? Math.min(pose.bottleZ, -0.6) : pose.bottleZ;
    const targetScale = isMobile ? pose.scale * 0.72 : pose.scale;
    const targetExploded = forceExploded ? 1 : pose.exploded;

    // Smooth camera position
    const targetCamY = pose.cameraY;
    const targetCamZ = isMobile ? pose.cameraZ + 1.4 : pose.cameraZ;
    const damp = reduceMotion ? 1 : clamp(delta * 4.5, 0, 1);

    const cam = state.camera;
    cam.position.y = lerp(cam.position.y, targetCamY, damp);
    cam.position.z = lerp(cam.position.z, targetCamZ, damp);
    cam.lookAt(0, 0.04, 0);

    // Subtle mouse parallax & continuous luxury breathing spin
    if (!reduceMotion && !scrollState.isDragging) {
      anim.autoSpin += delta * 0.14;
    }

    anim.pointerYaw = lerp(anim.pointerYaw, scrollState.userYaw, clamp(delta * 9, 0, 1));
    anim.pointerPitch = lerp(anim.pointerPitch, scrollState.userPitch, clamp(delta * 9, 0, 1));

    const parallaxX = reduceMotion ? 0 : anim.mouseX * 0.08;
    const parallaxY = reduceMotion ? 0 : -anim.mouseY * 0.05;
    const idleFloat = reduceMotion ? 0 : Math.sin(t * 1.15) * 0.055;
    const idleSway = reduceMotion ? 0 : Math.sin(t * 0.65) * 0.06;

    anim.x = lerp(anim.x, targetX, damp);
    anim.y = lerp(anim.y, targetY, damp);
    anim.z = lerp(anim.z, targetZ, damp);
    anim.scale = lerp(anim.scale, targetScale, damp);
    anim.liquid = lerp(anim.liquid, pose.liquidFill, clamp(delta * 3.5, 0, 1));
    anim.exploded = lerp(anim.exploded, targetExploded, clamp(delta * 4.0, 0, 1));

    const targetRotY = pose.rotY + idleSway + anim.pointerYaw + (activeSection === 5 && !reduceMotion ? Math.sin(t * 0.45) * 0.9 : 0);
    const targetRotX = pose.rotX + anim.pointerPitch + parallaxY;
    const targetRotZ = pose.rotZ - parallaxX * 0.15;

    anim.rotY = lerp(anim.rotY, targetRotY, damp);
    anim.rotX = lerp(anim.rotX, targetRotX, damp);
    anim.rotZ = lerp(anim.rotZ, targetRotZ, damp);

    // Apply transforms to root & bottle
    handles.root.position.set(anim.x + parallaxX * 0.4, anim.y + idleFloat, anim.z);
    handles.root.scale.setScalar(anim.scale);
    handles.bottle.rotation.set(anim.rotX, anim.rotY, anim.rotZ);

    // Spring-damped fluid slosh physics driven by bottle rotation & lateral glide
    const safeDt = Math.max(delta, 0.001);
    const velX = (anim.x - anim.prevX) / safeDt;
    const angVelY = (anim.rotY - anim.prevRotY) / safeDt;
    const angVelZ = (anim.rotZ - anim.prevRotZ) / safeDt;
    const angVelX = (anim.rotX - anim.prevRotX) / safeDt;
    anim.prevX = anim.x;
    anim.prevRotY = anim.rotY;
    anim.prevRotX = anim.rotX;
    anim.prevRotZ = anim.rotZ;

    const motionSpeed = Math.abs(velX) * 0.45 + Math.abs(angVelY) * 0.35 + Math.abs(angVelZ) * 0.6;
    if (reduceMotion) {
      anim.sloshX = 0;
      anim.sloshZ = 0;
      anim.sloshVelX = 0;
      anim.sloshVelZ = 0;
      anim.waveEnergy = 0;
    } else {
      const stiffness = 26.0;
      const damping = 3.6;
      const impulseX = clamp((-velX * 0.09 - angVelZ * 0.35 - angVelY * 0.06) * delta, -0.18, 0.18);
      const impulseZ = clamp((angVelX * 0.35 + angVelY * 0.05) * delta, -0.14, 0.14);

      anim.sloshVelX += (-anim.sloshX * stiffness - anim.sloshVelX * damping) * delta + impulseX;
      anim.sloshVelZ += (-anim.sloshZ * stiffness - anim.sloshVelZ * damping) * delta + impulseZ;
      anim.sloshX = clamp(anim.sloshX + anim.sloshVelX * delta, -0.22, 0.22);
      anim.sloshZ = clamp(anim.sloshZ + anim.sloshVelZ * delta, -0.22, 0.22);

      const targetWave = clamp(motionSpeed * 0.012, 0, 0.02);
      anim.waveEnergy = lerp(anim.waveEnergy, targetWave, clamp(delta * 5, 0, 1));
    }

    // Update GLSL liquid uniforms — fills gracefully up into the rounded shoulder (above label)
    const u = handles.liquidUniforms;
    u.uTime.value = reduceMotion ? 0 : t;
    u.uFillY.value = lerp(0.18, 0.45, clamp(anim.liquid, 0, 1));
    // Counter-tilt gently with bottle roll/pitch so gravity keeps the wine level
    u.uTilt.value.set(
      clamp(-Math.sin(anim.rotZ) * 0.85 + anim.sloshX, -0.26, 0.26),
      clamp(Math.sin(anim.rotX) * 0.85 + anim.sloshZ, -0.26, 0.26)
    );
    u.uWaveAmp.value = reduceMotion ? 0.002 : 0.0055 + anim.waveEnergy;
    u.uBacklightPos.value.set(
      handles.root.position.x,
      handles.root.position.y - 0.35,
      handles.root.position.z - 2.4
    );

    // Keep crystal base & plinth caustic light synced with liquid rotation
    handles.baseUniforms.uTime.value = reduceMotion ? 0 : t;
    handles.baseUniforms.uBottleYaw.value = anim.rotY;

    // Cap pop & twist sequence (duration ~2.0s)
    const popElapsed = t - anim.capPopTime;
    let capPopLift = 0;
    let capPopTwist = 0;
    let corkPopLift = 0;
    if (popElapsed >= 0 && popElapsed < 2.2) {
      if (popElapsed < 0.55) {
        const p = popElapsed / 0.55;
        const easeOut = 1 - Math.pow(1 - p, 3);
        capPopLift = easeOut * 0.85;
        corkPopLift = easeOut * 0.52;
        capPopTwist = easeOut * Math.PI * 2;
      } else if (popElapsed < 1.55) {
        capPopLift = 0.85 + Math.sin((popElapsed - 0.55) * Math.PI) * 0.06;
        corkPopLift = 0.52;
        capPopTwist = Math.PI * 2;
      } else {
        const p = (popElapsed - 1.55) / 0.65;
        const easeInOut = p * p * (3 - 2 * p);
        capPopLift = (1 - easeInOut) * 0.85;
        corkPopLift = (1 - easeInOut) * 0.52;
        capPopTwist = Math.PI * 2 + easeInOut * Math.PI * 2;
      }
    }

    // Exploded anatomy offsets (smooth separation for Craft section or toggle)
    const ex = anim.exploded;
    handles.capGroup.position.y = BOTTLE_DIMS.capBaseY + ex * 1.15 + capPopLift;
    handles.capGroup.rotation.y = capPopTwist + (reduceMotion ? 0 : ex * Math.sin(t * 0.8) * 0.25);

    handles.corkGroup.position.y = BOTTLE_DIMS.corkY + ex * 0.65 + corkPopLift;
    handles.collarGroup.position.y = BOTTLE_DIMS.collarY + ex * 0.28;

    handles.frontLabel.position.z = ex * 0.36;
    handles.backLabel.position.z = -ex * 0.28;

    handles.plinthGroup.position.y = -1.78 - ex * 0.22;

    // Gentle glowing backlight pulse
    const cask = getCaskOption(customization.caskId);
    const pulse = reduceMotion ? 1 : 0.92 + Math.sin(t * 1.5) * 0.08;
    handles.glowLight.color.set(cask.glowColor);
    handles.glowLight.intensity = 15 * pulse * lerp(0.55, 1.0, pose.opacity);
  });

  const showAnatomyPins = forceExploded || activeSection === 4;

  return (
    <>
      <SceneEnvironment />
      <BottleModel
        customization={customization}
        onReady={handleReady}
        onCapClick={triggerCapPop}
        onBottleSwirl={handleBottleSwirl}
        onHoverPart={setHoveredPart}
      />

      {/* Crisp minimal callout labels visible ONLY during exploded Craft anatomy view */}
      {showAnatomyPins && (
        <group position={[1.65, -0.22, 0.1]}>
          <Html
            position={[0.68, 1.95, 0.2]}
            center
            style={{
              pointerEvents: 'none',
              opacity: showAnatomyPins ? 1 : 0,
              transition: 'opacity 0.5s ease',
            }}
          >
            <div className="hidden lg:flex items-center gap-2 whitespace-nowrap px-3.5 py-1.5 rounded-full bg-[#fbf7f0]/92 border border-copper/40 shadow-[0_8px_20px_rgba(56,36,20,0.12)] backdrop-blur-md text-[10px] font-medium tracking-[0.22em] uppercase text-ink">
              <span className="w-1.5 h-1.5 rounded-full bg-copper" />
              Weighted Stopper
            </div>
          </Html>
          <Html
            position={[-0.78, 1.42, 0.2]}
            center
            style={{
              pointerEvents: 'none',
              opacity: showAnatomyPins ? 1 : 0,
              transition: 'opacity 0.5s ease 0.1s',
            }}
          >
            <div className="hidden lg:flex items-center gap-2 whitespace-nowrap px-3.5 py-1.5 rounded-full bg-[#fbf7f0]/92 border border-ink/15 shadow-[0_8px_20px_rgba(56,36,20,0.1)] backdrop-blur-md text-[10px] font-medium tracking-[0.22em] uppercase text-ink-soft">
              <span className="w-1.5 h-1.5 rounded-full bg-copper" />
              Natural Cork
            </div>
          </Html>
          <Html
            position={[0.92, -0.2, 0.45]}
            center
            style={{
              pointerEvents: 'none',
              opacity: showAnatomyPins ? 1 : 0,
              transition: 'opacity 0.5s ease 0.2s',
            }}
          >
            <div className="hidden lg:flex items-center gap-2 whitespace-nowrap px-3.5 py-1.5 rounded-full bg-[#fbf7f0]/92 border border-copper/40 shadow-[0_8px_20px_rgba(56,36,20,0.12)] backdrop-blur-md text-[10px] font-medium tracking-[0.22em] uppercase text-ink">
              <span className="w-1.5 h-1.5 rounded-full bg-copper" />
              Embossed Label
            </div>
          </Html>
          <Html
            position={[-0.92, -1.15, 0.25]}
            center
            style={{
              pointerEvents: 'none',
              opacity: showAnatomyPins ? 1 : 0,
              transition: 'opacity 0.5s ease 0.3s',
            }}
          >
            <div className="hidden lg:flex items-center gap-2 whitespace-nowrap px-3.5 py-1.5 rounded-full bg-[#fbf7f0]/92 border border-ink/15 shadow-[0_8px_20px_rgba(56,36,20,0.1)] backdrop-blur-md text-[10px] font-medium tracking-[0.22em] uppercase text-ink-soft">
              <span className="w-1.5 h-1.5 rounded-full bg-copper" />
              Heavy Crystal Base
            </div>
          </Html>
        </group>
      )}
    </>
  );
}

class CanvasErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center">
          <div className="w-40 h-72 rounded-t-full rounded-b-xl border border-copper/35 bg-gradient-to-b from-[#c88e67]/25 via-[#8f4c28]/35 to-[#2c1910]/45 shadow-[0_24px_60px_rgba(72,40,20,0.2)]" />
        </div>
      );
    }
    return this.props.children;
  }
}

export function BottleCanvas() {
  const isSceneReady = useSceneStore((s) => s.isSceneReady);
  const hoveredPart = useSceneStore((s) => s.hoveredPart);
  const activeSection = useSceneStore((s) => s.activeSection);
  const caskId = useSceneStore((s) => s.customization.caskId);
  const cask = getCaskOption(caskId);

  // Subtle ambient dim when passing behind dense card grids (Features / Ingredients)
  const backdropDim = activeSection === 1 || activeSection === 3 ? 0.52 : 0;

  return (
    <div
      id="bottle-canvas"
      className="fixed inset-0 z-0 overflow-hidden"
      aria-label="Interactive 3D Aurelia Reserve Whisky Bottle"
    >
      {/* Luminous warm alabaster / cotton-paper studio backdrop tinted softly by cask */}
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-1000"
        style={{
          background: `radial-gradient(ellipse 52% 62% at 68% 48%, rgba(255, 253, 249, 0.96) 0%, rgba(246, 239, 228, 0.78) 46%, rgba(231, 220, 204, 0.92) 100%)`,
        }}
      />
      {/* Delicate cask-tinted atmospheric blush behind the bottle */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-1000"
        style={{
          background: `radial-gradient(ellipse 40% 48% at 68% 52%, ${cask.glowColor}14 0%, transparent 72%), radial-gradient(ellipse 45% 45% at 22% 18%, rgba(158, 90, 54, 0.06) 0%, transparent 70%)`,
        }}
      />
      {/* Subtle cotton-paper grain overlay */}
      <div className="paper-grain absolute inset-0 pointer-events-none opacity-[0.07] mix-blend-multiply" />

      {/* Interactive WebGL canvas */}
      <CanvasErrorBoundary>
        <Canvas
          camera={{ position: [0, 0.16, 6.45], fov: 38, near: 0.1, far: 40 }}
          dpr={[1, 2]}
          gl={{
            antialias: true,
            alpha: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.12,
            powerPreference: 'high-performance',
          }}
          shadows={{ type: THREE.PCFShadowMap }}
          className="w-full h-full cursor-grab active:cursor-grabbing"
        >
          <BottleStage />
        </Canvas>
      </CanvasErrorBoundary>

      {/* Soft parchment veil for crisp card-grid legibility on Features & Ingredients */}
      <div
        className="absolute inset-0 pointer-events-none bg-[#f4efe6] transition-opacity duration-700"
        style={{ opacity: backdropDim }}
      />

      {/* Subtle hover part tooltip sticker pill */}
      <div
        className="fixed bottom-7 right-7 z-30 pointer-events-none hidden lg:flex items-center gap-2.5 px-4 py-2 rounded-full cellar-sticker bg-[#fbf7f0]/92 border-copper/35 backdrop-blur-md text-[10px] font-semibold tracking-[0.22em] uppercase text-ink transition-all duration-300"
        style={{
          opacity: hoveredPart ? 1 : 0,
          transform: hoveredPart ? 'translateY(0)' : 'translateY(8px)',
        }}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-copper" />
        {hoveredPart ?? 'Crystal Decanter'}
      </div>

      {/* Subtle initial fade-in indicator (never blocks page) */}
      {!isSceneReady && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-end pr-[24%]">
          <div className="w-9 h-9 border border-copper/25 border-t-copper rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}
