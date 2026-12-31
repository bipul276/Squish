import React, { useState, useEffect } from 'react';
import { 
  ArrowRightLeft, 
  Download, 
  ShieldCheck,
  FileImage,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { convertImageFormat } from '../utils/imageResizer';
import ColorWheelPicker from './ColorWheelPicker';

export default function FormatConverter({
  sourceImage,
  imageMeta
}) {
  const [targetFormat, setTargetFormat] = useState('image/jpeg'); // 'image/jpeg' | 'image/png' | 'image/webp'
  const [quality, setQuality] = useState(0.92);
  const [alphaBgColor, setAlphaBgColor] = useState('#ffffff');
  const [unsharp, setUnsharp] = useState('subtle');
  const [convertedResult, setConvertedResult] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Process conversion reactively
  useEffect(() => {
    if (!sourceImage) return;

    let isMounted = true;
    setIsProcessing(true);

    const timer = setTimeout(async () => {
      try {
        const result = await convertImageFormat(sourceImage, {
          targetFormat,
          quality,
          alphaBgColor,
          unsharp
        });
        if (isMounted) {
          setConvertedResult(result);
          setIsProcessing(false);
        }
      } catch (err) {
        console.error('Format conversion failed:', err);
        if (isMounted) setIsProcessing(false);
      }
    }, 50);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [sourceImage, targetFormat, quality, alphaBgColor, unsharp]);

  const handleDownload = () => {
    if (!convertedResult?.blob) return;

    const ext = targetFormat === 'image/jpeg' ? 'jpg' : targetFormat === 'image/png' ? 'png' : 'webp';
    const baseName = (imageMeta?.name || 'converted_image').replace(/\.[^/.]+$/, '');
    const filename = `${baseName}_converted.${ext}`;

    const url = URL.createObjectURL(convertedResult.blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getSourceExt = () => {
    const mime = imageMeta?.mimeType?.toLowerCase() || '';
    const src = sourceImage?.src?.slice(0, 40)?.toLowerCase() || '';
    const name = imageMeta?.name?.toLowerCase() || '';

    if (mime.includes('jpeg') || mime.includes('jpg') || src.startsWith('data:image/jpeg') || name.endsWith('.jpg') || name.endsWith('.jpeg')) return 'JPG';
    if (mime.includes('webp') || src.startsWith('data:image/webp') || name.endsWith('.webp')) return 'WebP';
    if (mime.includes('avif') || name.endsWith('.avif')) return 'AVIF';
    if (mime.includes('svg') || src.startsWith('data:image/svg') || name.endsWith('.svg')) return 'SVG';
    if (mime.includes('gif') || name.endsWith('.gif')) return 'GIF';
    if (mime.includes('png') || src.startsWith('data:image/png') || name.endsWith('.png')) return 'PNG';
    return 'IMG';
  };

  const presetFillColors = ['#ffffff', '#f7f6f2', '#1c1917'];
  const isPresetFill = presetFillColors.includes(alphaBgColor.toLowerCase());

  const srcExt = getSourceExt();
  const targetExt = targetFormat === 'image/jpeg' ? 'JPG' : targetFormat === 'image/png' ? 'PNG' : 'WebP';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* LEFT: Controls Panel (Strict Rectilinear Soul Coffee Aesthetic) */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        
        {/* Converter Mode Card */}
        <div className="bg-white border border-stone-300 rounded-none p-6 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-stone-200">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 border border-stone-900 flex items-center justify-center text-stone-900">
                <ArrowRightLeft className="w-3.5 h-3.5" />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900">
                Format Conversion Engine
              </h3>
            </div>
            <span className="text-[10px] text-stone-600 font-mono font-bold bg-stone-100 border border-stone-300 px-2.5 py-0.5 uppercase">
              {srcExt} ➔ {targetExt}
            </span>
          </div>

          {/* Quick Direction Toggle */}
          <div>
            <label className="block text-[10px] text-stone-500 uppercase tracking-wider font-semibold mb-2">
              Target Output Format
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'image/jpeg', label: 'JPG / JPEG', sub: 'Universal' },
                { id: 'image/png', label: 'PNG', sub: 'Alpha & Lossless' },
                { id: 'image/webp', label: 'WebP', sub: 'Ultra Efficient' }
              ].map(fmt => (
                <button
                  key={fmt.id}
                  onClick={() => setTargetFormat(fmt.id)}
                  className={`p-3 border text-left transition rounded-none ${
                    targetFormat === fmt.id
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900'
                  }`}
                >
                  <div className="text-xs font-bold uppercase">{fmt.label}</div>
                  <div className={`text-[9px] mt-0.5 ${targetFormat === fmt.id ? 'text-stone-300' : 'text-stone-400'}`}>
                    {fmt.sub}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* JPEG Quality Slider (only for JPEG / WebP) */}
          {targetFormat !== 'image/png' && (
            <div className="space-y-2.5 pt-2 border-t border-stone-200">
              <div className="flex items-center justify-between text-xs text-stone-800">
                <span className="font-semibold uppercase tracking-wider text-[11px]">Encoding Quality</span>
                <span className="font-mono text-stone-900 font-bold">{Math.round(quality * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.40"
                max="1.00"
                step="0.01"
                value={quality}
                onChange={(e) => setQuality(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-stone-200 rounded-none appearance-none cursor-pointer border border-stone-300"
              />
              <div className="flex justify-between text-[10px] text-stone-500 font-mono">
                <span>40% (Compact)</span>
                <span>85% (Sweet Spot)</span>
                <span>100% (Maximum)</span>
              </div>
            </div>
          )}

          {/* Transparency Fill (Essential for PNG -> JPG) */}
          {targetFormat === 'image/jpeg' && (
            <div className="space-y-3 pt-2 border-t border-stone-200">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-stone-900 uppercase tracking-wider block">
                    Transparent Background Fill
                  </span>
                  <span className="text-[10px] text-stone-500">
                    JPEGs do not have alpha. Replaces transparency with chosen solid color.
                  </span>
                </div>
                <div 
                  className="w-6 h-6 border border-stone-400 shrink-0" 
                  style={{ backgroundColor: alphaBgColor }} 
                />
              </div>

              <div className="grid grid-cols-4 gap-1.5 pt-1">
                {[
                  { label: 'Pure White', hex: '#ffffff' },
                  { label: 'Warm Linen', hex: '#f7f6f2' },
                  { label: 'Off-Black', hex: '#1c1917' },
                  { label: 'Custom...', hex: 'custom' }
                ].map(opt => {
                  const isActive = opt.hex === 'custom'
                    ? (showColorPicker || !isPresetFill)
                    : (!showColorPicker && alphaBgColor.toLowerCase() === opt.hex.toLowerCase());
                  return (
                    <button
                      key={opt.label}
                      onClick={() => {
                        if (opt.hex === 'custom') {
                          setShowColorPicker(!showColorPicker);
                        } else {
                          setAlphaBgColor(opt.hex);
                          setShowColorPicker(false);
                        }
                      }}
                      className={`py-1.5 px-2 border text-center text-[10px] font-medium transition rounded-none ${
                        isActive
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {showColorPicker && (
                <div className="pt-2">
                  <ColorWheelPicker
                    color={alphaBgColor}
                    onChangeColor={setAlphaBgColor}
                    sourceImage={sourceImage}
                    title="Background Fill Color"
                  />
                </div>
              )}
            </div>
          )}

          {/* PROGRESSIVE DISCLOSURE: Advanced Filters & Options */}
          <div className="pt-2 border-t border-stone-200">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full flex items-center justify-between py-2 text-stone-700 hover:text-stone-900 text-xs font-semibold uppercase tracking-wider transition"
            >
              <span>Advanced Filter Options</span>
              {showAdvanced ? (
                <ChevronUp className="w-4 h-4 text-stone-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-stone-500" />
              )}
            </button>

            {showAdvanced && (
              <div className="mt-3 pt-3 border-t border-stone-100 space-y-3 animate-in fade-in duration-150">
                {/* Micro-Contrast Sharpening */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[11px] font-semibold text-stone-900 uppercase tracking-wider">
                      Edge Crispness Filter
                    </label>
                    <span className="text-[10px] text-stone-500 font-mono capitalize">{unsharp}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {['none', 'subtle', 'balanced', 'crisp'].map(lvl => (
                      <button
                        key={lvl}
                        onClick={() => setUnsharp(lvl)}
                        className={`py-1.5 text-center text-xs border transition rounded-none uppercase text-[10px] font-medium ${
                          unsharp === lvl
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Technical Guarantee Note */}
        <div className="bg-white border border-stone-300 rounded-none p-5 text-xs text-stone-600 space-y-1.5">
          <div className="flex items-center gap-1.5 text-stone-900 font-semibold text-[11px] uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-stone-800" />
            <span>Lossless Bit-Depth Conversion</span>
          </div>
          <p className="text-[11px] text-stone-500 leading-relaxed">
            Progressive stepped canvas pipeline eliminates chroma banding, retains native pixel resolution ({sourceImage?.naturalWidth || sourceImage?.width} × {sourceImage?.naturalHeight || sourceImage?.height} px), and runs 100% locally in your browser.
          </p>
        </div>

      </div>

      {/* RIGHT: Live Comparison & Download Stage */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        
        {/* Preview Container */}
        <div className="bg-white border border-stone-300 rounded-none p-6 flex flex-col flex-1 justify-between shadow-xs">
          
          {/* Top Bar Stats */}
          <div className="flex items-center justify-between pb-3 border-b border-stone-200 text-xs">
            <div className="flex items-center gap-2">
              <FileImage className="w-4 h-4 text-stone-700" />
              <span className="font-bold text-stone-900 uppercase tracking-wider text-[11px]">
                Converted Output Stream
              </span>
            </div>

            {convertedResult && (
              <div className="flex items-center gap-3 font-mono text-[11px]">
                <span className="text-stone-500">
                  Target Size: <strong className="text-stone-900 font-bold">{convertedResult.formattedSize}</strong>
                </span>
                <span className="px-1.5 py-0.5 bg-stone-100 border border-stone-300 text-stone-700 text-[10px] uppercase font-bold">
                  {targetExt}
                </span>
              </div>
            )}
          </div>

          {/* Canvas Display Stage */}
          <div className="flex-1 flex items-center justify-center p-6 bg-[#f4f2ec] border border-stone-200 min-h-[420px] my-4 relative overflow-hidden">
            {convertedResult?.dataUrl ? (
              <img
                src={convertedResult.dataUrl}
                alt="Converted Preview"
                draggable={false}
                onDragStart={(e) => e.preventDefault()}
                className="max-h-[380px] max-w-full object-contain border border-stone-300 shadow-lg"
              />
            ) : (
              <div className="text-stone-400 font-mono text-xs">Processing conversion...</div>
            )}

            {isProcessing && (
              <div className="absolute top-4 right-4 bg-white border border-stone-300 px-3 py-1 text-[10px] font-mono text-stone-800 flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-stone-900 animate-pulse" />
                CONVERTING...
              </div>
            )}
          </div>

          {/* Bottom Action Footer */}
          <div className="pt-3 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-[11px] text-stone-500 font-mono">
              Dimensions: {sourceImage?.naturalWidth || sourceImage?.width} × {sourceImage?.naturalHeight || sourceImage?.height} px
            </div>

            <button
              onClick={handleDownload}
              disabled={isProcessing || !convertedResult}
              className="w-full sm:w-auto px-6 py-2.5 bg-[#9b4d2b] hover:bg-[#833f22] text-white border border-[#9b4d2b] rounded-none text-xs font-semibold tracking-wider uppercase transition flex items-center justify-center gap-2 disabled:opacity-50 shadow-xs active:scale-98"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download {targetExt}</span>
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
