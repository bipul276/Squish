import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { 
  Pipette, 
  Copy, 
  Check, 
  SlidersHorizontal
} from 'lucide-react';
import { 
  hexToHsv, 
  hsvToHex, 
  hsvToRgb 
} from '../utils/colorUtils';
import { sampleImageEdgeColors } from '../utils/imageResizer';

const CLASSY_PALETTES = {
  cafe: {
    label: 'Artisan Cafe & Earth',
    colors: [
      { name: 'Dark Roast Espresso', hex: '#261b17' },
      { name: 'Warm Terracotta', hex: '#b2654d' },
      { name: 'Roasted Hazelnut', hex: '#634735' },
      { name: 'Warm Ochre', hex: '#b58b54' },
      { name: 'Olive Green', hex: '#6b775f' },
      { name: 'Oat Milk Latte', hex: '#d6c5b3' },
      { name: 'Warm Sand', hex: '#e8dfd3' },
      { name: 'Alabaster Foam', hex: '#fbf9f5' }
    ]
  },
  neutrals: {
    label: 'Studio Neutrals',
    colors: [
      { name: 'Pure Black', hex: '#000000' },
      { name: 'Off-Black Charcoal', hex: '#1c1917' },
      { name: 'Stone Gray', hex: '#57534e' },
      { name: 'Muted Taupe', hex: '#8a8279' },
      { name: 'Sandstone', hex: '#d6d3d1' },
      { name: 'Warm Linen', hex: '#f0ebe1' },
      { name: 'Pure White', hex: '#ffffff' }
    ]
  },
  botanical: {
    label: 'Botanical & Sage',
    colors: [
      { name: 'Deep Cypress', hex: '#283329' },
      { name: 'Forest Moss', hex: '#44513d' },
      { name: 'Sage Leaf', hex: '#879780' },
      { name: 'Faded Herb', hex: '#a6b39f' },
      { name: 'Mist Sky', hex: '#c0c9cb' },
      { name: 'Soft Cream', hex: '#faf7f2' }
    ]
  }
};

