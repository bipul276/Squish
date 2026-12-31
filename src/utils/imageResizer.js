/**
 * High-Fidelity Image Resizer Engine
 * Preserves maximum picture quality via multi-step stepped downsampling,
 * high-precision canvas interpolation, focal-guided cropping, and unsharp masking.
 */

/**
 * Perform high-quality stepped downscaling to eliminate aliasing and moiré artifacts
 * when reducing image dimensions by a factor greater than 2.
 */
function stepDownscale(source, targetW, targetH) {
  let curW = source.width || source.videoWidth || source.naturalWidth;
  let curH = source.height || source.videoHeight || source.naturalHeight;

  // If already at or smaller than target, direct draw is fine
  if (curW <= targetW * 1.5 && curH <= targetH * 1.5) {
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, 0, 0, targetW, targetH);
    return canvas;
  }

  // Intermediate offscreen canvas
  let currentCanvas = document.createElement('canvas');
  currentCanvas.width = curW;
  currentCanvas.height = curH;
  let currentCtx = currentCanvas.getContext('2d', { willReadFrequently: true });
  currentCtx.imageSmoothingEnabled = true;
  currentCtx.imageSmoothingQuality = 'high';
  currentCtx.drawImage(source, 0, 0, curW, curH);

  // Halve dimensions progressively until within 2x of target
  while (curW / 2 >= targetW && curH / 2 >= targetH) {
    const nextW = Math.max(Math.floor(curW / 2), targetW);
    const nextH = Math.max(Math.floor(curH / 2), targetH);

    const nextCanvas = document.createElement('canvas');
    nextCanvas.width = nextW;
    nextCanvas.height = nextH;
    const nextCtx = nextCanvas.getContext('2d', { willReadFrequently: true });
    nextCtx.imageSmoothingEnabled = true;
    nextCtx.imageSmoothingQuality = 'high';
    nextCtx.drawImage(currentCanvas, 0, 0, curW, curH, 0, 0, nextW, nextH);

    currentCanvas = nextCanvas;
    curW = nextW;
    curH = nextH;
  }

  // Final draw to exact target dimensions
  if (curW !== targetW || curH !== targetH) {
    const finalCanvas = document.createElement('canvas');
    finalCanvas.width = targetW;
    finalCanvas.height = targetH;
    const finalCtx = finalCanvas.getContext('2d', { willReadFrequently: true });
    finalCtx.imageSmoothingEnabled = true;
    finalCtx.imageSmoothingQuality = 'high';
    finalCtx.drawImage(currentCanvas, 0, 0, curW, curH, 0, 0, targetW, targetH);
    return finalCanvas;
  }

  return currentCanvas;
}

/**
 * Fast Unsharp Mask convolution kernel to restore crispness and micro-contrast.
 */
function applyUnsharpMask(ctx, width, height, strength = 0.15) {
  if (strength <= 0 || width <= 0 || height <= 0) return;

  try {
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;
    const copy = new Uint8ClampedArray(data);

    const k = strength;
    const center = 1 + 4 * k;

    // Apply 3x3 unsharp mask kernel: [0, -k, 0], [-k, 1+4k, -k], [0, -k, 0]
    for (let y = 1; y < height - 1; y++) {
      const row = y * width;
      const rowPrev = (y - 1) * width;
      const rowNext = (y + 1) * width;

      for (let x = 1; x < width - 1; x++) {
        const idx = (row + x) * 4;
        const topIdx = (rowPrev + x) * 4;
        const btmIdx = (rowNext + x) * 4;
        const leftIdx = (row + (x - 1)) * 4;
        const rightIdx = (row + (x + 1)) * 4;

        // Red
        data[idx] = Math.min(255, Math.max(0,
          copy[idx] * center -
          (copy[topIdx] + copy[btmIdx] + copy[leftIdx] + copy[rightIdx]) * k
        ));

        // Green
        data[idx + 1] = Math.min(255, Math.max(0,
          copy[idx + 1] * center -
          (copy[topIdx + 1] + copy[btmIdx + 1] + copy[leftIdx + 1] + copy[rightIdx + 1]) * k
        ));

        // Blue
        data[idx + 2] = Math.min(255, Math.max(0,
          copy[idx + 2] * center -
          (copy[topIdx + 2] + copy[btmIdx + 2] + copy[leftIdx + 2] + copy[rightIdx + 2]) * k
        ));
      }
    }

    ctx.putImageData(imgData, 0, 0);
  } catch (err) {
    console.warn('Unsharp mask skipped or security restricted:', err);
  }
}

