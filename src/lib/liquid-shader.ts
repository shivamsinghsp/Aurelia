import * as THREE from 'three';

export interface LiquidPalette {
  deep: string;
  mid: string;
  core: string;
  rim: string;
}

export interface LiquidUniforms {
  uTime: { value: number };
  uFillY: { value: number };
  uTilt: { value: THREE.Vector2 };
  uWaveAmp: { value: number };
  uDeepColor: { value: THREE.Color };
  uMidColor: { value: THREE.Color };
  uCoreColor: { value: THREE.Color };
  uRimColor: { value: THREE.Color };
  uBacklightPos: { value: THREE.Vector3 };
  uOpacity: { value: number };
  [uniform: string]: THREE.IUniform<unknown>;
}

export interface BaseCausticUniforms {
  uTime: { value: number };
  uDeepColor: { value: THREE.Color };
  uCoreColor: { value: THREE.Color };
  uRimColor: { value: THREE.Color };
  uBottleYaw: { value: number };
  [uniform: string]: THREE.IUniform<unknown>;
}

const SHARED_WAVE_GLSL = /* glsl */ `
  uniform float uTime;
  uniform float uFillY;
  uniform vec2 uTilt;
  uniform float uWaveAmp;

  float getWaveOffset(vec2 xz) {
    float r = length(xz);
    float primary = sin(xz.x * 4.4 + uTime * 2.15) * cos(xz.y * 3.9 - uTime * 1.65);
    float ripple = sin(r * 10.5 - uTime * 3.2) * 0.42;
    float swirl = cos((xz.x + xz.y) * 5.6 + uTime * 1.85) * 0.28;
    return (primary + ripple + swirl) * uWaveAmp;
  }

  float getLiquidPlaneY(vec2 xz) {
    return uFillY + dot(xz, uTilt) + getWaveOffset(xz);
  }
`;

/**
 * Matches the inner bottle wall profile (BottleModel.tsx) so the curved
 * meniscus disc seals mathematically against the glass at every fill height.
 */
const INNER_RADIUS_GLSL = /* glsl */ `
  float innerRadiusAtY(float y) {
    if (y <= -1.22) return 0.70;
    if (y <= -1.16) return mix(0.70, 0.742, (y + 1.22) / 0.06);
    if (y <= -1.02) return mix(0.742, 0.758, (y + 1.16) / 0.14);
    if (y <= 0.25)  return mix(0.758, 0.764, (y + 1.02) / 1.27);
    if (y <= 0.36)  return mix(0.764, 0.752, (y - 0.25) / 0.11);
    if (y <= 0.46)  return mix(0.752, 0.710, (y - 0.36) / 0.10);
    if (y <= 0.545) return mix(0.710, 0.625, (y - 0.46) / 0.085);
    if (y <= 0.62)  return mix(0.625, 0.495, (y - 0.545) / 0.075);
    if (y <= 0.69)  return mix(0.495, 0.345, (y - 0.62) / 0.07);
    if (y <= 0.75)  return mix(0.345, 0.255, (y - 0.69) / 0.06);
    if (y <= 0.82)  return mix(0.255, 0.222, (y - 0.75) / 0.07);
    return 0.222;
  }
`;

export function createLiquidUniforms(palette: LiquidPalette): LiquidUniforms {
  return {
    uTime: { value: 0 },
    uFillY: { value: 0.42 },
    uTilt: { value: new THREE.Vector2(0, 0) },
    uWaveAmp: { value: 0.0055 },
    uDeepColor: { value: new THREE.Color(palette.deep) },
    uMidColor: { value: new THREE.Color(palette.mid) },
    uCoreColor: { value: new THREE.Color(palette.core) },
    uRimColor: { value: new THREE.Color(palette.rim) },
    uBacklightPos: { value: new THREE.Vector3(0.0, -0.25, -2.5) },
    uOpacity: { value: 0.95 },
  };
}

export function createBaseCausticUniforms(palette: LiquidPalette): BaseCausticUniforms {
  return {
    uTime: { value: 0 },
    uDeepColor: { value: new THREE.Color(palette.deep) },
    uCoreColor: { value: new THREE.Color(palette.core) },
    uRimColor: { value: new THREE.Color(palette.rim) },
    uBottleYaw: { value: 0 },
  };
}

