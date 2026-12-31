/**
 * Squish — Print Sheet & Multi-Copy Layout Generator
 * Generates exact physical print layouts for photo papers (4x6", 5x7", A4, Letter)
 * with precise millimeters-to-DPI scaling, crop marks, and PDF vector generation.
 */
import { jsPDF } from 'jspdf';
import { renderProcessedCanvas } from './imageResizer';

export const PAPER_PRESETS = [
  {
    id: '4x6',
    name: '4 × 6 inches (10 × 15 cm)',
    shortName: '4 × 6" Photo Paper',
    widthMm: 101.6,
    heightMm: 152.4,
    defaultOrientation: 'landscape', // standard 6x4" orientation
    category: 'photo',
    desc: 'Universal photo paper standard for home & drugstore kiosks (CVS, Walgreens, Walmart)'
  },
  {
    id: '5x7',
    name: '5 × 7 inches (13 × 18 cm)',
    shortName: '5 × 7" Photo Paper',
    widthMm: 127.0,
    heightMm: 177.8,
    defaultOrientation: 'landscape',
    category: 'photo',
    desc: 'Medium photo paper print'
  },
  {
    id: 'a4',
    name: 'A4 Sheet (210 × 297 mm)',
    shortName: 'A4 Document Sheet',
    widthMm: 210.0,
    heightMm: 297.0,
    defaultOrientation: 'portrait',
    category: 'doc',
    desc: 'International standard document paper size (30+ passport photos per sheet)'
  },
  {
    id: 'letter',
    name: 'US Letter (8.5 × 11 in)',
    shortName: 'US Letter (8.5 × 11")',
    widthMm: 215.9,
    heightMm: 279.4,
    defaultOrientation: 'portrait',
    category: 'doc',
    desc: 'North American standard printer paper'
  },
  {
    id: 'square4',
    name: 'Square (4 × 4 in)',
    shortName: '4 × 4" Square',
    widthMm: 101.6,
    heightMm: 101.6,
    defaultOrientation: 'portrait',
    category: 'photo',
    desc: 'Square Instagram & keepsake print'
  },
  {
    id: 'custom',
    name: 'Custom Paper Size',
    shortName: 'Custom Size',
    widthMm: 101.6,
    heightMm: 152.4,
    defaultOrientation: 'landscape',
    category: 'custom',
    desc: 'Custom physical dimensions'
  }
];

