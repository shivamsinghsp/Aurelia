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
    liquidColor: '#7a2504',
    deepColor: '#1f0701',
    coreColor: '#d9720e',
    rimColor: '#ffd27a',
    emissiveColor: '#6b2202',
    swatchColor: 'linear-gradient(135deg, #e07b1f 0%, #6e2204 100%)',
    glowColor: '#d97706',
    abv: '43.2%',
  },
  {
    id: 'sherry',
    name: 'Crimson Sherry',
    shortName: 'Sherry',
    caskLabel: 'OLOROSO SHERRY CASK',
    liquidColor: '#5c0911',
    deepColor: '#160103',
    coreColor: '#b81d2a',
    rimColor: '#ff7f7f',
    emissiveColor: '#48060c',
    swatchColor: 'linear-gradient(135deg, #b83224 0%, #3b0409 100%)',
    glowColor: '#b91c1c',
    abv: '46.0%',
  },
  {
    id: 'bourbon',
    name: 'Golden Highland',
    shortName: 'Highland',
    caskLabel: 'FIRST-FILL BOURBON',
    liquidColor: '#914d06',
    deepColor: '#241101',
    coreColor: '#ebae24',
    rimColor: '#ffe794',
    emissiveColor: '#6b3e04',
    swatchColor: 'linear-gradient(135deg, #f1bc46 0%, #7d4804 100%)',
    glowColor: '#eab308',
    abv: '44.5%',
  },
];

export const CAP_OPTIONS: CapFinishOption[] = [
  {
    id: 'gold',
    name: 'Brushed Gold',
    color: '#c9a248',
    accentColor: '#f1d88a',
    metalness: 0.92,
    roughness: 0.24,
    swatchColor: 'linear-gradient(135deg, #f3dc92 0%, #9f7924 100%)',
  },
  {
    id: 'obsidian',
    name: 'Matte Obsidian',
    color: '#1b1c20',
    accentColor: '#c9a248',
    metalness: 0.58,
    roughness: 0.34,
    swatchColor: 'linear-gradient(135deg, #3c3e45 0%, #0d0d10 100%)',
  },
  {
    id: 'copper',
    name: 'Aged Copper',
    color: '#b86f4c',
    accentColor: '#e2a382',
    metalness: 0.9,
    roughness: 0.26,
    swatchColor: 'linear-gradient(135deg, #e09c79 0%, #7d4226 100%)',
  },
];

export const LABEL_THEMES: LabelThemeOption[] = [
  {
    id: 'ivory',
    name: 'Ivory Parchment',
    background: '#f3ede0',
    secondaryBg: '#e8dec8',
    ink: '#1a1714',
    mutedInk: '#5a5042',
    foil: '#a67f28',
    swatchColor: '#f3ede0',
  },
  {
    id: 'obsidian',
    name: 'Noir Edition',
    background: '#111114',
    secondaryBg: '#19191f',
    ink: '#f5efe2',
    mutedInk: '#b7aa92',
    foil: '#d4af37',
    swatchColor: '#141418',
  },
  {
    id: 'emerald',
    name: 'Highland Forest',
    background: '#0f231b',
    secondaryBg: '#153126',
    ink: '#f2ead8',
    mutedInk: '#a5b5a8',
    foil: '#d2ae52',
    swatchColor: '#122920',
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
