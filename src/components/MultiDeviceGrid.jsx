import React, { useEffect, useRef } from 'react';
import { 
  Download, 
  ExternalLink 
} from 'lucide-react';
import { renderProcessedCanvas, exportCanvasToBlob } from '../utils/imageResizer';
import { PRESETS } from '../utils/presets';

const GRID_PRESETS = [
  { id: 'phone-iphone16', name: 'Mobile Screen (19.5:9)', width: 1179, height: 2556, device: 'phone' },
  { id: 'ig-square', name: 'Square Feed (1:1)', width: 1080, height: 1080, device: 'social' },
  { id: 'display-fhd', name: 'Desktop Widescreen (16:9)', width: 1920, height: 1080, device: 'desktop' },
  { id: 'ig-story', name: 'Full Story / Reel (9:16)', width: 1080, height: 1920, device: 'story' }
];

function MiniPreviewCanvas({ preset, sourceImage, fitMode, paddingBgType, paddingBgColor, paddingAlignX, paddingAlignY, addShadow, blurAmount, blurBrightness, focalX, focalY, zoom, sharpening, onSelectPreset }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!sourceImage || !canvasRef.current) return;
    const canvas = canvasRef.current;

    const rendered = renderProcessedCanvas(sourceImage, {
      targetWidth: preset.width,
      targetHeight: preset.height,
      scaleMultiplier: 1,
      fitMode,
      paddingBgType,
      paddingBgColor,
      paddingAlignX,
      paddingAlignY,
      addShadow,
      blurAmount,
      blurBrightness,
      focalX,
      focalY,
      zoom,
      sharpening
    });

    if (rendered && canvas) {
      canvas.width = rendered.width;
      canvas.height = rendered.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(rendered, 0, 0);
    }
  }, [
    preset,
    sourceImage,
    fitMode,
    paddingBgType,
    paddingBgColor,
    paddingAlignX,
    paddingAlignY,
    addShadow,
    blurAmount,
    blurBrightness,
    focalX,
    focalY,
    zoom,
    sharpening
  ]);

  const handleDownloadSingle = async (e) => {
    e.stopPropagation();
    if (!sourceImage) return;

    const rendered = renderProcessedCanvas(sourceImage, {
      targetWidth: preset.width,
      targetHeight: preset.height,
      scaleMultiplier: 1,
      fitMode,
      paddingBgType,
      paddingBgColor,
      paddingAlignX,
      paddingAlignY,
      addShadow,
      blurAmount,
      blurBrightness,
      focalX,
      focalY,
      zoom,
      sharpening
    });

    const blob = await exportCanvasToBlob(rendered, 'image/png');
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${preset.id}_${preset.width}x${preset.height}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div 
      onClick={() => onSelectPreset(PRESETS.find(p => p.id === preset.id) || preset)}
      className="bg-white border border-stone-300 hover:border-stone-900 rounded-none p-4 flex flex-col justify-between transition-all group cursor-pointer"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <h4 className="text-xs font-semibold text-stone-900 group-hover:text-black transition">
            {preset.name}
          </h4>
          <span className="text-[10px] text-stone-400 font-mono">
            {preset.width} × {preset.height} px
          </span>
        </div>
        
        <button
          onClick={handleDownloadSingle}
          className="w-7 h-7 flex items-center justify-center bg-stone-50 hover:bg-stone-900 text-stone-600 hover:text-white rounded-none border border-stone-300 transition"
          title="Download resolution"
        >
          <Download className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Canvas Container */}
      <div className="flex-1 flex items-center justify-center p-3 bg-[#f7f6f2] rounded-none border border-stone-200 min-h-[220px] max-h-[300px]">
        <div 
          className="relative overflow-hidden rounded-none shadow-sm max-w-full max-h-full"
          style={{
            aspectRatio: `${preset.width} / ${preset.height}`,
            maxHeight: '260px'
          }}
        >
          <canvas ref={canvasRef} className="w-full h-full object-contain block" />
        </div>
      </div>

      {/* Footer */}
      <div className="mt-3 flex items-center justify-between text-[11px] text-stone-500 pt-2 border-t border-stone-100">
        <span className="capitalize">
          Mode: <strong className="text-stone-800 font-medium">{fitMode === 'pad' ? `Padding (${paddingBgType})` : 'Smart Crop'}</strong>
        </span>
        <span className="text-stone-700 group-hover:text-black transition flex items-center gap-1 text-[10px] font-medium">
          Edit in Studio <ExternalLink className="w-3 h-3" />
        </span>
      </div>
    </div>
  );
}

export default function MultiDeviceGrid(props) {
  return (
    <div className="space-y-4">
      <div className="bg-white border border-stone-300 rounded-none p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900">
            Multi-Device Layout Matrix
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Simultaneous real-time preview across mobile, desktop, square feed, and full story.
          </p>
        </div>
        <div>
          <button
            onClick={props.onOpenBatchModal}
            className="px-4 py-2 bg-[#9b4d2b] hover:bg-[#833f22] text-white border border-[#9b4d2b] rounded-none text-xs font-semibold uppercase tracking-wider transition flex items-center gap-1.5 shadow-xs active:scale-98"
          >
            <Download className="w-3.5 h-3.5" />
            Export All Screens
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {GRID_PRESETS.map((preset) => (
          <MiniPreviewCanvas
            key={preset.id}
            preset={preset}
            {...props}
          />
        ))}
      </div>
    </div>
  );
}