export default function ColorWheelPicker({
  color,
  onChangeColor,
  sourceImage,
  title = 'Padding Color Wheel'
}) {
  const [pickerMode, setPickerMode] = useState('wheel'); // 'wheel' | 'rect'
  const [activePalette, setActivePalette] = useState('cafe');
  const [copied, setCopied] = useState(false);
  const [hsv, setHsv] = useState(() => hexToHsv(color || '#f7f6f2'));
  const [hexDraft, setHexDraft] = useState(() => (color || '#f7f6f2').replace(/^#/, '').toUpperCase());

  const wheelCanvasRef = useRef(null);
  const rectCanvasRef = useRef(null);
  const isDraggingRef = useRef(false);

  useEffect(() => {
    if (color) {
      setHexDraft(color.replace(/^#/, '').toUpperCase());
      setHsv(prev => {
        const currentHex = hsvToHex(prev.h, prev.s, prev.v);
        if (color.toLowerCase() !== currentHex.toLowerCase()) {
          return hexToHsv(color);
        }
        return prev;
      });
    }
  }, [color]);

  const imageEdgeColors = useMemo(() => {
    if (!sourceImage) return null;
    return sampleImageEdgeColors(sourceImage);
  }, [sourceImage]);

  // DRAW CIRCULAR COLOR WHEEL
  const drawWheel = useCallback(() => {
    const canvas = wheelCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(cx, cy) - 4;

    ctx.clearRect(0, 0, width, height);

    const imgData = ctx.createImageData(width, height);
    const data = imgData.data;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist <= radius) {
          let angle = Math.atan2(dy, dx) * (180 / Math.PI);
          if (angle < 0) angle += 360;

          const sat = dist / radius;
          const { r, g, b } = hsvToRgb(angle, sat, hsv.v);

          const idx = (y * width + x) * 4;
          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          data[idx + 3] = 255;
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);

    // Reticle cursor (Square reticle to match the user's request!)
    const radAngle = (hsv.h * Math.PI) / 180;
    const reticleDist = hsv.s * radius;
    const reticleX = cx + Math.cos(radAngle) * reticleDist;
    const reticleY = cy + Math.sin(radAngle) * reticleDist;

    ctx.save();
    ctx.lineWidth = 2;
    ctx.strokeStyle = hsv.v > 0.6 && hsv.s < 0.5 ? '#1c1917' : '#ffffff';
    ctx.strokeRect(reticleX - 5, reticleY - 5, 10, 10);
    ctx.restore();
  }, [hsv.h, hsv.s, hsv.v]);

  // DRAW 2D RECTANGLE
  const drawRect = useCallback(() => {
    const canvas = rectCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    const baseColor = hsvToHex(hsv.h, 1, 1);
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, width, height);

    const whiteGrad = ctx.createLinearGradient(0, 0, width, 0);
    whiteGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    whiteGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = whiteGrad;
    ctx.fillRect(0, 0, width, height);

    const blackGrad = ctx.createLinearGradient(0, 0, 0, height);
    blackGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    blackGrad.addColorStop(1, 'rgba(0, 0, 0, 1)');
    ctx.fillStyle = blackGrad;
    ctx.fillRect(0, 0, width, height);

    const cx = hsv.s * width;
    const cy = (1 - hsv.v) * height;

    ctx.save();
    ctx.lineWidth = 2;
    ctx.strokeStyle = hsv.v < 0.5 ? '#ffffff' : '#1c1917';
    ctx.strokeRect(cx - 5, cy - 5, 10, 10);
    ctx.restore();
  }, [hsv.h, hsv.s, hsv.v]);

  useEffect(() => {
    if (pickerMode === 'wheel') drawWheel();
    if (pickerMode === 'rect') drawRect();
  }, [pickerMode, drawWheel, drawRect]);

  const handleWheelPointer = (e) => {
    const canvas = wheelCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY;
    if (clientX === undefined || clientY === undefined) return;

    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const radius = Math.min(cx, cy) - 4;

    const dx = x - cx;
    const dy = y - cy;
    const dist = Math.min(radius, Math.sqrt(dx * dx + dy * dy));

    let angle = Math.atan2(dy, dx) * (180 / Math.PI);
    if (angle < 0) angle += 360;

    const sat = parseFloat((dist / radius).toFixed(3));
    const newHsv = { ...hsv, h: Math.round(angle), s: sat };
    setHsv(newHsv);
    onChangeColor(hsvToHex(newHsv.h, newHsv.s, newHsv.v));
  };

  const handleRectPointer = (e) => {
    const canvas = rectCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY;
    if (clientX === undefined || clientY === undefined) return;

    const s = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const v = Math.max(0, Math.min(1, 1 - (clientY - rect.top) / rect.height));

    const newHsv = { ...hsv, s: parseFloat(s.toFixed(3)), v: parseFloat(v.toFixed(3)) };
    setHsv(newHsv);
    onChangeColor(hsvToHex(newHsv.h, newHsv.s, newHsv.v));
  };

  const handleEyedropper = async () => {
    if (window.EyeDropper) {
      try {
        const eyeDropper = new window.EyeDropper();
        const result = await eyeDropper.open();
        if (result?.sRGBHex) {
          onChangeColor(result.sRGBHex);
          setHsv(hexToHsv(result.sRGBHex));
        }
      } catch {
        // User cancelled
      }
    }
  };

  const handleBrightnessChange = (val) => {
    const v = parseFloat(val);
    const newHsv = { ...hsv, v };
    setHsv(newHsv);
    onChangeColor(hsvToHex(newHsv.h, newHsv.s, newHsv.v));
  };

  const handleHueChange = (val) => {
    const h = parseInt(val, 10);
    const newHsv = { ...hsv, h };
    setHsv(newHsv);
    onChangeColor(hsvToHex(newHsv.h, newHsv.s, newHsv.v));
  };

  const handleHexInput = (hexStr) => {
    const sanitized = hexStr.replace(/[^0-9A-Fa-f]/g, '').toUpperCase().slice(0, 6);
    setHexDraft(sanitized);
    if (sanitized.length === 6) {
      const fullHex = `#${sanitized.toLowerCase()}`;
      onChangeColor(fullHex);
      setHsv(hexToHsv(fullHex));
    }
  };

  const handleHexBlur = () => {
    if (hexDraft.length === 3) {
      const expanded = `#${hexDraft.split('').map(c => c + c).join('').toLowerCase()}`;
      onChangeColor(expanded);
      setHsv(hexToHsv(expanded));
      setHexDraft(expanded.replace('#', '').toUpperCase());
    } else if (hexDraft.length !== 6) {
      setHexDraft((color || '#f7f6f2').replace(/^#/, '').toUpperCase());
    }
  };

  const copyHex = () => {
    navigator.clipboard?.writeText(color).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }).catch(() => {});
  };

  return (
    <div className="bg-white border border-stone-300 p-4 space-y-4 text-stone-900">
      
      {/* Top Header */}
      <div className="flex items-center justify-between pb-2 border-b border-stone-200">
        <span className="text-[11px] font-bold tracking-widest uppercase text-stone-700">
          {title}
        </span>

        <div className="flex items-center gap-1.5">
          {typeof window !== 'undefined' && 'EyeDropper' in window && (
            <button
              onClick={handleEyedropper}
              className="w-7 h-7 flex items-center justify-center text-stone-800 hover:bg-stone-900 hover:text-white transition border border-stone-300"
              title="Sample color from image"
            >
              <Pipette className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Square Mode Switcher */}
          <div className="flex items-center border border-stone-300 text-[10px]">
            <button
              onClick={() => setPickerMode('wheel')}
              className={`px-2.5 py-1 transition font-medium ${
                pickerMode === 'wheel' ? 'bg-stone-900 text-white' : 'bg-white text-stone-600 hover:text-stone-900 hover:bg-stone-50'
              }`}
            >
              Wheel
            </button>
            <button
              onClick={() => setPickerMode('rect')}
              className={`px-2.5 py-1 transition font-medium border-l border-stone-300 ${
                pickerMode === 'rect' ? 'bg-stone-900 text-white' : 'bg-white text-stone-600 hover:text-stone-900 hover:bg-stone-50'
              }`}
            >
              Spectrum
            </button>
          </div>
        </div>
      </div>

      {/* Visual Canvas Area */}
      <div className="flex flex-col items-center justify-center pt-1">
        {pickerMode === 'wheel' ? (
          <div className="relative flex flex-col items-center w-full">
            <canvas
              ref={wheelCanvasRef}
              width={180}
              height={180}
              onMouseDown={(e) => { isDraggingRef.current = true; handleWheelPointer(e); }}
              onMouseMove={(e) => { if (isDraggingRef.current) handleWheelPointer(e); }}
              onMouseUp={() => { isDraggingRef.current = false; }}
              onMouseLeave={() => { isDraggingRef.current = false; }}
              onTouchStart={handleWheelPointer}
              onTouchMove={handleWheelPointer}
              className="cursor-crosshair border border-stone-300 select-none block"
            />
            <div className="w-full mt-3 space-y-1">
              <div className="flex justify-between text-[10px] text-stone-600 font-mono">
                <span>Lightness</span>
                <span className="font-bold text-stone-900">{Math.round(hsv.v * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={hsv.v}
                onChange={(e) => handleBrightnessChange(e.target.value)}
                style={{
                  background: `linear-gradient(to right, #000000, ${hsvToHex(hsv.h, hsv.s, 1)})`
                }}
                className="w-full h-2 appearance-none cursor-pointer border border-stone-300"
              />
            </div>
          </div>
        ) : (
          <div className="w-full space-y-2.5">
            <canvas
              ref={rectCanvasRef}
              width={260}
              height={130}
              onMouseDown={(e) => { isDraggingRef.current = true; handleRectPointer(e); }}
              onMouseMove={(e) => { if (isDraggingRef.current) handleRectPointer(e); }}
              onMouseUp={() => { isDraggingRef.current = false; }}
              onMouseLeave={() => { isDraggingRef.current = false; }}
              onTouchStart={handleRectPointer}
              onTouchMove={handleRectPointer}
              className="w-full h-32 cursor-crosshair border border-stone-300 select-none block"
            />
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-stone-600 font-mono">
                <span>Hue</span>
                <span className="font-bold text-stone-900">{hsv.h}°</span>
              </div>
              <input
                type="range"
                min="0"
                max="360"
                step="1"
                value={hsv.h}
                onChange={(e) => handleHueChange(e.target.value)}
                style={{
                  background: 'linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)'
                }}
                className="w-full h-2 appearance-none cursor-pointer border border-stone-300"
              />
            </div>
          </div>
        )}
      </div>

      {/* Hex & Color Preview Bar (Square) */}
      <div className="flex items-center gap-2 pt-1">
        <div 
          className="w-8 h-8 border border-stone-900 shrink-0 transition-colors"
          style={{ backgroundColor: color }}
        />

        <div className="flex-1 flex items-center bg-white border border-stone-300 px-2.5 py-1.5 focus-within:border-stone-900 transition">
          <span className="text-stone-400 font-mono text-xs select-none mr-1">#</span>
          <input
            type="text"
            value={hexDraft}
            onChange={(e) => handleHexInput(e.target.value)}
            onBlur={handleHexBlur}
            maxLength={7}
            className="w-full bg-transparent text-xs text-stone-900 font-mono uppercase focus:outline-hidden tracking-wider font-bold"
            placeholder="FFFFFF"
          />
          <button
            onClick={copyHex}
            className="text-stone-500 hover:text-stone-900 transition p-0.5 ml-1"
            title="Copy HEX"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-stone-900" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="relative">
          <input
            type="color"
            value={color}
            onChange={(e) => {
              onChangeColor(e.target.value);
              setHsv(hexToHsv(e.target.value));
            }}
            className="w-8 h-8 opacity-0 absolute inset-0 cursor-pointer"
            title="Open System Color Picker"
          />
          <div className="w-8 h-8 border border-stone-300 bg-white hover:bg-stone-100 flex items-center justify-center text-stone-700 transition">
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      {/* Auto Sampled Edge Colors from Photo (Sharp Squares) */}
      {imageEdgeColors && (
        <div className="pt-2 border-t border-stone-200 space-y-1.5">
          <div className="flex items-center justify-between text-[10px] text-stone-500">
            <span className="font-semibold uppercase tracking-wider">Sampled from Photo Edges</span>
            <span className="text-[9px] text-stone-400 uppercase font-mono">Auto Match</span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {[
              { label: 'Top', hex: imageEdgeColors.top },
              { label: 'Bottom', hex: imageEdgeColors.bottom },
              { label: 'Left', hex: imageEdgeColors.left },
              { label: 'Right', hex: imageEdgeColors.right },
              { label: 'Dominant', hex: imageEdgeColors.dominant }
            ].map((edge) => (
              <button
                key={edge.label}
                onClick={() => {
                  onChangeColor(edge.hex);
                  setHsv(hexToHsv(edge.hex));
                }}
                className={`flex flex-col items-center gap-1 p-1 border transition group ${
                  color.toLowerCase() === edge.hex.toLowerCase()
                    ? 'border-stone-900 bg-stone-100'
                    : 'border-stone-200 hover:border-stone-400 bg-white'
                }`}
                title={`Match ${edge.label} edge: ${edge.hex}`}
              >
                <div 
                  className="w-5 h-5 border border-black/20" 
                  style={{ backgroundColor: edge.hex }}
                />
                <span className="text-[9px] text-stone-600 group-hover:text-stone-900 truncate max-w-full font-medium">
                  {edge.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Curated Warm Editorial Palettes (Sharp Squares) */}
      <div className="pt-2 border-t border-stone-200 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-stone-600 font-bold uppercase tracking-wider">
            Curated Palettes
          </span>
          <div className="flex items-center border border-stone-300 text-[10px]">
            {Object.keys(CLASSY_PALETTES).map((pKey, idx) => (
              <button
                key={pKey}
                onClick={() => setActivePalette(pKey)}
                className={`px-2 py-0.5 transition capitalize ${
                  idx !== 0 ? 'border-l border-stone-300' : ''
                } ${
                  activePalette === pKey ? 'bg-stone-900 text-white font-medium' : 'bg-white text-stone-600 hover:text-stone-900'
                }`}
              >
                {pKey}
              </button>
            ))}
          </div>
        </div>

        {/* Sharp Square Swatches */}
        <div className="grid grid-cols-8 gap-1.5">
          {CLASSY_PALETTES[activePalette].colors.map(c => {
            const isSelected = color.toLowerCase() === c.hex.toLowerCase();
            return (
              <button
                key={c.hex}
                onClick={() => {
                  onChangeColor(c.hex);
                  setHsv(hexToHsv(c.hex));
                }}
                style={{ backgroundColor: c.hex }}
                className={`w-6 h-6 border transition-all ${
                  isSelected 
                    ? 'border-stone-900 scale-110 shadow-sm ring-2 ring-stone-900' 
                    : 'border-stone-300 hover:border-stone-700'
                }`}
                title={`${c.name} (${c.hex})`}
              />
            );
          })}
        </div>
      </div>

    </div>
  );
}