export const PHOTO_SIZE_PRESETS = [
  {
    id: 'photo-4x6',
    name: 'Postcard / Photo (4×6")',
    widthMm: 101.6,
    heightMm: 152.4,
    widthPx: 1200,
    heightPx: 1800,
    unit: 'in',
    defaultCopies: 1,
    category: 'photo',
    desc: '4 × 6 in (101.6 × 152.4 mm) standard photographic postcard print'
  },
  {
    id: 'photo-5x7',
    name: 'Medium Photo Print (5×7")',
    widthMm: 127.0,
    heightMm: 177.8,
    widthPx: 1500,
    heightPx: 2100,
    unit: 'in',
    defaultCopies: 1,
    category: 'photo',
    desc: '5 × 7 in (127 × 177.8 mm) portrait framing print'
  },
  {
    id: 'photo-3x5',
    name: 'Classic Photo (3.5×5")',
    widthMm: 88.9,
    heightMm: 127.0,
    widthPx: 1050,
    heightPx: 1500,
    unit: 'in',
    defaultCopies: 1,
    category: 'photo',
    desc: '3.5 × 5 in (88.9 × 127 mm) classic snapshot print'
  },
  {
    id: 'photo-wallet',
    name: 'Wallet Keepsake Photo (2.5×3.5")',
    widthMm: 63.5,
    heightMm: 88.9,
    widthPx: 750,
    heightPx: 1050,
    unit: 'in',
    defaultCopies: 4,
    category: 'photo',
    desc: '2.5 × 3.5 in keepsake pocket photo'
  },
  {
    id: 'passport-us',
    name: 'US Passport / Visa (2×2")',
    widthMm: 50.8,
    heightMm: 50.8,
    widthPx: 600,
    heightPx: 600,
    unit: 'in',
    defaultCopies: 6,
    category: 'id',
    desc: '2 × 2 in (50.8 × 50.8 mm) @ 300 DPI official US spec'
  },
  {
    id: 'passport-schengen',
    name: 'Schengen / EU / UK Passport (35×45mm)',
    widthMm: 35.0,
    heightMm: 45.0,
    widthPx: 413,
    heightPx: 531,
    unit: 'mm',
    defaultCopies: 6,
    category: 'id',
    desc: '35 × 45 mm @ 300 DPI biometric standard for UK, Europe, Schengen'
  },
  {
    id: 'passport-india',
    name: 'Indian Passport / OCI (35×35mm)',
    widthMm: 35.0,
    heightMm: 35.0,
    widthPx: 413,
    heightPx: 413,
    unit: 'mm',
    defaultCopies: 6,
    category: 'id',
    desc: '35 × 35 mm (1.38 × 1.38 in) @ 300 DPI'
  },
  {
    id: 'passport-canada',
    name: 'Canada Passport (50×70mm)',
    widthMm: 50.0,
    heightMm: 70.0,
    widthPx: 591,
    heightPx: 827,
    unit: 'mm',
    defaultCopies: 4,
    category: 'id',
    desc: '50 × 70 mm official Canadian consulate requirement'
  },
  {
    id: 'visa-china',
    name: 'China Visa Photo (33×48mm)',
    widthMm: 33.0,
    heightMm: 48.0,
    widthPx: 390,
    heightPx: 567,
    unit: 'mm',
    defaultCopies: 6,
    category: 'id',
    desc: '33 × 48 mm Chinese visa standard'
  },
  {
    id: 'visa-japan',
    name: 'Japan Visa / Residence (30×40mm)',
    widthMm: 30.0,
    heightMm: 40.0,
    widthPx: 354,
    heightPx: 472,
    unit: 'mm',
    defaultCopies: 6,
    category: 'id',
    desc: '30 × 40 mm official Japanese immigration spec'
  },
  {
    id: 'id-cr80',
    name: 'ID Card / License (CR80)',
    widthMm: 85.6,
    heightMm: 53.98,
    widthPx: 1011,
    heightPx: 638,
    unit: 'mm',
    defaultCopies: 2,
    category: 'id',
    desc: '85.6 × 53.98 mm standard credit-card ID size'
  },
  {
    id: 'photo-stamp',
    name: 'Mini ID Stamp (25×30mm)',
    widthMm: 25.0,
    heightMm: 30.0,
    widthPx: 295,
    heightPx: 354,
    unit: 'mm',
    defaultCopies: 6,
    category: 'id',
    desc: '25 × 30 mm miniature stamp photo'
  },
  {
    id: 'custom',
    name: 'Custom Dimension',
    widthMm: 50.8,
    heightMm: 50.8,
    widthPx: 600,
    heightPx: 600,
    unit: 'mm',
    defaultCopies: 1,
    category: 'custom',
    desc: 'Custom width and height in mm or inches'
  }
];

/**
 * Convert millimeters to 300 DPI pixels
 */
export function mmToPixels(mm, dpi = 300) {
  return Math.round((mm / 25.4) * dpi);
}

/**
 * Convert inches to millimeters
 */
export function inToMm(inches) {
  return Number((inches * 25.4).toFixed(4));
}

/**
 * Compute grid capacity and layout arrangement on physical paper
 */
