import type * as THREE from 'three';
import type { BaseCausticUniforms, LiquidUniforms } from '@/lib/liquid-shader';

export type CaskId = 'amber' | 'sherry' | 'bourbon';
export type CapFinishId = 'gold' | 'obsidian' | 'copper';
export type LabelThemeId = 'ivory' | 'obsidian' | 'emerald';

export interface CaskOption {
  id: CaskId;
  name: string;
  shortName: string;
  caskLabel: string;
  liquidColor: string;
  deepColor: string;
  coreColor: string;
  rimColor: string;
  emissiveColor: string;
  swatchColor: string;
  glowColor: string;
  abv: string;
}

export interface CapFinishOption {
  id: CapFinishId;
  name: string;
  color: string;
  accentColor: string;
  metalness: number;
  roughness: number;
  swatchColor: string;
}

export interface LabelThemeOption {
  id: LabelThemeId;
  name: string;
  background: string;
  secondaryBg: string;
  ink: string;
  mutedInk: string;
  foil: string;
  swatchColor: string;
}

export interface CustomizationConfig {
  caskId: CaskId;
  capId: CapFinishId;
  labelTheme: LabelThemeId;
  customName: string;
  bottleNumber: number;
}

export const CASK_OPTIONS: CaskOption[] = [
  {
    id: 'amber',
    name: 'Amber Reserve',
    shortName: 'Amber',
    caskLabel: 'FRENCH OAK • ALLIER',
    liquidColor: '#782506',
    deepColor: '#210801',
    coreColor: '#c95d16',
    rimColor: '#e8b384',
    emissiveColor: '#6b2202',
    swatchColor: 'linear-gradient(135deg, #c96a2a 0%, #5f1d04 100%)',
    glowColor: '#a85124',
    abv: '43.2%',
  },
  {
    id: 'sherry',
    name: 'Crimson Sherry',
    shortName: 'Sherry',
    caskLabel: 'OLOROSO SHERRY CASK',
    liquidColor: '#5c0c16',
    deepColor: '#190205',
    coreColor: '#9e1c2b',
    rimColor: '#de9a9a',
    emissiveColor: '#48060c',
    swatchColor: 'linear-gradient(135deg, #9e2835 0%, #3b050b 100%)',
    glowColor: '#8d2430',
    abv: '46.0%',
  },
  {
    id: 'bourbon',
    name: 'Aged Bronze',
    shortName: 'Bronze',
    caskLabel: 'FIRST-FILL BOURBON',
    liquidColor: '#804618',
    deepColor: '#231103',
    coreColor: '#be7632',
    rimColor: '#e5c199',
    emissiveColor: '#5c310e',
    swatchColor: 'linear-gradient(135deg, #c8874b 0%, #63350d 100%)',
    glowColor: '#a3642e',
    abv: '44.5%',
  },
];

export const CAP_OPTIONS: CapFinishOption[] = [
  {
    id: 'gold',
    name: 'Aged Copper',
    color: '#a8643e',
    accentColor: '#dfc0a4',
    metalness: 0.9,
    roughness: 0.26,
    swatchColor: 'linear-gradient(135deg, #d79a73 0%, #733c20 100%)',
  },
  {
    id: 'obsidian',
    name: 'Smoked Walnut',
    color: '#231c18',
    accentColor: '#c48a62',
    metalness: 0.48,
    roughness: 0.38,
    swatchColor: 'linear-gradient(135deg, #4b3d35 0%, #15100d 100%)',
  },
  {
    id: 'copper',
    name: 'Brushed Pewter',
    color: '#7f7b76',
    accentColor: '#d4ccc3',
    metalness: 0.88,
    roughness: 0.28,
    swatchColor: 'linear-gradient(135deg, #bfb9b0 0%, #524e49 100%)',
  },
];

export const LABEL_THEMES: LabelThemeOption[] = [
  {
    id: 'ivory',
    name: 'Ivory Parchment',
    background: '#f5efe4',
    secondaryBg: '#ebe2d2',
    ink: '#211914',
    mutedInk: '#64564b',
    foil: '#955331',
    swatchColor: '#f5efe4',
  },
  {
    id: 'obsidian',
    name: 'Espresso Noir',
    background: '#1c1613',
    secondaryBg: '#261e1a',
    ink: '#f4ede1',
    mutedInk: '#bca896',
    foil: '#c88e67',
    swatchColor: '#1f1814',
  },
  {
    id: 'emerald',
    name: 'Highland Forest',
    background: '#142620',
    secondaryBg: '#1b332b',
    ink: '#f1e9db',
    mutedInk: '#a5b3a8',
    foil: '#c4916c',
    swatchColor: '#172b24',
  },
];

