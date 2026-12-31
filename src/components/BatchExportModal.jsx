import React, { useState } from 'react';
import { 
  X, 
  Download, 
  Archive, 
  Check, 
  Loader2 
} from 'lucide-react';
import JSZip from 'jszip';
import { PRESETS } from '../utils/presets';
import { renderProcessedCanvas, exportCanvasToBlob } from '../utils/imageResizer';

export default function BatchExportModal({
  isOpen,
  onClose,
  sourceImage,
  selectedPresetIds,
  onTogglePresetSelection,
  onSelectAllPresets,
  onDeselectAllPresets,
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
  scaleMultiplier,
  exportFormat,
  exportQuality
}) {
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, currentName: '' });

  if (!isOpen) return null;

  const selectedPresets = PRESETS.filter(p => selectedPresetIds.includes(p.id));

  const handleStartBatchExport = async () => {
    if (!sourceImage || selectedPresets.length === 0) return;

    setIsExporting(true);
    setProgress({ current: 0, total: selectedPresets.length, currentName: 'Preparing archive...' });

    const zip = new JSZip();
    const folder = zip.folder('Squish_Exports');
    const ext = exportFormat === 'image/png' ? 'png' : exportFormat === 'image/webp' ? 'webp' : 'jpg';

    let manifestText = `Squish - Batch Export Manifest\n`;
    manifestText += `Date: ${new Date().toLocaleString()}\n`;
    manifestText += `Original Resolution: ${sourceImage.naturalWidth || sourceImage.width} x ${sourceImage.naturalHeight || sourceImage.height}\n`;
    manifestText += `Fitting Mode: ${fitMode.toUpperCase()}\n`;
    manifestText += `Scale Multiplier: ${scaleMultiplier}x\n`;
    manifestText += `Format: ${exportFormat}\n\n`;
    manifestText += `Files Generated:\n`;

    for (let i = 0; i < selectedPresets.length; i++) {
      const preset = selectedPresets[i];
      setProgress({
        current: i + 1,
        total: selectedPresets.length,
        currentName: `Rendering ${preset.name}...`
      });

      await new Promise(r => setTimeout(r, 40));

      const canvas = renderProcessedCanvas(sourceImage, {
        targetWidth: preset.width,
        targetHeight: preset.height,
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

      const blob = await exportCanvasToBlob(canvas, exportFormat, exportQuality);
      if (!blob) continue;
      const filename = `${preset.id}_${preset.width * scaleMultiplier}x${preset.height * scaleMultiplier}_${fitMode}.${ext}`;

      folder.file(filename, blob);
      manifestText += `- ${filename} | ${preset.name} | ${preset.aspectRatio}\n`;
    }

    folder.file('manifest.txt', manifestText);

    setProgress({
      current: selectedPresets.length,
      total: selectedPresets.length,
      currentName: 'Compressing package...'
    });

    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Squish_Bundle_${selectedPresets.length}_screens.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setIsExporting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white border border-stone-300 rounded-none w-full max-w-lg max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-none bg-stone-100 border border-stone-300 flex items-center justify-center text-stone-900">
              <Archive className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                Batch Export Package
              </h3>
              <p className="text-[11px] text-stone-500">
                Package selected screens into a high-fidelity ZIP archive.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isExporting}
            className="w-7 h-7 flex items-center justify-center rounded-none text-stone-500 hover:text-stone-900 hover:bg-stone-100 border border-transparent hover:border-stone-300 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 flex-1 overflow-y-auto space-y-4">
          
          {isExporting ? (
            <div className="py-10 flex flex-col items-center justify-center space-y-4 text-center">
              <Loader2 className="w-8 h-8 text-stone-700 animate-spin" />
              <div>
                <h4 className="text-xs font-semibold text-stone-900 mb-1 uppercase tracking-wider">
                  Rendering High-Fidelity Images
                </h4>
                <p className="text-[11px] text-stone-500 font-mono">
                  {progress.currentName}
                </p>
              </div>
              <div className="w-full max-w-xs bg-stone-100 rounded-none h-1.5 overflow-hidden border border-stone-300">
                <div 
                  className="bg-stone-900 h-full transition-all duration-200"
                  style={{ width: `${(progress.current / progress.total) * 100}%` }}
                />
              </div>
              <span className="text-[10px] text-stone-400 font-mono">
                {progress.current} of {progress.total} completed
              </span>
            </div>
          ) : (
            <>
              {/* Presets Header & Bulk Select */}
              <div className="flex items-center justify-between text-xs">
                <span className="text-stone-800 font-medium">
                  Select Screen Sizes ({selectedPresets.length})
                </span>
                <div className="flex items-center gap-2 text-[11px]">
                  <button
                    onClick={() => onSelectAllPresets(PRESETS.map(p => p.id))}
                    className="text-stone-600 hover:text-stone-900 font-medium"
                  >
                    Select All
                  </button>
                  <span className="text-stone-300">•</span>
                  <button
                    onClick={onDeselectAllPresets}
                    className="text-stone-400 hover:text-stone-700"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {/* Preset Checklist */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-1">
                {PRESETS.map(preset => {
                  const isChecked = selectedPresetIds.includes(preset.id);
                  return (
                    <div
                      key={preset.id}
                      onClick={() => onTogglePresetSelection(preset.id)}
                      className={`p-2.5 rounded-none border flex items-center justify-between cursor-pointer transition ${
                        isChecked
                          ? 'bg-stone-100 border-stone-900 text-stone-900'
                          : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-stone-900 leading-tight">
                          {preset.name}
                        </span>
                        <span className="text-[10px] text-stone-400 font-mono">
                          {preset.width * scaleMultiplier} × {preset.height * scaleMultiplier}
                        </span>
                      </div>
                      <div className={`w-4 h-4 rounded-none border flex items-center justify-center ${
                        isChecked ? 'bg-stone-900 border-stone-900 text-white' : 'border-stone-400 bg-white'
                      }`}>
                        {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Export Settings Summary */}
              <div className="bg-stone-50 border border-stone-200 rounded-none p-3 text-[11px] space-y-1 text-stone-600 font-mono">
                <div className="flex justify-between">
                  <span>Fitting Mode:</span>
                  <span className="text-stone-900 capitalize font-medium">{fitMode}</span>
                </div>
                <div className="flex justify-between">
                  <span>Format:</span>
                  <span className="text-stone-900 uppercase font-medium">{exportFormat.split('/')[1]}</span>
                </div>
                <div className="flex justify-between">
                  <span>Density:</span>
                  <span className="text-stone-900 font-medium">{scaleMultiplier}x Retina Multiplier</span>
                </div>
              </div>
            </>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-stone-200 bg-stone-50/50 flex items-center justify-end gap-2.5">
          <button
            onClick={onClose}
            disabled={isExporting}
            className="px-3.5 py-1.5 rounded-none text-xs font-medium text-stone-600 hover:text-stone-900 transition border border-transparent hover:border-stone-300"
          >
            Cancel
          </button>

          <button
            onClick={handleStartBatchExport}
            disabled={isExporting || selectedPresets.length === 0}
            className="px-4 py-2 bg-[#9b4d2b] hover:bg-[#833f22] text-white border border-[#9b4d2b] rounded-none text-xs font-semibold uppercase tracking-wider transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 shadow-xs active:scale-98"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Generate ZIP ({selectedPresets.length})</span>
          </button>
        </div>

      </div>
    </div>
  );
}
