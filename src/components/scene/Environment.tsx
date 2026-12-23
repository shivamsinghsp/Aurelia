'use client';

import { ContactShadows, Environment as DreiEnvironment, Lightformer } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { createParticleSprite } from '@/lib/label-texture';
import { useSceneStore } from '@/store/scene-store';
import { getCaskOption } from '@/lib/types';

const PARTICLE_COUNT = 70;

function GoldenDustMotes() {
  const pointsRef = useRef<THREE.Points>(null);
  const reduceMotion = useSceneStore((s) => s.reduceMotion);

  const { geometry, basePositions, phases } = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const base = new Float32Array(PARTICLE_COUNT * 3);
    const ph = new Float32Array(PARTICLE_COUNT);
    let seed = 4201;
    const rand = () => {
      seed = (seed * 48271) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const r = 1.6 + rand() * 3.8;
      const theta = rand() * Math.PI * 2;
      const x = Math.cos(theta) * r;
      const y = (rand() - 0.5) * 4.8;
      const z = Math.sin(theta) * r - 0.5;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      base[i * 3] = x;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = z;
      ph[i] = rand() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { geometry: geo, basePositions: base, phases: ph };
  }, []);

  const sprite = useMemo(() => createParticleSprite(), []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      sprite.dispose();
    };
  }, [geometry, sprite]);

  useFrame((state) => {
    if (!pointsRef.current || reduceMotion) return;
    const t = state.clock.elapsedTime;
    const attr = geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const phase = phases[i];
      arr[i * 3] = basePositions[i * 3] + Math.sin(t * 0.25 + phase) * 0.14;
      arr[i * 3 + 1] = basePositions[i * 3 + 1] + Math.cos(t * 0.18 + phase * 1.3) * 0.22;
      arr[i * 3 + 2] = basePositions[i * 3 + 2] + Math.sin(t * 0.2 + phase * 0.7) * 0.1;
    }
    attr.needsUpdate = true;
    pointsRef.current.rotation.y = t * 0.018;
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        map={sprite}
        size={0.075}
        sizeAttenuation
        transparent
        opacity={0.55}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export function SceneEnvironment() {
  const caskId = useSceneStore((s) => s.customization.caskId);
  const cask = getCaskOption(caskId);

  return (
    <>
      {/* Self-contained studio HDRI using Lightformer softbox strips (no external network fetch) */}
      <DreiEnvironment resolution={256} frames={1} environmentIntensity={1.05}>
        {/* Crisp tall vertical key strip on left — defines the luxury bottle glass edge */}
        <Lightformer
          form="rect"
          intensity={4.2}
          color="#fffaf0"
          position={[-5.5, 0.8, 3.2]}
          rotation={[0, Math.PI / 2.6, 0]}
          scale={[0.9, 9, 1]}
        />
        {/* Secondary soft warm highlight strip on right */}
        <Lightformer
          form="rect"
          intensity={3.0}
          color="#f7e2b5"
          position={[5.5, 0.6, 2.8]}
          rotation={[0, -Math.PI / 2.6, 0]}
          scale={[1.1, 8.5, 1]}
        />
        {/* Thin bright specular accent right-front */}
        <Lightformer
          form="rect"
          intensity={3.5}
          color="#ffffff"
          position={[2.4, 1.5, 4.5]}
          rotation={[0, -Math.PI / 6, 0]}
          scale={[0.32, 6, 1]}
        />
        {/* Overhead studio softbox ring for gold cap medallion & shoulders */}
        <Lightformer
          form="ring"
          intensity={2.4}
          color="#fff3d6"
          position={[0, 6.5, 0.5]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={5.5}
        />
        {/* Back warm amber glow diffuser */}
        <Lightformer
          form="circle"
          intensity={2.6}
          color={cask.glowColor}
          position={[0, -0.4, -5.5]}
          scale={5}
        />
        {/* Low rim bounce for heavy crystal base */}
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#ffd79a"
          position={[0, -4.5, 1.5]}
          rotation={[-Math.PI / 2.2, 0, 0]}
          scale={[8, 4, 1]}
        />
      </DreiEnvironment>

      {/* Studio direct lighting */}
      <ambientLight intensity={0.22} color="#fff5e6" />

      <directionalLight
        position={[-4.5, 5.5, 5.0]}
        intensity={1.8}
        color="#fff6e8"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-bias={-0.0005}
      />

      <directionalLight position={[5.0, 2.5, 2.5]} intensity={0.95} color="#e7cf9a" />

      {/* Cool silver rim light behind shoulder for crisp separation from obsidian background */}
      <spotLight
        position={[-2.5, 4.2, -4.5]}
        intensity={22}
        angle={0.55}
        penumbra={0.85}
        distance={14}
        decay={2}
        color="#f6e6c4"
      />

      <GoldenDustMotes />

      <ContactShadows
        position={[0, -2.02, 0]}
        opacity={0.45}
        scale={7}
        blur={2.4}
        far={4.5}
        resolution={256}
        color="#000000"
      />
    </>
  );
}
