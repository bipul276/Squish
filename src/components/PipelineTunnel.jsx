import React, { useState, useEffect } from 'react';
import { 
  GitCommit, 
  Download, 
  ArrowRight
} from 'lucide-react';
import { 
  renderProcessedCanvas, 
  compressToTargetSize, 
  convertImageFormat, 
  exportCanvasToBlob, 
  formatBytes 
} from '../utils/imageResizer';
import ColorWheelPicker from './ColorWheelPicker';

export default function PipelineTunnel({
  sourceImage,
  imageMeta,
  _onSelectPreset
}) {
  // STAGE ENABLERS (User can toggle individual stages of the tunnel)
  const [stage1Enabled, setStage1Enabled] = useState(true); // Framing & Fit Mode
  const [stage2Enabled, setStage2Enabled] = useState(true); // Exact Dimension & DPI
  const [stage3Enabled, setStage3Enabled] = useState(true); // Format Conversion
  const [stage4Enabled, setStage4Enabled] = useState(true); // Size Reduction

  // STAGE 1: Framing & Mode State
  const [fitMode, setFitMode] = useState('pad'); // 'pad' | 'crop'
  const [paddingBgColor, setPaddingBgColor] = useState('#ffffff');
  const [showColorPicker, setShowColorPicker] = useState(false);

  // STAGE 2: Resolution & DPI State
  const [activeWidth, setActiveWidth] = useState(413);
  const [activeHeight, setActiveHeight] = useState(531);
  const [widthDraft, setWidthDraft] = useState('413');
  const [heightDraft, setHeightDraft] = useState('531');
  const [_dpi, setDpi] = useState(300);

  // STAGE 3: Format State
  const [format, setFormat] = useState('image/jpeg'); // 'image/jpeg' | 'image/png' | 'image/webp'
  const [quality] = useState(0.92);

  // STAGE 4: Size Reduction State
  const [targetKB, setTargetKB] = useState(50);
  const [targetKBDraft, setTargetKBDraft] = useState('50');
  const [allowDownscale, setAllowDownscale] = useState(true);

  // Output State
  const [tunnelResult, setTunnelResult] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Determine the actual output format for Stage 3/4 combination
  const effectiveFormat = stage3Enabled
    ? format
    : stage4Enabled
      ? (imageMeta?.mimeType === 'image/webp' ? 'image/webp' : 'image/jpeg')
      : 'image/png';

  // Run full tunnel workflow reactively
  useEffect(() => {
    if (!sourceImage) return;

    let isMounted = true;
    setIsProcessing(true);

    const timer = setTimeout(async () => {
      try {
        // Stage 1 & 2: Render base canvas with framing and resolution
        const targetW = stage2Enabled ? activeWidth : (sourceImage.naturalWidth || sourceImage.width);
        const targetH = stage2Enabled ? activeHeight : (sourceImage.naturalHeight || sourceImage.height);
        const activeFit = stage1Enabled ? fitMode : 'pad';

        const stage1Canvas = renderProcessedCanvas(sourceImage, {
          targetWidth: targetW,
          targetHeight: targetH,
          scaleMultiplier: 1,
          fitMode: activeFit,
          paddingBgType: 'solid',
          paddingBgColor: paddingBgColor,
          sharpening: 'subtle'
        });

        if (!stage1Canvas) {
          if (isMounted) setIsProcessing(false);
          return;
        }

        let finalBlob = null;
        let finalDataUrl = null;
        let finalSize = 0;
        let finalW = stage1Canvas.width;
        let finalH = stage1Canvas.height;

        // Stage 4 (Size Reduction) takes precedence if enabled
        if (stage4Enabled) {
          const compressRes = await compressToTargetSize(stage1Canvas, {
            mode: 'target',
            targetKB,
            format: effectiveFormat,
            alphaBgColor: paddingBgColor,
            allowDimensionDownscale: allowDownscale
          });

          if (compressRes) {
            finalBlob = compressRes.blob;
            finalDataUrl = compressRes.dataUrl;
            finalSize = compressRes.size;
            finalW = compressRes.width;
            finalH = compressRes.height;
          }
        } else if (stage3Enabled) {
          // Format conversion only
          const convertRes = await convertImageFormat(stage1Canvas, {
            targetFormat: effectiveFormat,
            quality,
            alphaBgColor: paddingBgColor
          });

          if (convertRes) {
            finalBlob = convertRes.blob;
            finalDataUrl = convertRes.dataUrl;
            finalSize = convertRes.size;
          }
        } else {
          // Direct canvas output
          finalBlob = await exportCanvasToBlob(stage1Canvas, effectiveFormat);
          finalDataUrl = stage1Canvas.toDataURL(effectiveFormat);
          finalSize = finalBlob?.size || 0;
        }

        if (isMounted) {
          setTunnelResult({
            blob: finalBlob,
            dataUrl: finalDataUrl,
            size: finalSize,
            formattedSize: formatBytes(finalSize),
            width: finalW,
            height: finalH,
            targetKB,
            format: effectiveFormat
          });
          setIsProcessing(false);
        }

      } catch (err) {
        console.error('Tunnel pipeline execution failed:', err);
        if (isMounted) setIsProcessing(false);
      }
    }, 80);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [
    sourceImage,
    stage1Enabled,
    stage2Enabled,
    stage3Enabled,
    stage4Enabled,
    fitMode,
    paddingBgColor,
    activeWidth,
    activeHeight,
    effectiveFormat,
    quality,
    targetKB,
    allowDownscale
  ]);

  const handleDownload = () => {
    if (!tunnelResult?.blob) return;

    const outFormat = tunnelResult.format || effectiveFormat;
    const ext = outFormat === 'image/jpeg' ? 'jpg' : outFormat === 'image/webp' ? 'webp' : 'png';
    const baseName = (imageMeta?.name || 'tunnel_processed').replace(/\.[^/.]+$/, '');
    const outW = tunnelResult.width || activeWidth;
    const outH = tunnelResult.height || activeHeight;
    const filename = `${baseName}_tunnel_${outW}x${outH}_${tunnelResult.formattedSize.replace(/\s+/g, '')}.${ext}`;

    const url = URL.createObjectURL(tunnelResult.blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const origW = sourceImage?.naturalWidth || sourceImage?.width || 1920;
  const origH = sourceImage?.naturalHeight || sourceImage?.height || 1080;
  const origBytes = imageMeta?.fileSizeBytes || origW * origH * 1.2;

  return (
    <div className="space-y-5">
      
      {/* Tunnel Flow Diagram Banner */}
      <div className="bg-white border border-stone-300 rounded-none p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 border border-stone-900 flex items-center justify-center text-stone-900">
              <GitCommit className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900">
              Unified Resize & Reduction Tunnel
            </h3>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Complete multi-stage pipeline: Frame ➔ Resize by Pixel / DPI ➔ Convert Format ➔ Reduce Target Size.
          </p>
        </div>

        {/* Pipeline Stage Indicators */}
        <div className="flex items-center gap-1 text-[11px] font-mono">
          <span className={`px-2 py-1 border ${stage1Enabled ? 'bg-stone-900 text-white border-stone-900' : 'bg-stone-100 text-stone-400 border-stone-200'}`}>
            1. FRAME
          </span>
          <ArrowRight className="w-3 h-3 text-stone-400" />
          <span className={`px-2 py-1 border ${stage2Enabled ? 'bg-stone-900 text-white border-stone-900' : 'bg-stone-100 text-stone-400 border-stone-200'}`}>
            2. RESIZE
          </span>
          <ArrowRight className="w-3 h-3 text-stone-400" />
          <span className={`px-2 py-1 border ${stage3Enabled ? 'bg-stone-900 text-white border-stone-900' : 'bg-stone-100 text-stone-400 border-stone-200'}`}>
            3. CONVERT
          </span>
          <ArrowRight className="w-3 h-3 text-stone-400" />
          <span className={`px-2 py-1 border ${stage4Enabled ? 'bg-stone-900 text-white border-stone-900' : 'bg-stone-100 text-stone-400 border-stone-200'}`}>
            4. REDUCE
          </span>
        </div>
      </div>

      {/* Main Workspace: Left Stages Config + Right Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT: Pipeline Stages Configuration */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          
          {/* STAGE 1: Framing & Mode */}
          <div className="bg-white border border-stone-300 rounded-none p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={stage1Enabled}
                  onChange={(e) => setStage1Enabled(e.target.checked)}
                  className="w-4 h-4 accent-stone-900 rounded-none border-stone-400"
                />
                <span className="text-xs font-bold uppercase tracking-wider text-stone-900">
                  Stage 1: Framing & Padding Mode
                </span>
              </label>
              <span className={`text-[10px] font-mono px-2 py-0.5 font-bold uppercase ${
                stage1Enabled ? 'bg-stone-100 text-stone-900 border border-stone-300' : 'text-stone-400'
              }`}>
                {stage1Enabled ? 'ACTIVE' : 'BYPASSED'}
              </span>
            </div>

            {stage1Enabled && (
              <div className="space-y-3.5 pt-1">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setFitMode('pad')}
                    className={`py-2 px-3 border text-left transition rounded-none ${
                      fitMode === 'pad'
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900'
                    }`}
                  >
                    <div className="text-xs font-bold uppercase">Padding (Fit)</div>
                    <div className={`text-[9px] mt-0.5 ${fitMode === 'pad' ? 'text-stone-300' : 'text-stone-400'}`}>
                      100% photo preservation
                    </div>
                  </button>

                  <button
                    onClick={() => setFitMode('crop')}
                    className={`py-2 px-3 border text-left transition rounded-none ${
                      fitMode === 'crop'
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900'
                    }`}
                  >
                    <div className="text-xs font-bold uppercase">Smart Crop (Fill)</div>
                    <div className={`text-[9px] mt-0.5 ${fitMode === 'crop' ? 'text-stone-300' : 'text-stone-400'}`}>
                      Zero borders, focal cover
                    </div>
                  </button>
                </div>

                {fitMode === 'pad' && (
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-stone-600 font-medium">Border Background:</span>
                    <div className="flex items-center gap-1.5">
                      {['#ffffff', '#f7f6f2', '#1c1917'].map(c => (
                        <button
                          key={c}
                          onClick={() => setPaddingBgColor(c)}
                          className={`w-5 h-5 border transition ${
                            paddingBgColor.toLowerCase() === c.toLowerCase()
                              ? 'border-stone-900 ring-1 ring-stone-900'
                              : 'border-stone-300'
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                      <button
                        onClick={() => setShowColorPicker(!showColorPicker)}
                        className="text-[10px] text-stone-600 underline font-mono ml-1 hover:text-stone-900"
                      >
                        Color Wheel
                      </button>
                    </div>
                  </div>
                )}

                {showColorPicker && (
                  <div className="pt-2">
                    <ColorWheelPicker
                      color={paddingBgColor}
                      onChangeColor={setPaddingBgColor}
                      sourceImage={sourceImage}
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* STAGE 2: Exact Resolution & Presets */}
          <div className="bg-white border border-stone-300 rounded-none p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={stage2Enabled}
                  onChange={(e) => setStage2Enabled(e.target.checked)}
                  className="w-4 h-4 accent-stone-900 rounded-none border-stone-400"
                />
                <span className="text-xs font-bold uppercase tracking-wider text-stone-900">
                  Stage 2: Pixel & DPI Resize
                </span>
              </label>
              <span className="text-[10px] text-stone-600 font-mono font-bold bg-stone-100 border border-stone-300 px-2 py-0.5">
                {activeWidth} × {activeHeight} px
              </span>
            </div>

            {stage2Enabled && (
              <div className="space-y-3.5 pt-1">
                {/* Popular Passports & IDs */}
                <div>
                  <span className="text-[10px] text-stone-500 uppercase tracking-wider font-semibold block mb-1.5">
                    Passport & Quick Specs
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { label: 'Schengen (35×45mm)', w: 413, h: 531, dpi: 300 },
                      { label: 'US Passport (2×2")', w: 600, h: 600, dpi: 300 },
                      { label: 'India Passport (35×35mm)', w: 413, h: 413, dpi: 300 },
                      { label: 'Portal Photo (<50KB)', w: 413, h: 531, dpi: 300 },
                      { label: 'Instagram Square', w: 1080, h: 1080, dpi: 72 },
                      { label: 'FHD Desktop (16:9)', w: 1920, h: 1080, dpi: 72 }
                    ].map(p => (
                      <button
                        key={p.label}
                        onClick={() => {
                          setActiveWidth(p.w);
                          setActiveHeight(p.h);
                          setWidthDraft(String(p.w));
                          setHeightDraft(String(p.h));
                          setDpi(p.dpi);
                        }}
                        className={`p-1.5 border text-left transition rounded-none ${
                          activeWidth === p.w && activeHeight === p.h
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900'
                        }`}
                      >
                        <div className="text-[10px] font-bold truncate">{p.label}</div>
                        <div className={`text-[9px] font-mono ${activeWidth === p.w && activeHeight === p.h ? 'text-stone-300' : 'text-stone-400'}`}>
                          {p.w}×{p.h} px
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Exact Dimension Inputs */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="text-[10px] text-stone-600 uppercase font-semibold block mb-1">
                      Width (px)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={widthDraft}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setWidthDraft(raw);
                        const parsed = parseInt(raw, 10);
                        if (Number.isFinite(parsed) && parsed >= 1) {
                          setActiveWidth(parsed);
                        }
                      }}
                      onBlur={() => setWidthDraft(String(activeWidth))}
                      className="w-full bg-white border border-stone-400 rounded-none px-3 py-1.5 text-xs text-stone-900 font-mono font-bold focus:outline-hidden focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-stone-600 uppercase font-semibold block mb-1">
                      Height (px)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={heightDraft}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setHeightDraft(raw);
                        const parsed = parseInt(raw, 10);
                        if (Number.isFinite(parsed) && parsed >= 1) {
                          setActiveHeight(parsed);
                        }
                      }}
                      onBlur={() => setHeightDraft(String(activeHeight))}
                      className="w-full bg-white border border-stone-400 rounded-none px-3 py-1.5 text-xs text-stone-900 font-mono font-bold focus:outline-hidden focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* STAGE 3: Format Conversion */}
          <div className="bg-white border border-stone-300 rounded-none p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={stage3Enabled}
                  onChange={(e) => setStage3Enabled(e.target.checked)}
                  className="w-4 h-4 accent-stone-900 rounded-none border-stone-400"
                />
                <span className="text-xs font-bold uppercase tracking-wider text-stone-900">
                  Stage 3: Format Converter
                </span>
              </label>
              <span className="text-[10px] text-stone-600 font-mono font-bold bg-stone-100 border border-stone-300 px-2 py-0.5 uppercase">
                {format.split('/')[1]}
              </span>
            </div>

            {stage3Enabled && (
              <div className="grid grid-cols-3 gap-2 pt-1">
                {[
                  { id: 'image/jpeg', label: 'JPG / JPEG' },
                  { id: 'image/png', label: 'PNG' },
                  { id: 'image/webp', label: 'WebP' }
                ].map(fmt => (
                  <button
                    key={fmt.id}
                    onClick={() => setFormat(fmt.id)}
                    className={`py-2 text-center text-xs border transition rounded-none uppercase text-[10px] font-bold ${
                      format === fmt.id
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900'
                    }`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* STAGE 4: Size Reduction (Target KB Limit) */}
          <div className="bg-white border border-stone-300 rounded-none p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={stage4Enabled}
                  onChange={(e) => setStage4Enabled(e.target.checked)}
                  className="w-4 h-4 accent-stone-900 rounded-none border-stone-400"
                />
                <span className="text-xs font-bold uppercase tracking-wider text-stone-900">
                  Stage 4: Adaptive Size Reducer
                </span>
              </label>
              <span className={`text-[10px] font-mono px-2 py-0.5 font-bold uppercase ${
                stage4Enabled ? 'bg-stone-100 text-stone-900 border border-stone-300' : 'text-stone-400'
              }`}>
                {stage4Enabled ? `< ${targetKB} KB` : 'OFF'}
              </span>
            </div>

            {stage4Enabled && (
              <div className="space-y-3.5 pt-1">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-[10px] text-stone-500 uppercase tracking-wider font-semibold">
                      Max Target File Size
                    </label>
                    <span className="text-[10px] font-mono text-stone-900 font-bold">
                      {targetKB} KB Max Limit
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[20, 50, 100, 200].map(kb => (
                      <button
                        key={kb}
                        onClick={() => {
                          setTargetKB(kb);
                          setTargetKBDraft(String(kb));
                        }}
                        className={`py-1.5 text-center text-xs border transition rounded-none font-mono ${
                          targetKB === kb
                            ? 'bg-stone-900 text-white border-stone-900 font-bold'
                            : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900'
                        }`}
                      >
                        {kb} KB
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-stone-600 uppercase font-semibold">Custom:</span>
                  <input
                    type="number"
                    value={targetKBDraft}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setTargetKBDraft(raw);
                      const parsed = parseInt(raw, 10);
                      if (Number.isFinite(parsed) && parsed >= 5) {
                        setTargetKB(parsed);
                      }
                    }}
                    onBlur={() => {
                      const parsed = parseInt(targetKBDraft, 10);
                      const clamped = Number.isFinite(parsed) ? Math.max(5, Math.min(10000, parsed)) : targetKB;
                      setTargetKB(clamped);
                      setTargetKBDraft(String(clamped));
                    }}
                    min="5"
                    max="10000"
                    className="w-28 bg-white border border-stone-400 rounded-none px-2.5 py-1.5 text-xs font-mono font-bold focus:outline-hidden focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
                  />
                  <span className="text-[11px] font-mono text-stone-500">KB</span>
                </div>

                <label className="flex items-center gap-2 pt-1 text-[11px] text-stone-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={allowDownscale}
                    onChange={(e) => setAllowDownscale(e.target.checked)}
                    className="w-4 h-4 accent-stone-900 rounded-none border-stone-400"
                  />
                  <span>Adaptive resolution scaling for extreme size limits</span>
                </label>
              </div>
            )}
          </div>

        </div>

        {/* RIGHT: Live Processed Tunnel Output Stage */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          <div className="bg-white border border-stone-300 rounded-none p-6 flex flex-col flex-1 justify-between shadow-xs">
            
            {/* Top Bar Stats */}
            <div className="flex items-center justify-between pb-3 border-b border-stone-200 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-stone-900 uppercase tracking-wider text-[11px]">
                  Tunnel Output Stream
                </span>
              </div>

              {tunnelResult && (
                <div className="flex items-center gap-3 font-mono text-[11px]">
                  <span className="text-stone-500">
                    Final Size: <strong className="text-stone-900 font-bold">{tunnelResult.formattedSize}</strong>
                  </span>
                  <span className="px-1.5 py-0.5 bg-stone-100 border border-stone-300 text-stone-800 text-[10px] uppercase font-bold">
                    {tunnelResult.format.split('/')[1]}
                  </span>
                </div>
              )}
            </div>

            {/* Canvas Display Stage */}
            <div className="flex-1 flex items-center justify-center p-6 bg-[#f4f2ec] border border-stone-200 min-h-[420px] my-4 relative overflow-hidden">
              {tunnelResult?.dataUrl ? (
                <div 
                  className="max-h-[380px] max-w-full relative shadow-xl border border-stone-300 bg-white flex items-center justify-center"
                  style={{
                    aspectRatio: `${tunnelResult.width} / ${tunnelResult.height}`
                  }}
                >
                  <img
                    src={tunnelResult.dataUrl}
                    alt="Tunnel Processed Output"
                    draggable={false}
                    onDragStart={(e) => e.preventDefault()}
                    className="w-full h-full object-contain block"
                  />
                </div>
              ) : (
                <div className="text-stone-400 font-mono text-xs">Processing pipeline...</div>
              )}

              {isProcessing && (
                <div className="absolute top-4 right-4 bg-white border border-stone-300 px-3 py-1 text-[10px] font-mono text-stone-800 flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 bg-stone-900 animate-pulse" />
                  TUNNEL RUNNING...
                </div>
              )}
            </div>

            {/* Bottom Actions and Comparative Metrics */}
            <div className="pt-3 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-[11px] font-mono text-stone-600">
                <span>{origW}×{origH} ({formatBytes(origBytes)})</span>
                <span className="mx-2 text-stone-300">➔</span>
                <strong className="text-stone-900 font-bold">{tunnelResult?.width}×{tunnelResult?.height} ({tunnelResult?.formattedSize})</strong>
              </div>

              <button
                onClick={handleDownload}
                disabled={isProcessing || !tunnelResult}
                className="w-full sm:w-auto px-6 py-2.5 bg-[#9b4d2b] hover:bg-[#833f22] text-white border border-[#9b4d2b] rounded-none text-xs font-semibold tracking-wider uppercase transition flex items-center justify-center gap-2 disabled:opacity-50 shadow-xs active:scale-98"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Run Tunnel & Download</span>
              </button>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
