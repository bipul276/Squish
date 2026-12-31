import React, { useState, useEffect, useRef } from 'react';
import { 
  SlidersHorizontal, 
  Lock, 
  Unlock, 
  ArrowLeftRight, 
  Download, 
  Printer,
  ChevronDown
} from 'lucide-react';
import { renderProcessedCanvas, exportCanvasToBlob, formatBytes } from '../utils/imageResizer';

const DPI_OPTIONS = [
  { dpi: 72, label: '72 DPI (Web Screen)' },
  { dpi: 150, label: '150 DPI (Draft Print)' },
  { dpi: 300, label: '300 DPI (Pro Print / Passports)' },
  { dpi: 600, label: '600 DPI (Archival & Ultra HD)' }
];

export default function PixelResizer({
  sourceImage,
  imageMeta,
  onApplyToStudio,
  onOpenPrintSheet
}) {
  const origW = sourceImage?.naturalWidth || sourceImage?.width || 1920;
  const origH = sourceImage?.naturalHeight || sourceImage?.height || 1080;

  // Measurement unit: 'px' | 'mm' | 'cm' | 'in' | 'percent'
  const [unit, setUnit] = useState('px');
  const [dpi, setDpi] = useState(300);

  // Pixel dimensions (canonical source of truth)
  const [pixelW, setPixelW] = useState(origW);
  const [pixelH, setPixelH] = useState(origH);
  const [aspectLocked, setAspectLocked] = useState(true);
  const [aspectRatio, setAspectRatio] = useState(origW / origH);

  // Progressive disclosure toggle for casual vs power users
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Quality & Sharpening
  const [sharpening, setSharpening] = useState('subtle');
  const [exportFormat, setExportFormat] = useState('image/png');
  const [quality, setQuality] = useState(0.95);

  // Preview canvas & rendering
  const previewCanvasRef = useRef(null);
  const [isRendering, setIsRendering] = useState(false);
  const [previewBlob, setPreviewBlob] = useState(null);

  // Sync when source image changes
  useEffect(() => {
    if (sourceImage) {
      const w = sourceImage.naturalWidth || sourceImage.width;
      const h = sourceImage.naturalHeight || sourceImage.height;
      setPixelW(w);
      setPixelH(h);
      setAspectRatio(w / h);
    }
  }, [sourceImage]);

  // Convert pixels to current unit display
  const getDisplayValue = (pixels, isWidth = true) => {
    if (unit === 'px') return String(pixels);
    if (unit === 'in') return (pixels / dpi).toFixed(2);
    if (unit === 'mm') return ((pixels / dpi) * 25.4).toFixed(1);
    if (unit === 'cm') return ((pixels / dpi) * 2.54).toFixed(2);
    if (unit === 'percent') return String(Math.round((pixels / (isWidth ? origW : origH)) * 100));
    return String(pixels);
  };

  const [widthDraft, setWidthDraft] = useState(() => String(origW));
  const [heightDraft, setHeightDraft] = useState(() => String(origH));

  useEffect(() => {
    setWidthDraft(getDisplayValue(pixelW, true));
    setHeightDraft(getDisplayValue(pixelH, false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pixelW, pixelH, unit, dpi, origW, origH]);

  // Convert input value in current unit to pixels
  const parseInputToPixels = (val, isWidth = true) => {
    const num = parseFloat(val);
    if (!Number.isFinite(num) || num <= 0) return null;
    if (unit === 'px') return Math.max(1, Math.round(num));
    if (unit === 'in') return Math.max(1, Math.round(num * dpi));
    if (unit === 'mm') return Math.max(1, Math.round((num / 25.4) * dpi));
    if (unit === 'cm') return Math.max(1, Math.round((num / 2.54) * dpi));
    if (unit === 'percent') {
      const base = isWidth ? origW : origH;
      return Math.max(1, Math.round((base * num) / 100));
    }
    return Math.max(1, Math.round(num));
  };

  // Handle Width change
  const handleWidthChange = (raw) => {
    setWidthDraft(raw);
    const newW = parseInputToPixels(raw, true);
    if (!newW) return;
    setPixelW(newW);
    if (aspectLocked && aspectRatio > 0) {
      const nextH = Math.max(1, Math.round(newW / aspectRatio));
      setPixelH(nextH);
    }
  };

  // Handle Height change
  const handleHeightChange = (raw) => {
    setHeightDraft(raw);
    const newH = parseInputToPixels(raw, false);
    if (!newH) return;
    setPixelH(newH);
    if (aspectLocked && aspectRatio > 0) {
      const nextW = Math.max(1, Math.round(newH * aspectRatio));
      setPixelW(nextW);
    }
  };

  // Swap orientation
  const handleSwap = () => {
    const tempW = pixelW;
    setPixelW(pixelH);
    setPixelH(tempW);
    setAspectRatio(pixelH / tempW);
  };

  // Quick Ratio Lock
  const applyRatio = (rW, rH) => {
    const newRatio = rW / rH;
    setAspectRatio(newRatio);
    setPixelH(Math.max(1, Math.round(pixelW / newRatio)));
  };

  // Quick Preset Dimensions (including Passports & IDs)
  const applyQuickPreset = (w, h, presetDpi = 300) => {
    setDpi(presetDpi);
    setPixelW(w);
    setPixelH(h);
    setAspectRatio(w / h);
  };

  // Render preview canvas
  useEffect(() => {
    if (!sourceImage || !previewCanvasRef.current) return;

    setIsRendering(true);
    const timer = setTimeout(async () => {
      const rendered = renderProcessedCanvas(sourceImage, {
        targetWidth: pixelW,
        targetHeight: pixelH,
        scaleMultiplier: 1,
        fitMode: 'crop',
        sharpening
      });

      if (rendered && previewCanvasRef.current) {
        const canvas = previewCanvasRef.current;
        canvas.width = rendered.width;
        canvas.height = rendered.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(rendered, 0, 0);

        const blob = await exportCanvasToBlob(rendered, exportFormat, quality);
        setPreviewBlob(blob);
      }
      setIsRendering(false);
    }, 40);

    return () => clearTimeout(timer);
  }, [sourceImage, pixelW, pixelH, sharpening, exportFormat, quality]);

  const handleDownload = async () => {
    if (!sourceImage) return;

    const rendered = renderProcessedCanvas(sourceImage, {
      targetWidth: pixelW,
      targetHeight: pixelH,
      scaleMultiplier: 1,
      fitMode: 'crop',
      sharpening
    });

    const blob = await exportCanvasToBlob(rendered, exportFormat, quality);
    if (!blob) return;
    const ext = exportFormat === 'image/png' ? 'png' : exportFormat === 'image/webp' ? 'webp' : 'jpg';
    const baseName = (imageMeta?.name || 'resized').replace(/\.[^/.]+$/, '');
    const filename = `${baseName}_${pixelW}x${pixelH}_${dpi}dpi.${ext}`;

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const scaleFactor = (pixelW / origW).toFixed(2);
  const isUpscaling = parseFloat(scaleFactor) > 1.05;
  const newMP = ((pixelW * pixelH) / 1000000).toFixed(2);
  const origMP = ((origW * origH) / 1000000).toFixed(2);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* LEFT: Controls Panel with Breathable Vertical Spacing */}
      <div className="lg:col-span-5 flex flex-col gap-5">
        
        {/* Main Precision Dimension Card */}
        <div className="bg-white border border-stone-300 rounded-none p-6 space-y-6 shadow-2xs">
          
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-stone-200">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 border border-stone-900 flex items-center justify-center text-stone-900">
                <SlidersHorizontal className="w-3.5 h-3.5" />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900">
                Pixel & Physical Resizer
              </h3>
            </div>
            <span className="text-[11px] text-stone-500 font-mono font-semibold">
              {(pixelW / pixelH).toFixed(2)}:1
            </span>
          </div>

          {/* Section 1: Unit Switcher */}
          <div className="space-y-2">
            <label className="block text-[10px] text-stone-500 uppercase tracking-wider font-semibold">
              Measurement Unit
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {[
                { id: 'px', label: 'Pixels' },
                { id: 'mm', label: 'MM' },
                { id: 'cm', label: 'CM' },
                { id: 'in', label: 'Inches' },
                { id: 'percent', label: '%' }
              ].map(u => (
                <button
                  key={u.id}
                  onClick={() => setUnit(u.id)}
                  className={`py-1.5 text-center text-xs border transition rounded-none uppercase text-[10px] font-semibold ${
                    unit === u.id
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-white border-stone-300 text-stone-700 hover:border-stone-500'
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>
          </div>

          {/* Section 2: Width and Height Inputs with High Contrast Borders */}
          <div className="space-y-2 pt-1 border-t border-stone-100">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-[10px] text-stone-600 uppercase tracking-wider font-bold">
                    Width ({unit})
                  </label>
                  {unit !== 'px' && (
                    <span className="text-[10px] text-stone-500 font-mono">{pixelW} px</span>
                  )}
                </div>
                <input
                  type="number"
                  value={widthDraft}
                  onChange={(e) => handleWidthChange(e.target.value)}
                  onBlur={() => setWidthDraft(getDisplayValue(pixelW, true))}
                  min="0.01"
                  step={unit === 'px' || unit === 'percent' ? '1' : '0.1'}
                  className="w-full bg-white border border-stone-400 focus:border-stone-900 rounded-none px-3.5 py-2.5 text-xs text-stone-900 font-mono font-bold focus:outline-hidden focus:ring-1 focus:ring-stone-900 shadow-2xs"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-[10px] text-stone-600 uppercase tracking-wider font-bold">
                    Height ({unit})
                  </label>
                  {unit !== 'px' && (
                    <span className="text-[10px] text-stone-500 font-mono">{pixelH} px</span>
                  )}
                </div>
                <input
                  type="number"
                  value={heightDraft}
                  onChange={(e) => handleHeightChange(e.target.value)}
                  onBlur={() => setHeightDraft(getDisplayValue(pixelH, false))}
                  min="0.01"
                  step={unit === 'px' || unit === 'percent' ? '1' : '0.1'}
                  className="w-full bg-white border border-stone-400 focus:border-stone-900 rounded-none px-3.5 py-2.5 text-xs text-stone-900 font-mono font-bold focus:outline-hidden focus:ring-1 focus:ring-stone-900 shadow-2xs"
                />
              </div>
            </div>

            {/* Aspect Ratio Lock & Orientation Controls */}
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setAspectLocked(!aspectLocked);
                    setAspectRatio(pixelW / pixelH);
                  }}
                  className={`px-2.5 py-1.5 border text-xs flex items-center gap-1.5 transition rounded-none ${
                    aspectLocked
                      ? 'bg-stone-900 text-white border-stone-900 font-medium'
                      : 'bg-white text-stone-700 border-stone-400 hover:text-stone-900 hover:border-stone-900'
                  }`}
                  title={aspectLocked ? 'Aspect Ratio Locked' : 'Aspect Ratio Free'}
                >
                  {aspectLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  <span className="text-[10px] uppercase font-semibold">Aspect Lock</span>
                </button>

                <button
                  onClick={handleSwap}
                  className="px-2.5 py-1.5 bg-white hover:bg-stone-100 text-stone-700 border border-stone-400 rounded-none text-xs flex items-center gap-1.5 transition"
                  title="Swap Width & Height"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  <span className="text-[10px] uppercase font-semibold">Swap</span>
                </button>
              </div>

              <div className="flex items-center gap-1">
                {[
                  { label: '1:1', w: 1, h: 1 },
                  { label: '4:5', w: 4, h: 5 },
                  { label: '16:9', w: 16, h: 9 },
                  { label: '35:45', w: 35, h: 45 }
                ].map(r => (
                  <button
                    key={r.label}
                    onClick={() => applyRatio(r.w, r.h)}
                    className="px-2 py-1 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-none border border-stone-300 text-[10px] font-mono transition"
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 3: Quick Small Sizes & Document Presets */}
          <div className="space-y-2 pt-2 border-t border-stone-100">
            <div className="flex items-center justify-between">
              <label className="block text-[10px] text-stone-500 uppercase tracking-wider font-semibold">
                Passport & Small Document Presets
              </label>
              {onOpenPrintSheet && (
                <button
                  type="button"
                  onClick={() => onOpenPrintSheet({ width: pixelW, height: pixelH, dpi })}
                  className="text-[10px] font-bold text-[#9b4d2b] hover:text-[#833f22] flex items-center gap-1 transition uppercase"
                  title="Layout this size on 4x6 or A4 sheet and export to PDF"
                >
                  <Printer className="w-3 h-3" />
                  <span>Print Multi-Copy Sheet →</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Postcard (4×6")', w: 1200, h: 1800, dpi: 300, sub: '4×6 in' },
                { label: 'Photo Print (5×7")', w: 1500, h: 2100, dpi: 300, sub: '5×7 in' },
                { label: 'US Passport (2×2")', w: 600, h: 600, dpi: 300, sub: '51×51 mm' },
                { label: 'EU/UK Passport (35×45mm)', w: 413, h: 531, dpi: 300, sub: '35×45 mm' },
                { label: 'India Passport (35×35mm)', w: 413, h: 413, dpi: 300, sub: '35×35 mm' },
                { label: 'Gov Portal Photo (<50KB)', w: 413, h: 531, dpi: 300, sub: '35×45 mm' }
              ].map(p => (
                <button
                  key={p.label}
                  onClick={() => applyQuickPreset(p.w, p.h, p.dpi)}
                  className="p-2.5 border border-stone-300 hover:border-stone-900 bg-stone-50/50 hover:bg-white text-left transition rounded-none group"
                >
                  <div className="text-[11px] font-bold text-stone-900 group-hover:text-black">
                    {p.label}
                  </div>
                  <div className="text-[9px] text-stone-500 font-mono mt-0.5">
                    {p.w}×{p.h} px • {p.sub}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* PROGRESSIVE DISCLOSURE: Advanced Print, Filter & Format Settings */}
          <div className="pt-2 border-t border-stone-200">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full flex items-center justify-between py-2 text-xs font-semibold text-stone-700 hover:text-stone-900 transition select-none"
            >
              <span className="flex items-center gap-1.5 uppercase text-[10px] tracking-wider font-bold">
                <SlidersHorizontal className="w-3.5 h-3.5 text-stone-600" />
                Advanced Print & Filter Options
              </span>
              <span className="flex items-center gap-1 text-[10px] font-mono text-stone-500">
                {showAdvanced ? 'Hide' : 'Show'}
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
              </span>
            </button>

            {showAdvanced && (
              <div className="pt-4 space-y-5 animate-in fade-in duration-100">
                
                {/* Print DPI & Physical Resolution */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-stone-800">
                    <span className="font-semibold uppercase tracking-wider flex items-center gap-1.5">
                      <Printer className="w-3.5 h-3.5 text-stone-600" />
                      Print DPI Resolution
                    </span>
                    <span className="font-mono text-stone-900 font-bold">{dpi} DPI</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {DPI_OPTIONS.map(d => (
                      <button
                        key={d.dpi}
                        onClick={() => setDpi(d.dpi)}
                        className={`p-2 border text-left text-xs transition rounded-none ${
                          dpi === d.dpi
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900'
                        }`}
                      >
                        <div className="font-bold text-xs">{d.dpi} DPI</div>
                        <div className={`text-[9px] ${dpi === d.dpi ? 'text-stone-300' : 'text-stone-500'}`}>
                          {d.label.split('(')[1].replace(')', '')}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Micro-Contrast Sharpening Filter */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-[11px] font-semibold text-stone-900 uppercase tracking-wider">
                      Edge Crispness (Unsharp Mask)
                    </label>
                    <span className="text-[10px] text-stone-500 font-mono capitalize">{sharpening}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {['none', 'subtle', 'balanced', 'crisp'].map(lvl => (
                      <button
                        key={lvl}
                        onClick={() => setSharpening(lvl)}
                        className={`py-1.5 text-center text-xs border transition rounded-none uppercase text-[10px] font-semibold ${
                          sharpening === lvl
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-white border-stone-300 text-stone-600 hover:border-stone-900'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Export Format */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-[11px] font-semibold text-stone-900 uppercase tracking-wider">
                      Export Format
                    </label>
                    <span className="text-[10px] text-stone-500 font-mono uppercase">{exportFormat.split('/')[1]}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'image/png', label: 'PNG Lossless' },
                      { id: 'image/jpeg', label: 'JPEG Standard' },
                      { id: 'image/webp', label: 'WebP Next-Gen' }
                    ].map(f => (
                      <button
                        key={f.id}
                        onClick={() => setExportFormat(f.id)}
                        className={`py-2 text-center text-xs border transition rounded-none text-[10px] font-medium ${
                          exportFormat === f.id
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-white border-stone-300 text-stone-600 hover:border-stone-900'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  {exportFormat !== 'image/png' && (
                    <div className="pt-2 space-y-1">
                      <div className="flex justify-between text-[10px] text-stone-600 font-mono">
                        <span>Compression Quality</span>
                        <span className="font-bold text-stone-900">{Math.round(quality * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.30"
                        max="1.00"
                        step="0.01"
                        value={quality}
                        onChange={(e) => setQuality(parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-stone-200 rounded-none appearance-none cursor-pointer border border-stone-300"
                      />
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>

        </div>

        {/* Analytical Resizing Stats */}
        <div className="bg-white border border-stone-300 rounded-none p-5 text-xs text-stone-700 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-stone-200">
            <span className="font-bold text-[11px] uppercase tracking-wider text-stone-900">
              Dimension Transformation
            </span>
            <span className="font-mono text-[11px] font-bold text-stone-900">
              {scaleFactor}x Scale
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-[11px] font-mono">
            <div>
              <span className="text-stone-400 block text-[10px] font-bold">ORIGINAL</span>
              <span className="font-bold text-stone-900">{origW} × {origH} px</span>
              <span className="text-stone-500 block text-[10px]">{origMP} MP</span>
            </div>
            <div>
              <span className="text-stone-400 block text-[10px] font-bold">TARGET RESIZED</span>
              <span className="font-bold text-stone-900">{pixelW} × {pixelH} px</span>
              <span className="text-stone-500 block text-[10px]">{newMP} MP</span>
            </div>
          </div>

          {isUpscaling && (
            <div className="mt-2 p-2 bg-stone-100 border border-stone-300 text-stone-800 text-[10px] leading-tight">
              <strong>Notice:</strong> Target dimension exceeds original resolution ({scaleFactor}x). Multi-pass bicubic interpolation active to maintain smooth edges.
            </div>
          )}
        </div>

      </div>

      {/* RIGHT: Live Canvas Preview Stage */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        
        <div className="bg-white border border-stone-300 rounded-none p-6 flex flex-col flex-1 justify-between shadow-2xs">
          
          {/* Top Bar */}
          <div className="flex items-center justify-between pb-3 border-b border-stone-200 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-stone-900 uppercase tracking-wider text-[11px]">
                Pixel-Perfect Canvas
              </span>
            </div>

            <div className="flex items-center gap-3 font-mono text-[11px]">
              <span className="text-stone-500">
                Resolution: <strong className="text-stone-900 font-bold">{pixelW} × {pixelH} px</strong>
              </span>
              {previewBlob && (
                <span className="text-stone-500">
                  Est. Size: <strong className="text-stone-900 font-bold">{formatBytes(previewBlob.size)}</strong>
                </span>
              )}
            </div>
          </div>

          {/* Canvas Display */}
          <div className="flex-1 flex items-center justify-center p-6 bg-[#f4f2ec] border border-stone-200 min-h-[420px] my-4 relative overflow-hidden">
            <div 
              className="max-h-[380px] max-w-full relative shadow-lg border border-stone-300 flex items-center justify-center"
              style={{
                aspectRatio: `${pixelW} / ${pixelH}`
              }}
            >
              <canvas ref={previewCanvasRef} className="w-full h-full object-contain block" />
            </div>

            {isRendering && (
              <div className="absolute top-4 right-4 bg-white border border-stone-300 px-3 py-1 text-[10px] font-mono text-stone-800 flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-stone-900 animate-pulse" />
                RENDERING...
              </div>
            )}
          </div>

          {/* Bottom Actions with Distinct CTA Accent */}
          <div className="pt-4 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-[11px] text-stone-500 font-mono">
              Print Size: {((pixelW / dpi) * 25.4).toFixed(1)} × {((pixelH / dpi) * 25.4).toFixed(1)} mm @ {dpi} DPI
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              {onOpenPrintSheet && (
                <button
                  type="button"
                  onClick={() => onOpenPrintSheet({ width: pixelW, height: pixelH, dpi })}
                  className="px-3.5 py-2 border border-stone-400 hover:border-stone-900 bg-white hover:bg-stone-50 text-stone-800 text-xs font-semibold tracking-wider uppercase transition rounded-none flex items-center gap-1.5"
                  title="Create print sheet for 4x6 or A4 photo paper"
                >
                  <Printer className="w-3.5 h-3.5 text-stone-600" />
                  <span className="hidden sm:inline">Print Sheet</span>
                </button>
              )}

              {onApplyToStudio && (
                <button
                  onClick={() => onApplyToStudio({ width: pixelW, height: pixelH })}
                  className="flex-1 sm:flex-initial px-4 py-2 border border-stone-400 hover:border-stone-900 bg-white hover:bg-stone-50 text-stone-900 text-xs font-semibold tracking-wider uppercase transition rounded-none"
                  title="Load into Studio Canvas for mockup viewing"
                >
                  Apply to Studio
                </button>
              )}

              {/* Primary Action CTA in Warm Terracotta Accent */}
              <button
                onClick={handleDownload}
                disabled={isRendering}
                className="flex-1 sm:flex-initial px-6 py-2 bg-[#9b4d2b] hover:bg-[#833f22] text-white text-xs font-semibold tracking-wider uppercase transition flex items-center justify-center gap-2 disabled:opacity-50 rounded-none shadow-xs border border-transparent"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Resized</span>
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
