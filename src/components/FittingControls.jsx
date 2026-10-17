import React from 'react';
import { 
  Maximize2, 
  Crop, 
  Scaling, 
  Grid3X3, 
  ZoomIn 
} from 'lucide-react';
import { FITTING_MODES, ANCHOR_POINTS, PADDING_BACKGROUND_TYPES } from '../utils/presets';
import ColorWheelPicker from './ColorWheelPicker';

export default function FittingControls({
  fitMode,
  onChangeFitMode,
  paddingBgType,
  onChangePaddingBgType,
  paddingBgColor,
  onChangePaddingBgColor,
  paddingAlignX,
  onChangePaddingAlignX,
  paddingAlignY,
  onChangePaddingAlignY,
  addShadow,
  onChangeAddShadow,
  blurAmount,
  onChangeBlurAmount,
  blurBrightness,
  onChangeBlurBrightness,
  focalX,
  onChangeFocalX,
  focalY,
  onChangeFocalY,
  zoom,
  onChangeZoom,
  showGrid,
  onChangeShowGrid,
  fitStats,
  sourceImage
}) {
  const handleAnchorClick = (anchor) => {
    onChangeFocalX(anchor.x);
    onChangeFocalY(anchor.y);
  };

  return (
    <div className="bg-white border border-stone-300 p-4 space-y-4 text-stone-900">
      
      {/* Mode Switcher */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-[11px] font-bold text-stone-600 uppercase tracking-widest">
            Layout Fitting Mode
          </label>
          <span className="text-[10px] text-stone-500 font-mono">
            {fitMode === 'pad' ? '100% Intact' : fitMode === 'crop' ? 'Full Bleed' : 'Distorted'}
          </span>
        </div>

        {/* Square 3-Segment Button Bar */}
        <div className="grid grid-cols-3 border border-stone-300 text-xs">
          {FITTING_MODES.map((mode, idx) => {
            const isSelected = fitMode === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => onChangeFitMode(mode.id)}
                className={`py-2 px-2 text-center transition-all flex flex-col items-center gap-1 ${
                  idx !== 0 ? 'border-l border-stone-300' : ''
                } ${
                  isSelected
                    ? 'bg-stone-900 text-white font-medium'
                    : 'bg-white text-stone-700 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  {mode.id === 'pad' && <Scaling className="w-3.5 h-3.5" />}
                  {mode.id === 'crop' && <Crop className="w-3.5 h-3.5" />}
                  {mode.id === 'stretch' && <Maximize2 className="w-3.5 h-3.5" />}
                  <span className="text-xs uppercase tracking-wider">{mode.id === 'pad' ? 'Padding' : mode.id === 'crop' ? 'Crop' : 'Stretch'}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* METHOD A: PADDING CONTROLS (Fit / Letterbox)                       */}
      {/* ------------------------------------------------------------------ */}
      {fitMode === 'pad' && (
        <div className="space-y-4 pt-1 animate-in fade-in duration-150">
          
          {/* Background Type Selector (Square Tabs) */}
          <div>
            <label className="text-[11px] font-bold text-stone-600 mb-1.5 block uppercase tracking-wider">
              Background Style
            </label>
            <div className="grid grid-cols-3 border border-stone-300 text-xs">
              {PADDING_BACKGROUND_TYPES.map((type, idx) => (
                <button
                  key={type.id}
                  onClick={() => onChangePaddingBgType(type.id)}
                  className={`py-1.5 px-2 text-xs transition uppercase tracking-wider font-medium ${
                    idx !== 0 ? 'border-l border-stone-300' : ''
                  } ${
                    paddingBgType === type.id
                      ? 'bg-stone-900 text-white'
                      : 'bg-white text-stone-700 hover:text-stone-900 hover:bg-stone-50'
                  }`}
                >
                  {type.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* SOLID COLOR PICKER WITH SQUARE WHEEL & SWATCHES */}
          {paddingBgType === 'solid' && (
            <ColorWheelPicker
              color={paddingBgColor}
              onChangeColor={onChangePaddingBgColor}
              sourceImage={sourceImage}
            />
          )}

          {/* Blurred Background Options */}
          {paddingBgType === 'blur' && (
            <div className="bg-stone-50 border border-stone-300 p-3.5 space-y-3">
              <div>
                <div className="flex justify-between text-[11px] text-stone-600 mb-1.5 font-mono">
                  <span>Blur Radius</span>
                  <span className="text-stone-900 font-bold">{blurAmount}px</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="60"
                  value={blurAmount}
                  onChange={(e) => onChangeBlurAmount(parseInt(e.target.value, 10))}
                  className="w-full h-1.5 bg-stone-300 appearance-none cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-stone-600 mb-1.5 font-mono">
                  <span>Backdrop Luminance</span>
                  <span className="text-stone-900 font-bold">{Math.round(blurBrightness * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="1.0"
                  step="0.05"
                  value={blurBrightness}
                  onChange={(e) => onChangeBlurBrightness(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-stone-300 appearance-none cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-stone-200">
                <span className="text-[11px] text-stone-700 uppercase tracking-wider font-medium">Soft Frame Shadow</span>
                <button
                  onClick={() => onChangeAddShadow(!addShadow)}
                  className={`w-8 h-4 border border-stone-400 transition-colors relative flex items-center ${
                    addShadow ? 'bg-stone-900' : 'bg-stone-200'
                  }`}
                >
                  <span className={`block w-3 h-3 bg-white transition-transform ${
                    addShadow ? 'translate-x-4' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>
            </div>
          )}

          {/* Alignment controls (Square Segmented) */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-[10px] text-stone-500 uppercase tracking-wider font-bold mb-1">
                Horizontal
              </label>
              <div className="grid grid-cols-3 border border-stone-300 text-[11px]">
                {['left', 'center', 'right'].map((align, idx) => (
                  <button
                    key={align}
                    onClick={() => onChangePaddingAlignX(align)}
                    className={`py-1 capitalize transition ${
                      idx !== 0 ? 'border-l border-stone-300' : ''
                    } ${
                      paddingAlignX === align
                        ? 'bg-stone-900 text-white font-medium'
                        : 'bg-white text-stone-700 hover:text-stone-900 hover:bg-stone-50'
                    }`}
                  >
                    {align}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] text-stone-500 uppercase tracking-wider font-bold mb-1">
                Vertical
              </label>
              <div className="grid grid-cols-3 border border-stone-300 text-[11px]">
                {['top', 'center', 'bottom'].map((align, idx) => (
                  <button
                    key={align}
                    onClick={() => onChangePaddingAlignY(align)}
                    className={`py-1 capitalize transition ${
                      idx !== 0 ? 'border-l border-stone-300' : ''
                    } ${
                      paddingAlignY === align
                        ? 'bg-stone-900 text-white font-medium'
                        : 'bg-white text-stone-700 hover:text-stone-900 hover:bg-stone-50'
                    }`}
                  >
                    {align}
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* METHOD B: CROP CONTROLS (Fill / Cover / Focal Point)              */}
      {/* ------------------------------------------------------------------ */}
      {fitMode === 'crop' && (
        <div className="space-y-4 pt-1 animate-in fade-in duration-150">
          
          {/* 9-Point Focal Anchor Grid (Strict Square Boxes) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider">
                Focal Alignment (Square Grid)
              </label>
              <span className="text-[10px] text-stone-500 font-mono">
                {Math.round(focalX * 100)}%, {Math.round(focalY * 100)}%
              </span>
            </div>

            <div className="flex items-center gap-3.5">
              {/* 3x3 Square Boxes */}
              <div className="grid grid-cols-3 border border-stone-300 w-27 h-27 shrink-0">
                {ANCHOR_POINTS.map((anchor) => {
                  const isCurrentAnchor = 
                    Math.abs(focalX - anchor.x) < 0.15 && Math.abs(focalY - anchor.y) < 0.15;

                  return (
                    <button
                      key={anchor.id}
                      onClick={() => handleAnchorClick(anchor)}
                      className={`border border-stone-200 transition-all flex items-center justify-center ${
                        isCurrentAnchor
                          ? 'bg-stone-900 text-white'
                          : 'bg-white hover:bg-stone-100'
                      }`}
                      title={anchor.label}
                    >
                      <div className={`w-2 h-2 ${
                        isCurrentAnchor ? 'bg-white' : 'bg-stone-400'
                      }`} />
                    </button>
                  );
                })}
              </div>

              {/* Sliders for fine-tuning */}
              <div className="flex-1 space-y-2">
                <div>
                  <div className="flex justify-between text-[10px] text-stone-600 mb-0.5 font-mono">
                    <span>X Focus</span>
                    <span className="font-bold text-stone-900">{Math.round(focalX * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={focalX}
                    onChange={(e) => onChangeFocalX(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-stone-300 appearance-none cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[10px] text-stone-600 mb-0.5 font-mono">
                    <span>Y Focus</span>
                    <span className="font-bold text-stone-900">{Math.round(focalY * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={focalY}
                    onChange={(e) => onChangeFocalY(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-stone-300 appearance-none cursor-pointer"
                  />
                </div>

                <button
                  onClick={() => { onChangeFocalX(0.5); onChangeFocalY(0.5); }}
                  className="text-[10px] text-stone-500 hover:text-stone-900 underline"
                >
                  Reset to Center
                </button>
              </div>
            </div>
          </div>

          {/* Zoom Slider */}
          <div className="bg-stone-50 border border-stone-300 p-3 space-y-1.5">
            <div className="flex justify-between text-[11px] text-stone-700 uppercase tracking-wider font-medium">
              <span className="flex items-center gap-1.5">
                <ZoomIn className="w-3.5 h-3.5 text-stone-500" />
                Focal Zoom Scale
              </span>
              <span className="font-mono text-stone-900 font-bold">{zoom.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="1.0"
              max="2.5"
              step="0.05"
              value={zoom}
              onChange={(e) => onChangeZoom(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-stone-300 appearance-none cursor-pointer"
            />
          </div>

          {/* Rule of Thirds Guide Lines */}
          <div className="flex items-center justify-between bg-stone-50 p-2.5 border border-stone-300">
            <span className="text-[11px] text-stone-700 uppercase tracking-wider font-medium flex items-center gap-1.5">
              <Grid3X3 className="w-3.5 h-3.5 text-stone-500" />
              Rule of Thirds Overlay
            </span>
            <button
              onClick={() => onChangeShowGrid(!showGrid)}
              className={`w-8 h-4 border border-stone-400 transition-colors relative flex items-center ${
                showGrid ? 'bg-stone-900' : 'bg-stone-200'
              }`}
            >
              <span className={`block w-3 h-3 bg-white transition-transform ${
                showGrid ? 'translate-x-4' : 'translate-x-0.5'
              }`} />
            </button>
          </div>

        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* METHOD C: STRETCH                                                  */}
      {/* ------------------------------------------------------------------ */}
      {fitMode === 'stretch' && (
        <div className="p-3 bg-stone-100 border border-stone-300 text-stone-700 text-xs">
          <p className="text-[11px] leading-relaxed">
            Image will be stretched without preserving aspect ratio to match {fitStats?.targetDimensions || 'the target frame'}.
          </p>
        </div>
      )}

    </div>
  );
}
