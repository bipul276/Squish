import React, { useState, useEffect, useRef } from 'react';
import { 
  Minimize2, 
  Download, 
  Check, 
  SplitSquareVertical,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { compressToTargetSize, formatBytes } from '../utils/imageResizer';

const TARGET_SIZE_PRESETS = [
  { kb: 20, label: '< 20 KB', desc: 'Gov Signature / Stamp' },
  { kb: 50, label: '< 50 KB', desc: 'Passport & Visa Portals' },
  { kb: 100, label: '< 100 KB', desc: 'Avatars & Fast Web' },
  { kb: 200, label: '< 200 KB', desc: 'Mobile Web Quality' },
  { kb: 500, label: '< 500 KB', desc: 'Hi-Res Social / Email' },
  { kb: 1024, label: '< 1 MB', desc: 'Crisp Print & Archival' }
];

export default function SizeReducer({
  sourceImage,
  imageMeta
}) {
  // Reduction Mode: 'target' (Exact KB) | 'quality' (Visual Lossless Ratio)
  const [reduceMode, setReduceMode] = useState('target');
  const [targetKB, setTargetKB] = useState(50);
  const [targetKBDraft, setTargetKBDraft] = useState('50');
  const [format, setFormat] = useState('image/jpeg'); // 'image/jpeg' | 'image/png' | 'image/webp'
  const [allowDownscale, setAllowDownscale] = useState(true);
  const [manualQuality, setManualQuality] = useState(0.85);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Split-inspection slider position (0 - 100%)
  const [splitPos, setSplitPos] = useState(50);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);
  const splitContainerRef = useRef(null);

  // Compression state
  const [compressionResult, setCompressionResult] = useState(null);
  const [isCompressing, setIsCompressing] = useState(false);

  // Original size (actual bytes if available, else pixel heuristic)
  const origEstimatedBytes = imageMeta?.fileSizeBytes
    ? imageMeta.fileSizeBytes
    : sourceImage
      ? (sourceImage.naturalWidth || sourceImage.width) * (sourceImage.naturalHeight || sourceImage.height) * 1.2
      : 1024 * 1024;

  // Run State-of-the-art compression
  useEffect(() => {
    if (!sourceImage) return;

    let isMounted = true;
    setIsCompressing(true);

    const timer = setTimeout(async () => {
      try {
        if (reduceMode === 'target') {
          const res = await compressToTargetSize(sourceImage, {
            mode: 'target',
            targetKB: Math.max(5, targetKB),
            format,
            allowDimensionDownscale: allowDownscale
          });
          if (isMounted) {
            setCompressionResult(res);
            setIsCompressing(false);
          }
        } else {
          // Manual visual quality mode
          const res = await compressToTargetSize(sourceImage, {
            mode: 'quality',
            targetKB: 100000,
            format,
            initialQuality: manualQuality,
            allowDimensionDownscale: false
          });
          if (isMounted) {
            setCompressionResult(res);
            setIsCompressing(false);
          }
        }
      } catch (err) {
        console.error('Compression failed:', err);
        if (isMounted) setIsCompressing(false);
      }
    }, 60);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [sourceImage, reduceMode, targetKB, format, allowDownscale, manualQuality]);

  const handleSplitDrag = (e) => {
    if (!isDraggingSplit || !splitContainerRef.current) return;
    const rect = splitContainerRef.current.getBoundingClientRect();
    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    if (clientX === undefined) return;
    const pos = Math.max(5, Math.min(95, ((clientX - rect.left) / rect.width) * 100));
    setSplitPos(pos);
  };

  const handleDownload = () => {
    if (!compressionResult?.blob) return;

    const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
    const baseName = (imageMeta?.name || 'compressed_image').replace(/\.[^/.]+$/, '');
    const filename = `${baseName}_reduced_${compressionResult.formattedSize.replace(/\s+/g, '')}.${ext}`;

    const url = URL.createObjectURL(compressionResult.blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const originalSizeBytes = origEstimatedBytes;
  const compressedSizeBytes = compressionResult?.size || 0;
  const sizeDeltaPercent = originalSizeBytes > 0 && compressedSizeBytes > 0
    ? Math.round(((originalSizeBytes - compressedSizeBytes) / originalSizeBytes) * 100)
    : 0;
  const savingsLabel = compressedSizeBytes === 0
    ? '—'
    : sizeDeltaPercent >= 0
      ? `-${sizeDeltaPercent}%`
      : `+${Math.abs(sizeDeltaPercent)}%`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* LEFT: Reduction Controls Panel */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        
        {/* Main Reducer Card */}
        <div className="bg-white border border-stone-300 rounded-none p-6 space-y-6">
          
          <div className="flex items-center justify-between pb-4 border-b border-stone-200">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 border border-stone-900 flex items-center justify-center text-stone-900">
                <Minimize2 className="w-3.5 h-3.5" />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900">
                Adaptive Size Reducer
              </h3>
            </div>
            <span className="text-[10px] bg-stone-100 border border-stone-300 px-2.5 py-0.5 text-stone-800 font-mono font-bold uppercase">
              Iterative Quantizer
            </span>
          </div>

          {/* Mode Selector */}
          <div>
            <label className="block text-[10px] text-stone-500 uppercase tracking-wider font-semibold mb-2">
              Compression Objective
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setReduceMode('target')}
                className={`py-2.5 px-3 border text-left transition rounded-none ${
                  reduceMode === 'target'
                    ? 'bg-stone-900 text-white border-stone-900'
                    : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900'
                }`}
              >
                <div className="text-xs font-bold uppercase">Target Size (KB)</div>
                <div className={`text-[9px] mt-0.5 ${reduceMode === 'target' ? 'text-stone-300' : 'text-stone-400'}`}>
                  Strict file size ceiling
                </div>
              </button>

              <button
                onClick={() => setReduceMode('quality')}
                className={`py-2.5 px-3 border text-left transition rounded-none ${
                  reduceMode === 'quality'
                    ? 'bg-stone-900 text-white border-stone-900'
                    : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900'
                }`}
              >
                <div className="text-xs font-bold uppercase">Visual Lossless</div>
                <div className={`text-[9px] mt-0.5 ${reduceMode === 'quality' ? 'text-stone-300' : 'text-stone-400'}`}>
                  Fidelity sweet spot
                </div>
              </button>
            </div>
          </div>

          {/* Mode A: Target Exact File Size */}
          {reduceMode === 'target' ? (
            <div className="space-y-4 pt-2 border-t border-stone-200">
              <div>
                <label className="block text-[10px] text-stone-600 uppercase tracking-wider font-bold mb-1.5">
                  Target File Size Limit
                </label>
                <div className="flex items-center gap-3">
                  <div className="flex items-center flex-1 border border-stone-400 focus-within:border-stone-900 focus-within:ring-1 focus-within:ring-stone-900 bg-white">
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
                      className="w-full bg-transparent px-3.5 py-2 text-xs text-stone-900 font-mono font-bold focus:outline-hidden"
                    />
                    <span className="px-3 text-xs font-mono text-stone-600 font-bold border-l border-stone-200 select-none">
                      KB
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-stone-500 whitespace-nowrap">
                    ≈ {(targetKB / 1024).toFixed(2)} MB
                  </span>
                </div>
              </div>

              {/* Quick Target Presets */}
              <div>
                <label className="block text-[10px] text-stone-500 uppercase tracking-wider font-semibold mb-1.5">
                  Official Portal & Standard Presets
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {TARGET_SIZE_PRESETS.map(p => (
                    <button
                      key={p.kb}
                      onClick={() => {
                        setTargetKB(p.kb);
                        setTargetKBDraft(String(p.kb));
                      }}
                      className={`p-2 border text-left transition rounded-none ${
                        targetKB === p.kb
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900'
                      }`}
                    >
                      <div className="text-[11px] font-mono font-bold">{p.label}</div>
                      <div className={`text-[8px] truncate mt-0.5 ${targetKB === p.kb ? 'text-stone-300' : 'text-stone-400'}`}>
                        {p.desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Mode B: Visual Lossless Slider */
            <div className="space-y-3 pt-2 border-t border-stone-200">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold uppercase tracking-wider text-[11px] text-stone-800">
                  Compression Factor
                </span>
                <span className="font-mono text-stone-900 font-bold">
                  {Math.round(manualQuality * 100)}% Quality
                </span>
              </div>
              <input
                type="range"
                min="0.20"
                max="1.00"
                step="0.01"
                value={manualQuality}
                onChange={(e) => setManualQuality(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-stone-200 rounded-none appearance-none cursor-pointer border border-stone-300"
              />
              <div className="flex justify-between text-[10px] text-stone-500 font-mono">
                <span>Maximum Savings (20%)</span>
                <span>Visually Lossless (85%)</span>
                <span>Pure (100%)</span>
              </div>
            </div>
          )}

          {/* PROGRESSIVE DISCLOSURE: Advanced Compression Settings */}
          <div className="pt-2 border-t border-stone-200">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full flex items-center justify-between py-2 text-stone-700 hover:text-stone-900 text-xs font-semibold uppercase tracking-wider transition"
            >
              <span>Advanced Compression Settings</span>
              {showAdvanced ? (
                <ChevronUp className="w-4 h-4 text-stone-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-stone-500" />
              )}
            </button>

            {showAdvanced && (
              <div className="mt-3 pt-3 border-t border-stone-100 space-y-4 animate-in fade-in duration-150">
                {/* Target Output Encoding Format */}
                <div>
                  <label className="block text-[10px] text-stone-500 uppercase tracking-wider font-semibold mb-1.5">
                    Encoding Algorithm
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'image/jpeg', label: 'JPEG (Universal)', badge: 'Recommended' },
                      { id: 'image/webp', label: 'WebP (Ultra Small)', badge: 'Next-Gen' },
                      { id: 'image/png', label: 'PNG (Lossless)', badge: 'Palette Opt' }
                    ].map(f => (
                      <button
                        key={f.id}
                        onClick={() => setFormat(f.id)}
                        className={`p-2 border text-left transition rounded-none ${
                          format === f.id
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900'
                        }`}
                      >
                        <div className="text-xs font-bold uppercase">{f.label.split(' ')[0]}</div>
                        <div className={`text-[9px] ${format === f.id ? 'text-stone-300' : 'text-stone-400'}`}>
                          {f.badge}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Allow Dimension Downscaling Toggle */}
                {reduceMode === 'target' && (
                  <div className="pt-2 border-t border-stone-100">
                    <label className="flex items-start gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={allowDownscale}
                        onChange={(e) => setAllowDownscale(e.target.checked)}
                        className="mt-0.5 w-4 h-4 accent-stone-900 rounded-none border-stone-400"
                      />
                      <div>
                        <span className="text-xs font-semibold text-stone-900 block leading-tight">
                          Adaptive Resolution Scaling
                        </span>
                        <span className="text-[10px] text-stone-500 leading-normal block mt-0.5">
                          If {targetKB} KB cannot be achieved with visual clarity at native dimensions, intelligently downscales resolution to prevent blocking artifacts.
                        </span>
                      </div>
                    </label>
                  </div>
                )}
              </div>
            )}
          </div>

        </div>

        {/* Live Compression Metrics */}
        <div className="bg-white border border-stone-300 rounded-none p-4 text-xs space-y-2.5">
          <div className="flex items-center justify-between pb-2 border-b border-stone-200">
            <span className="font-bold text-[11px] uppercase tracking-wider text-stone-900">
              Compression Performance
            </span>
            {compressionResult?.isUnderTarget && reduceMode === 'target' ? (
              <span className="text-[10px] font-mono text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 font-bold uppercase flex items-center gap-1">
                <Check className="w-3 h-3" /> Under Target Limit
              </span>
            ) : null}
          </div>

          <div className="grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div>
              <span className="text-stone-400 block text-[9px] uppercase">ORIGINAL</span>
              <span className="font-bold text-stone-700">{formatBytes(originalSizeBytes)}</span>
            </div>
            <div>
              <span className="text-stone-400 block text-[9px] uppercase">COMPRESSED</span>
              <span className="font-bold text-stone-900">
                {compressionResult?.formattedSize || '—'}
              </span>
            </div>
            <div>
              <span className="text-stone-400 block text-[9px] uppercase">SAVINGS</span>
              <span className="font-bold text-stone-900">
                {savingsLabel}
              </span>
            </div>
          </div>

          {compressionResult && (
            <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[10px] text-stone-500 font-mono">
              <span>
                Quality Index:{' '}
                <strong>
                  {compressionResult.format === 'image/png'
                    ? 'Lossless (PNG)'
                    : `${Math.round(compressionResult.quality * 100)}%`}
                </strong>
              </span>
              <span>Dimensions: <strong>{compressionResult.width}×{compressionResult.height} px</strong></span>
            </div>
          )}
        </div>

      </div>

      {/* RIGHT: Split Comparison & Inspection Stage */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        
        <div className="bg-white border border-stone-300 rounded-none p-5 flex flex-col flex-1 justify-between shadow-xs">
          
          {/* Top Bar with Split Info */}
          <div className="flex items-center justify-between pb-3 border-b border-stone-200 text-xs">
            <div className="flex items-center gap-2">
              <SplitSquareVertical className="w-4 h-4 text-stone-700" />
              <span className="font-bold text-stone-900 uppercase tracking-wider text-[11px]">
                Artifact Inspection Loupe
              </span>
            </div>

            <div className="text-[11px] font-mono text-stone-600">
              Drag slider to inspect compressed vs original
            </div>
          </div>

          {/* Interactive Split Canvas Stage */}
          <div 
            ref={splitContainerRef}
            onMouseMove={handleSplitDrag}
            onTouchMove={handleSplitDrag}
            onMouseUp={() => setIsDraggingSplit(false)}
            onTouchEnd={() => setIsDraggingSplit(false)}
            onMouseLeave={() => setIsDraggingSplit(false)}
            onMouseDown={(e) => {
              e.preventDefault();
              setIsDraggingSplit(true);
              if (splitContainerRef.current) {
                const rect = splitContainerRef.current.getBoundingClientRect();
                const pos = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
                setSplitPos(pos);
              }
            }}
            className="flex-1 flex items-center justify-center p-6 bg-[#f4f2ec] border border-stone-200 min-h-[420px] my-4 relative overflow-hidden select-none cursor-ew-resize"
          >
            {compressionResult?.dataUrl ? (
              <div 
                className="max-h-[380px] max-w-full relative shadow-xl border border-stone-300 bg-white flex items-center justify-center"
                style={{
                  aspectRatio: `${compressionResult.width} / ${compressionResult.height}`
                }}
              >
                {/* Layer 1: Compressed Image (Base) */}
                <img
                  src={compressionResult.dataUrl}
                  alt="Compressed"
                  draggable={false}
                  onDragStart={(e) => e.preventDefault()}
                  className="w-full h-full object-contain block"
                />

                {/* Layer 2: Original Uncompressed (Clipped Left by slider) */}
                <div 
                  className="absolute inset-0 overflow-hidden pointer-events-none"
                  style={{
                    clipPath: `polygon(0% 0%, ${splitPos}% 0%, ${splitPos}% 100%, 0% 100%)`
                  }}
                >
                  {sourceImage && (
                    <img
                      src={sourceImage.src}
                      alt="Original Source"
                      draggable={false}
                      onDragStart={(e) => e.preventDefault()}
                      className="w-full h-full object-contain block"
                    />
                  )}
                </div>

                {/* Draggable Divider Handle (Sharp Square) */}
                <div 
                  className="absolute top-0 bottom-0 w-0.5 bg-white shadow-2xl z-20 flex items-center justify-center -translate-x-1/2 cursor-ew-resize"
                  style={{ left: `${splitPos}%` }}
                  onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); setIsDraggingSplit(true); }}
                  onTouchStart={() => setIsDraggingSplit(true)}
                >
                  <div className="w-7 h-7 rounded-none bg-white text-stone-900 border border-stone-400 shadow-md flex items-center justify-center">
                    <SplitSquareVertical className="w-3.5 h-3.5" />
                  </div>
                </div>

                {/* Split Labels */}
                <div className="absolute top-3 left-3 bg-white/95 px-2.5 py-1 text-[10px] font-mono text-stone-900 border border-stone-300 pointer-events-none z-10 max-w-[44%] truncate">
                  ORIGINAL ({formatBytes(originalSizeBytes)})
                </div>

                <div className="absolute top-3 right-3 bg-white/95 px-2.5 py-1 text-[10px] font-mono text-stone-900 border border-stone-300 pointer-events-none z-10 max-w-[44%] truncate">
                  REDUCED ({compressionResult.formattedSize})
                </div>
              </div>
            ) : (
              <div className="text-stone-400 font-mono text-xs">Computing optimal quantization...</div>
            )}

            {isCompressing && (
              <div className="absolute top-4 right-4 bg-white border border-stone-300 px-3 py-1 text-[10px] font-mono text-stone-800 flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-stone-900 animate-pulse" />
                OPTIMIZING BYTES...
              </div>
            )}
          </div>

          {/* Bottom Actions */}
          <div className="pt-3 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-[11px] text-stone-500 font-mono">
              {sizeDeltaPercent >= 0
                ? `Net Reduction: ${sizeDeltaPercent}% smaller than original`
                : `Size Change: ${Math.abs(sizeDeltaPercent)}% larger (${formatBytes(compressedSizeBytes)})`}
            </div>

            <button
              onClick={handleDownload}
              disabled={isCompressing || !compressionResult}
              className="w-full sm:w-auto px-6 py-2.5 bg-[#9b4d2b] hover:bg-[#833f22] text-white border border-[#9b4d2b] text-xs font-semibold tracking-wider uppercase transition flex items-center justify-center gap-2 disabled:opacity-50 shadow-xs active:scale-98"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Reduced Image ({compressionResult?.formattedSize || ''})</span>
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
