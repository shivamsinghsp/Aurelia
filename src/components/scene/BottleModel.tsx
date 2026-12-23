'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createBackLabelTexture,
  createCapMedallionTexture,
  createCorkTextures,
  createFrontLabelTextures,
  createNeckFoilTextures,
  createParticleSprite,
  createPlinthTopTexture,
} from '@/lib/label-texture';
import {
  createBaseCausticMaterial,
  createBaseCausticUniforms,
  createGlassFresnelMaterial,
  createLiquidBodyMaterial,
  createLiquidSurfaceMaterial,
  createLiquidUniforms,
  createMeniscusDiscGeometry,
  createPlinthCausticMaterial,
} from '@/lib/liquid-shader';
import {
  getCapOption,
  getCaskOption,
  type BottleRigHandles,
  type CustomizationConfig,
} from '@/lib/types';
import { useSceneStore } from '@/store/scene-store';

export const BOTTLE_DIMS = {
  baseBottomY: -1.65,
  baseInnerTopY: -1.24,
  bodyRadius: 0.78,
  liquidBottomY: -1.22,
  liquidMaxY: 0.68,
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
  onBottleSwirl: () => void;
  onHoverPart: (part: string | null) => void;
}

export function BottleModel({
  customization,
  onReady,
  onCapClick,
  onBottleSwirl,
  onHoverPart,
}: BottleModelProps) {
  const cask = getCaskOption(customization.caskId);
  const capFinish = getCapOption(customization.capId);
  const reduceMotion = useSceneStore((s) => s.reduceMotion);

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

    // 3. Open-topped liquid silhouette matching the exact inner glass contour
    //    (bottle-local coords -1.22 -> +0.82, NO flat closing cap at top!)
    //    The GLSL shader clips along the sloshing gravity plane and the curved
    //    meniscus disc seals mathematically against innerRadiusAtY(planeY).
    const liquidProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, -1.22),
      new THREE.Vector2(0.7, -1.22),
      new THREE.Vector2(0.742, -1.16),
      new THREE.Vector2(0.758, -1.02),
      new THREE.Vector2(0.764, 0.25),
      new THREE.Vector2(0.752, 0.36),
      new THREE.Vector2(0.71, 0.46),
      new THREE.Vector2(0.625, 0.545),
      new THREE.Vector2(0.495, 0.62),
      new THREE.Vector2(0.345, 0.69),
      new THREE.Vector2(0.255, 0.75),
      new THREE.Vector2(0.222, 0.82),
    ];
    const liquid = new THREE.LatheGeometry(liquidProfile, 96);
    liquid.computeVertexNormals();

    // 4. High-res unit disc deformed in GLSL to form a glossy capillary meniscus
    const liquidSurface = createMeniscusDiscGeometry(72, 22);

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

    // Subtle inner glass clarity motes geometry (24 tiny light specks inside the liquid)
    const moteCount = 24;
    const motePos = new Float32Array(moteCount * 3);
    let seed = 7717;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < moteCount; i++) {
      const r = Math.sqrt(rand()) * 0.56;
      const a = rand() * Math.PI * 2;
      motePos[i * 3] = Math.cos(a) * r;
      motePos[i * 3 + 1] = -1.06 + rand() * 1.32;
      motePos[i * 3 + 2] = Math.sin(a) * r;
    }
    const liquidMotes = new THREE.BufferGeometry();
    liquidMotes.setAttribute('position', new THREE.BufferAttribute(motePos, 3));

    // 9. Luxury obsidian pedestal plinth + brushed slate top + animated caustic disc
    const plinthBody = new THREE.CylinderGeometry(1.18, 1.28, 0.18, 72);
    const plinthTop = new THREE.CircleGeometry(1.178, 72);
    plinthTop.rotateX(-Math.PI / 2);
    const plinthRim = new THREE.TorusGeometry(1.185, 0.012, 16, 96);
    plinthRim.rotateX(Math.PI / 2);
    const causticDisc = new THREE.CircleGeometry(1.06, 64);
    causticDisc.rotateX(-Math.PI / 2);

    return {
      glassOuter,
      glassBase,
      liquid,
      liquidSurface,
      liquidMotes,
      frontLabel,
      backLabel,
      neckSleeve,
      neckBandTop,
      neckBandBottom,
      corkBody,
      capBody,
      capTrimRing,
      capMedallion,
      plinthBody,
      plinthTop,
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

  // Tactile procedural textures (Portuguese cork, fluted embossed neck foil, brushed slate plinth)
  const corkTextures = useMemo(() => createCorkTextures(), []);
  const neckFoilTextures = useMemo(
    () => createNeckFoilTextures(capFinish.accentColor),
    [capFinish.accentColor]
  );
  const plinthTopTexture = useMemo(() => createPlinthTopTexture(), []);
  const moteSprite = useMemo(() => createParticleSprite(), []);

  // Build custom GLSL liquid, crystal base caustic, plinth caustic & Fresnel shaders once
  const shaders = useMemo(() => {
    const initial = getCaskOption('amber');
    const palette = {
      deep: initial.deepColor,
      mid: initial.liquidColor,
      core: initial.coreColor,
      rim: initial.rimColor,
    };
    const uniforms = createLiquidUniforms(palette);
    const baseUniforms = createBaseCausticUniforms(palette);
    return {
      uniforms,
      baseUniforms,
      liquidBodyMat: createLiquidBodyMaterial(uniforms),
      liquidSurfaceMat: createLiquidSurfaceMaterial(uniforms),
      glassFresnelMat: createGlassFresnelMaterial(),
      baseCausticMat: createBaseCausticMaterial(baseUniforms),
      plinthCausticMat: createPlinthCausticMaterial(baseUniforms),
    };
  }, []);

  // Update liquid & caustic color palettes smoothly when user switches cask expression
  useEffect(() => {
    shaders.uniforms.uDeepColor.value.set(cask.deepColor);
    shaders.uniforms.uMidColor.value.set(cask.liquidColor);
    shaders.uniforms.uCoreColor.value.set(cask.coreColor);
    shaders.uniforms.uRimColor.value.set(cask.rimColor);
    shaders.baseUniforms.uDeepColor.value.set(cask.deepColor);
    shaders.baseUniforms.uCoreColor.value.set(cask.coreColor);
    shaders.baseUniforms.uRimColor.value.set(cask.rimColor);
  }, [shaders, cask.deepColor, cask.liquidColor, cask.coreColor, cask.rimColor]);

  // Dispose geometries, shaders & textures safely on change/unmount
  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      shaders.liquidBodyMat.dispose();
      shaders.liquidSurfaceMat.dispose();
      shaders.glassFresnelMat.dispose();
      shaders.baseCausticMat.dispose();
      shaders.plinthCausticMat.dispose();
      corkTextures.dispose();
      plinthTopTexture.dispose();
      moteSprite.dispose();
    };
  }, [geometries, shaders, corkTextures, plinthTopTexture, moteSprite]);

  useEffect(() => () => neckFoilTextures.dispose(), [neckFoilTextures]);
  useEffect(() => () => frontTextures.dispose(), [frontTextures]);
  useEffect(() => () => backTexture.dispose(), [backTexture]);
  useEffect(() => () => medallionTexture.dispose(), [medallionTexture]);

  // Individual React refs (React Compiler safe)
  const rootRef = useRef<THREE.Group>(null);
  const bottleRef = useRef<THREE.Group>(null);
  const liquidGroupRef = useRef<THREE.Group>(null);
  const liquidSurfaceRef = useRef<THREE.Mesh>(null);
  const liquidMeshRef = useRef<THREE.Mesh>(null);
  const liquidMotesRef = useRef<THREE.Points>(null);
  const capGroupRef = useRef<THREE.Group>(null);
  const corkGroupRef = useRef<THREE.Group>(null);
  const collarGroupRef = useRef<THREE.Group>(null);
  const frontLabelRef = useRef<THREE.Mesh>(null);
  const backLabelRef = useRef<THREE.Mesh>(null);
  const glassOuterRef = useRef<THREE.Mesh>(null);
  const glassBaseRef = useRef<THREE.Mesh>(null);
  const glowLightRef = useRef<THREE.PointLight>(null);
  const plinthGroupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!liquidMotesRef.current || reduceMotion) return;
    liquidMotesRef.current.rotation.y = state.clock.elapsedTime * 0.12;
  });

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
        liquidUniforms: shaders.uniforms,
        baseUniforms: shaders.baseUniforms,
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
  }, [onReady, shaders.uniforms, shaders.baseUniforms]);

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
        {/* 1. Optical Beer-Lambert Wine / Whisky Liquid + Curved Capillary Meniscus */}
        <group
          ref={liquidGroupRef}
          position={[0, 0, 0]}
          name="liquid-group"
        >
          <mesh
            ref={liquidMeshRef}
            geometry={geometries.liquid}
            material={shaders.liquidBodyMat}
            renderOrder={1}
            name="liquid"
            onClick={(e) => {
              e.stopPropagation();
              onBottleSwirl();
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              onHoverPart('Click to Swirl Spirit');
            }}
            onPointerOut={() => onHoverPart(null)}
          />

          {/* Seamless GLSL curved meniscus cap (shares exact plane & wave math) */}
          <mesh
            ref={liquidSurfaceRef}
            geometry={geometries.liquidSurface}
            material={shaders.liquidSurfaceMat}
            renderOrder={2}
            frustumCulled={false}
            raycast={() => null}
            name="liquid-surface"
          />

          {/* Ultra-subtle floating clarity light specks inside backlit spirit */}
          <points
            ref={liquidMotesRef}
            geometry={geometries.liquidMotes}
            renderOrder={2}
            raycast={() => null}
            name="liquid-motes"
          >
            <pointsMaterial
              map={moteSprite}
              color={cask.rimColor}
              size={0.032}
              sizeAttenuation
              transparent
              opacity={0.34}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </points>
        </group>

        {/* 2. Solid heavy crystal glass base block with refracted caustic glow */}
        <mesh
          ref={glassBaseRef}
          geometry={geometries.glassBase}
          material={shaders.baseCausticMat}
          renderOrder={3}
          castShadow
          receiveShadow
          raycast={() => null}
          name="glass-base"
        />

        {/* 3. Ultra-clear outer sculpted crystal glass shell (no milky haze) */}
        <mesh
          ref={glassOuterRef}
          geometry={geometries.glassOuter}
          renderOrder={4}
          castShadow
          receiveShadow
          name="glass"
          onClick={(e) => {
            e.stopPropagation();
            onBottleSwirl();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            onHoverPart('Click to Swirl • Drag to Rotate');
          }}
          onPointerOut={() => onHoverPart(null)}
        >
          <meshPhysicalMaterial
            color="#e7ddd0"
            roughness={0.03}
            metalness={0.08}
            ior={1.52}
            reflectivity={1}
            clearcoat={1}
            clearcoatRoughness={0.02}
            envMapIntensity={1.45}
            transparent
            opacity={0.14}
            depthWrite={false}
          />
        </mesh>

        {/* 3b. Additive Fresnel rim, vertical studio strips & shoulder highlight arc */}
        <mesh
          geometry={geometries.glassOuter}
          material={shaders.glassFresnelMat}
          renderOrder={5}
          raycast={() => null}
          name="glass-fresnel"
        />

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
              onHoverPart('Embossed Foil Seal');
            }}
            onPointerOut={() => onHoverPart(null)}
          >
            <meshStandardMaterial
              map={neckFoilTextures.map}
              bumpMap={neckFoilTextures.bumpMap}
              bumpScale={0.008}
              roughness={0.34}
              metalness={0.68}
              envMapIntensity={1.3}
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

        {/* 7. Natural Portuguese Cork Stopper (visible on pop/explode) */}
        <group
          ref={corkGroupRef}
          position={[0, BOTTLE_DIMS.corkY, 0]}
          name="cork-group"
        >
          <mesh geometry={geometries.corkBody} renderOrder={7} name="cork">
            <meshStandardMaterial
              map={corkTextures.map}
              bumpMap={corkTextures.bumpMap}
              bumpScale={0.018}
              roughness={0.94}
              metalness={0.0}
              envMapIntensity={0.35}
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

      {/* 9. Honed Limestone Display Plinth + Burnished Copper Rim + Cognac Caustic */}
      <group
        ref={plinthGroupRef}
        position={[0, -1.78, 0]}
        name="plinth-group"
      >
        <mesh geometry={geometries.plinthBody} receiveShadow>
          <meshStandardMaterial
            color="#d8cdc0"
            roughness={0.62}
            metalness={0.08}
            envMapIntensity={0.6}
          />
        </mesh>
        <mesh geometry={geometries.plinthTop} position={[0, 0.091, 0]} receiveShadow>
          <meshStandardMaterial
            map={plinthTopTexture}
            roughness={0.48}
            metalness={0.12}
            envMapIntensity={0.7}
          />
        </mesh>
        <mesh geometry={geometries.plinthRim} position={[0, 0.089, 0]}>
          <meshStandardMaterial
            color="#a4633e"
            metalness={0.92}
            roughness={0.26}
          />
        </mesh>
        <mesh
          geometry={geometries.causticDisc}
          material={shaders.plinthCausticMat}
          position={[0, 0.096, 0]}
          renderOrder={0}
          raycast={() => null}
        />
      </group>
    </group>
  );
}
