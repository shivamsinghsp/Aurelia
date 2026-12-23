'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  createBackLabelTexture,
  createCapMedallionTexture,
  createFrontLabelTextures,
} from '@/lib/label-texture';
import {
  getCapOption,
  getCaskOption,
  type BottleRigHandles,
  type CustomizationConfig,
} from '@/lib/types';

export const BOTTLE_DIMS = {
  baseBottomY: -1.65,
  baseInnerTopY: -1.24,
  bodyRadius: 0.78,
  liquidBottomY: -1.22,
  liquidMaxHeight: 1.48,
  labelY: -0.35,
  labelHeight: 1.12,
  shoulderTopY: 0.66,
  neckTopY: 1.18,
  collarY: 0.9,
  corkY: 1.18,
  capBaseY: 1.22,
  plinthTopY: -1.66,
};

interface BottleModelProps {
  customization: CustomizationConfig;
  onReady: (handles: BottleRigHandles) => void;
  onCapClick: () => void;
  onHoverPart: (part: string | null) => void;
}

export function BottleModel({
  customization,
  onReady,
  onCapClick,
  onHoverPart,
}: BottleModelProps) {
  const cask = getCaskOption(customization.caskId);
  const capFinish = getCapOption(customization.capId);

  // Build all procedural 3D geometries once
  const geometries = useMemo(() => {
    // 1. Sculpted luxury heavy-base whisky decanter outer shell (y: -1.65 -> +1.18)
    const outerProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, -1.65),
      new THREE.Vector2(0.56, -1.65),
      new THREE.Vector2(0.67, -1.63),
      new THREE.Vector2(0.73, -1.56),
      new THREE.Vector2(0.76, -1.45),
      new THREE.Vector2(0.77, -1.25),
      new THREE.Vector2(0.78, -1.05),
      new THREE.Vector2(0.785, 0.25),
      // Smooth aristocratic rounded shoulder
      new THREE.Vector2(0.775, 0.36),
      new THREE.Vector2(0.735, 0.47),
      new THREE.Vector2(0.65, 0.56),
      new THREE.Vector2(0.52, 0.64),
      new THREE.Vector2(0.37, 0.71),
      new THREE.Vector2(0.28, 0.77),
      new THREE.Vector2(0.245, 0.84),
      // Neck straight section
      new THREE.Vector2(0.242, 0.99),
      // Subtle glass collar bead
      new THREE.Vector2(0.268, 1.02),
      new THREE.Vector2(0.268, 1.055),
      new THREE.Vector2(0.24, 1.08),
      // Flared pouring lip
      new THREE.Vector2(0.24, 1.13),
      new THREE.Vector2(0.278, 1.155),
      new THREE.Vector2(0.278, 1.185),
      new THREE.Vector2(0.21, 1.185),
      new THREE.Vector2(0.2, 1.06),
    ];
    const glassOuter = new THREE.LatheGeometry(outerProfile, 96);
    glassOuter.computeVertexNormals();

    // 2. Thick solid crystal glass base block with concave punt indentation
    const baseProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, -1.46), // concave punt apex
      new THREE.Vector2(0.22, -1.49),
      new THREE.Vector2(0.42, -1.58),
      new THREE.Vector2(0.56, -1.64),
      new THREE.Vector2(0.66, -1.62),
      new THREE.Vector2(0.72, -1.54),
      new THREE.Vector2(0.745, -1.43),
      new THREE.Vector2(0.75, -1.25),
      new THREE.Vector2(0.72, -1.22),
      new THREE.Vector2(0.0, -1.22),
    ];
    const glassBase = new THREE.LatheGeometry(baseProfile, 72);
    glassBase.computeVertexNormals();

    // 3. Liquid silhouette shifted so local y = 0 sits at the bottle's inner floor (-1.22)
    //    Scaling liquidGroup.scale.y therefore fills strictly from the bottom up!
    const liquidProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.715, 0.0),
      new THREE.Vector2(0.735, 0.08),
      new THREE.Vector2(0.742, 0.6),
      new THREE.Vector2(0.745, 1.32),
      new THREE.Vector2(0.735, 1.46),
      new THREE.Vector2(0.71, 1.48),
      new THREE.Vector2(0.0, 1.48),
    ];
    const liquid = new THREE.LatheGeometry(liquidProfile, 72);
    liquid.computeVertexNormals();

    // 4. Curved meniscus surface sitting on top of liquid
    const liquidSurface = new THREE.CylinderGeometry(0.715, 0.728, 0.025, 64);

    // 5. Front & Back cylindrical arc labels (distort-free UVs, centered facing +Z and -Z)
    const frontTheta = Math.PI * 0.68; // ~122° wrap
    const frontLabel = new THREE.CylinderGeometry(
      0.793,
      0.793,
      BOTTLE_DIMS.labelHeight,
      64,
      1,
      true,
      -frontTheta / 2,
      frontTheta
    );

    const backTheta = Math.PI * 0.44;
    const backLabel = new THREE.CylinderGeometry(
      0.792,
      0.792,
      0.96,
      48,
      1,
      true,
      Math.PI - backTheta / 2,
      backTheta
    );

    // 6. Neck foil collar & gold rings
    const neckSleeve = new THREE.CylinderGeometry(0.256, 0.272, 0.34, 64, 1, false);
    const neckBandTop = new THREE.TorusGeometry(0.259, 0.014, 18, 64);
    neckBandTop.rotateX(Math.PI / 2);
    const neckBandBottom = new THREE.TorusGeometry(0.274, 0.018, 18, 64);
    neckBandBottom.rotateX(Math.PI / 2);

    // Subtle glass shoulder ring highlight
    const shoulderRing = new THREE.TorusGeometry(0.32, 0.008, 12, 64);
    shoulderRing.rotateX(Math.PI / 2);

    // 7. Natural cork stopper
    const corkBody = new THREE.CylinderGeometry(0.196, 0.186, 0.34, 48);

    // 8. Weighted luxury stopper cap (lathed chamfered crown)
    const capProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.29, 0.0),
      new THREE.Vector2(0.32, 0.02),
      new THREE.Vector2(0.335, 0.06),
      new THREE.Vector2(0.335, 0.28),
      new THREE.Vector2(0.318, 0.32),
      new THREE.Vector2(0.285, 0.34),
      new THREE.Vector2(0.0, 0.34),
    ];
    const capBody = new THREE.LatheGeometry(capProfile, 72);
    capBody.computeVertexNormals();

    const capTrimRing = new THREE.TorusGeometry(0.336, 0.012, 16, 72);
    capTrimRing.rotateX(Math.PI / 2);

    const capMedallion = new THREE.CylinderGeometry(0.265, 0.265, 0.012, 64);

    // 9. Luxury obsidian pedestal plinth + inlaid gold rim + soft amber glow disc
    const plinthBody = new THREE.CylinderGeometry(1.18, 1.28, 0.18, 72);
    const plinthRim = new THREE.TorusGeometry(1.185, 0.012, 16, 96);
    plinthRim.rotateX(Math.PI / 2);
    const causticDisc = new THREE.CircleGeometry(0.95, 64);
    causticDisc.rotateX(-Math.PI / 2);

    return {
      glassOuter,
      glassBase,
      liquid,
      liquidSurface,
      frontLabel,
      backLabel,
      neckSleeve,
      neckBandTop,
      neckBandBottom,
      shoulderRing,
      corkBody,
      capBody,
      capTrimRing,
      capMedallion,
      plinthBody,
      plinthRim,
      causticDisc,
    };
  }, []);

  // Build procedural high-res label textures whenever customization changes
  const frontTextures = useMemo(
    () =>
      createFrontLabelTextures({
        caskId: customization.caskId,
        capId: customization.capId,
        labelTheme: customization.labelTheme,
        customName: customization.customName,
        bottleNumber: customization.bottleNumber,
      }),
    [
      customization.caskId,
      customization.capId,
      customization.labelTheme,
      customization.customName,
      customization.bottleNumber,
    ]
  );

  const backTexture = useMemo(
    () =>
      createBackLabelTexture({
        caskId: customization.caskId,
        capId: customization.capId,
        labelTheme: customization.labelTheme,
        customName: customization.customName,
        bottleNumber: customization.bottleNumber,
      }),
    [
      customization.caskId,
      customization.capId,
      customization.labelTheme,
      customization.customName,
      customization.bottleNumber,
    ]
  );

  const medallionTexture = useMemo(
    () => createCapMedallionTexture(customization.capId),
    [customization.capId]
  );

  // Subtle radial glow caustic texture beneath crystal base
  const causticTexture = useMemo(() => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const g = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255, 190, 90, 0.72)');
    g.addColorStop(0.45, 'rgba(205, 105, 22, 0.32)');
    g.addColorStop(0.8, 'rgba(130, 50, 8, 0.08)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);

  // Dispose geometries & textures safely on change/unmount
  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      causticTexture.dispose();
    };
  }, [geometries, causticTexture]);

  useEffect(() => () => frontTextures.dispose(), [frontTextures]);
  useEffect(() => () => backTexture.dispose(), [backTexture]);
  useEffect(() => () => medallionTexture.dispose(), [medallionTexture]);

  // Individual React refs (React Compiler safe)
  const rootRef = useRef<THREE.Group>(null);
  const bottleRef = useRef<THREE.Group>(null);
  const liquidGroupRef = useRef<THREE.Group>(null);
  const liquidSurfaceRef = useRef<THREE.Mesh>(null);
  const liquidMeshRef = useRef<THREE.Mesh>(null);
  const capGroupRef = useRef<THREE.Group>(null);
  const corkGroupRef = useRef<THREE.Group>(null);
  const collarGroupRef = useRef<THREE.Group>(null);
  const frontLabelRef = useRef<THREE.Mesh>(null);
  const backLabelRef = useRef<THREE.Mesh>(null);
  const glassOuterRef = useRef<THREE.Mesh>(null);
  const glassBaseRef = useRef<THREE.Mesh>(null);
  const glowLightRef = useRef<THREE.PointLight>(null);
  const plinthGroupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    if (
      rootRef.current &&
      bottleRef.current &&
      liquidGroupRef.current &&
      liquidSurfaceRef.current &&
      liquidMeshRef.current &&
      capGroupRef.current &&
      corkGroupRef.current &&
      collarGroupRef.current &&
      frontLabelRef.current &&
      backLabelRef.current &&
      glassOuterRef.current &&
      glassBaseRef.current &&
      glowLightRef.current &&
      plinthGroupRef.current
    ) {
      onReady({
        root: rootRef.current,
        bottle: bottleRef.current,
        liquidGroup: liquidGroupRef.current,
        liquidSurface: liquidSurfaceRef.current,
        liquidMesh: liquidMeshRef.current,
        capGroup: capGroupRef.current,
        corkGroup: corkGroupRef.current,
        collarGroup: collarGroupRef.current,
        frontLabel: frontLabelRef.current,
        backLabel: backLabelRef.current,
        glassOuter: glassOuterRef.current,
        glassBase: glassBaseRef.current,
        glowLight: glowLightRef.current,
        plinthGroup: plinthGroupRef.current,
      });
    }
  }, [onReady]);

  return (
    <group ref={rootRef} name="aurelia-root">
      {/* Internal warm backlight dedicated to making the whisky glow */}
      <pointLight
        ref={glowLightRef}
        position={[0, -0.4, -1.65]}
        color={cask.glowColor}
        intensity={14}
        distance={6.5}
        decay={2}
      />

      {/* Bottle Assembly */}
      <group ref={bottleRef} name="bottle-assembly">
        {/* 1. Golden Whisky Liquid (pivoted at inner floor y = -1.22 so scale.y fills bottom->top) */}
        <group
          ref={liquidGroupRef}
          position={[0, BOTTLE_DIMS.liquidBottomY, 0]}
          scale={[1, 0.88, 1]}
          name="liquid-group"
        >
          <mesh
            ref={liquidMeshRef}
            geometry={geometries.liquid}
            renderOrder={1}
            name="liquid"
            onPointerOver={(e) => {
              e.stopPropagation();
              onHoverPart('Spirit • Aged 12 Years');
            }}
            onPointerOut={() => onHoverPart(null)}
          >
            <meshPhysicalMaterial
              color={cask.liquidColor}
              emissive={cask.emissiveColor}
              emissiveIntensity={0.62}
              roughness={0.12}
              metalness={0.05}
              clearcoat={0.9}
              clearcoatRoughness={0.08}
              reflectivity={0.9}
              transparent
              opacity={0.93}
            />
          </mesh>

          {/* Glistening top liquid meniscus */}
          <mesh
            ref={liquidSurfaceRef}
            geometry={geometries.liquidSurface}
            position={[0, BOTTLE_DIMS.liquidMaxHeight - 0.012, 0]}
            renderOrder={2}
            name="liquid-surface"
          >
            <meshPhysicalMaterial
              color="#ffd28a"
              emissive={cask.glowColor}
              emissiveIntensity={0.5}
              roughness={0.08}
              metalness={0.15}
              clearcoat={1}
              transparent
              opacity={0.85}
            />
          </mesh>
        </group>

        {/* 2. Solid heavy crystal glass base block */}
        <mesh
          ref={glassBaseRef}
          geometry={geometries.glassBase}
          renderOrder={3}
          castShadow
          receiveShadow
          name="glass-base"
        >
          <meshPhysicalMaterial
            color="#f5e6cf"
            emissive={cask.emissiveColor}
            emissiveIntensity={0.28}
            roughness={0.08}
            metalness={0.1}
            clearcoat={1}
            clearcoatRoughness={0.04}
            reflectivity={1}
            envMapIntensity={1.9}
            transparent
            opacity={0.52}
            depthWrite={false}
          />
        </mesh>

        {/* 3. Outer sculpted crystal glass shell */}
        <mesh
          ref={glassOuterRef}
          geometry={geometries.glassOuter}
          renderOrder={4}
          castShadow
          receiveShadow
          name="glass"
          onPointerOver={(e) => {
            e.stopPropagation();
            onHoverPart('Crystal Decanter');
          }}
          onPointerOut={() => onHoverPart(null)}
        >
          <meshPhysicalMaterial
            color="#fff9f0"
            roughness={0.05}
            metalness={0.08}
            ior={1.52}
            reflectivity={1}
            clearcoat={1}
            clearcoatRoughness={0.03}
            envMapIntensity={2.2}
            transparent
            opacity={0.24}
            depthWrite={false}
          />
        </mesh>

        {/* Subtle shoulder ring accent */}
        <mesh geometry={geometries.shoulderRing} position={[0, 0.72, 0]} renderOrder={5}>
          <meshStandardMaterial
            color={capFinish.accentColor}
            metalness={0.9}
            roughness={0.25}
            transparent
            opacity={0.55}
          />
        </mesh>

        {/* 4. Procedural PBR Front Label (ivory/noir/emerald + metallic gold foil) */}
        <mesh
          ref={frontLabelRef}
          geometry={geometries.frontLabel}
          position={[0, BOTTLE_DIMS.labelY, 0]}
          renderOrder={6}
          name="label"
          onPointerOver={(e) => {
            e.stopPropagation();
            onHoverPart('Embossed Foil Label');
          }}
          onPointerOut={() => onHoverPart(null)}
        >
          <meshStandardMaterial
            map={frontTextures.map}
            roughnessMap={frontTextures.roughnessMap}
            bumpMap={frontTextures.bumpMap}
            bumpScale={0.012}
            roughness={0.85}
            metalness={0.18}
            envMapIntensity={0.8}
          />
        </mesh>

        {/* 5. Back label so 360° orbit looks finished */}
        <mesh
          ref={backLabelRef}
          geometry={geometries.backLabel}
          position={[0, BOTTLE_DIMS.labelY, 0]}
          renderOrder={6}
          name="back-label"
        >
          <meshStandardMaterial
            map={backTexture}
            roughness={0.88}
            metalness={0.08}
            envMapIntensity={0.5}
          />
        </mesh>

        {/* 6. Neck Foil Collar & Gold Trim Bands */}
        <group
          ref={collarGroupRef}
          position={[0, BOTTLE_DIMS.collarY, 0]}
          name="collar-group"
        >
          <mesh
            geometry={geometries.neckSleeve}
            castShadow
            renderOrder={7}
            onPointerOver={(e) => {
              e.stopPropagation();
              onHoverPart('Neck Foil Seal');
            }}
            onPointerOut={() => onHoverPart(null)}
          >
            <meshStandardMaterial
              color="#141417"
              roughness={0.34}
              metalness={0.62}
              envMapIntensity={1.2}
            />
          </mesh>
          <mesh geometry={geometries.neckBandBottom} position={[0, -0.155, 0]} renderOrder={8}>
            <meshStandardMaterial
              color={capFinish.accentColor}
              metalness={0.94}
              roughness={0.2}
            />
          </mesh>
          <mesh geometry={geometries.neckBandTop} position={[0, 0.14, 0]} renderOrder={8}>
            <meshStandardMaterial
              color={capFinish.accentColor}
              metalness={0.94}
              roughness={0.2}
            />
          </mesh>
        </group>

        {/* 7. Natural Cork Stopper (visible on pop/explode) */}
        <group
          ref={corkGroupRef}
          position={[0, BOTTLE_DIMS.corkY, 0]}
          name="cork-group"
        >
          <mesh geometry={geometries.corkBody} renderOrder={7} name="cork">
            <meshStandardMaterial
              color="#9d7349"
              roughness={0.92}
              metalness={0.0}
              envMapIntensity={0.4}
            />
          </mesh>
        </group>

        {/* 8. Weighted Luxury Cap + Engraved Gold Crest Medallion */}
        <group
          ref={capGroupRef}
          position={[0, BOTTLE_DIMS.capBaseY, 0]}
          name="cap-group"
          onClick={(e) => {
            e.stopPropagation();
            onCapClick();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
            onHoverPart('Click Stopper to Open');
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
            onHoverPart(null);
          }}
        >
          <mesh geometry={geometries.capBody} castShadow renderOrder={8} name="cap">
            <meshStandardMaterial
              color={capFinish.color}
              metalness={capFinish.metalness}
              roughness={capFinish.roughness}
              envMapIntensity={1.6}
            />
          </mesh>
          <mesh geometry={geometries.capTrimRing} position={[0, 0.06, 0]} renderOrder={9}>
            <meshStandardMaterial
              color={capFinish.accentColor}
              metalness={0.96}
              roughness={0.18}
            />
          </mesh>
          <mesh
            geometry={geometries.capMedallion}
            position={[0, 0.34, 0]}
            renderOrder={9}
            name="cap-top"
          >
            <meshStandardMaterial
              map={medallionTexture}
              metalness={0.78}
              roughness={0.28}
              envMapIntensity={1.5}
            />
          </mesh>
        </group>
      </group>

      {/* 9. Floating Obsidian Display Plinth + Warm Amber Caustic Glow */}
      <group
        ref={plinthGroupRef}
        position={[0, -1.78, 0]}
        name="plinth-group"
      >
        <mesh geometry={geometries.plinthBody} receiveShadow>
          <meshStandardMaterial
            color="#0b0b0e"
            roughness={0.32}
            metalness={0.55}
            envMapIntensity={0.8}
          />
        </mesh>
        <mesh geometry={geometries.plinthRim} position={[0, 0.088, 0]}>
          <meshStandardMaterial
            color="#c9a248"
            metalness={0.95}
            roughness={0.24}
          />
        </mesh>
        <mesh geometry={geometries.causticDisc} position={[0, 0.095, 0]} renderOrder={0}>
          <meshBasicMaterial
            map={causticTexture}
            color={cask.glowColor}
            transparent
            opacity={0.78}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>
    </group>
  );
}