/**
 * Main High-Fidelity Rendering Function
 */
export function renderProcessedCanvas(image, options = {}) {
  const {
    targetWidth = 1080,
    targetHeight = 1080,
    scaleMultiplier = 1, // 1x, 2x, 3x (Retina)
    fitMode = 'crop', // 'pad' | 'crop' | 'stretch'
    paddingBgType = 'blur', // 'blur' | 'solid' | 'transparent'
    paddingBgColor = '#0f172a',
    paddingAlignX = 'center', // 'center' | 'left' | 'right'
    paddingAlignY = 'center', // 'center' | 'top' | 'bottom'
    focalX = 0.5, // 0 to 1
    focalY = 0.5, // 0 to 1
    zoom = 1.0, // 1.0 to 3.0
    blurAmount = 25,
    blurBrightness = 0.75,
    addShadow = true,
    sharpening = 'subtle' // 'none' | 'subtle' | 'balanced' | 'crisp'
  } = options;

  if (!image) return null;

  const finalW = Math.max(1, Math.round(targetWidth * scaleMultiplier));
  const finalH = Math.max(1, Math.round(targetHeight * scaleMultiplier));

  const canvas = document.createElement('canvas');
  canvas.width = finalW;
  canvas.height = finalH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const srcW = Math.max(1, image.naturalWidth || image.width || 1);
  const srcH = Math.max(1, image.naturalHeight || image.height || 1);

  if (fitMode === 'stretch') {
    // ------------------------------------------------------------------------
    // MODE: STRETCH (Fill exact dimensions)
    // ------------------------------------------------------------------------
    const rescaled = stepDownscale(image, finalW, finalH);
    ctx.drawImage(rescaled, 0, 0, finalW, finalH);

  } else if (fitMode === 'crop') {
    // ------------------------------------------------------------------------
    // MODE: CROP (Fill / Cover with Focal Point & Zoom)
    // ------------------------------------------------------------------------
    const targetAspect = finalW / finalH;
    const srcAspect = srcW / srcH;

    // Compute effective source crop window based on target aspect & zoom
    let baseCropW = srcW;
    let baseCropH = srcH;

    if (srcAspect > targetAspect) {
      // Source is wider than target -> crop sides
      baseCropW = srcH * targetAspect;
      baseCropH = srcH;
    } else {
      // Source is taller than target -> crop top/bottom
      baseCropW = srcW;
      baseCropH = srcW / targetAspect;
    }

    // Apply zoom
    const zoomLevel = Math.max(1, zoom || 1);
    const cropW = baseCropW / zoomLevel;
    const cropH = baseCropH / zoomLevel;

    // Anchor with focal point
    let cropX = (srcW * focalX) - (cropW / 2);
    let cropY = (srcH * focalY) - (cropH / 2);

    // Keep within source bounds
    cropX = Math.max(0, Math.min(srcW - cropW, cropX));
    cropY = Math.max(0, Math.min(srcH - cropH, cropY));

    // Extract crop window to offscreen canvas (clamped strictly inside source bounds)
    const sw = Math.max(1, Math.min(srcW, Math.round(cropW)));
    const sh = Math.max(1, Math.min(srcH, Math.round(cropH)));
    const sx = Math.max(0, Math.min(srcW - sw, Math.round(cropX)));
    const sy = Math.max(0, Math.min(srcH - sh, Math.round(cropY)));

    const cropCanvas = document.createElement('canvas');
    cropCanvas.width = sw;
    cropCanvas.height = sh;
    const cropCtx = cropCanvas.getContext('2d', { willReadFrequently: true });
    cropCtx.imageSmoothingEnabled = true;
    cropCtx.imageSmoothingQuality = 'high';

    cropCtx.drawImage(image, sx, sy, sw, sh, 0, 0, sw, sh);

    // High quality stepped downscale/upscale
    const finalScaled = stepDownscale(cropCanvas, finalW, finalH);
    ctx.drawImage(finalScaled, 0, 0, finalW, finalH);

  } else {
    // ------------------------------------------------------------------------
    // MODE: PADDING (Fit / Letterbox / Pillarbox - 100% Quality & Full Image)
    // ------------------------------------------------------------------------
    // 1. Draw Background
    if (paddingBgType === 'transparent') {
      ctx.clearRect(0, 0, finalW, finalH);
    } else if (paddingBgType === 'solid') {
      ctx.fillStyle = paddingBgColor || '#000000';
      ctx.fillRect(0, 0, finalW, finalH);
    } else if (paddingBgType === 'blur') {
      // Modern blurred aesthetic
      // First draw image to cover entire canvas
      const bgCanvas = document.createElement('canvas');
      bgCanvas.width = Math.min(finalW, 800); // lower res for smooth fast blur
      bgCanvas.height = Math.min(finalH, Math.round(800 * (finalH / finalW)));
      const bgCtx = bgCanvas.getContext('2d');
      bgCtx.imageSmoothingEnabled = true;

      // Draw cover on bg
      const bgAspect = bgCanvas.width / bgCanvas.height;
      const srcAspect = srcW / srcH;
      let drawCoverW, drawCoverH, drawCoverX, drawCoverY;

      if (srcAspect > bgAspect) {
        drawCoverH = bgCanvas.height;
        drawCoverW = bgCanvas.height * srcAspect;
        drawCoverX = (bgCanvas.width - drawCoverW) / 2;
        drawCoverY = 0;
      } else {
        drawCoverW = bgCanvas.width;
        drawCoverH = bgCanvas.width / srcAspect;
        drawCoverX = 0;
        drawCoverY = (bgCanvas.height - drawCoverH) / 2;
      }

      bgCtx.drawImage(image, drawCoverX, drawCoverY, drawCoverW, drawCoverH);

      // Now draw with Gaussian Blur & brightness filter onto main canvas
      const blurPx = Math.round(blurAmount * scaleMultiplier);
      const bleed = Math.max(20, Math.round(blurPx * 1.5));
      ctx.save();
      ctx.filter = `blur(${blurPx}px) brightness(${blurBrightness})`;
      ctx.drawImage(bgCanvas, -bleed, -bleed, finalW + bleed * 2, finalH + bleed * 2);
      ctx.restore();

      // Subtle dark vignette/overlay to make the sharp foreground pop
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.fillRect(0, 0, finalW, finalH);
    }

    // 2. Compute Fitted Foreground Dimensions
    const scale = Math.min(finalW / srcW, finalH / srcH);
    const fittedW = Math.max(1, Math.round(srcW * scale));
    const fittedH = Math.max(1, Math.round(srcH * scale));

    // Alignment X
    let posX = Math.round((finalW - fittedW) / 2);
    if (paddingAlignX === 'left') posX = 0;
    if (paddingAlignX === 'right') posX = finalW - fittedW;

    // Alignment Y
    let posY = Math.round((finalH - fittedH) / 2);
    if (paddingAlignY === 'top') posY = 0;
    if (paddingAlignY === 'bottom') posY = finalH - fittedH;

    // Soft drop shadow if on blurred background
    if (addShadow && paddingBgType === 'blur' && (fittedW < finalW || fittedH < finalH)) {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
      ctx.shadowBlur = Math.round(30 * scaleMultiplier);
      ctx.shadowOffsetY = Math.round(10 * scaleMultiplier);
      ctx.fillRect(posX + 1, posY + 1, fittedW - 2, fittedH - 2);
      ctx.restore();
    }

    // Draw the sharp foreground image
    const sharpForeground = stepDownscale(image, fittedW, fittedH);
    ctx.drawImage(sharpForeground, posX, posY, fittedW, fittedH);
  }

  // ------------------------------------------------------------------------
  // POST-PROCESSING: UNSHARP MASK SHARPENING
  // ------------------------------------------------------------------------
  const sharpenStrengths = {
    none: 0,
    subtle: 0.12,
    balanced: 0.22,
    crisp: 0.35
  };

  const sharpenVal = sharpenStrengths[sharpening] || 0;
  if (sharpenVal > 0) {
    applyUnsharpMask(ctx, finalW, finalH, sharpenVal);
  }

  return canvas;
}