export function calculateSheetLayout({
  paperWidthMm,
  paperHeightMm,
  orientation = 'auto',
  photoWidthMm,
  photoHeightMm,
  marginMm = 4,
  gapMm = 2.5,
  copiesRequested = 6,
  alignment = 'top-left' // 'top-left' (default - preserves unused paper) | 'top-center' | 'center'
}) {
  const safePhotoW = Math.max(1, photoWidthMm || 1);
  const safePhotoH = Math.max(1, photoHeightMm || 1);
  const EPS = 0.01;

  function testFit(sheetW, sheetH, w, h, m, g) {
    // Allow full-sheet or near-edge photos (e.g. 4x6" photo on 4x6" paper) to fit cleanly by reducing margin only as needed
    const effMX = w <= sheetW + EPS ? Math.min(m, Math.max(0, (sheetW - w) / 2)) : 0;
    const effMY = h <= sheetH + EPS ? Math.min(m, Math.max(0, (sheetH - h) / 2)) : 0;
    const availW = Math.max(0, sheetW - 2 * effMX) + EPS;
    const availH = Math.max(0, sheetH - 2 * effMY) + EPS;
    const cols = w <= sheetW + EPS ? Math.max(0, Math.floor((availW + g) / (w + g))) : 0;
    const rows = h <= sheetH + EPS ? Math.max(0, Math.floor((availH + g) / (h + g))) : 0;
    return { cols, rows, maxCapacity: cols * rows, effMX, effMY };
  }

  // Determine effective paper dimensions based on orientation
  let pW = paperWidthMm;
  let pH = paperHeightMm;

  if (orientation === 'landscape' && pW < pH) {
    pW = paperHeightMm;
    pH = paperWidthMm;
  } else if (orientation === 'portrait' && pW > pH) {
    pW = paperHeightMm;
    pH = paperWidthMm;
  } else if (orientation === 'auto') {
    const portraitW = Math.min(paperWidthMm, paperHeightMm);
    const portraitH = Math.max(paperWidthMm, paperHeightMm);
    const landscapeW = portraitH;
    const landscapeH = portraitW;

    const fitPortrait = testFit(portraitW, portraitH, safePhotoW, safePhotoH, marginMm, gapMm);
    const fitLandscape = testFit(landscapeW, landscapeH, safePhotoW, safePhotoH, marginMm, gapMm);

    const photoIsLandscape = safePhotoW > safePhotoH + EPS;
    const photoIsPortrait = safePhotoH > safePhotoW + EPS;

    if (fitLandscape.maxCapacity > fitPortrait.maxCapacity) {
      pW = landscapeW;
      pH = landscapeH;
    } else if (fitPortrait.maxCapacity > fitLandscape.maxCapacity) {
      pW = portraitW;
      pH = portraitH;
    } else if (photoIsPortrait) {
      pW = portraitW;
      pH = portraitH;
    } else if (photoIsLandscape) {
      pW = landscapeW;
      pH = landscapeH;
    } else {
      pW = landscapeW;
      pH = landscapeH;
    }
  }

  const fitResult = testFit(pW, pH, safePhotoW, safePhotoH, marginMm, gapMm);
  const effMarginX = fitResult.effMX;
  const effMarginY = fitResult.effMY;
  const isOverflowing = safePhotoW > pW + EPS || safePhotoH > pH + EPS;
  const isBorderlessAdjusted = !isOverflowing && (effMarginX < marginMm - EPS || effMarginY < marginMm - EPS);

  const maxCols = Math.max(1, fitResult.cols);
  const maxRows = Math.max(1, fitResult.rows);
  const maxCapacity = Math.max(1, fitResult.maxCapacity);

  // Actual copies to place on this sheet (clamped to maxCapacity)
  const actualCopies = Math.max(1, Math.min(copiesRequested, maxCapacity));

  // Determine optimal columns & rows for the requested count
  let cols = maxCols;
  let rows = Math.ceil(actualCopies / cols);

  // If we can arrange in fewer columns for a more square/compact layout
  if (rows === 1) {
    cols = actualCopies;
  } else {
    // E.g. 4 copies on 3 max cols could be 2x2 instead of 3x2
    for (let c = 1; c <= maxCols; c++) {
      const r = Math.ceil(actualCopies / c);
      if (r <= maxRows && c * r >= actualCopies) {
        if (c * r === actualCopies && Math.abs(c - r) < Math.abs(cols - rows)) {
          cols = c;
          rows = r;
        }
      }
    }
  }

  // Calculate grid position based on alignment
  const occupiedWidth = cols * safePhotoW + Math.max(0, cols - 1) * gapMm;
  const occupiedHeight = rows * safePhotoH + Math.max(0, rows - 1) * gapMm;

  let startX = effMarginX;
  let startY = effMarginY;

  if (alignment === 'center' || isOverflowing) {
    // Dead Center (or centered if overflowing)
    startX = (pW - occupiedWidth) / 2;
    startY = (pH - occupiedHeight) / 2;
    if (!isOverflowing) {
      startX = Math.max(effMarginX, startX);
      startY = Math.max(effMarginY, startY);
    }
  } else if (alignment === 'top-center') {
    // Centered horizontally, anchored to top margin
    startX = Math.max(effMarginX, (pW - occupiedWidth) / 2);
    startY = effMarginY;
  } else {
    // 'top-left' (Standard: anchors to top-left margin, preserving the remainder of the sheet)
    startX = effMarginX;
    startY = effMarginY;
  }

  // Generate slots coordinates
  const slots = [];
  for (let i = 0; i < actualCopies; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const x = startX + c * (safePhotoW + gapMm);
    const y = startY + r * (safePhotoH + gapMm);
    slots.push({
      index: i,
      row: r,
      col: c,
      xMm: x,
      yMm: y,
      widthMm: safePhotoW,
      heightMm: safePhotoH
    });
  }

  return {
    paperWidthMm: pW,
    paperHeightMm: pH,
    effectiveOrientation: pW >= pH ? 'landscape' : 'portrait',
    alignment,
    maxCols: fitResult.cols > 0 ? fitResult.cols : 1,
    maxRows: fitResult.rows > 0 ? fitResult.rows : 1,
    maxCapacity,
    actualCopies,
    cols,
    rows,
    occupiedWidth,
    occupiedHeight,
    startX,
    startY,
    marginMm,
    effectiveMarginX: effMarginX,
    effectiveMarginY: effMarginY,
    isBorderlessAdjusted,
    isOverflowing,
    gapMm,
    slots
  };
}

