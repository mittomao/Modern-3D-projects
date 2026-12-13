import * as THREE from 'three';
import type { Flavor } from '../data/flavors';

const textureCache = new Map<string, { front: THREE.CanvasTexture; back: THREE.CanvasTexture }>();

/**
 * Generates high-resolution procedural foil textures for both front and back
 * of a Lay's chip bag so WebGL renders 100% offline with zero network failures.
 */
export function getBagTextures(flavor: Flavor): {
  front: THREE.CanvasTexture;
  back: THREE.CanvasTexture;
} {
  const cached = textureCache.get(flavor.id);
  if (cached) return cached;

  const front = createFrontTexture(flavor);
  const back = createBackTexture(flavor);

  const pair = { front, back };
  textureCache.set(flavor.id, pair);
  return pair;
}

function createFrontTexture(flavor: Flavor): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Base metallic foil gradient
  const grad = ctx.createLinearGradient(0, 0, 768, 1024);
  grad.addColorStop(0, flavor.secondaryColor);
  grad.addColorStop(0.35, flavor.primaryColor);
  grad.addColorStop(0.7, flavor.foilHighlight);
  grad.addColorStop(1, flavor.secondaryColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 1024);

  // Diagonal foil light sweep
  const sheen = ctx.createLinearGradient(0, 120, 768, 860);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.46, 'rgba(255,255,255,0.18)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.28)');
  sheen.addColorStop(0.55, 'rgba(255,255,255,0.08)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 768, 1024);

  // Top & Bottom crimped foil bars
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 0, 768, 46);
  ctx.fillRect(0, 978, 768, 46);

  // Subtle sunburst rays behind logo
  ctx.save();
  ctx.translate(384, 340);
  for (let i = 0; i < 16; i++) {
    ctx.rotate((Math.PI * 2) / 16);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-22, -260);
    ctx.lineTo(22, -260);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Golden Lay's sun disc
  ctx.save();
  ctx.translate(384, 330);
  const sunGrad = ctx.createRadialGradient(-30, -30, 20, 0, 0, 165);
  sunGrad.addColorStop(0, '#FFF176');
  sunGrad.addColorStop(0.55, '#FFD200');
  sunGrad.addColorStop(1, '#E09F00');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 162, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.stroke();

  // Red ribbon across sun
  ctx.fillStyle = '#D61F26';
  ctx.beginPath();
  ctx.roundRect(-188, -52, 376, 104, 18);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  // "Lay's" wordmark
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'italic 900 94px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillText("Lay's", 0, 4);
  ctx.restore();

  // Flavor badge & name
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.roundRect(124, 535, 520, 145, 24);
  ctx.fill();

  ctx.fillStyle = '#FFD200';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(flavor.badgeText, 384, 574);

  ctx.fillStyle = '#FFFFFF';
  const words = flavor.name.split(' ');
  if (words.length <= 2) {
    ctx.font = '900 54px Impact, sans-serif';
    ctx.fillText(flavor.name, 384, 636);
  } else {
    ctx.font = '900 42px Impact, sans-serif';
    ctx.fillText(words.slice(0, 2).join(' '), 384, 616);
    ctx.fillText(words.slice(2).join(' '), 384, 660);
  }
  ctx.restore();

  // Illustrated golden potato chips at bottom of bag
  const chipPositions = [
    { x: 250, y: 805, rx: 88, ry: 58, rot: -0.35 },
    { x: 490, y: 825, rx: 95, ry: 62, rot: 0.28 },
    { x: 375, y: 780, rx: 102, ry: 68, rot: 0.08 },
  ];
  chipPositions.forEach((c) => {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    const cg = ctx.createRadialGradient(-15, -15, 10, 0, 0, c.rx);
    cg.addColorStop(0, '#FFE97D');
    cg.addColorStop(0.65, '#EBB02D');
    cg.addColorStop(1, '#B37314');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(0, 0, c.rx, c.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.stroke();
    ctx.restore();
  });

  // Net weight footer
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`POTATO CHIPS  •  ${flavor.weight.toUpperCase()}`, 384, 938);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function createBackTexture(flavor: Flavor): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 768, 1024);
  grad.addColorStop(0, flavor.secondaryColor);
  grad.addColorStop(0.5, flavor.primaryColor);
  grad.addColorStop(1, flavor.secondaryColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 1024);

  // Center foil seam
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(370, 0, 28, 1024);

  // Editorial story block
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath();
  ctx.roundRect(72, 120, 270, 340, 18);
  ctx.fill();

  ctx.fillStyle = '#111111';
  ctx.font = '900 28px Impact, sans-serif';
  ctx.fillText('BUILT TO PROTECT', 96, 175);
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#333333';
  ctx.fillText('100% Farm-Grown Potatoes', 96, 220);
  ctx.fillText('Nitrogen-Sealed Freshness', 96, 252);
  ctx.fillText('Cut Paper-Thin (1.35mm)', 96, 284);
  ctx.fillText(`Crunch Rating: ${flavor.crunchRating}/10`, 96, 316);

  // Nutrition Facts card
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(426, 120, 270, 440, 18);
  ctx.fill();

  ctx.fillStyle = '#111111';
  ctx.font = '900 32px Impact, sans-serif';
  ctx.fillText('NUTRITION FACTS', 450, 175);
  ctx.fillRect(450, 192, 222, 6);
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Calories: 160', 450, 232);
  ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Total Fat: 10g', 450, 272);
  ctx.fillText('Sodium: 170mg', 450, 304);
  ctx.fillText('Total Carb: 15g', 450, 336);
  ctx.fillText('Protein: 2g', 450, 368);

  // Barcode block
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(426, 660, 270, 130, 14);
  ctx.fill();
  ctx.fillStyle = '#111111';
  for (let x = 450; x < 670; x += 9) {
    const w = (x * 7) % 5 === 0 ? 5 : 2;
    ctx.fillRect(x, 682, w, 72);
  }
  ctx.font = '600 16px monospace';
  ctx.fillText('0 28400 19914 8', 485, 775);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