/**
 * Compute detailed analytics about the resize operation
 */
export function calculateFitStats(image, preset, options = {}) {
  if (!image || !preset) return null;

  const srcW = image.naturalWidth || image.width || 1;
  const srcH = image.naturalHeight || image.height || 1;
  const targetW = preset.width;
  const targetH = preset.height;
  const multiplier = options.scaleMultiplier || 1;

  const srcAspect = srcW / srcH;
  const targetAspect = targetW / targetH;
  const fitMode = options.fitMode || 'crop';

  const srcMP = ((srcW * srcH) / 1000000).toFixed(2);
  const targetMP = (((targetW * multiplier) * (targetH * multiplier)) / 1000000).toFixed(2);

  let cropLossPercent = 0;
  let paddingAddedPercent = 0;

  if (fitMode === 'crop') {
    if (srcAspect > targetAspect) {
      // Cut left and right
      const usedW = srcH * targetAspect;
      cropLossPercent = Math.round(((srcW - usedW) / srcW) * 100);
    } else if (srcAspect < targetAspect) {
      // Cut top and bottom
      const usedH = srcW / targetAspect;
      cropLossPercent = Math.round(((srcH - usedH) / srcH) * 100);
    }
  } else if (fitMode === 'pad') {
    const scale = Math.min(targetW / srcW, targetH / srcH);
    const fittedW = srcW * scale;
    const fittedH = srcH * scale;
    const totalArea = targetW * targetH;
    const usedArea = fittedW * fittedH;
    paddingAddedPercent = Math.round(((totalArea - usedArea) / totalArea) * 100);
  }

  const scaleRatio = (Math.min(targetW / srcW, targetH / srcH) * multiplier).toFixed(2);

  return {
    srcDimensions: `${srcW} × ${srcH} px`,
    srcMP: `${srcMP} MP`,
    targetDimensions: `${targetW * multiplier} × ${targetH * multiplier} px`,
    targetMP: `${targetMP} MP`,
    srcAspect: srcAspect.toFixed(2),
    targetAspect: targetAspect.toFixed(2),
    aspectRatioName: preset.aspectRatio,
    cropLossPercent,
    paddingAddedPercent,
    scaleRatio: `${scaleRatio}x`,
    isUpscaling: parseFloat(scaleRatio) > 1.05
  };
}