/**
 * Generate a 300 DPI high-resolution canvas bitmap of the entire sheet
 */
export async function renderSheetToCanvas({
  sourceImage,
  layout,
  options = {}
}) {
  const {
    fitMode = 'pad',
    paddingBgColor = '#ffffff',
    sharpening = 'subtle',
    focalX = 0.5,
    focalY = 0.5,
    zoom = 1.0,
    cutGuides = 'dashed', // 'dashed' | 'corner' | 'border' | 'none'
    showPhotoBorder = true,
    dpi = 300
  } = options;

  const sheetPxW = mmToPixels(layout.paperWidthMm, dpi);
  const sheetPxH = mmToPixels(layout.paperHeightMm, dpi);

  const canvas = document.createElement('canvas');
  canvas.width = sheetPxW;
  canvas.height = sheetPxH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  // Pure white paper background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, sheetPxW, sheetPxH);

  // 1. Render a single high-resolution photo tile to reuse
  const photoPxW = mmToPixels(layout.slots[0]?.widthMm || 50, dpi);
  const photoPxH = mmToPixels(layout.slots[0]?.heightMm || 50, dpi);

  const renderedPhotoCanvas = renderProcessedCanvas(sourceImage, {
    targetWidth: photoPxW,
    targetHeight: photoPxH,
    scaleMultiplier: 1,
    fitMode,
    paddingBgType: 'solid',
    paddingBgColor,
    sharpening,
    focalX,
    focalY,
    zoom
  });

  // 2. Draw each photo tile onto the sheet
  layout.slots.forEach(slot => {
    const xPx = mmToPixels(slot.xMm, dpi);
    const yPx = mmToPixels(slot.yMm, dpi);
    const wPx = mmToPixels(slot.widthMm, dpi);
    const hPx = mmToPixels(slot.heightMm, dpi);

    ctx.drawImage(renderedPhotoCanvas, xPx, yPx, wPx, hPx);

    // Optional subtle hairline border around photo (essential for white backgrounds on white paper)
    if (showPhotoBorder) {
      ctx.strokeStyle = '#d6d3d1'; // neutral light stone border
      ctx.lineWidth = Math.max(1, Math.round(dpi / 300)); // ~1px at 300 DPI
      ctx.strokeRect(xPx, yPx, wPx, hPx);
    }
  });

  // 3. Draw Cutting / Crop Guidelines
  if (cutGuides === 'dashed') {
    ctx.strokeStyle = '#a8a29e'; // stone-400
    ctx.lineWidth = Math.max(1, Math.round(dpi / 300));
    ctx.setLineDash([Math.round(dpi * 0.02), Math.round(dpi * 0.02)]); // dashed line

    const minXMm = layout.startX;
    const maxXMm = layout.startX + layout.occupiedWidth;
    const minYMm = layout.startY;
    const maxYMm = layout.startY + layout.occupiedHeight;

    // Small lead-out tick (4mm) past the occupied area, or to paper edge if near edge
    const leadOutXMm = (layout.paperWidthMm - maxXMm <= 8) ? layout.paperWidthMm : maxXMm + 4;
    const leadOutYMm = (layout.paperHeightMm - maxYMm <= 8) ? layout.paperHeightMm : maxYMm + 4;

    const startXPx = mmToPixels(layout.alignment === 'center' ? Math.max(0, minXMm - 4) : 0, dpi);
    const endXPx = mmToPixels(leadOutXMm, dpi);
    const startYPx = mmToPixels(layout.alignment === 'center' ? Math.max(0, minYMm - 4) : 0, dpi);
    const endYPx = mmToPixels(leadOutYMm, dpi);

    layout.slots.forEach(slot => {
      const xPx = mmToPixels(slot.xMm, dpi);
      const yPx = mmToPixels(slot.yMm, dpi);
      const wPx = mmToPixels(slot.widthMm, dpi);
      const hPx = mmToPixels(slot.heightMm, dpi);

      // Frame around photo
      ctx.strokeRect(xPx, yPx, wPx, hPx);

      // Lead-in from top paper edge for top row
      if (slot.row === 0) {
        ctx.beginPath();
        ctx.moveTo(xPx, startYPx);
        ctx.lineTo(xPx, yPx);
        ctx.moveTo(xPx + wPx, startYPx);
        ctx.lineTo(xPx + wPx, yPx);
        ctx.stroke();
      }

      // Lead-out below photo for bottom row
      if (slot.row === layout.rows - 1) {
        ctx.beginPath();
        ctx.moveTo(xPx, yPx + hPx);
        ctx.lineTo(xPx, endYPx);
        ctx.moveTo(xPx + wPx, yPx + hPx);
        ctx.lineTo(xPx + wPx, endYPx);
        ctx.stroke();
      }

      // Lead-in from left paper edge for left column
      if (slot.col === 0) {
        ctx.beginPath();
        ctx.moveTo(startXPx, yPx);
        ctx.lineTo(xPx, yPx);
        ctx.moveTo(startXPx, yPx + hPx);
        ctx.lineTo(xPx, yPx + hPx);
        ctx.stroke();
      }

      // Lead-out to the right for rightmost column
      if (slot.col === layout.cols - 1 || slot.index === layout.actualCopies - 1) {
        ctx.beginPath();
        ctx.moveTo(xPx + wPx, yPx);
        ctx.lineTo(endXPx, yPx);
        ctx.moveTo(xPx + wPx, yPx + hPx);
        ctx.lineTo(endXPx, yPx + hPx);
        ctx.stroke();
      }
    });

    ctx.setLineDash([]);
  } else if (cutGuides === 'corner') {
    ctx.strokeStyle = '#44403c'; // stone-700
    ctx.lineWidth = Math.max(1, Math.round(dpi / 200));
    const tickLen = mmToPixels(3, dpi);

    layout.slots.forEach(slot => {
      const x = mmToPixels(slot.xMm, dpi);
      const y = mmToPixels(slot.yMm, dpi);
      const w = mmToPixels(slot.widthMm, dpi);
      const h = mmToPixels(slot.heightMm, dpi);

      // Top-Left
      ctx.beginPath();
      ctx.moveTo(x - tickLen, y); ctx.lineTo(x, y);
      ctx.moveTo(x, y - tickLen); ctx.lineTo(x, y);
      // Top-Right
      ctx.moveTo(x + w, y - tickLen); ctx.lineTo(x + w, y);
      ctx.moveTo(x + w, y); ctx.lineTo(x + w + tickLen, y);
      // Bottom-Left
      ctx.moveTo(x - tickLen, y + h); ctx.lineTo(x, y + h);
      ctx.moveTo(x, y + h); ctx.lineTo(x, y + h + tickLen);
      // Bottom-Right
      ctx.moveTo(x + w, y + h + tickLen); ctx.lineTo(x + w, y + h);
      ctx.moveTo(x + w, y + h); ctx.lineTo(x + w + tickLen, y + h);
      ctx.stroke();
    });
  } else if (cutGuides === 'border') {
    ctx.strokeStyle = '#78716c';
    ctx.lineWidth = Math.max(1, Math.round(dpi / 300));
    layout.slots.forEach(slot => {
      const x = mmToPixels(slot.xMm, dpi);
      const y = mmToPixels(slot.yMm, dpi);
      const w = mmToPixels(slot.widthMm, dpi);
      const h = mmToPixels(slot.heightMm, dpi);
      ctx.strokeRect(x, y, w, h);
    });
  }

  return canvas;
}