export const SECTION_IDS = [
  'hero',
  'features',
  'story',
  'ingredients',
  'craft',
  'specs',
  'cta',
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

export interface BottleRigHandles {
  root: THREE.Group;
  bottle: THREE.Group;
  liquidGroup: THREE.Group;
  liquidSurface: THREE.Mesh;
  liquidMesh: THREE.Mesh;
  liquidUniforms: LiquidUniforms;
  baseUniforms: BaseCausticUniforms;
  capGroup: THREE.Group;
  corkGroup: THREE.Group;
  collarGroup: THREE.Group;
  frontLabel: THREE.Mesh;
  backLabel: THREE.Mesh;
  glassOuter: THREE.Mesh;
  glassBase: THREE.Mesh;
  glowLight: THREE.PointLight;
  plinthGroup: THREE.Group;
}

export interface StagePose {
  section: SectionId;
  bottleX: number;
  bottleY: number;
  bottleZ: number;
  rotY: number;
  rotX: number;
  rotZ: number;
  scale: number;
  liquidFill: number;
  exploded: number;
  opacity: number;
  cameraY: number;
  cameraZ: number;
}

export const SECTION_POSES: StagePose[] = [
  // 0: Hero — majestic right-side hero showcase
  {
    section: 'hero',
    bottleX: 1.56,
    bottleY: 0.0,
    bottleZ: 0.0,
    rotY: -0.3,
    rotX: 0.02,
    rotZ: -0.02,
    scale: 1.0,
    liquidFill: 0.88,
    exploded: 0,
    opacity: 1,
    cameraY: 0.18,
    cameraZ: 6.45,
  },
  // 1: Features — pulled back center atmospheric silhouette
  {
    section: 'features',
    bottleX: 0.0,
    bottleY: -0.05,
    bottleZ: -1.6,
    rotY: 0.45,
    rotX: 0.08,
    rotZ: 0.02,
    scale: 0.9,
    liquidFill: 0.9,
    exploded: 0,
    opacity: 0.42,
    cameraY: 0.45,
    cameraZ: 7.0,
  },
  // 2: Story — clean left-side stage showing amber glow & label
  {
    section: 'story',
    bottleX: -1.72,
    bottleY: 0.02,
    bottleZ: 0.2,
    rotY: 0.34,
    rotX: 0.03,
    rotZ: 0.02,
    scale: 1.0,
    liquidFill: 0.92,
    exploded: 0,
    opacity: 1,
    cameraY: 0.18,
    cameraZ: 6.35,
  },
  // 3: Ingredients — subtle deep backdrop silhouette
  {
    section: 'ingredients',
    bottleX: 0.0,
    bottleY: -0.1,
    bottleZ: -1.9,
    rotY: Math.PI * 0.85,
    rotX: 0.12,
    rotZ: -0.03,
    scale: 0.92,
    liquidFill: 0.92,
    exploded: 0,
    opacity: 0.38,
    cameraY: 0.5,
    cameraZ: 7.1,
  },
  // 4: Craft — right-side dramatic exploded anatomy view with generous headroom
  {
    section: 'craft',
    bottleX: 1.65,
    bottleY: -0.22,
    bottleZ: 0.1,
    rotY: -0.24,
    rotX: 0.05,
    rotZ: 0.0,
    scale: 0.8,
    liquidFill: 0.86,
    exploded: 1,
    opacity: 1,
    cameraY: 0.24,
    cameraZ: 7.35,
  },
  // 5: Specs — left-side crisp profile showing back/side & crystal silhouette
  {
    section: 'specs',
    bottleX: -1.72,
    bottleY: 0.02,
    bottleZ: 0.15,
    rotY: 0.2,
    rotX: 0.02,
    rotZ: 0.0,
    scale: 0.98,
    liquidFill: 0.88,
    exploded: 0,
    opacity: 1,
    cameraY: 0.18,
    cameraZ: 6.45,
  },
  // 6: CTA / Customizer — right-side interactive live configurator
  {
    section: 'cta',
    bottleX: 1.62,
    bottleY: 0.02,
    bottleZ: 0.25,
    rotY: -0.2,
    rotX: 0.03,
    rotZ: 0.0,
    scale: 1.02,
    liquidFill: 0.9,
    exploded: 0,
    opacity: 1,
    cameraY: 0.18,
    cameraZ: 6.25,
  },
];

export function getCaskOption(id: CaskId): CaskOption {
  return CASK_OPTIONS.find((item) => item.id === id) ?? CASK_OPTIONS[0];
}

export function getCapOption(id: CapFinishId): CapFinishOption {
  return CAP_OPTIONS.find((item) => item.id === id) ?? CAP_OPTIONS[0];
}

export function getLabelTheme(id: LabelThemeId): LabelThemeOption {
  return LABEL_THEMES.find((item) => item.id === id) ?? LABEL_THEMES[0];
}