/**
 * Convert Canvas to Blob with specified format and quality
 */
export function exportCanvasToBlob(canvas, format = 'image/png', quality = 0.98) {
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        resolve(blob);
      },
      format,
      format === 'image/png' ? undefined : quality
    );
  });
}

/**
 * Format Conversion Engine
 * Safely converts between PNG, JPEG, and WebP.
 * Handles transparency gracefully when converting PNG with alpha to JPEG by compositing
 * on user-specified background (White, Black, Warm Linen, or Custom Hex).
 */
export async function convertImageFormat(source, options = {}) {
  const {
    targetFormat = 'image/jpeg',
    quality = 0.92,
    alphaBgColor = '#ffffff',
    unsharp = 'subtle'
  } = options;

  if (!source) return null;

  const w = source.naturalWidth || source.width;
  const h = source.naturalHeight || source.height;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // If converting to JPEG, alpha transparency is not supported: fill background first
  if (targetFormat === 'image/jpeg') {
    ctx.fillStyle = alphaBgColor || '#ffffff';
    ctx.fillRect(0, 0, w, h);
  } else {
    ctx.clearRect(0, 0, w, h);
  }

  ctx.drawImage(source, 0, 0, w, h);

  if (unsharp && unsharp !== 'none') {
    const sharpenStrengths = { subtle: 0.1, balanced: 0.2, crisp: 0.35 };
    applyUnsharpMask(ctx, w, h, sharpenStrengths[unsharp] || 0.1);
  }

  const blob = await exportCanvasToBlob(canvas, targetFormat, quality);
  const dataUrl = canvas.toDataURL(targetFormat, targetFormat === 'image/png' ? undefined : quality);

  return {
    canvas,
    blob,
    dataUrl,
    size: blob.size,
    formattedSize: formatBytes(blob.size),
    width: w,
    height: h,
    format: targetFormat
  };
}

/**
 * State-of-the-Art Adaptive Target-Size Compressor
 * Mathematically converges on target file size (e.g. 50 KB, 100 KB, 200 KB)
 * via binary search on quantization parameters and minimal stepped downscaling.
 * Retains maximum visual fidelity and razor-sharp clarity.
 */
