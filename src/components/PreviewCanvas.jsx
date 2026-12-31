import React, { useRef, useEffect, useState, useCallback } from 'react';
import { 
  Download, 
  Copy, 
  Check, 
  Smartphone, 
  Tablet, 
  Monitor, 
  Square, 
  Crosshair,
  Printer
} from 'lucide-react';
import { renderProcessedCanvas, exportCanvasToBlob } from '../utils/imageResizer';

export default function PreviewCanvas({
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
  onChangeFocalX,
  focalY,
  onChangeFocalY,
  zoom,
  showGrid,
  scaleMultiplier,
  sharpening,
  exportFormat,
  exportQuality,
  onOpenPrintSheet
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [deviceFrame, setDeviceFrame] = useState('auto'); // 'auto' | 'phone' | 'tablet' | 'laptop' | 'none'
  const [copied, setCopied] = useState(false);
  const [isDraggingFocal, setIsDraggingFocal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const getEffectiveFrame = () => {
    if (deviceFrame !== 'auto') return deviceFrame;
    if (currentPreset.deviceType === 'phone') return 'phone';
    if (currentPreset.deviceType === 'tablet') return 'tablet';
    if (currentPreset.deviceType === 'laptop' || currentPreset.deviceType === 'monitor') return 'laptop';
    return 'none';
  };

  const effectiveFrame = getEffectiveFrame();

  useEffect(() => {
    if (!sourceImage || !canvasRef.current) return;

    setIsProcessing(true);
    const canvas = canvasRef.current;
    
    const timer = setTimeout(() => {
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
      setIsProcessing(false);
    }, 16);

    return () => clearTimeout(timer);
  }, [
    sourceImage,
    currentPreset,
    effectiveFrame,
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

  const handleFocalDrag = useCallback((e) => {
    if (fitMode !== 'crop' || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY;

    if (clientX === undefined || clientY === undefined) return;

    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

    onChangeFocalX(parseFloat(x.toFixed(2)));
    onChangeFocalY(parseFloat(y.toFixed(2)));
  }, [fitMode, onChangeFocalX, onChangeFocalY]);

  const handleMouseDown = (e) => {
    if (fitMode === 'crop') {
      setIsDraggingFocal(true);
      handleFocalDrag(e);
    }
  };

  const handleMouseMove = (e) => {
    if (isDraggingFocal && fitMode === 'crop') {
      handleFocalDrag(e);
    }
  };

  const handleMouseUp = () => {
    setIsDraggingFocal(false);
  };

  const handleDownload = async () => {
    if (!sourceImage) return;

    const highResCanvas = renderProcessedCanvas(sourceImage, {
      targetWidth: currentPreset.width,
      targetHeight: currentPreset.height,
      scaleMultiplier,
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

    const blob = await exportCanvasToBlob(highResCanvas, exportFormat, exportQuality);
    if (!blob) return;
    const ext = exportFormat === 'image/png' ? 'png' : exportFormat === 'image/webp' ? 'webp' : 'jpg';
    const filename = `${currentPreset.id}_${currentPreset.width * scaleMultiplier}x${currentPreset.height * scaleMultiplier}_${fitMode}.${ext}`;

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyClipboard = async () => {
    if (!sourceImage) return;

    try {
      const highResCanvas = renderProcessedCanvas(sourceImage, {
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

      const blob = await exportCanvasToBlob(highResCanvas, 'image/png');
      if (blob && navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([
          new window.ClipboardItem({ 'image/png': blob })
        ]);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-none border border-stone-300 overflow-hidden relative">
      
      {/* Top Preview Toolbar */}
      <div className="flex items-center justify-between px-4 sm:px-5 py-2.5 bg-white border-b border-stone-200 text-xs">
        
        {/* Frame Toggle Controls */}
        <div className="flex items-center gap-1">
          <span className="text-[11px] text-stone-400 uppercase tracking-wider font-semibold mr-1.5 hidden sm:inline">Mockup:</span>
          {[
            { id: 'auto', label: 'Auto' },
            { id: 'phone', label: 'Phone', icon: <Smartphone className="w-3.5 h-3.5" /> },
            { id: 'laptop', label: 'Laptop', icon: <Monitor className="w-3.5 h-3.5" /> },
            { id: 'tablet', label: 'Tablet', icon: <Tablet className="w-3.5 h-3.5" /> },
            { id: 'none', label: 'Frameless', icon: <Square className="w-3.5 h-3.5" /> }
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setDeviceFrame(f.id)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-none text-[11px] transition ${
                deviceFrame === f.id
                  ? 'bg-stone-900 text-white font-medium'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
              }`}
              title={`View in ${f.label} Frame`}
            >
              {f.icon}
              <span className="hidden md:inline">{f.label}</span>
            </button>
          ))}
        </div>

        {/* Action Buttons: Outlined Style */}
        <div className="flex items-center gap-2 shrink-0">
          {onOpenPrintSheet && (
            <button
              onClick={onOpenPrintSheet}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-900 rounded-none text-xs font-semibold border border-stone-400 transition whitespace-nowrap shrink-0"
              title="Layout multiple copies on photo paper or PDF"
            >
              <Printer className="w-3.5 h-3.5 text-stone-800" />
              <span>Print Sheet</span>
            </button>
          )}

          <button
            onClick={handleCopyClipboard}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-stone-50 text-stone-700 hover:text-stone-900 rounded-none text-xs font-medium border border-stone-300 transition whitespace-nowrap shrink-0 min-w-[76px] justify-center"
            title="Copy to clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-stone-900" /> : <Copy className="w-3.5 h-3.5 text-stone-500" />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-[#9b4d2b] hover:bg-[#833f22] text-white border border-[#9b4d2b] rounded-none text-xs font-semibold uppercase tracking-wider transition active:scale-98 shadow-xs whitespace-nowrap shrink-0"
            title={`Download ${currentPreset.name}`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
        </div>

      </div>

      {/* Main Canvas Stage (Warm Linen Editorial Backdrop) */}
      <div 
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="flex-1 min-h-[480px] p-6 flex items-center justify-center relative overflow-hidden bg-[#f4f2ec] border-y border-stone-200/50"
      >

        {/* Mockup Frame Wrapper */}
        <div className="relative max-w-full max-h-full flex items-center justify-center transition-all duration-200">
          
          {/* PHONE FRAME (Sleek Silver / Ceramic) */}
          {effectiveFrame === 'phone' && (
            <div className="relative p-3 bg-stone-900 rounded-[42px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.25)] border-4 border-stone-700/80 flex flex-col items-center">
              {/* Dynamic Island */}
              <div className="w-20 h-3.5 bg-black rounded-full mb-2 z-20 shadow-inner flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-stone-800 ml-auto mr-2" />
              </div>
              {/* Screen Container */}
              <div 
                className="relative overflow-hidden rounded-[28px] bg-black select-none cursor-crosshair shadow-inner"
                onMouseDown={handleMouseDown}
                onTouchStart={handleFocalDrag}
                onTouchMove={handleFocalDrag}
                style={{
                  maxHeight: '62vh',
                  maxWidth: '75vw',
                  aspectRatio: `${currentPreset.width} / ${currentPreset.height}`
                }}
              >
                <canvas ref={canvasRef} className="w-full h-full object-contain block" />
                {renderOverlays()}
              </div>
              {/* Home indicator bar */}
              <div className="w-28 h-1 bg-stone-500 rounded-full mt-2" />
            </div>
          )}

          {/* TABLET FRAME */}
          {effectiveFrame === 'tablet' && (
            <div className="relative p-3.5 bg-stone-900 rounded-[32px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.25)] border-4 border-stone-700/80 flex flex-col items-center">
              <div className="w-2 h-2 rounded-full bg-stone-700 mb-2" />
              <div 
                className="relative overflow-hidden rounded-xl bg-black select-none cursor-crosshair shadow-inner"
                onMouseDown={handleMouseDown}
                onTouchStart={handleFocalDrag}
                onTouchMove={handleFocalDrag}
                style={{
                  maxHeight: '62vh',
                  maxWidth: '80vw',
                  aspectRatio: `${currentPreset.width} / ${currentPreset.height}`
                }}
              >
                <canvas ref={canvasRef} className="w-full h-full object-contain block" />
                {renderOverlays()}
              </div>
            </div>
          )}

          {/* LAPTOP FRAME */}
          {effectiveFrame === 'laptop' && (
            <div className="relative flex flex-col items-center">
              <div className="p-2.5 bg-stone-900 rounded-t-xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.25)] border-4 border-b-0 border-stone-700/80 flex flex-col items-center">
                <div className="w-1.5 h-1.5 rounded-full bg-stone-700 mb-1" />
                <div 
                  className="relative overflow-hidden rounded-md bg-black select-none cursor-crosshair shadow-inner"
                  onMouseDown={handleMouseDown}
                  onTouchStart={handleFocalDrag}
                  onTouchMove={handleFocalDrag}
                  style={{
                    maxHeight: '58vh',
                    maxWidth: '82vw',
                    aspectRatio: `${currentPreset.width} / ${currentPreset.height}`
                  }}
                >
                  <canvas ref={canvasRef} className="w-full h-full object-contain block" />
                  {renderOverlays()}
                </div>
              </div>
              <div className="w-[106%] h-3 bg-stone-800 rounded-b-lg shadow-md border-t border-stone-700 flex justify-center">
                <div className="w-16 h-1 bg-stone-900 rounded-b-sm" />
              </div>
            </div>
          )}

          {/* FRAMELESS STUDIO CANVAS (Clean Floating Card with Paper Elevation) */}
          {effectiveFrame === 'none' && (
            <div 
              className="relative overflow-hidden rounded-none bg-white shadow-xl border border-stone-300 select-none cursor-crosshair"
              onMouseDown={handleMouseDown}
              onTouchStart={handleFocalDrag}
              onTouchMove={handleFocalDrag}
              style={{
                maxHeight: '64vh',
                maxWidth: '85vw',
                aspectRatio: `${currentPreset.width} / ${currentPreset.height}`
              }}
            >
              <canvas ref={canvasRef} className="w-full h-full object-contain block" />
              {renderOverlays()}
            </div>
          )}

        </div>

        {/* Processing Indicator */}
        {isProcessing && (
          <div className="absolute top-4 right-4 bg-white border border-stone-300 px-3 py-1 rounded-none text-[10px] text-stone-700 flex items-center gap-1.5 shadow-xs font-mono">
            <div className="w-1.5 h-1.5 rounded-none bg-stone-900 animate-pulse" />
            <span>PROCESSING</span>
          </div>
        )}

      </div>

      {/* Bottom Hint Bar */}
      <div className="px-5 py-2.5 bg-white flex items-center justify-between text-[11px] text-stone-500">
        <div>
          {fitMode === 'crop' ? (
            <span className="flex items-center gap-1 text-stone-700 font-medium">
              <Crosshair className="w-3.5 h-3.5 text-stone-500" />
              Click or drag on canvas to adjust subject focal center
            </span>
          ) : (
            <span className="text-stone-600">Padding active: 100% of photo content preserved</span>
          )}
        </div>

        <div className="font-mono text-stone-700 font-medium">
          {currentPreset.width} × {currentPreset.height} px ({currentPreset.aspectRatio})
        </div>
      </div>

    </div>
  );

  function renderOverlays() {
    return (
      <>
        {showGrid && (
          <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3 border border-white/20">
            <div className="border-r border-b border-white/20" />
            <div className="border-r border-b border-white/20" />
            <div className="border-b border-white/20" />
            <div className="border-r border-b border-white/20" />
            <div className="border-r border-b border-white/20" />
            <div className="border-b border-white/20" />
            <div className="border-r border-white/20" />
            <div className="border-r border-white/20" />
            <div />
          </div>
        )}

        {fitMode === 'crop' && (
          <div 
            className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 flex items-center justify-center transition-all duration-75"
            style={{
              left: `${focalX * 100}%`,
              top: `${focalY * 100}%`
            }}
          >
            <div className="w-6 h-6 rounded-none border border-white bg-black/40 shadow-sm flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-none bg-white" />
            </div>
          </div>
        )}
      </>
    );
  }
}