/**
 * Generate a vector-accurate, print-ready PDF with exact physical dimensions
 */
export async function generatePrintSheetPDF({
  sourceImage,
  layout,
  options = {}
}) {
  const {
    fitMode = 'pad',
    paddingBgColor = '#ffffff',
    sharpening = 'subtle',
    focalX = 0.5,
    focalY = 0.5,
    zoom = 1.0,
    cutGuides = 'dashed',
    showPhotoBorder = true,
    photoPresetName = 'Passport Photo'
  } = options;

  // Initialize jsPDF with exact paper size in millimeters
  const doc = new jsPDF({
    orientation: layout.effectiveOrientation,
    unit: 'mm',
    format: [layout.paperWidthMm, layout.paperHeightMm]
  });

  // 1. Render single photo at 300 DPI for crisp vector embedding
  const photoPxW = mmToPixels(layout.slots[0]?.widthMm || 50, 300);
  const photoPxH = mmToPixels(layout.slots[0]?.heightMm || 50, 300);

  const renderedCanvas = renderProcessedCanvas(sourceImage, {
    targetWidth: photoPxW,
    targetHeight: photoPxH,
    scaleMultiplier: 1,
    fitMode,
    paddingBgType: 'solid',
    paddingBgColor,
    sharpening,
    focalX,
    focalY,
    zoom
  });

  // Export to high-quality JPEG data URL
  const imgDataUrl = renderedCanvas.toDataURL('image/jpeg', 0.96);

  // 2. Place each photo at exact physical coordinates (mm)
  layout.slots.forEach(slot => {
    doc.addImage(
      imgDataUrl,
      'JPEG',
      slot.xMm,
      slot.yMm,
      slot.widthMm,
      slot.heightMm,
      undefined,
      'FAST'
    );

    // Optional border around photo
    if (showPhotoBorder) {
      doc.setDrawColor(214, 211, 209); // #d6d3d1
      doc.setLineWidth(0.15); // ~0.5 pt
      doc.rect(slot.xMm, slot.yMm, slot.widthMm, slot.heightMm);
    }
  });

  // 3. Draw Cutting Guides (as vector lines in PDF)
  if (cutGuides === 'dashed') {
    doc.setDrawColor(168, 162, 158); // #a8a29e
    doc.setLineWidth(0.12);
    doc.setLineDashPattern([1.5, 1.5], 0);

    const minXMm = layout.startX;
    const maxXMm = layout.startX + layout.occupiedWidth;
    const minYMm = layout.startY;
    const maxYMm = layout.startY + layout.occupiedHeight;

    const leadOutXMm = (layout.paperWidthMm - maxXMm <= 8) ? layout.paperWidthMm : maxXMm + 4;
    const leadOutYMm = (layout.paperHeightMm - maxYMm <= 8) ? layout.paperHeightMm : maxYMm + 4;

    const startXLead = layout.alignment === 'center' ? Math.max(0, minXMm - 4) : 0;
    const startYLead = layout.alignment === 'center' ? Math.max(0, minYMm - 4) : 0;

    layout.slots.forEach(slot => {
      // Outer border of slot
      doc.rect(slot.xMm, slot.yMm, slot.widthMm, slot.heightMm);

      // Lead-in from top paper edge for top row
      if (slot.row === 0) {
        doc.line(slot.xMm, startYLead, slot.xMm, slot.yMm);
        doc.line(slot.xMm + slot.widthMm, startYLead, slot.xMm + slot.widthMm, slot.yMm);
      }

      // Lead-out below photo for bottom row
      if (slot.row === layout.rows - 1) {
        doc.line(slot.xMm, slot.yMm + slot.heightMm, slot.xMm, leadOutYMm);
        doc.line(slot.xMm + slot.widthMm, slot.yMm + slot.heightMm, slot.xMm + slot.widthMm, leadOutYMm);
      }

      // Lead-in from left paper edge for left column
      if (slot.col === 0) {
        doc.line(startXLead, slot.yMm, slot.xMm, slot.yMm);
        doc.line(startXLead, slot.yMm + slot.heightMm, slot.xMm, slot.yMm + slot.heightMm);
      }

      // Lead-out to the right for rightmost column
      if (slot.col === layout.cols - 1 || slot.index === layout.actualCopies - 1) {
        doc.line(slot.xMm + slot.widthMm, slot.yMm, leadOutXMm, slot.yMm);
        doc.line(slot.xMm + slot.widthMm, slot.yMm + slot.heightMm, leadOutXMm, slot.yMm + slot.heightMm);
      }
    });
    doc.setLineDashPattern([], 0); // reset
  } else if (cutGuides === 'corner') {
    doc.setDrawColor(68, 64, 60); // #44403c
    doc.setLineWidth(0.2);
    const t = 3.0; // 3 mm ticks

    layout.slots.forEach(slot => {
      const { xMm: x, yMm: y, widthMm: w, heightMm: h } = slot;
      // Top-Left
      doc.line(x - t, y, x, y);
      doc.line(x, y - t, x, y);
      // Top-Right
      doc.line(x + w, y - t, x + w, y);
      doc.line(x + w, y, x + w + t, y);
      // Bottom-Left
      doc.line(x - t, y + h, x, y + h);
      doc.line(x, y + h, x, y + h + t);
      // Bottom-Right
      doc.line(x + w, y + h + t, x + w, y + h);
      doc.line(x + w, y + h, x + w + t, y + h);
    });
  } else if (cutGuides === 'border') {
    doc.setDrawColor(120, 113, 108);
    doc.setLineWidth(0.15);
    layout.slots.forEach(slot => {
      doc.rect(slot.xMm, slot.yMm, slot.widthMm, slot.heightMm);
    });
  }

  // Header / Footer tiny watermark note outside margin (only if unobstructed white margin exists)
  const bottomMarginSpace = layout.paperHeightMm - (layout.startY + layout.occupiedHeight);
  if (layout.startY > 6 || bottomMarginSpace >= 5) {
    doc.setFontSize(6);
    doc.setTextColor(168, 162, 158);
    const textY = layout.startY > 6 ? 3.5 : layout.paperHeightMm - 2.5;
    const wDisplay = Number((layout.slots[0]?.widthMm || 0).toFixed(1));
    const hDisplay = Number((layout.slots[0]?.heightMm || 0).toFixed(1));
    doc.text(
      `Squish Print Studio • ${layout.actualCopies}x ${photoPresetName} (${wDisplay}×${hDisplay} mm) • 100% True Scale (Do Not Scale / Fit to Page)`,
      layout.paperWidthMm / 2,
      textY,
      { align: 'center' }
    );
  }

  return doc;
}