export async function compressToTargetSize(source, options = {}) {
  const {
    mode = 'target', // 'target' | 'quality'
    targetKB = 50,
    format = 'image/jpeg',
    alphaBgColor = '#ffffff',
    maxIterations = 10,
    allowDimensionDownscale = true,
    initialQuality = 0.95
  } = options;

  if (!source) return null;

  const targetBytes = targetKB * 1024;
  const origW = Math.max(1, source.naturalWidth || source.width || 1);
  const origH = Math.max(1, source.naturalHeight || source.height || 1);
  const isLosslessPng = format === 'image/png';

  // Direct visual quality mode: encode directly at requested initialQuality without binary search
  if (mode === 'quality') {
    const canvas = document.createElement('canvas');
    canvas.width = origW;
    canvas.height = origH;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (format === 'image/jpeg') {
      ctx.fillStyle = alphaBgColor || '#ffffff';
      ctx.fillRect(0, 0, origW, origH);
    } else {
      ctx.clearRect(0, 0, origW, origH);
    }

    ctx.drawImage(source, 0, 0, origW, origH);
    applyUnsharpMask(ctx, origW, origH, 0.12);

    const q = isLosslessPng ? undefined : Math.max(0.1, Math.min(1.0, initialQuality));
    const blob = await exportCanvasToBlob(canvas, format, q);
    if (!blob) return null;

    return {
      canvas,
      blob,
      dataUrl: canvas.toDataURL(format, q),
      size: blob.size,
      formattedSize: formatBytes(blob.size),
      quality: isLosslessPng ? 1.0 : parseFloat(q.toFixed(2)),
      scale: 1.0,
      width: origW,
      height: origH,
      format,
      targetKB,
      isUnderTarget: true
    };
  }

  let currentScale = 1.0;
  let bestBlob = null;
  let bestDataUrl = null;
  let bestQuality = initialQuality;
  let bestCanvas = null;

  // Track smallest overall result as fallback if target cannot be met
  let smallestBlob = null;
  let smallestCanvas = null;
  let smallestQuality = 0.15;
  let smallestScale = 1.0;

  // Outer loop: step downscale resolution when lowest quality still exceeds target
  for (let scaleAttempt = 0; scaleAttempt < 12; scaleAttempt++) {
    const testW = Math.max(32, Math.round(origW * currentScale));
    const testH = Math.max(32, Math.round(origH * currentScale));

    const canvas = document.createElement('canvas');
    canvas.width = testW;
    canvas.height = testH;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (format === 'image/jpeg') {
      ctx.fillStyle = alphaBgColor || '#ffffff';
      ctx.fillRect(0, 0, testW, testH);
    } else {
      ctx.clearRect(0, 0, testW, testH);
    }

    const downscaled = stepDownscale(source, testW, testH);
    ctx.drawImage(downscaled, 0, 0, testW, testH);

    // Apply micro-contrast recovery to maintain crispness at smaller dimensions
    applyUnsharpMask(ctx, testW, testH, 0.15);

    if (isLosslessPng) {
      // PNG is lossless and ignores the quality parameter; test once per scale
      const blob = await exportCanvasToBlob(canvas, format);
      if (blob && (!smallestBlob || blob.size < smallestBlob.size)) {
        smallestBlob = blob;
        smallestCanvas = canvas;
        smallestQuality = 1.0;
        smallestScale = currentScale;
      }
      if (blob && blob.size <= targetBytes) {
        bestBlob = blob;
        bestQuality = 1.0;
        bestCanvas = canvas;
        bestDataUrl = canvas.toDataURL(format);
        break;
      }
    } else {
      // Binary search over compression quality [0.15, 0.99]
      let lowQ = 0.15;
      let highQ = 0.99;
      let localBestBlob = null;
      let localBestQ = lowQ;

      for (let iter = 0; iter < maxIterations; iter++) {
        const midQ = (lowQ + highQ) / 2;
        const blob = await exportCanvasToBlob(canvas, format, midQ);
        if (!blob) break;

        if (!smallestBlob || blob.size < smallestBlob.size) {
          smallestBlob = blob;
          smallestCanvas = canvas;
          smallestQuality = midQ;
          smallestScale = currentScale;
        }

        if (blob.size <= targetBytes) {
          localBestBlob = blob;
          localBestQ = midQ;
          lowQ = midQ;
        } else {
          highQ = midQ;
        }

        if (Math.abs(highQ - lowQ) < 0.02) break;
      }

      if (localBestBlob && localBestBlob.size <= targetBytes) {
        bestBlob = localBestBlob;
        bestQuality = localBestQ;
        bestCanvas = canvas;
        bestDataUrl = canvas.toDataURL(format, localBestQ);
        break;
      }
    }

    if (!allowDimensionDownscale || (testW <= 32 && testH <= 32)) {
      if (smallestBlob) {
        bestBlob = smallestBlob;
        bestCanvas = smallestCanvas;
        bestQuality = smallestQuality;
        currentScale = smallestScale;
        bestDataUrl = smallestCanvas.toDataURL(format, isLosslessPng ? undefined : smallestQuality);
      }
      break;
    }

    // Step downscale dimension by 18% and retry
    currentScale *= 0.82;
  }

  // Fallback to smallest candidate observed if target still not reached
  if (!bestBlob && smallestBlob) {
    bestBlob = smallestBlob;
    bestCanvas = smallestCanvas;
    bestQuality = smallestQuality;
    currentScale = smallestScale;
    bestDataUrl = smallestCanvas.toDataURL(format, isLosslessPng ? undefined : smallestQuality);
  }

  if (!bestBlob) return null;

  return {
    canvas: bestCanvas,
    blob: bestBlob,
    dataUrl: bestDataUrl,
    size: bestBlob.size,
    formattedSize: formatBytes(bestBlob.size),
    quality: isLosslessPng ? 1.0 : parseFloat(bestQuality.toFixed(2)),
    scale: parseFloat(currentScale.toFixed(2)),
    width: bestCanvas.width,
    height: bestCanvas.height,
    format,
    targetKB,
    isUnderTarget: bestBlob.size <= targetBytes
  };
}

