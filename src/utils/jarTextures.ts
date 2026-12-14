import * as THREE from 'three';
import { BRAND_INFO, JAR_VARIANTS, JarSizeId, NUTRITION_PER_100G } from '../data/brandData';

function drawScallopedSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number
) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const angle = (i * Math.PI) / points;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = '#6E1D16';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#C9952C';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, innerR - 6, 0, Math.PI * 2);
  ctx.strokeStyle = '#F7EBA5';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#FAF0B8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('100%', cx, cy - 11);
  ctx.font = 'bold 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('PURE', cx, cy + 12);
  ctx.restore();
}

function drawVegMark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y, size, size);
  ctx.strokeStyle = '#1E7E34';
  ctx.lineWidth = 3.2;
  ctx.strokeRect(x, y, size, size);
  ctx.beginPath();
  ctx.arc(x + size / 2, y + size / 2, size * 0.27, 0, Math.PI * 2);
  ctx.fillStyle = '#1E7E34';
  ctx.fill();
  ctx.restore();
}

function drawGheeDrip(ctx: CanvasRenderingContext2D, startX: number, topY: number) {
  ctx.save();
  const grad = ctx.createLinearGradient(startX, topY, startX + 80, topY + 230);
  grad.addColorStop(0, '#F7CD2E');
  grad.addColorStop(0.55, '#E49E0F');
  grad.addColorStop(1, '#C57B07');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(startX - 95, topY);
  ctx.lineTo(startX + 130, topY);
  ctx.bezierCurveTo(startX + 125, topY + 46, startX + 75, topY + 42, startX + 68, topY + 76);
  ctx.bezierCurveTo(startX + 60, topY + 110, startX + 46, topY + 100, startX + 42, topY + 150);
  ctx.bezierCurveTo(startX + 40, topY + 195, startX + 54, topY + 235, startX + 26, topY + 240);
  ctx.bezierCurveTo(startX - 2, topY + 242, startX + 8, topY + 190, startX + 10, topY + 152);
  ctx.bezierCurveTo(startX + 12, topY + 95, startX - 18, topY + 115, startX - 24, topY + 78);
  ctx.bezierCurveTo(startX - 28, topY + 52, startX - 66, topY + 55, startX - 95, topY);
  ctx.closePath();
  ctx.fill();

  // Specular highlights inside drip
  ctx.fillStyle = 'rgba(255, 251, 212, 0.7)';
  ctx.beginPath();
  ctx.ellipse(startX + 20, topY + 190, 5.5, 24, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(startX - 10, topY + 45, 28, 7, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWoodenBowlOfGhee(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  // Ground shadow
  const shadow = ctx.createRadialGradient(cx, cy + 72, 18, cx, cy + 72, 128);
  shadow.addColorStop(0, 'rgba(54, 34, 15, 0.36)');
  shadow.addColorStop(1, 'rgba(54, 34, 15, 0)');
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 74, 128, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // Heaped golden danedar ghee inside bowl
  const gheeGrad = ctx.createRadialGradient(cx - 18, cy - 35, 12, cx, cy - 8, 95);
  gheeGrad.addColorStop(0, '#FFF28A');
  gheeGrad.addColorStop(0.45, '#F5C428');
  gheeGrad.addColorStop(0.85, '#DC8F0B');
  gheeGrad.addColorStop(1, '#B36B06');
  ctx.fillStyle = gheeGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 86, cy - 2);
  ctx.bezierCurveTo(cx - 72, cy - 42, cx - 35, cy - 60, cx, cy - 64);
  ctx.bezierCurveTo(cx + 38, cy - 60, cx + 74, cy - 40, cx + 86, cy - 2);
  ctx.closePath();
  ctx.fill();

  // Granular danedar highlights
  ctx.fillStyle = 'rgba(255, 250, 195, 0.55)';
  for (let i = 0; i < 18; i++) {
    const gx = cx - 55 + ((i * 31) % 110);
    const gy = cy - 42 + ((i * 19) % 34);
    ctx.beginPath();
    ctx.arc(gx, gy, 2.2 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  // Wooden bowl body
  const woodGrad = ctx.createLinearGradient(cx - 98, cy, cx + 98, cy + 68);
  woodGrad.addColorStop(0, '#4E2A14');
  woodGrad.addColorStop(0.35, '#7E4B26');
  woodGrad.addColorStop(0.65, '#613619');
  woodGrad.addColorStop(1, '#3B1E0D');
  ctx.fillStyle = woodGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 2, 95, 20, 0, 0, Math.PI);
  ctx.bezierCurveTo(cx + 92, cy + 56, cx + 48, cy + 74, cx, cy + 74);
  ctx.bezierCurveTo(cx - 48, cy + 74, cx - 92, cy + 56, cx - 95, cy - 2);
  ctx.closePath();
  ctx.fill();

  // Bowl rim
  ctx.strokeStyle = '#9E6639';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 2, 95, 19, 0, 0.05, Math.PI - 0.05);
  ctx.stroke();

  // Subtle wood grain arcs
  ctx.strokeStyle = 'rgba(38, 17, 7, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 24, 72, 13, 0, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy + 44, 50, 9, 0, 0.2, Math.PI - 0.2);
  ctx.stroke();

  ctx.restore();
}

function drawDairyCow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scaleX: number,
  scaleY: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scaleX, scaleY);

  // Soft grass/ground shadow
  const shadow = ctx.createRadialGradient(0, 128, 10, 0, 128, 135);
  shadow.addColorStop(0, 'rgba(55, 42, 22, 0.30)');
  shadow.addColorStop(1, 'rgba(55, 42, 22, 0)');
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.ellipse(0, 128, 135, 19, 0, 0, Math.PI * 2);
  ctx.fill();

  // Back legs (shaded warm grey-white)
  ctx.fillStyle = '#D5D2C8';
  ctx.beginPath();
  ctx.moveTo(-78, 35);
  ctx.lineTo(-86, 122);
  ctx.lineTo(-73, 122);
  ctx.lineTo(-60, 40);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(48, 35);
  ctx.lineTo(44, 120);
  ctx.lineTo(57, 120);
  ctx.lineTo(66, 35);
  ctx.closePath();
  ctx.fill();

  // Udder
  ctx.fillStyle = '#E8C5BE';
  ctx.beginPath();
  ctx.ellipse(-46, 46, 22, 16, 0.1, 0, Math.PI);
  ctx.fill();

  // Tail
  ctx.strokeStyle = '#242220';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-102, -45);
  ctx.quadraticCurveTo(-124, -10, -118, 52);
  ctx.stroke();
  ctx.fillStyle = '#1F1D1B';
  ctx.beginPath();
  ctx.ellipse(-118, 58, 6, 14, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Main Cow Torso (off-white creamy coat)
  const bodyGrad = ctx.createLinearGradient(0, -68, 0, 52);
  bodyGrad.addColorStop(0, '#FCFBF5');
  bodyGrad.addColorStop(0.7, '#EAE7DC');
  bodyGrad.addColorStop(1, '#CCC6B8');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-98, -46);
  ctx.bezierCurveTo(-60, -56, 20, -58, 72, -48);
  ctx.bezierCurveTo(96, -42, 108, -10, 92, 34);
  ctx.bezierCurveTo(60, 44, -40, 48, -94, 34);
  ctx.bezierCurveTo(-110, 14, -112, -26, -98, -46);
  ctx.closePath();
  ctx.fill();

  // Front legs
  ctx.fillStyle = '#F2EFE6';
  ctx.beginPath();
  ctx.moveTo(-94, 24);
  ctx.lineTo(-98, 125);
  ctx.lineTo(-85, 125);
  ctx.lineTo(-76, 30);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(64, 25);
  ctx.lineTo(66, 125);
  ctx.lineTo(79, 125);
  ctx.lineTo(84, 20);
  ctx.closePath();
  ctx.fill();

  // Hooves
  ctx.fillStyle = '#2C2623';
  [
    [-99, 120, 15, 7],
    [-87, 118, 14, 7],
    [43, 116, 14, 7],
    [65, 120, 15, 7],
  ].forEach(([hx, hy, hw, hh]) => {
    ctx.fillRect(hx, hy, hw, hh);
  });

  // Holstein black patches on coat
  ctx.fillStyle = '#222120';
  ctx.beginPath();
  ctx.ellipse(-55, -18, 30, 26, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(10, -24, 34, 25, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(54, 4, 22, 18, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-20, 18, 18, 13, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Neck & Head facing right/forward
  ctx.fillStyle = '#F5F2E9';
  ctx.beginPath();
  ctx.moveTo(58, -46);
  ctx.bezierCurveTo(88, -62, 108, -74, 124, -70);
  ctx.bezierCurveTo(138, -66, 148, -44, 146, -24);
  ctx.bezierCurveTo(143, -8, 128, 4, 102, 10);
  ctx.bezierCurveTo(86, 12, 74, 4, 62, -16);
  ctx.closePath();
  ctx.fill();

  // Dark patch over head/ears
  ctx.fillStyle = '#222120';
  ctx.beginPath();
  ctx.ellipse(115, -52, 20, 18, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(134, -42, 11, 14, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Ears
  ctx.fillStyle = '#242220';
  ctx.beginPath();
  ctx.ellipse(98, -66, 14, 6, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(138, -64, 13, 6, 0.35, 0, Math.PI * 2);
  ctx.fill();

  // Pinkish muzzle
  ctx.fillStyle = '#DFB6AE';
  ctx.beginPath();
  ctx.ellipse(138, -16, 13, 10, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Eye & nostrils
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(128, -40, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#121110';
  ctx.beginPath();
  ctx.arc(129, -40, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(143, -18, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(135, -14, 2, 0, Math.PI * 2);
  ctx.fill();

  // Subtle outline for crisp silhouette
  ctx.strokeStyle = 'rgba(42, 28, 16, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-98, -46);
  ctx.bezierCurveTo(-60, -56, 20, -58, 72, -48);
  ctx.stroke();

  ctx.restore();
}

const labelCanvasCache = new Map<string, HTMLCanvasElement>();
const danedarCanvasCache = new Map<
  string,
  { colorCanvas: HTMLCanvasElement; bumpCanvas: HTMLCanvasElement }
>();

export function createGrfLabelTexture(
  variantId: JarSizeId,
  compact = false
): THREE.CanvasTexture {
  const cacheKey = `${variantId}-${compact ? 'sm' : 'lg'}`;
  const cached = labelCanvasCache.get(cacheKey);
  if (cached) {
    const cachedTex = new THREE.CanvasTexture(cached);
    cachedTex.colorSpace = THREE.SRGBColorSpace;
    cachedTex.anisotropy = compact ? 2 : 4;
    cachedTex.needsUpdate = true;
    return cachedTex;
  }

  const variant = JAR_VARIANTS[variantId];
  const width = 2400;
  const height = 800;
  const drawScale = compact ? 0.5 : 0.85;

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * drawScale);
  canvas.height = Math.round(height * drawScale);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(drawScale, drawScale);

  // 1. Richer Warm Parchment Base with Subtle Cylindrical Side Shading
  const bg = ctx.createLinearGradient(0, 0, width, 0);
  bg.addColorStop(0, '#D4C572');
  bg.addColorStop(0.24, '#E7DA8D');
  bg.addColorStop(0.5, '#F0E69E');
  bg.addColorStop(0.76, '#E6D88B');
  bg.addColorStop(1, '#D3C370');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle organic paper grain (lightweight pass)
  ctx.fillStyle = 'rgba(130, 96, 30, 0.025)';
  const grainCount = compact ? 420 : 900;
  for (let i = 0; i < grainCount; i++) {
    const x = (i * 1973) % width;
    const y = (i * 919) % height;
    ctx.fillRect(x, y, 2, 2);
  }

  // Top & Bottom Maroon/Gold Border Bands
  ctx.fillStyle = '#4A2511';
  ctx.fillRect(0, 12, width, 7);
  ctx.fillRect(0, height - 19, width, 7);
  ctx.fillStyle = '#B9872C';
  ctx.fillRect(0, 22, width, 3);
  ctx.fillRect(0, height - 25, width, 3);

  // Vertical Panel Dividers (between back-left nutrition, front center, back-right specs)
  ctx.strokeStyle = 'rgba(74, 37, 17, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(640, 30);
  ctx.lineTo(640, height - 30);
  ctx.moveTo(1760, 30);
  ctx.lineTo(1760, height - 30);
  ctx.stroke();

  // ==========================================================
  // FRONT PANEL (x: 640 -> 1760, centered at 1200)
  // ==========================================================
  const fcx = 1200;

  // Golden ghee drip top right of front panel
  drawGheeDrip(ctx, fcx + 315, 19);

  // Veg mark top right (framed cleanly inside front face)
  drawVegMark(ctx, fcx + 390, 185, 40);

  // 100% Pure scalloped seal top left of front panel
  drawScallopedSeal(ctx, fcx - 375, 212, 54, 46, 18);

  // Double-ringed Oval Crest
  ctx.save();
  ctx.fillStyle = 'rgba(251, 246, 200, 0.65)';
  ctx.beginPath();
  ctx.ellipse(fcx, 180, 255, 86, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#6E1D16';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.ellipse(fcx, 180, 255, 86, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#9D6224';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(fcx, 180, 241, 74, 0, 0, Math.PI * 2);
  ctx.stroke();

  // "GRF" Crest Lettering
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 126px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#3B110D';
  ctx.fillText(BRAND_INFO.shortName, fcx + 2, 186);
  ctx.fillStyle = '#8F231A';
  ctx.fillText(BRAND_INFO.shortName, fcx, 184);
  ctx.strokeStyle = '#E8D89A';
  ctx.lineWidth = 1.2;
  ctx.strokeText(BRAND_INFO.shortName, fcx, 184);
  ctx.restore();

  // "Pure & Organic Ghee" Title
  ctx.save();
  ctx.fillStyle = '#141D12';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 74px Georgia, "Times New Roman", serif';
  ctx.fillText('Pure & Organic Ghee', fcx, 336);
  ctx.restore();

  // Dairy Cows & Wooden Bowl Illustration (cleanly separated, zero overlap)
  drawDairyCow(ctx, fcx - 318, 558, 1.08, 1.08);
  drawDairyCow(ctx, fcx + 318, 558, -1.08, 1.08);
  drawWoodenBowlOfGhee(ctx, fcx, 636);

  // Volume badges on lower corners of front panel
  ctx.save();
  ctx.fillStyle = '#2B1B11';
  ctx.font = 'bold 34px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(variant.id === '500ml' ? '500 ML' : '1000 ML', 670, 738);
  ctx.textAlign = 'right';
  ctx.fillText(variant.id === '500ml' ? '500 ML' : '1000 ML', 1730, 738);
  ctx.restore();

  // ==========================================================
  // RIGHT PANEL: Description, Purity Claims, FSSAI & Batch Box
  // (x: 1785 -> 2365)
  // ==========================================================
  const rx = 1795;
  ctx.save();
  ctx.fillStyle = '#231A12';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';

  const descLines = [
    'Prepared from organic milk using traditional methods,',
    'our pure ghee is rich in flavour, naturally aromatic',
    'and perfect for everyday cooking.',
  ];
  descLines.forEach((line, idx) => {
    ctx.fillText(line, rx, 78 + idx * 31);
  });

  drawVegMark(ctx, rx + 8, 182, 44);

  ctx.textAlign = 'center';
  ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#381B12';
  ctx.fillText('100% Pure', rx + 285, 206);
  ctx.fillText('No Preservatives', rx + 285, 242);
  ctx.fillText('Made from Organic Milk', rx + 285, 278);

  ctx.font = 'bold 33px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#1D1510';
  ctx.fillText(`Fssai No: ${BRAND_INFO.fssai}`, rx + 278, 344);

  // Boxed Batch Details Table
  const boxX = rx + 22;
  const boxY = 382;
  const boxW = 515;
  const rowH = 74;
  ctx.strokeStyle = '#382415';
  ctx.lineWidth = 3;
  ctx.strokeRect(boxX, boxY, boxW, rowH * 4);

  const batchRows = [
    `Net Quantity: ${variant.packText}`,
    `MFD : ${variant.mfd}`,
    `Used by : ${variant.usedBy}`,
    `MRP: ${variant.id === '500ml' ? '599/-' : '1198/-'}`,
  ];

  ctx.textAlign = 'left';
  batchRows.forEach((rowText, idx) => {
    const yTop = boxY + idx * rowH;
    if (idx > 0) {
      ctx.beginPath();
      ctx.moveTo(boxX, yTop);
      ctx.lineTo(boxX + boxW, yTop);
      ctx.stroke();
    }
    ctx.font = idx === 3 ? 'bold 34px "Plus Jakarta Sans", sans-serif' : '600 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#1D1510';
    ctx.fillText(rowText, boxX + 20, yTop + 47);
  });
  ctx.restore();

  // ==========================================================
  // LEFT PANEL: Nutritional Information & Packed By Address
  // (x: 35 -> 615)
  // ==========================================================
  const lx = 48;
  ctx.save();
  const nutW = 545;
  const nutTop = 54;
  const nutHeaderH = 74;
  const nutRowH = 48;
  const totalNutH = nutHeaderH + NUTRITION_PER_100G.length * nutRowH;

  ctx.strokeStyle = '#2B1F15';
  ctx.lineWidth = 3;
  ctx.strokeRect(lx, nutTop, nutW, totalNutH);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#1D1510';
  ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('NUTRITIONAL INFORMATION', lx + nutW / 2, nutTop + 31);
  ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('(Approx. Value per 100g)', lx + nutW / 2, nutTop + 59);

  // Horizontal rule under header
  ctx.beginPath();
  ctx.moveTo(lx, nutTop + nutHeaderH);
  ctx.lineTo(lx + nutW, nutTop + nutHeaderH);
  ctx.stroke();

  // Column divider
  const colSplit = lx + 340;
  ctx.beginPath();
  ctx.moveTo(colSplit, nutTop + nutHeaderH);
  ctx.lineTo(colSplit, nutTop + totalNutH);
  ctx.stroke();

  NUTRITION_PER_100G.forEach((item, idx) => {
    const ry = nutTop + nutHeaderH + idx * nutRowH;
    if (idx > 0) {
      ctx.beginPath();
      ctx.moveTo(lx, ry);
      ctx.lineTo(lx + nutW, ry);
      ctx.stroke();
    }
    ctx.fillStyle = '#1D1510';
    ctx.font = '600 23px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(item.nutrient, lx + 16, ry + 31);
    ctx.textAlign = 'center';
    ctx.font = 'bold 23px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(item.value, colSplit + (nutW - 340) / 2, ry + 31);
  });

  // Packed & Marketed By block
  const addrY = nutTop + totalNutH + 46;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1D1510';
  ctx.font = 'bold 23px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Packed & Marketed By:', lx, addrY);
  ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#4A1812';
  ctx.fillText(BRAND_INFO.company, lx, addrY + 34);

  ctx.fillStyle = '#2B1F15';
  ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
  BRAND_INFO.addressLines.forEach((line, idx) => {
    ctx.fillText(line, lx, addrY + 66 + idx * 28);
  });

  ctx.restore();

  labelCanvasCache.set(cacheKey, canvas);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = compact ? 2 : 4;
  texture.needsUpdate = true;
  return texture;
}

export function createDanedarGheeTexture(compact = false): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const cacheKey = compact ? 'sm' : 'lg';
  let canvases = danedarCanvasCache.get(cacheKey);

  if (!canvases) {
    const size = compact ? 256 : 384;
    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = size;
    colorCanvas.height = size;
    const cCtx = colorCanvas.getContext('2d')!;

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bCtx = bumpCanvas.getContext('2d')!;

    // Realistic deep golden-amber ghee base
    const grad = cCtx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#9E4B02');
    grad.addColorStop(0.14, '#BA6305');
    grad.addColorStop(0.28, '#D6840A');
    grad.addColorStop(0.56, '#E39A11');
    grad.addColorStop(0.84, '#CE7B07');
    grad.addColorStop(1, '#AE5B03');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Pre-generate crystal granules and flush in just 6 batched Canvas2D paths (~3ms total)
    const count = compact ? 1500 : 2800;
    const scaleRadius = size / 512;
    const colorBuckets: [string, number[]][] = [
      ['rgba(255, 214, 92, 0.1)', []],
      ['rgba(128, 56, 2, 0.09)', []],
      ['rgba(255, 214, 92, 0.24)', []],
      ['rgba(128, 56, 2, 0.216)', []],
    ];
    const bumpBuckets: [string, number[]][] = [
      ['rgba(232, 232, 232, 0.36)', []],
      ['rgba(54, 54, 54, 0.34)', []],
    ];

    for (let i = 0; i < count; i++) {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const y = (Math.sin(i * 78.233) * 23421.631) % 1;
      const px = Math.abs(x) * size;
      const py = Math.abs(y) * size;
      const r = (1.0 + (i % 4) * 0.65) * scaleRadius;
      const bright = i % 3 !== 0;
      const isUpper = py < size * 0.2;

      const cIdx = (isUpper ? 0 : 2) + (bright ? 0 : 1);
      colorBuckets[cIdx][1].push(px, py, r);

      const bIdx = bright ? 0 : 1;
      bumpBuckets[bIdx][1].push(px, py, r);
    }

    const flushCircles = (
      ctx: CanvasRenderingContext2D,
      buckets: [string, number[]][]
    ) => {
      for (const [fill, pts] of buckets) {
        if (pts.length === 0) continue;
        ctx.fillStyle = fill;
        ctx.beginPath();
        for (let k = 0; k < pts.length; k += 3) {
          const px = pts[k];
          const py = pts[k + 1];
          const r = pts[k + 2];
          ctx.moveTo(px + r, py);
          ctx.arc(px, py, r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    };

    flushCircles(cCtx, colorBuckets);
    flushCircles(bCtx, bumpBuckets);

    canvases = { colorCanvas, bumpCanvas };
    danedarCanvasCache.set(cacheKey, canvases);
  }

  const colorMap = new THREE.CanvasTexture(canvases.colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(2, 2);

  const bumpMap = new THREE.CanvasTexture(canvases.bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  return { colorMap, bumpMap };
}
