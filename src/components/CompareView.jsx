import React, { useState, useRef, useEffect } from 'react';
import { 
  SplitSquareVertical, 
  Columns 
} from 'lucide-react';
import { renderProcessedCanvas } from '../utils/imageResizer';

export default function CompareView({
  sourceImage,
  currentPreset,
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
  sharpening,
  fitStats
}) {
  const [sliderPos, setSliderPos] = useState(50);
  const [viewMode, setViewMode] = useState('split');
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef(null);
  const processedCanvasRef = useRef(null);

  useEffect(() => {
    if (!sourceImage || !processedCanvasRef.current) return;
    const canvas = processedCanvasRef.current;

    const rendered = renderProcessedCanvas(sourceImage, {
      targetWidth: currentPreset.width,
      targetHeight: currentPreset.height,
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
    sourceImage,
    currentPreset,
    viewMode,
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

  const handleSliderMove = (e) => {
    if (!isDragging || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    if (clientX === undefined) return;
    const pos = Math.max(5, Math.min(95, ((clientX - rect.left) / rect.width) * 100));
    setSliderPos(pos);
  };

  return (
    <div className="space-y-4">
      {/* Compare Toolbar */}
      <div className="bg-white border border-stone-300 rounded-none p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900">
            Quality Inspection
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Compare original uncompressed source against resized output.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-stone-100 p-0.5 rounded-none border border-stone-300 flex items-center text-xs">
            <button
              onClick={() => setViewMode('split')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-none transition ${
                viewMode === 'split' ? 'bg-white text-stone-900 font-medium' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <SplitSquareVertical className="w-3.5 h-3.5" />
              <span>Split Slider</span>
            </button>
            <button
              onClick={() => setViewMode('side-by-side')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-none transition ${
                viewMode === 'side-by-side' ? 'bg-white text-stone-900 font-medium' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Side by Side</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Inspection Stage */}
      {viewMode === 'split' ? (
        <div 
          ref={containerRef}
          onMouseMove={handleSliderMove}
          onTouchMove={handleSliderMove}
          onMouseUp={() => setIsDragging(false)}
          onTouchEnd={() => setIsDragging(false)}
          onMouseLeave={() => setIsDragging(false)}
          onMouseDown={(e) => {
            e.preventDefault();
            setIsDragging(true);
            if (containerRef.current) {
              const rect = containerRef.current.getBoundingClientRect();
              const clientX = e.clientX;
              if (clientX !== undefined) {
                setSliderPos(Math.max(5, Math.min(95, ((clientX - rect.left) / rect.width) * 100)));
              }
            }
          }}
          className="relative min-h-[500px] max-h-[70vh] bg-[#f4f2ec] rounded-none border border-stone-300 overflow-hidden flex items-center justify-center p-6 select-none cursor-ew-resize"
        >
          {/* Aspect Ratio Container */}
          <div 
            className="relative overflow-hidden rounded-none shadow-xl bg-white max-w-full max-h-full flex items-center justify-center"
            style={{
              aspectRatio: `${currentPreset.width} / ${currentPreset.height}`,
              maxHeight: '60vh',
              maxWidth: '85vw'
            }}
          >
            {/* Layer 1: Resized Output (Base) */}
            <canvas ref={processedCanvasRef} className="w-full h-full object-contain block" />

            {/* Layer 2: Original Image (Clipped Left by slider) */}
            <div 
              className="absolute inset-0 overflow-hidden pointer-events-none bg-[#f4f2ec]"
              style={{
                clipPath: `polygon(0% 0%, ${sliderPos}% 0%, ${sliderPos}% 100%, 0% 100%)`
              }}
            >
              {sourceImage && (
                <img
                  src={sourceImage.src}
                  alt="Original Unscaled"
                  draggable={false}
                  onDragStart={(e) => e.preventDefault()}
                  className={`w-full h-full block ${fitMode === 'pad' ? 'object-contain' : 'object-cover'}`}
                  style={
                    fitMode === 'crop'
                      ? { objectPosition: `${focalX * 100}% ${focalY * 100}%` }
                      : fitMode === 'stretch'
                        ? { objectFit: 'fill' }
                        : undefined
                  }
                />
              )}
            </div>

            {/* Draggable Divider Handle (Sharp Square Box) */}
            <div 
              className="absolute top-0 bottom-0 w-0.5 bg-white shadow-2xl z-20 flex items-center justify-center -translate-x-1/2 cursor-ew-resize"
              style={{ left: `${sliderPos}%` }}
              onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); }}
              onTouchStart={() => setIsDragging(true)}
            >
              <div className="w-7 h-7 rounded-none bg-white text-stone-900 border border-stone-400 shadow-md flex items-center justify-center">
                <SplitSquareVertical className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Editorial Labels */}
            <div className="absolute top-2.5 left-2.5 bg-white/95 px-2 py-0.5 rounded-none text-[9px] font-mono text-stone-900 border border-stone-300 pointer-events-none z-10 max-w-[44%] truncate">
              ORIG: {fitStats?.srcDimensions}
            </div>

            <div className="absolute top-2.5 right-2.5 bg-white/95 px-2 py-0.5 rounded-none text-[9px] font-mono text-stone-900 border border-stone-300 pointer-events-none z-10 max-w-[44%] truncate">
              OUT: {fitStats?.targetDimensions}
            </div>
          </div>
        </div>
      ) : (
        /* Side by Side Mode */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-stone-300 rounded-none p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-stone-900">Original Photo</span>
              <span className="text-[10px] text-stone-400 font-mono">{fitStats?.srcDimensions}</span>
            </div>
            <div className="flex-1 flex items-center justify-center bg-[#f7f6f2] rounded-none border border-stone-200 p-2 min-h-[360px]">
              {sourceImage && (
                <img
                  src={sourceImage.src}
                  alt="Original"
                  draggable={false}
                  onDragStart={(e) => e.preventDefault()}
                  className="max-h-[340px] max-w-full object-contain rounded-none"
                />
              )}
            </div>
          </div>

          <div className="bg-white border border-stone-300 rounded-none p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-stone-900">
                Resized ({currentPreset.name})
              </span>
              <span className="text-[10px] text-stone-400 font-mono">{fitStats?.targetDimensions}</span>
            </div>
            <div className="flex-1 flex items-center justify-center bg-[#f7f6f2] rounded-none border border-stone-200 p-2 min-h-[360px]">
              <canvas ref={processedCanvasRef} className="max-h-[340px] max-w-full object-contain rounded-none" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
