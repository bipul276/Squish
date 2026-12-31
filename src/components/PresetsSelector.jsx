import React, { useState, useEffect } from 'react';
import { 
  PRESET_CATEGORIES, 
  PRESETS 
} from '../utils/presets';
import { 
  Search, 
  CheckSquare, 
  Square, 
  ArrowLeftRight, 
  Lock, 
  Unlock,
  Check,
  SlidersHorizontal,
  Printer
} from 'lucide-react';

export default function PresetsSelector({
  currentPreset,
  onSelectPreset,
  customDimensions,
  onChangeCustomDimensions,
  selectedPresetIds,
  onTogglePresetSelection,
  onSelectAllPresets,
  onDeselectAllPresets,
  onOpenPrintSheet
}) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [aspectLocked, setAspectLocked] = useState(false);
  const [widthDraft, setWidthDraft] = useState(String(customDimensions.width));
  const [heightDraft, setHeightDraft] = useState(String(customDimensions.height));

  useEffect(() => {
    setWidthDraft(String(customDimensions.width));
    setHeightDraft(String(customDimensions.height));
  }, [customDimensions.width, customDimensions.height]);

  const filteredPresets = PRESETS.filter(preset => {
    const matchesCategory = selectedCategory === 'all' || preset.category === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchesSearch = 
      preset.name.toLowerCase().includes(q) ||
      preset.platform.toLowerCase().includes(q) ||
      (preset.description && preset.description.toLowerCase().includes(q)) ||
      `${preset.width}x${preset.height}`.includes(q);
    return matchesCategory && matchesSearch;
  });

  const handleCustomWidthChange = (raw) => {
    setWidthDraft(raw);
    const parsed = parseInt(raw, 10);
    if (!Number.isFinite(parsed) || parsed < 1) return;
    const newW = Math.min(16000, parsed);
    if (aspectLocked && customDimensions.width > 0) {
      const ratio = customDimensions.height / customDimensions.width;
      const nextH = Math.max(1, Math.round(newW * ratio));
      onChangeCustomDimensions({ width: newW, height: nextH });
      setHeightDraft(String(nextH));
    } else {
      onChangeCustomDimensions({ ...customDimensions, width: newW });
    }
  };

  const handleCustomHeightChange = (raw) => {
    setHeightDraft(raw);
    const parsed = parseInt(raw, 10);
    if (!Number.isFinite(parsed) || parsed < 1) return;
    const newH = Math.min(16000, parsed);
    if (aspectLocked && customDimensions.height > 0) {
      const ratio = customDimensions.width / customDimensions.height;
      const nextW = Math.max(1, Math.round(newH * ratio));
      onChangeCustomDimensions({ width: nextW, height: newH });
      setWidthDraft(String(nextW));
    } else {
      onChangeCustomDimensions({ ...customDimensions, height: newH });
    }
  };

  const handleSwapCustomOrientation = () => {
    onChangeCustomDimensions({
      width: Math.max(1, customDimensions.height),
      height: Math.max(1, customDimensions.width)
    });
  };

  const applyCustomRatio = (ratioW, ratioH) => {
    const currentW = Math.max(1, customDimensions.width || 1920);
    const newH = Math.max(1, Math.round(currentW * (ratioH / ratioW)));
    onChangeCustomDimensions({ width: currentW, height: newH });
  };

  return (
    <div className="space-y-3.5 text-stone-800">
      
      {/* Category Pills (Wrap cleanly so all categories remain visible) */}
      <div className="flex flex-wrap items-center gap-1.5 pb-1 text-xs">
        {PRESET_CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1.5 rounded-none whitespace-nowrap transition-all font-medium text-xs ${
              selectedCategory === cat.id
                ? 'bg-stone-900 text-white'
                : 'bg-white text-stone-600 hover:text-stone-900 hover:bg-stone-100 border border-stone-300'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Custom Dimensions Panel */}
      {selectedCategory === 'custom' ? (
        <div className="bg-white border border-stone-300 rounded-none p-4 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-stone-200">
            <h3 className="text-xs font-semibold text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-stone-600" />
              Custom Resolution
            </h3>
            <span className="text-[11px] text-stone-500 font-mono">
              {(customDimensions.width / customDimensions.height).toFixed(2)}:1
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-stone-500 uppercase tracking-wider font-semibold mb-1">
                Width (px)
              </label>
              <input
                type="number"
                value={widthDraft}
                onChange={(e) => handleCustomWidthChange(e.target.value)}
                onBlur={() => setWidthDraft(String(customDimensions.width))}
                min="1"
                max="16000"
                className="w-full bg-white border border-stone-400 rounded-none px-3 py-2 text-xs text-stone-900 font-mono focus:outline-hidden focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
              />
            </div>
            <div>
              <label className="block text-[10px] text-stone-500 uppercase tracking-wider font-semibold mb-1">
                Height (px)
              </label>
              <input
                type="number"
                value={heightDraft}
                onChange={(e) => handleCustomHeightChange(e.target.value)}
                onBlur={() => setHeightDraft(String(customDimensions.height))}
                min="1"
                max="16000"
                className="w-full bg-white border border-stone-400 rounded-none px-3 py-2 text-xs text-stone-900 font-mono focus:outline-hidden focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
              />
            </div>
          </div>

          {/* Quick Ratios & Controls */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setAspectLocked(!aspectLocked)}
                className={`p-1.5 rounded-none border text-xs flex items-center gap-1 transition ${
                  aspectLocked 
                    ? 'bg-stone-900 text-white border-stone-900' 
                    : 'bg-white text-stone-600 border-stone-300 hover:text-stone-900'
                }`}
                title={aspectLocked ? 'Aspect Ratio Locked' : 'Aspect Ratio Free'}
              >
                {aspectLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                <span className="text-[10px]">Lock</span>
              </button>

              <button
                onClick={handleSwapCustomOrientation}
                className="p-1.5 bg-white hover:bg-stone-50 text-stone-600 hover:text-stone-900 border border-stone-300 rounded-none text-xs flex items-center gap-1 transition"
                title="Swap Width & Height"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span className="text-[10px]">Swap</span>
              </button>
            </div>

            <div className="flex items-center gap-1">
              {[
                { label: '16:9', w: 16, h: 9 },
                { label: '9:16', w: 9, h: 16 },
                { label: '1:1', w: 1, h: 1 },
                { label: '4:5', w: 4, h: 5 }
              ].map(r => (
                <button
                  key={r.label}
                  onClick={() => applyCustomRatio(r.w, r.h)}
                  className="px-2 py-1 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-none border border-stone-200 text-[10px] font-mono transition"
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => onSelectPreset({
              id: 'custom',
              name: `Custom (${customDimensions.width}×${customDimensions.height})`,
              category: 'custom',
              platform: 'Custom',
              width: customDimensions.width,
              height: customDimensions.height,
              aspectRatio: `${(customDimensions.width / customDimensions.height).toFixed(2)}:1`,
              deviceType: customDimensions.width >= customDimensions.height ? 'monitor' : 'phone'
            })}
            className="w-full py-2.5 bg-[#9b4d2b] hover:bg-[#833f22] text-white border border-[#9b4d2b] rounded-none text-xs font-semibold uppercase tracking-wider transition flex items-center justify-center gap-1.5 shadow-xs active:scale-98"
          >
            <Check className="w-3.5 h-3.5" />
            Apply Dimension
          </button>
        </div>
      ) : (
        <>
          {/* Search & Batch Selection Bar */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                placeholder="Search screen sizes or platforms..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-stone-400 rounded-none pl-8.5 pr-3 py-2 text-xs text-stone-900 placeholder-stone-400 focus:outline-hidden focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
              />
            </div>
            
            <div className="flex items-center gap-1">
              <button
                onClick={() => onSelectAllPresets(filteredPresets.map(p => p.id))}
                className="px-2.5 py-1.5 bg-white hover:bg-stone-50 text-stone-700 rounded-none text-[10px] font-medium transition border border-stone-300"
                title="Select all for batch export"
              >
                Select All
              </button>
              <button
                onClick={onDeselectAllPresets}
                className="px-2.5 py-1.5 bg-white hover:bg-stone-50 text-stone-400 hover:text-stone-700 rounded-none text-[10px] font-medium transition border border-stone-300"
                title="Clear selection"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Quick Jump: Print Sheet for Passports, IDs & Photo Prints */}
          {(selectedCategory === 'id-docs' || currentPreset?.category === 'id-docs' || selectedCategory === 'print' || currentPreset?.category === 'print') && onOpenPrintSheet && (
            <div className="p-3 bg-[#9b4d2b]/10 border border-[#9b4d2b]/30 flex items-center justify-between gap-2 animate-in fade-in duration-100">
              <div>
                <div className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                  <Printer className="w-3.5 h-3.5 text-[#9b4d2b]" />
                  <span>
                    {selectedCategory === 'print' || currentPreset?.category === 'print'
                      ? 'Print True-to-Scale Photo / Sheet'
                      : 'Print Multiple Passport Copies'}
                  </span>
                </div>
                <div className="text-[10px] text-stone-600 mt-0.5">
                  {selectedCategory === 'print' || currentPreset?.category === 'print'
                    ? `Send ${currentPreset?.name || '4×6" postcard'} to Print Studio for 100% scale PDF or A4 cutting layout.`
                    : 'Print 6+ copies on 4×6" or A4 sheet with true-to-scale PDF & cut guides.'}
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenPrintSheet}
                className="px-3 py-1.5 bg-[#9b4d2b] hover:bg-[#833f22] text-white text-[10px] font-semibold uppercase tracking-wider transition shrink-0 whitespace-nowrap shadow-2xs"
              >
                Print Sheet →
              </button>
            </div>
          )}

          {/* Presets List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[340px] overflow-y-auto pr-1">
            {filteredPresets.map((preset) => {
              const isCurrent = currentPreset.id === preset.id;
              const isSelectedForBatch = selectedPresetIds.includes(preset.id);

              return (
                <div
                  key={preset.id}
                  onClick={() => onSelectPreset(preset)}
                  title={preset.description}
                  className={`relative p-3 rounded-none border text-left cursor-pointer transition-all flex flex-col justify-between group ${
                    isCurrent
                      ? 'bg-stone-100 border-stone-900 text-stone-900'
                      : 'bg-white border-stone-200 hover:border-stone-400'
                  }`}
                >
                  {/* Top: Name & Batch checkbox */}
                  <div className="flex items-start justify-between gap-1">
                    <span className={`text-xs font-semibold leading-tight line-clamp-1 ${
                      isCurrent ? 'text-stone-900' : 'text-stone-800'
                    }`}>
                      {preset.name}
                    </span>

                    {/* Batch Toggle */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onTogglePresetSelection(preset.id);
                      }}
                      className="text-stone-400 hover:text-stone-800 transition p-0.5"
                      title={isSelectedForBatch ? 'Included in Batch' : 'Include in Batch'}
                    >
                      {isSelectedForBatch ? (
                        <CheckSquare className="w-3.5 h-3.5 text-stone-900" />
                      ) : (
                        <Square className="w-3.5 h-3.5 text-stone-300" />
                      )}
                    </button>
                  </div>

                  {preset.description && (preset.category === 'print' || preset.category === 'id-docs') && (
                    <div className="text-[10px] text-stone-500 truncate mt-1">
                      {preset.description}
                    </div>
                  )}

                  {/* Bottom: Resolution & Aspect Ratio */}
                  <div className="flex items-center justify-between text-[11px] text-stone-500 mt-2 font-mono">
                    <span className={isCurrent ? 'text-stone-900 font-medium' : 'text-stone-600'}>
                      {preset.width} × {preset.height}
                    </span>
                    <span className="px-1.5 py-0.5 rounded-none bg-stone-100 border border-stone-300 text-stone-700 text-[10px] font-sans">
                      {preset.aspectRatio}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