/**
 * Beer-Lambert translucent wine/whisky body shader with:
 * - Dark jewel edge absorption & backlit golden/ruby core
 * - Curved inner side-wall refraction stripes (authentic cylinder lensing)
 * - Soft animated internal caustic light filaments
 * - Wet studio softbox specular reflections
 */
export function createLiquidBodyMaterial(uniforms: LiquidUniforms): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms,
    side: THREE.FrontSide,
    transparent: true,
    depthWrite: true,
    vertexShader: /* glsl */ `
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vLocalPos = position;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      ${SHARED_WAVE_GLSL}

      uniform vec3 uDeepColor;
      uniform vec3 uMidColor;
      uniform vec3 uCoreColor;
      uniform vec3 uRimColor;
      uniform vec3 uBacklightPos;
      uniform float uOpacity;

      varying vec3 vLocalPos;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      float causticPattern(vec3 p, float t) {
        float a = sin(p.x * 7.2 + t * 0.8 + sin(p.y * 4.5 - t * 0.55) * 1.4);
        float b = cos(p.z * 6.8 - t * 0.65 + sin(p.x * 5.2 + t * 0.7) * 1.2);
        float c = sin((p.x - p.z) * 5.1 + p.y * 6.4 + t * 0.5);
        float v = (a * b + c * 0.5) * 0.5 + 0.5;
        return pow(clamp(v, 0.0001, 1.0), 4.0);
      }

      void main() {
        float planeY = getLiquidPlaneY(vLocalPos.xz);
        // Capillary meniscus climb near the glass perimeter (NaN-safe exact integer power)
        float radialNorm = clamp(length(vLocalPos.xz) / 0.764, 0.0, 1.0);
        float rn2 = radialNorm * radialNorm;
        float rn6 = rn2 * rn2 * rn2;
        float cutY = planeY + rn6 * 0.024;
        float distBelowSurface = cutY - vLocalPos.y;
        if (distBelowSurface < 0.0) discard;

        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float NdotV = clamp(dot(N, V), 0.0, 1.0);
        float oneMinusNdotV = max(1.0 - NdotV, 0.0001);

        // Beer-Lambert optical thickness: glancing edges = dark jewel wine, center = glowing core
        float edgeThickness = pow(oneMinusNdotV, 1.9);
        float fresnel = pow(oneMinusNdotV, 3.6);

        // Authentic curved cylinder refraction band glowing bright just inside the dark rim
        float innerRefract = smoothstep(0.16, 0.34, NdotV) * smoothstep(0.60, 0.34, NdotV);

        // Vertical absorption: rich deep mahogany near heavy base, luminous jewel glow mid-lower
        float heightNorm = clamp((vLocalPos.y + 1.22) / 1.72, 0.0, 1.0);
        float bottomJewel = smoothstep(0.36, 0.04, heightNorm) * 0.42;

        // Backlight subsurface transmission through center & lower shoulder
        vec3 Lback = normalize(uBacklightPos - vWorldPos);
        float transmission = pow(max(dot(-V, Lback) * 0.5 + 0.5, 0.0001), 2.3);
        float coreMask = pow(max(NdotV, 0.0001), 1.3) * (0.45 + 0.55 * transmission);

        // Subtle dancing internal caustic filaments
        float caustics = causticPattern(vLocalPos, uTime) * (0.35 + 0.65 * coreMask);

        // Compose rich wine/whisky depth gradient
        vec3 col = mix(uMidColor, uDeepColor, clamp(edgeThickness * 1.18 + (1.0 - heightNorm) * 0.38, 0.0, 0.94));
        col = mix(col, uCoreColor, clamp(coreMask * 0.95 + bottomJewel, 0.0, 1.0));
        col += uRimColor * innerRefract * (0.28 + 0.22 * transmission);
        col += uCoreColor * caustics * 0.38;

        // Capillary dark shadow line + crisp wet luminous edge hugging the meniscus
        float shadowBand = smoothstep(0.085, 0.025, distBelowSurface) * smoothstep(0.004, 0.024, distBelowSurface);
        float rimBand = smoothstep(0.052, 0.002, distBelowSurface);
        float sharpMeniscus = smoothstep(0.016, 0.0, distBelowSurface);
        col *= 1.0 - shadowBand * 0.24;
        col = mix(col, uRimColor * 0.98, rimBand * 0.48);
        col += vec3(1.0, 0.95, 0.85) * sharpMeniscus * 0.52;

        // Glossy wet reflections from studio softbox strips
        vec3 Lkey = normalize(vec3(-0.78, 0.25, 0.58));
        float specKey = pow(max(dot(N, normalize(Lkey + V)), 0.0), 130.0);
        vec3 Lfill = normalize(vec3(0.82, 0.18, 0.52));
        float specFill = pow(max(dot(N, normalize(Lfill + V)), 0.0), 85.0);

        col += vec3(1.0, 0.97, 0.90) * specKey * 0.62;
        col += uRimColor * specFill * 0.32;
        col += uRimColor * fresnel * 0.2;

        float alpha = mix(uOpacity - 0.12, 0.99, clamp(edgeThickness * 0.72 + 0.28, 0.0, 1.0));
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

/**
 * Dynamic top liquid meniscus surface sharing the exact plane equation and
 * wave function as the liquid body so there are zero seams or flat overlaps.
 */
export function createLiquidSurfaceMaterial(uniforms: LiquidUniforms): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: true,
    vertexShader: /* glsl */ `
      ${SHARED_WAVE_GLSL}
      ${INNER_RADIUS_GLSL}

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying float vRadial;
      varying float vWave;

      void main() {
        vec2 unitXZ = position.xz;
        float r = clamp(length(unitXZ), 0.0, 1.0);
        vRadial = r;

        // Capillary upward curl where liquid wets the glass wall (NaN-safe)
        float r2 = r * r;
        float r5 = r2 * r2 * r;
        float r6 = r5 * r;
        float meniscusCurl = r6 * 0.024;

        // Two-pass radius solve against exact curved inner shoulder wall at final curled height
        float approxR = innerRadiusAtY(uFillY);
        float planeY = getLiquidPlaneY(unitXZ * approxR);
        float finalR = innerRadiusAtY(planeY + meniscusCurl);
        vec2 xz = unitXZ * (finalR * 1.003);
        float wave = getWaveOffset(xz);
        vWave = wave;

        float y = uFillY + dot(xz, uTilt) + wave + meniscusCurl;

        // Analytic wave + tilt + meniscus normal for crisp glossy reflections
        float eps = 0.02;
        float hX = getLiquidPlaneY(xz + vec2(eps, 0.0)) - getLiquidPlaneY(xz - vec2(eps, 0.0));
        float hZ = getLiquidPlaneY(xz + vec2(0.0, eps)) - getLiquidPlaneY(xz - vec2(0.0, eps));
        vec2 radialDir = r > 0.001 ? unitXZ / r : vec2(0.0);
        float curlSlope = (6.0 * r5 * 0.024) / max(finalR, 0.15);
        vec3 localN = normalize(vec3(
          -(hX / (2.0 * eps)) - radialDir.x * curlSlope,
          1.0,
          -(hZ / (2.0 * eps)) - radialDir.y * curlSlope
        ));

        vec3 localPos = vec3(xz.x, y, xz.y);
        vec4 worldPos = modelMatrix * vec4(localPos, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * localN);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uDeepColor;
      uniform vec3 uMidColor;
      uniform vec3 uCoreColor;
      uniform vec3 uRimColor;

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying float vRadial;
      varying float vWave;

      void main() {
        vec3 N = normalize(vWorldNormal);
        if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(cameraPosition - vWorldPos);
        float NdotV = clamp(dot(N, V), 0.0, 1.0);

        // Fresnel mirror effect: velvety dark pool looking straight down, luminous at grazing angles
        float fresnel = pow(max(1.0 - NdotV, 0.0001), 2.4);

        vec3 col = mix(uDeepColor * 1.15, uMidColor * 1.08, smoothstep(0.22, 0.90, vRadial));
        col = mix(col, uCoreColor * 1.18, fresnel * 0.65);

        // Crisp concentric dark depth ring right inside the capillary rim
        float darkTrough = smoothstep(0.76, 0.89, vRadial) * smoothstep(0.97, 0.89, vRadial);
        col *= 1.0 - darkTrough * 0.25;

        // Luminous capillary meniscus highlight kissing the crystal wall
        float edgeGlow = smoothstep(0.86, 0.995, vRadial);
        float brightLip = smoothstep(0.955, 1.0, vRadial);
        col = mix(col, uRimColor, edgeGlow * 0.62);
        col += vec3(1.0, 0.97, 0.88) * brightLip * 0.58;

        // Studio overhead softbox ring & twin vertical strip reflections across ripples
        vec3 R = reflect(-V, N);
        float overheadRing = smoothstep(0.70, 0.96, R.y) * smoothstep(0.998, 0.91, R.y);
        float sideStripL = smoothstep(0.76, 0.985, dot(R, normalize(vec3(-0.82, 0.34, 0.45))));
        float sideStripR = smoothstep(0.80, 0.985, dot(R, normalize(vec3(0.82, 0.30, 0.46))));

        col += vec3(1.0, 0.96, 0.86) * overheadRing * 0.58;
        col += vec3(1.0, 0.98, 0.94) * sideStripL * 0.82;
        col += uRimColor * sideStripR * 0.44;

        // Pin-sharp wet specular sparkle driven by live ripple normal
        vec3 Lspec = normalize(vec3(-0.48, 0.86, 0.52));
        float spec = pow(max(dot(N, normalize(Lspec + V)), 0.0), 190.0);
        col += vec3(1.0, 0.99, 0.95) * spec * 1.35;

        // Soft wave crest shimmer
        col += uRimColor * clamp(vWave * 16.0, 0.0, 0.16);

        float alpha = mix(0.93, 0.995, clamp(edgeGlow * 0.8 + fresnel * 0.4, 0.0, 1.0));
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

/**
 * Heavy solid crystal decanter base shader concentrating glowing amber/ruby
 * refraction inside the concave punt dome and thick bevelled crystal heel.
 */
export function createBaseCausticMaterial(
  uniforms: BaseCausticUniforms
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms,
    side: THREE.FrontSide,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vLocalPos = position;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uDeepColor;
      uniform vec3 uCoreColor;
      uniform vec3 uRimColor;
      uniform float uBottleYaw;

      varying vec3 vLocalPos;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float NdotV = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(max(1.0 - NdotV, 0.0001), 2.5);

        float r = clamp(length(vLocalPos.xz) / 0.75, 0.0, 1.0);
        float yNorm = clamp((vLocalPos.y + 1.65) / 0.43, 0.0, 1.0);
        float angle = atan(vLocalPos.z, vLocalPos.x) + uBottleYaw * 0.4;

        // Concentric internal crystal refraction bands
        float heelGlow = smoothstep(0.55, 0.02, yNorm) * smoothstep(0.45, 0.98, r);
        float puntFocus = smoothstep(0.52, 0.0, r) * smoothstep(0.65, 0.12, yNorm);
        float facetSpark = pow(max(sin(angle * 8.0 + uTime * 0.45) * 0.5 + 0.5, 0.0001), 6.0);
        float topSeam = smoothstep(0.76, 1.0, yNorm);

        vec3 col = mix(uDeepColor * 1.1, uCoreColor * 0.95, clamp(heelGlow * 0.8 + puntFocus * 0.7, 0.0, 1.0));
        col += uRimColor * (heelGlow * 0.45 + topSeam * 0.35 + fresnel * 0.42);
        col += vec3(1.0, 0.95, 0.84) * facetSpark * heelGlow * 0.38;

        // Sharp vertical softbox reflection across heavy glass bevel
        vec3 Lkey = normalize(vec3(-0.78, 0.18, 0.6));
        float spec = pow(max(dot(N, normalize(Lkey + V)), 0.0), 110.0);
        col += vec3(1.0, 0.98, 0.92) * spec * 0.85;

        float alpha = clamp(0.28 + heelGlow * 0.48 + fresnel * 0.38 + puntFocus * 0.28, 0.0, 0.88);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

/**
 * Animated cognac/amber caustic light projection disc on the honed limestone
 * pedestal beneath the heavy crystal base (NormalBlending for light studio).
 */
export function createPlinthCausticMaterial(
  uniforms: BaseCausticUniforms
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uCoreColor;
      uniform vec3 uRimColor;
      uniform float uBottleYaw;

      varying vec2 vUv;

      void main() {
        float r = length(vUv);
        if (r > 1.0) discard;

        float angle = atan(vUv.y, vUv.x) - uBottleYaw * 0.7;
        float raysA = pow(max(sin(angle * 7.0 + sin(r * 6.0 - uTime * 0.6)) * 0.5 + 0.5, 0.0001), 3.6);
        float raysB = pow(max(cos(angle * 11.0 - r * 5.0 + uTime * 0.4) * 0.5 + 0.5, 0.0001), 4.5);
        float ringFocus = smoothstep(0.32, 0.62, r) * smoothstep(0.92, 0.62, r);
        float centerPool = smoothstep(0.68, 0.0, r);
        float fade = smoothstep(1.0, 0.48, r);

        // Warm refracted cognac shadow pool with soft luminous caustic arcs on stone
        vec3 shadowTint = vec3(0.18, 0.10, 0.05);
        vec3 col = mix(shadowTint, uCoreColor * 0.92, clamp(ringFocus * (0.45 + 0.55 * raysA), 0.0, 1.0));
        col = mix(col, uRimColor * 0.95, clamp(ringFocus * raysB * 0.42, 0.0, 0.6));

        float alpha = clamp((centerPool * 0.28 + ringFocus * (0.20 + 0.28 * raysA)) * fade, 0.0, 0.52);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

/**
 * Crisp crystal glass Fresnel shader overlay tuned for light parchment studios:
 * dark espresso edge definition + bright white/champagne vertical studio strips.
 */
export function createGlassFresnelMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uRimTint: { value: new THREE.Color('#fffaf3') },
      uEdgeDark: { value: new THREE.Color('#2d1f16') },
      uAmberTint: { value: new THREE.Color('#c88e67') },
    },
    side: THREE.FrontSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    vertexShader: /* glsl */ `
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vLocalPos = position;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uRimTint;
      uniform vec3 uEdgeDark;
      uniform vec3 uAmberTint;

      varying vec3 vLocalPos;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float NdotV = clamp(dot(N, V), 0.0, 1.0);

        float rim = pow(max(1.0 - NdotV, 0.0001), 2.8);
        vec3 R = reflect(-V, N);

        // Tall vertical studio softbox strips down both sides of bottle
        float stripL = pow(max(smoothstep(0.64, 0.975, dot(R, normalize(vec3(-0.88, 0.12, 0.46)))), 0.0001), 3.0);
        float stripR = pow(max(smoothstep(0.70, 0.985, dot(R, normalize(vec3(0.88, 0.1, 0.46)))), 0.0001), 3.4);
        float thinAccent = pow(max(smoothstep(0.89, 0.996, dot(R, normalize(vec3(0.32, 0.25, 0.92)))), 0.0001), 4.0);

        // Classic bright crescent shoulder highlight arc
        float shoulderBand = smoothstep(0.24, 0.44, vLocalPos.y) * smoothstep(0.78, 0.50, vLocalPos.y);
        float shoulderArc = shoulderBand * pow(max(smoothstep(0.55, 0.94, dot(R, normalize(vec3(-0.45, 0.72, 0.52)))), 0.0001), 2.6);

        float highlightMask = clamp(stripL * 0.72 + thinAccent * 0.42 + shoulderArc * 0.78 + stripR * 0.34, 0.0, 1.0);
        vec3 col = mix(uEdgeDark, uAmberTint, stripR * 0.5);
        col = mix(col, uRimTint, highlightMask);

        float alpha = clamp(rim * 0.42 + highlightMask * 0.58, 0.0, 0.85);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

/**
 * Generates a subdivided unit disc in the XZ plane (radius 1.0) so the liquid
 * meniscus shader can smoothly bend edges upward via surface tension & waves.
 */
export function createMeniscusDiscGeometry(
  radialSegments = 72,
  rings = 22
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  positions.push(0, 0, 0);
  uvs.push(0.5, 0.5);

  for (let r = 1; r <= rings; r++) {
    const t = r / rings;
    const rad = Math.pow(t, 0.72);
    for (let s = 0; s <= radialSegments; s++) {
      const theta = (s / radialSegments) * Math.PI * 2;
      const x = Math.cos(theta) * rad;
      const z = Math.sin(theta) * rad;
      positions.push(x, 0, z);
      uvs.push(0.5 + x * 0.5, 0.5 + z * 0.5);
    }
  }

  const stride = radialSegments + 1;
  for (let s = 0; s < radialSegments; s++) {
    indices.push(0, 1 + s + 1, 1 + s);
  }

  for (let r = 1; r < rings; r++) {
    const rowA = 1 + (r - 1) * stride;
    const rowB = 1 + r * stride;
    for (let s = 0; s < radialSegments; s++) {
      indices.push(rowA + s, rowA + s + 1, rowB + s);
      indices.push(rowA + s + 1, rowB + s + 1, rowB + s);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
