import React from 'react';

export default function QualitySettings({
  exportFormat,
  onChangeExportFormat,
  exportQuality,
  onChangeExportQuality,
  scaleMultiplier,
  onChangeScaleMultiplier,
  sharpening,
  onChangeSharpening,
  fitStats
}) {
  return (
    <div className="bg-white border border-stone-300 rounded-none p-4 space-y-4 text-stone-800">
      
      {/* Title */}
      <div className="flex items-center justify-between pb-2 border-b border-stone-200">
        <label className="text-[11px] font-semibold text-stone-900 uppercase tracking-wider">
          Quality & Export Engine
        </label>
        <span className="text-[10px] text-stone-500 font-mono">
          Stepped Lanczos / Bicubic
        </span>
      </div>

      {/* Engine Status Note */}
      <div className="bg-stone-50 border border-stone-200 rounded-none p-3 text-[11px] text-stone-600 leading-relaxed space-y-1">
        <div className="text-stone-900 font-medium">
          Multi-Pass Stepped Resampling Active
        </div>
        <p className="text-stone-500">
          Iteratively downscales in 50% intervals to eliminate jagged moiré and keep fine texture lines razor-sharp.
        </p>
      </div>

      {/* Format Selection (PNG / WEBP / JPEG) */}
      <div>
        <label className="text-[11px] font-medium text-stone-500 mb-1.5 block uppercase tracking-wider">
          Output Format
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 'image/png', label: 'PNG', badge: 'Lossless' },
            { id: 'image/webp', label: 'WebP', badge: 'Next-Gen' },
            { id: 'image/jpeg', label: 'JPEG', badge: 'Standard' }
          ].map(fmt => (
            <button
              key={fmt.id}
              onClick={() => onChangeExportFormat(fmt.id)}
              className={`p-2.5 rounded-none border text-left transition ${
                exportFormat === fmt.id
                  ? 'bg-stone-100 border-stone-900 text-stone-900'
                  : 'bg-white border-stone-200 text-stone-600 hover:border-stone-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-900">{fmt.label}</span>
                <span className="text-[9px] text-stone-500 font-mono">{fmt.badge}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Quality Slider (for JPEG / WebP) */}
      {exportFormat !== 'image/png' && (
        <div className="bg-stone-50 border border-stone-200 rounded-none p-3 space-y-2 animate-in fade-in">
          <div className="flex justify-between text-[11px] text-stone-600">
            <span>Compression Quality</span>
            <span className="font-mono text-stone-900 font-semibold">
              {Math.round(exportQuality * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0.80"
            max="1.00"
            step="0.01"
            value={exportQuality}
            onChange={(e) => onChangeExportQuality(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-stone-200 rounded-none appearance-none cursor-pointer"
          />
        </div>
      )}

      {/* Retina Multiplier */}
      <div>
        <div className="flex justify-between items-center mb-1.5">
          <label className="text-[11px] font-medium text-stone-500 uppercase tracking-wider">
            Retina Density Multiplier
          </label>
          <span className="text-[10px] text-stone-500 font-mono">
            {fitStats?.targetDimensions || '—'}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { factor: 1, label: '1x Standard' },
            { factor: 2, label: '2x Retina' },
            { factor: 3, label: '3x Ultra' }
          ].map(m => (
            <button
              key={m.factor}
              onClick={() => onChangeScaleMultiplier(m.factor)}
              className={`py-2 px-2 rounded-none border text-center transition ${
                scaleMultiplier === m.factor
                  ? 'bg-stone-900 text-white border-stone-900 font-medium'
                  : 'bg-white border-stone-200 text-stone-600 hover:border-stone-400'
              }`}
            >
              <div className="text-xs">{m.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Unsharp Mask Sharpening Filter */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-[11px] font-medium text-stone-500 uppercase tracking-wider">
            Unsharp Mask Filter
          </label>
          <span className="text-[10px] text-stone-500 capitalize font-mono">{sharpening}</span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { id: 'none', label: 'Off' },
            { id: 'subtle', label: 'Subtle' },
            { id: 'balanced', label: 'Balanced' },
            { id: 'crisp', label: 'Crisp' }
          ].map(opt => (
            <button
              key={opt.id}
              onClick={() => onChangeSharpening(opt.id)}
              className={`py-1.5 text-center text-xs rounded-none border transition ${
                sharpening === opt.id
                  ? 'bg-stone-900 text-white border-stone-900 font-medium'
                  : 'bg-white border-stone-200 text-stone-600 hover:border-stone-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}
