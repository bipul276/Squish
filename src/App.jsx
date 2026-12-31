import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Header from './components/Header';
import PresetsSelector from './components/PresetsSelector';
import FittingControls from './components/FittingControls';
import QualitySettings from './components/QualitySettings';
import ImageStatsBar from './components/ImageStatsBar';
import PreviewCanvas from './components/PreviewCanvas';
import MultiDeviceGrid from './components/MultiDeviceGrid';
import CompareView from './components/CompareView';
import BatchExportModal from './components/BatchExportModal';
import PipelineTunnel from './components/PipelineTunnel';
import FormatConverter from './components/FormatConverter';
import PixelResizer from './components/PixelResizer';
import SizeReducer from './components/SizeReducer';
import PrintSheetStudio from './components/PrintSheetStudio';
import { PRESETS } from './utils/presets';
import { SAMPLE_IMAGES } from './utils/sampleImages';
import { calculateFitStats, formatBytes } from './utils/imageResizer';
import { 
  Upload, 
  Monitor, 
  Crop, 
  ShieldCheck 
} from 'lucide-react';

export default function App() {
  // Image State
  const [sourceImage, setSourceImage] = useState(null);
  const [imageMeta, setImageMeta] = useState({ name: 'Soul Coffee & Window Light', size: 'Original Sample', mimeType: 'image/jpeg' });
  const [uploadError, setUploadError] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // View Mode: 'single' | 'multi' | 'compare'
  const [activeView, setActiveView] = useState('single');

  // Sidebar Tab: 'presets' | 'fitting' | 'quality'
  const [sidebarTab, setSidebarTab] = useState('presets');

  // Active Screen Preset
  const [currentPreset, setCurrentPreset] = useState(PRESETS[0]); // Instagram Square or iPhone
  const [customDimensions, setCustomDimensions] = useState({ width: 1920, height: 1080 });

  // Batch Export Selection
  const [selectedPresetIds, setSelectedPresetIds] = useState([
    'phone-iphone16promax',
    'ig-square',
    'ig-story',
    'display-4k',
    'yt-thumb'
  ]);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);

  // Fitting Settings
  const [fitMode, setFitMode] = useState('pad'); // 'pad' | 'crop' | 'stretch'
  const [paddingBgType, setPaddingBgType] = useState('blur'); // 'blur' | 'solid' | 'transparent'
  const [paddingBgColor, setPaddingBgColor] = useState('#f7f6f2');
  const [paddingAlignX, setPaddingAlignX] = useState('center');
  const [paddingAlignY, setPaddingAlignY] = useState('center');
  const [addShadow, setAddShadow] = useState(true);
  const [blurAmount, setBlurAmount] = useState(28);
  const [blurBrightness, setBlurBrightness] = useState(0.85);

  // Crop & Focal Settings
  const [focalX, setFocalX] = useState(0.5);
  const [focalY, setFocalY] = useState(0.5);
  const [zoom, setZoom] = useState(1.0);
  const [showGrid, setShowGrid] = useState(true);

  // Quality Engine Settings
  const [scaleMultiplier, setScaleMultiplier] = useState(1); // 1x, 2x, 3x (Retina)
  const [sharpening, setSharpening] = useState('subtle'); // 'none' | 'subtle' | 'balanced' | 'crisp'
  const [exportFormat, setExportFormat] = useState('image/png'); // 'image/png' | 'image/webp' | 'image/jpeg'
  const [exportQuality, setExportQuality] = useState(0.98);

  // Load initial demo sample image on mount
  useEffect(() => {
    const defaultSample = SAMPLE_IMAGES[0];
    const dataUrl = defaultSample.getDataUrl();
    const base64Part = dataUrl.split(',')[1] || '';
    const sampleBytes = Math.floor((base64Part.length * 3) / 4);
    const img = new Image();
    img.onload = () => {
      setSourceImage(img);
      setImageMeta({
        name: defaultSample.title,
        size: formatBytes(sampleBytes),
        fileSizeBytes: sampleBytes,
        mimeType: 'image/jpeg'
      });
    };
    img.src = dataUrl;
  }, []);

  // Compute live analytical statistics
  const fitStats = useMemo(() => {
    if (!sourceImage || !currentPreset) return null;
    return calculateFitStats(sourceImage, currentPreset, {
      fitMode,
      scaleMultiplier
    });
  }, [sourceImage, currentPreset, fitMode, scaleMultiplier]);

  // Handle local file upload
  const handleImageFile = useCallback((file) => {
    if (!file) return;
    const isImageMime = file.type?.startsWith('image/');
    const isImageExt = /\.(png|jpe?g|webp|gif|bmp|svg|avif|ico)$/i.test(file.name || '');
    if (!isImageMime && !isImageExt) {
      setUploadError(`Unsupported file "${file.name}". Please upload PNG, JPEG, WebP, GIF, AVIF, or SVG.`);
      return;
    }

    setUploadError(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        if ((img.naturalWidth || img.width) <= 0 || (img.naturalHeight || img.height) <= 0) {
          setUploadError(`Unable to decode dimensions for "${file.name}".`);
          return;
        }
        setSourceImage(img);
        setImageMeta({
          name: file.name,
          size: formatBytes(file.size),
          fileSizeBytes: file.size,
          mimeType: file.type || (isImageExt ? `image/${file.name.split('.').pop().toLowerCase().replace('jpg', 'jpeg')}` : 'image/png')
        });
      };
      img.onerror = () => {
        setUploadError(`Could not read "${file.name}". The file may be corrupted or unsupported by this browser.`);
      };
      img.src = e.target?.result;
    };
    reader.readAsDataURL(file);
  }, []);

  // Handle sample selection
  const _handleSelectSample = (sample) => {
    const dataUrl = sample.getDataUrl();
    const img = new Image();
    img.onload = () => {
      setSourceImage(img);
      setImageMeta({ name: sample.title, size: 'Sample Preset' });
    };
    img.src = dataUrl;
  };

  // Reset to default settings
  const handleReset = () => {
    setFitMode('pad');
    setPaddingBgType('blur');
    setPaddingBgColor('#f7f6f2');
    setPaddingAlignX('center');
    setPaddingAlignY('center');
    setFocalX(0.5);
    setFocalY(0.5);
    setZoom(1.0);
    setScaleMultiplier(1);
    setSharpening('subtle');
  };

  // Drag and drop handlers (only react to external file drops, never internal DOM drags)
  const handleDragOver = (e) => {
    if (!e.dataTransfer?.types?.includes('Files')) return;
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    setIsDragOver(false);
    if (!e.dataTransfer?.files?.length) return;
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleImageFile(file);
  };

  // Batch Selection helpers
  const handleTogglePresetSelection = (id) => {
    setSelectedPresetIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSelectAllPresets = (ids) => {
    setSelectedPresetIds(ids);
  };

  const handleDeselectAllPresets = () => {
    setSelectedPresetIds([]);
  };

  return (
    <div 
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="min-h-screen bg-[#f7f6f2] text-stone-900 flex flex-col relative selection:bg-stone-900 selection:text-white font-sans"
    >
      {/* Top Navigation */}
      <Header
        activeView={activeView}
        setActiveView={setActiveView}
        onImageUpload={handleImageFile}
        onReset={handleReset}
        onOpenBatchModal={() => setIsBatchModalOpen(true)}
        selectedPresetsCount={selectedPresetIds.length}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6">
        
        {/* Upload Error Banner */}
        {uploadError && (
          <div className="bg-rose-50 border border-rose-300 text-rose-900 px-4 py-2.5 text-xs flex items-center justify-between">
            <span>{uploadError}</span>
            <button
              type="button"
              onClick={() => setUploadError(null)}
              className="font-bold px-2 hover:text-black"
            >
              ✕
            </button>
          </div>
        )}

        {/* Analytics & Transformation Stats Bar */}
        <ImageStatsBar
          fitStats={fitStats}
          fitMode={fitMode}
          imageMeta={imageMeta}
          activeView={activeView}
        />

        {/* Workspace Layout: Left Sidebar + Right Stage */}
        {/* View Mode Switching */}
        {activeView === 'single' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 items-start">
            
            {/* LEFT SIDEBAR: CONTROLS & SETTINGS */}
            <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-5">
              
              {/* Sidebar Tabs (Editorial Warm White - Sharp Square) */}
              <div className="flex items-center bg-white p-1 rounded-none border border-stone-300 text-xs">
                <button
                  onClick={() => setSidebarTab('presets')}
                  className={`flex-1 py-1.5 rounded-none font-medium transition flex items-center justify-center gap-1.5 ${
                    sidebarTab === 'presets'
                      ? 'bg-stone-900 text-white'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Screen Sizes</span>
                </button>

                <button
                  onClick={() => setSidebarTab('fitting')}
                  className={`flex-1 py-1.5 rounded-none font-medium transition flex items-center justify-center gap-1.5 ${
                    sidebarTab === 'fitting'
                      ? 'bg-stone-900 text-white'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <Crop className="w-3.5 h-3.5" />
                  <span>Pad & Crop</span>
                </button>

                <button
                  onClick={() => setSidebarTab('quality')}
                  className={`flex-1 py-1.5 rounded-none font-medium transition flex items-center justify-center gap-1.5 ${
                    sidebarTab === 'quality'
                      ? 'bg-stone-900 text-white'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Quality & HiDPI</span>
                </button>
              </div>

              {/* Sidebar Tab Content */}
              <div className="transition-all duration-150">
                {sidebarTab === 'presets' && (
                  <div className="space-y-4">
                    <PresetsSelector
                      currentPreset={currentPreset}
                      onSelectPreset={(p) => {
                        setCurrentPreset(p);
                      }}
                      customDimensions={customDimensions}
                      onChangeCustomDimensions={setCustomDimensions}
                      selectedPresetIds={selectedPresetIds}
                      onTogglePresetSelection={handleTogglePresetSelection}
                      onSelectAllPresets={handleSelectAllPresets}
                      onDeselectAllPresets={handleDeselectAllPresets}
                      onOpenPrintSheet={() => setActiveView('print')}
                    />
                  </div>
                )}

                {sidebarTab === 'fitting' && (
                  <FittingControls
                    fitMode={fitMode}
                    onChangeFitMode={setFitMode}
                    paddingBgType={paddingBgType}
                    onChangePaddingBgType={setPaddingBgType}
                    paddingBgColor={paddingBgColor}
                    onChangePaddingBgColor={setPaddingBgColor}
                    paddingAlignX={paddingAlignX}
                    onChangePaddingAlignX={setPaddingAlignX}
                    paddingAlignY={paddingAlignY}
                    onChangePaddingAlignY={setPaddingAlignY}
                    addShadow={addShadow}
                    onChangeAddShadow={setAddShadow}
                    blurAmount={blurAmount}
                    onChangeBlurAmount={setBlurAmount}
                    blurBrightness={blurBrightness}
                    onChangeBlurBrightness={setBlurBrightness}
                    focalX={focalX}
                    onChangeFocalX={setFocalX}
                    focalY={focalY}
                    onChangeFocalY={setFocalY}
                    zoom={zoom}
                    onChangeZoom={setZoom}
                    showGrid={showGrid}
                    onChangeShowGrid={setShowGrid}
                    fitStats={fitStats}
                    sourceImage={sourceImage}
                  />
                )}

                {sidebarTab === 'quality' && (
                  <QualitySettings
                    exportFormat={exportFormat}
                    onChangeExportFormat={setExportFormat}
                    exportQuality={exportQuality}
                    onChangeExportQuality={setExportQuality}
                    scaleMultiplier={scaleMultiplier}
                    onChangeScaleMultiplier={setScaleMultiplier}
                    sharpening={sharpening}
                    onChangeSharpening={setSharpening}
                    fitStats={fitStats}
                  />
                )}
              </div>

              {/* Understated Minimalist Quality Note */}
              <div className="bg-white border border-stone-300 rounded-none p-3.5 text-xs text-stone-600 space-y-1">
                <div className="text-stone-900 font-semibold text-[11px] flex items-center gap-1.5 uppercase tracking-wider">
                  <ShieldCheck className="w-3.5 h-3.5 text-stone-900" />
                  <span>Lossless Quality Standard</span>
                </div>
                <p className="text-[11px] text-stone-500 leading-relaxed">
                  Padding preserves 100% of the original photo. Smart crop uses focal coordinates to anchor your subject without distortion.
                </p>
              </div>

            </div>

            {/* RIGHT MAIN VIEW STAGE: STUDIO CANVAS */}
            <div className="lg:col-span-7 xl:col-span-8 flex flex-col min-h-[580px]">
              <PreviewCanvas
                sourceImage={sourceImage}
                currentPreset={currentPreset}
                fitMode={fitMode}
                paddingBgType={paddingBgType}
                paddingBgColor={paddingBgColor}
                paddingAlignX={paddingAlignX}
                paddingAlignY={paddingAlignY}
                addShadow={addShadow}
                blurAmount={blurAmount}
                blurBrightness={blurBrightness}
                focalX={focalX}
                onChangeFocalX={setFocalX}
                focalY={focalY}
                onChangeFocalY={setFocalY}
                zoom={zoom}
                showGrid={showGrid}
                scaleMultiplier={scaleMultiplier}
                sharpening={sharpening}
                exportFormat={exportFormat}
                exportQuality={exportQuality}
                onOpenPrintSheet={() => setActiveView('print')}
              />
            </div>

          </div>
        )}

        {/* PIPELINE TUNNEL VIEW (Unified Multi-Stage Studio) */}
        {activeView === 'tunnel' && (
          <PipelineTunnel
            sourceImage={sourceImage}
            imageMeta={imageMeta}
            currentPreset={currentPreset}
            onSelectPreset={setCurrentPreset}
          />
        )}

        {/* FORMAT CONVERTER VIEW (PNG to JPG and Vice Versa) */}
        {activeView === 'converter' && (
          <FormatConverter
            sourceImage={sourceImage}
            imageMeta={imageMeta}
          />
        )}

        {/* PIXEL RESIZER VIEW (Ultimate Exact Pixel & DPI Print Resizer) */}
        {activeView === 'pixel' && (
          <PixelResizer
            sourceImage={sourceImage}
            imageMeta={imageMeta}
            onOpenPrintSheet={(dim) => {
              if (dim?.width && dim?.height) {
                const d = dim.dpi || 300;
                const wIn = (dim.width / d).toFixed(2);
                const hIn = (dim.height / d).toFixed(2);
                setCurrentPreset({
                  id: 'custom',
                  name: `Custom (${wIn}×${hIn}" @ ${d} DPI)`,
                  category: 'print',
                  platform: 'Print',
                  width: dim.width,
                  height: dim.height,
                  dpi: d,
                  aspectRatio: `${(dim.width / dim.height).toFixed(2)}:1`,
                  deviceType: 'print'
                });
              }
              setActiveView('print');
            }}
            onApplyToStudio={(dim) => {
              setCustomDimensions(dim);
              setCurrentPreset({
                id: 'custom',
                name: `Custom (${dim.width}×${dim.height})`,
                category: 'custom',
                platform: 'Custom',
                width: dim.width,
                height: dim.height,
                aspectRatio: `${(dim.width / dim.height).toFixed(2)}:1`,
                deviceType: dim.width >= dim.height ? 'monitor' : 'phone'
              });
              setActiveView('single');
            }}
          />
        )}

        {/* PRINT SHEET STUDIO (Multi-Copy Physical Paper & PDF Generator) */}
        {activeView === 'print' && (
          <PrintSheetStudio
            sourceImage={sourceImage}
            imageMeta={imageMeta}
            currentPreset={currentPreset}
            fitMode={fitMode}
            paddingBgColor={paddingBgType === 'solid' ? paddingBgColor : '#ffffff'}
            focalX={focalX}
            focalY={focalY}
            zoom={zoom}
            onSelectPreset={setCurrentPreset}
            onNavigate={setActiveView}
          />
        )}

        {/* SIZE REDUCER VIEW (State of the Art Target KB & Artifact Inspector) */}
        {activeView === 'reducer' && (
          <SizeReducer
            sourceImage={sourceImage}
            imageMeta={imageMeta}
          />
        )}

        {/* MULTI-DEVICE MATRIX VIEW */}
        {activeView === 'multi' && (
          <MultiDeviceGrid
            sourceImage={sourceImage}
            fitMode={fitMode}
            paddingBgType={paddingBgType}
            paddingBgColor={paddingBgColor}
            paddingAlignX={paddingAlignX}
            paddingAlignY={paddingAlignY}
            addShadow={addShadow}
            blurAmount={blurAmount}
            blurBrightness={blurBrightness}
            focalX={focalX}
            focalY={focalY}
            zoom={zoom}
            sharpening={sharpening}
            onSelectPreset={(p) => {
              setCurrentPreset(p);
              setActiveView('single');
            }}
            onOpenBatchModal={() => setIsBatchModalOpen(true)}
          />
        )}

        {/* QUALITY COMPARE VIEW */}
        {activeView === 'compare' && (
          <CompareView
            sourceImage={sourceImage}
            currentPreset={currentPreset}
            fitMode={fitMode}
            paddingBgType={paddingBgType}
            paddingBgColor={paddingBgColor}
            paddingAlignX={paddingAlignX}
            paddingAlignY={paddingAlignY}
            addShadow={addShadow}
            blurAmount={blurAmount}
            blurBrightness={blurBrightness}
            focalX={focalX}
            focalY={focalY}
            zoom={zoom}
            sharpening={sharpening}
            scaleMultiplier={scaleMultiplier}
            fitStats={fitStats}
          />
        )}

      </main>

      {/* Batch Export Modal */}
      <BatchExportModal
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        sourceImage={sourceImage}
        selectedPresetIds={selectedPresetIds}
        onTogglePresetSelection={handleTogglePresetSelection}
        onSelectAllPresets={handleSelectAllPresets}
        onDeselectAllPresets={handleDeselectAllPresets}
        fitMode={fitMode}
        paddingBgType={paddingBgType}
        paddingBgColor={paddingBgColor}
        paddingAlignX={paddingAlignX}
        paddingAlignY={paddingAlignY}
        addShadow={addShadow}
        blurAmount={blurAmount}
        blurBrightness={blurBrightness}
        focalX={focalX}
        focalY={focalY}
        zoom={zoom}
        sharpening={sharpening}
        scaleMultiplier={scaleMultiplier}
        exportFormat={exportFormat}
        exportQuality={exportQuality}
      />

      {/* Full Page Drag & Drop Overlay */}
      {isDragOver && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex flex-col items-center justify-center border-4 border-dashed border-stone-200 p-8 pointer-events-none animate-in fade-in duration-150 text-white">
          <Upload className="w-12 h-12 text-stone-200 mb-3" />
          <h2 className="text-xl font-medium tracking-tight mb-1">Drop Image to Open</h2>
          <p className="text-xs text-stone-300 font-mono">
            PNG, JPEG, WEBP, AVIF, SVG supported
          </p>
        </div>
      )}

    </div>
  );
}