/**
 * Direct Pixel Resizing Engine with Aspect Ratio Enforcement & Unit Conversions
 */
export function directPixelResize(source, options = {}) {
  const {
    width = 1920,
    height = 1080,
    fitMode = 'crop', // 'crop' | 'pad' | 'stretch'
    paddingBgColor = '#ffffff',
    sharpening = 'subtle'
  } = options;

  if (!source) return null;

  return renderProcessedCanvas(source, {
    targetWidth: width,
    targetHeight: height,
    scaleMultiplier: 1,
    fitMode,
    paddingBgType: 'solid',
    paddingBgColor,
    sharpening
  });
}

/**
 * Format bytes into human readable format (KB, MB)
 */
export function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Sample average border colors from top, bottom, left, right, and dominant
 * to allow seamless background padding matching the image itself.
 */
export function sampleImageEdgeColors(image) {
  if (!image) return null;

  try {
    const canvas = document.createElement('canvas');
    const w = 64;
    const h = 64;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(image, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;

    const toHex = (r, g, b) => {
      const hx = (v) => Math.round(v).toString(16).padStart(2, '0');
      return `#${hx(r)}${hx(g)}${hx(b)}`;
    };

    const averagePixels = (coords) => {
      let r = 0, g = 0, b = 0;
      coords.forEach(([x, y]) => {
        const idx = (y * w + x) * 4;
        r += data[idx];
        g += data[idx + 1];
        b += data[idx + 2];
      });
      const count = coords.length || 1;
      return toHex(r / count, g / count, b / count);
    };

    const topCoords = [];
    const bottomCoords = [];
    const leftCoords = [];
    const rightCoords = [];
    const allCoords = [];

    for (let x = 0; x < w; x++) {
      topCoords.push([x, 0], [x, 1]);
      bottomCoords.push([x, h - 1], [x, h - 2]);
    }
    for (let y = 0; y < h; y++) {
      leftCoords.push([0, y], [1, y]);
      rightCoords.push([w - 1, y], [w - 2, y]);
    }
    for (let y = 0; y < h; y += 4) {
      for (let x = 0; x < w; x += 4) {
        allCoords.push([x, y]);
      }
    }

    return {
      top: averagePixels(topCoords),
      bottom: averagePixels(bottomCoords),
      left: averagePixels(leftCoords),
      right: averagePixels(rightCoords),
      dominant: averagePixels(allCoords)
    };
  } catch (err) {
    console.warn('Unable to sample image edge colors:', err);
    return null;
  }
}


