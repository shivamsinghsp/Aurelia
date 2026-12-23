import * as THREE from 'three';
import {
  getCapOption,
  getCaskOption,
  getLabelTheme,
  type CapFinishId,
  type CustomizationConfig,
} from './types';

export interface LabelTextureSet {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

function drawPaperNoise(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  alpha: number
) {
  ctx.save();
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 4800; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const w = 1 + rand() * 3;
    const shade = rand() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${alpha * rand()})`;
    ctx.fillRect(x, y, w, 1);
  }
  ctx.restore();
}

function drawCornerOrnament(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sx: number,
  sy: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 42);
  ctx.lineTo(0, 0);
  ctx.lineTo(42, 0);
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, 26);
  ctx.lineTo(12, 12);
  ctx.lineTo(26, 12);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(12, 12);
  ctx.lineTo(20, 12);
  ctx.lineTo(12, 20);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCrest(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  foil: string,
  ink: string
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Subtle sunburst rays
  ctx.strokeStyle = foil;
  ctx.lineWidth = 1.6;
  ctx.globalAlpha = 0.55;
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const inner = i % 2 === 0 ? 54 : 60;
    const outer = i % 2 === 0 ? 84 : 74;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Outer diamond crest
  ctx.strokeStyle = foil;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, -56);
  ctx.lineTo(46, 0);
  ctx.lineTo(0, 56);
  ctx.lineTo(-46, 0);
  ctx.closePath();
  ctx.stroke();

  // Inner circle
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.stroke();

  // Monogram A
  ctx.fillStyle = ink;
  ctx.font = '600 44px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('A', 0, 3);

  ctx.restore();
}

export function createFrontLabelTextures(config: CustomizationConfig): LabelTextureSet {
  const width = 1024;
  const height = 1280;
  const theme = getLabelTheme(config.labelTheme);
  const cask = getCaskOption(config.caskId);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rctx = roughCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bctx = bumpCanvas.getContext('2d')!;

  // Base paper gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, theme.background);
  grad.addColorStop(0.5, theme.secondaryBg);
  grad.addColorStop(1, theme.background);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
  drawPaperNoise(ctx, width, height, theme.id === 'ivory' ? 0.045 : 0.035);

  // Roughness base = matte paper (bright ~0.88)
  rctx.fillStyle = '#e0e0e0';
  rctx.fillRect(0, 0, width, height);

  // Bump base = flat mid gray
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, width, height);

  const drawOnAll = (fn: (c: CanvasRenderingContext2D, isColor: boolean, isRough: boolean) => void) => {
    fn(ctx, true, false);
    fn(rctx, false, true);
    fn(bctx, false, false);
  };

  // Outer & inner borders (metallic gold foil)
  drawOnAll((c, isColor, isRough) => {
    c.strokeStyle = isColor ? theme.foil : isRough ? '#3a3a3a' : '#d8d8d8';
    c.lineWidth = 10;
    c.strokeRect(34, 34, width - 68, height - 68);
    c.lineWidth = 2.5;
    c.strokeRect(56, 56, width - 112, height - 112);
    c.lineWidth = 1.5;
    c.strokeRect(72, 72, width - 144, height - 144);
  });

  // Corner filigree ornaments
  drawOnAll((c, isColor, isRough) => {
    const col = isColor ? theme.foil : isRough ? '#363636' : '#e0e0e0';
    drawCornerOrnament(c, 84, 84, 1, 1, col);
    drawCornerOrnament(c, width - 84, 84, -1, 1, col);
    drawCornerOrnament(c, 84, height - 84, 1, -1, col);
    drawCornerOrnament(c, width - 84, height - 84, -1, -1, col);
  });

  // Eyebrow location
  ctx.fillStyle = theme.foil;
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('S P E Y S I D E   •   S C O T L A N D', width / 2, 160);

  // Crest emblem
  drawOnAll((c, isColor, isRough) => {
    drawCrest(
      c,
      width / 2,
      290,
      isColor ? theme.foil : isRough ? '#303030' : '#dcdcdc',
      isColor ? theme.ink : isRough ? '#686868' : '#b8b8b8'
    );
  });

  // Wordmark AURELIA
  drawOnAll((c, isColor, isRough) => {
    c.fillStyle = isColor ? theme.ink : isRough ? '#505050' : '#f0f0f0';
    c.font = '500 124px Georgia, "Times New Roman", serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('AURELIA', width / 2, 470);
  });

  // Subtitle
  ctx.fillStyle = theme.foil;
  ctx.font = '600 26px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('R E S E R V E   C O L L E C T I O N', width / 2, 558);

  // Decorative hairline with diamond
  drawOnAll((c, isColor, isRough) => {
    const col = isColor ? theme.foil : isRough ? '#383838' : '#d6d6d6';
    c.strokeStyle = col;
    c.fillStyle = col;
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(200, 622);
    c.lineTo(width / 2 - 26, 622);
    c.moveTo(width / 2 + 26, 622);
    c.lineTo(width - 200, 622);
    c.stroke();

    c.beginPath();
    c.moveTo(width / 2, 610);
    c.lineTo(width / 2 + 12, 622);
    c.lineTo(width / 2, 634);
    c.lineTo(width / 2 - 12, 622);
    c.closePath();
    c.fill();
  });

  // Age statement
  ctx.fillStyle = theme.ink;
  ctx.font = '400 78px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText('XII', width / 2, 706);

  ctx.fillStyle = theme.mutedInk;
  ctx.font = '500 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('T W E L V E   Y E A R S   O L D', width / 2, 766);

  ctx.fillStyle = theme.ink;
  ctx.font = '500 32px Georgia, "Times New Roman", serif';
  ctx.fillText('Single Malt Scotch Whisky', width / 2, 834);

  // Cask label pill line
  ctx.fillStyle = theme.foil;
  ctx.font = '600 21px system-ui, -apple-system, sans-serif';
  ctx.fillText(cask.caskLabel, width / 2, 886);

  // Optional personalized dedication
  const trimmedName = config.customName.trim();
  if (trimmedName.length > 0) {
    drawOnAll((c, isColor, isRough) => {
      c.strokeStyle = isColor ? theme.foil : isRough ? '#404040' : '#c0c0c0';
      c.lineWidth = 1.5;
      c.strokeRect(210, 932, width - 420, 92);
    });
    ctx.fillStyle = theme.mutedInk;
    ctx.font = '500 16px system-ui, -apple-system, sans-serif';
    ctx.fillText('P E R S O N A L   B O T T L I N G   F O R', width / 2, 959);

    ctx.fillStyle = theme.ink;
    ctx.font = 'italic 500 36px Georgia, "Times New Roman", serif';
    ctx.fillText(trimmedName, width / 2, 998);
  } else {
    ctx.fillStyle = theme.mutedInk;
    ctx.font = 'italic 400 25px Georgia, "Times New Roman", serif';
    ctx.fillText('Non-Chill Filtered  •  Natural Colour', width / 2, 972);
    ctx.font = '500 19px system-ui, -apple-system, sans-serif';
    ctx.fillText('SMALL BATCH   •   EST. 2012', width / 2, 1018);
  }

  // Bottom divider
  ctx.strokeStyle = theme.foil;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(140, 1082);
  ctx.lineTo(width - 140, 1082);
  ctx.stroke();

  // Bottom metadata row
  const numStr = String(config.bottleNumber).padStart(3, '0');
  ctx.fillStyle = theme.ink;
  ctx.font = '500 24px ui-monospace, SFMono-Regular, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`NO. ${numStr} / 247`, 140, 1142);

  ctx.textAlign = 'center';
  ctx.fillStyle = theme.foil;
  ctx.font = '600 28px Georgia, "Times New Roman", serif';
  ctx.fillText(`${cask.abv} ABV`, width / 2, 1142);

  ctx.textAlign = 'right';
  ctx.fillStyle = theme.ink;
  ctx.font = '500 24px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText('700 ML', width - 140, 1142);

  // Tiny footer line
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.mutedInk;
  ctx.font = '500 16px system-ui, -apple-system, sans-serif';
  ctx.fillText('DISTILLED & BOTTLED BY AURELIA DISTILLERY', width / 2, 1196);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  map.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 4;
  roughnessMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;
  bumpMap.needsUpdate = true;

  return {
    map,
    roughnessMap,
    bumpMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

export function createBackLabelTexture(config: CustomizationConfig): THREE.CanvasTexture {
  const width = 512;
  const height = 768;
  const theme = getLabelTheme(config.labelTheme);
  const cask = getCaskOption(config.caskId);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = theme.background;
  ctx.fillRect(0, 0, width, height);
  drawPaperNoise(ctx, width, height, 0.035);

  ctx.strokeStyle = theme.foil;
  ctx.lineWidth = 5;
  ctx.strokeRect(24, 24, width - 48, height - 48);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(38, 38, width - 76, height - 76);

  ctx.fillStyle = theme.foil;
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('T H E   D I S T I L L E R ’ S   N O T E', width / 2, 108);

  ctx.fillStyle = theme.ink;
  ctx.font = '500 34px Georgia, serif';
  ctx.fillText('AURELIA XII', width / 2, 168);

  ctx.fillStyle = theme.mutedInk;
  ctx.font = '400 20px Georgia, serif';
  const lines = [
    'Matured quietly for twelve',
    'winters inside selected',
    'French oak barriques from',
    'the Allier forest.',
    '',
    'Notes of dried fig, toasted',
    'spice, dark cocoa, and',
    'warm Speyside honey.',
  ];
  lines.forEach((line, i) => {
    ctx.fillText(line, width / 2, 248 + i * 36);
  });

  ctx.strokeStyle = theme.foil;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(100, 560);
  ctx.lineTo(width - 100, 560);
  ctx.stroke();

  ctx.fillStyle = theme.foil;
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText(cask.caskLabel, width / 2, 606);

  ctx.fillStyle = theme.ink;
  ctx.font = '500 18px ui-monospace, monospace';
  ctx.fillText(`BOTTLE ${String(config.bottleNumber).padStart(3, '0')} OF 247`, width / 2, 650);

  // Subtle decorative barcode bars
  ctx.fillStyle = theme.ink;
  const barXStart = 148;
  for (let i = 0; i < 44; i++) {
    const w = (i * 7) % 3 === 0 ? 4 : 2;
    ctx.fillRect(barXStart + i * 5, 682, w, 28);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export function createCapMedallionTexture(capId: CapFinishId): THREE.CanvasTexture {
  const size = 512;
  const cap = getCapOption(capId);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = cap.color;
  ctx.fillRect(0, 0, size, size);

  // Radial brushed sheen
  const rg = ctx.createRadialGradient(size / 2, size / 2, 20, size / 2, size / 2, size / 2);
  rg.addColorStop(0, 'rgba(255,255,255,0.16)');
  rg.addColorStop(0.5, 'rgba(0,0,0,0.04)');
  rg.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, size, size);

  // Concentric engraved rings
  ctx.strokeStyle = cap.accentColor;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 218, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 186, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 118, 0, Math.PI * 2);
  ctx.stroke();

  // Center monogram
  ctx.fillStyle = cap.accentColor;
  ctx.font = '600 132px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('A', size / 2, size / 2 + 8);

  // Top & bottom engraved words
  ctx.font = '600 26px system-ui, sans-serif';
  ctx.fillText('A U R E L I A', size / 2, 102);
  ctx.fillText('E S T  2 0 1 2', size / 2, 412);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export function createParticleSprite(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(158, 90, 54, 0.9)');
  grad.addColorStop(0.35, 'rgba(186, 128, 86, 0.5)');
  grad.addColorStop(1, 'rgba(186, 128, 86, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export interface TactileTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Procedural Portuguese natural cork texture with organic pores & warm flecks.
 */
export function createCorkTextures(): TactileTextureSet {
  const width = 512;
  const height = 256;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = width;
  cCanvas.height = height;
  const ctx = cCanvas.getContext('2d')!;

  const bCanvas = document.createElement('canvas');
  bCanvas.width = width;
  bCanvas.height = height;
  const bctx = bCanvas.getContext('2d')!;

  ctx.fillStyle = '#9f754a';
  ctx.fillRect(0, 0, width, height);
  bctx.fillStyle = '#b0b0b0';
  bctx.fillRect(0, 0, width, height);

  let seed = 9001;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Subtle compressed grain patches
  for (let i = 0; i < 420; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const w = 8 + rand() * 24;
    const h = 4 + rand() * 14;
    const shade = rand() > 0.5 ? 'rgba(195,152,102,0.22)' : 'rgba(110,72,38,0.22)';
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, w, h);
  }

  // Deep organic lenticel pores
  for (let i = 0; i < 720; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const rx = 2 + rand() * 9;
    const ry = 0.8 + rand() * 2.6;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rand() - 0.5) * 0.25);
    ctx.fillStyle = rand() > 0.25 ? 'rgba(58, 34, 15, 0.72)' : 'rgba(92, 58, 28, 0.5)';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    bctx.save();
    bctx.translate(x, y);
    bctx.rotate((rand() - 0.5) * 0.25);
    bctx.fillStyle = '#242424';
    bctx.beginPath();
    bctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    bctx.fill();
    bctx.restore();
  }

  // Slight wine-stained bottom edge where cork meets whisky vapour
  const stain = ctx.createLinearGradient(0, height * 0.55, 0, height);
  stain.addColorStop(0, 'rgba(92, 34, 12, 0)');
  stain.addColorStop(1, 'rgba(84, 24, 8, 0.45)');
  ctx.fillStyle = stain;
  ctx.fillRect(0, height * 0.55, width, height * 0.45);

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = 4;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.anisotropy = 4;
  bumpMap.needsUpdate = true;

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Procedural fluted dark foil neck sleeve with embossed gold micro-inscription.
 */
export function createNeckFoilTextures(accentColor: string): TactileTextureSet {
  const width = 1024;
  const height = 256;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = width;
  cCanvas.height = height;
  const ctx = cCanvas.getContext('2d')!;

  const bCanvas = document.createElement('canvas');
  bCanvas.width = width;
  bCanvas.height = height;
  const bctx = bCanvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#0d0d10');
  bg.addColorStop(0.5, '#19191f');
  bg.addColorStop(1, '#0b0b0e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, width, height);

  // Subtle vertical brushed metallic foil ribs
  for (let x = 0; x < width; x += 4) {
    const shade = x % 8 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
    ctx.fillStyle = shade;
    ctx.fillRect(x, 0, 2, height);
    bctx.fillStyle = x % 8 === 0 ? '#9c9c9c' : '#646464';
    bctx.fillRect(x, 0, 2, height);
  }

  // Thin embossed horizontal gold foil pinstripes + reserve inscription
  ctx.strokeStyle = accentColor;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 96);
  ctx.lineTo(width, 96);
  ctx.moveTo(0, 162);
  ctx.lineTo(width, 162);
  ctx.stroke();

  ctx.globalAlpha = 0.92;
  ctx.fillStyle = accentColor;
  ctx.font = '600 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('A U R E L I A   •   X I I   Y E A R S   •   R E S E R V E', width / 2, 130);
  ctx.globalAlpha = 1;

  bctx.fillStyle = '#d8d8d8';
  bctx.font = '600 26px Georgia, serif';
  bctx.textAlign = 'center';
  bctx.textBaseline = 'middle';
  bctx.fillText('A U R E L I A   •   X I I   Y E A R S   •   R E S E R V E', width / 2, 130);

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.anisotropy = 4;
  bumpMap.needsUpdate = true;

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Brushed radial slate surface texture for the obsidian display plinth.
 */
export function createPlinthTopTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, size / 2);
  g.addColorStop(0, '#f3ece2');
  g.addColorStop(0.68, '#e3d8c9');
  g.addColorStop(1, '#d3c5b2');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  for (let r = 18; r < size / 2; r += 3) {
    ctx.strokeStyle = r % 6 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(65,45,30,0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}
