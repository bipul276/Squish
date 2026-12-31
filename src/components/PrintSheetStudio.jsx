import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Printer, 
  Download, 
  FileText, 
  Check, 
  Plus, 
  Minus, 
  ChevronDown, 
  ChevronUp, 
  Sparkles,
  Scaling,
  Crop,
  ArrowLeftRight,
  AlertTriangle
} from 'lucide-react';
import { 
  PAPER_PRESETS, 
  PHOTO_SIZE_PRESETS, 
  calculateSheetLayout, 
  renderSheetToCanvas, 
  generatePrintSheetPDF,
  inToMm
} from '../utils/printSheetGenerator';
import { exportCanvasToBlob } from '../utils/imageResizer';

function resolveInitialSheetConfig(preset) {
  const fallback = {
    paperId: '4x6',
    photoId: 'passport-schengen',
    unit: 'mm',
    widthMm: 35.0,
    heightMm: 45.0,
    copies: 6
  };
  if (!preset) return fallback;

  const directMap = {
    'passport-us': 'passport-us',
    'passport-schengen-eu': 'passport-schengen',
    'passport-india-portal': 'passport-schengen',
    'passport-india': 'passport-india',
    'passport-canada': 'passport-canada',
    'visa-china': 'visa-china',
    'visa-japan': 'visa-japan',
    'id-cr80': 'id-cr80',
    'photo-wallet': 'photo-wallet',
    'photo-stamp': 'photo-stamp',
    'print-4x6': 'photo-4x6',
    'print-5x7': 'photo-5x7'
  };

  if (directMap[preset.id]) {
    const found = PHOTO_SIZE_PRESETS.find(p => p.id === directMap[preset.id]);
    if (found) {
      return {
        paperId: preset.id === 'print-5x7' ? '5x7' : '4x6',
        photoId: found.id,
        unit: found.unit || 'mm',
        widthMm: found.widthMm,
        heightMm: found.heightMm,
        copies: found.defaultCopies ?? 6
      };
    }
  }

  if (preset.id === 'print-a4') {
    return {
      paperId: 'a4',
      photoId: 'custom',
      unit: 'mm',
      widthMm: 210.0,
      heightMm: 297.0,
      copies: 1
    };
  }

  if (preset.id === 'print-letter') {
    return {
      paperId: 'letter',
      photoId: 'custom',
      unit: 'in',
      widthMm: 215.9,
      heightMm: 279.4,
      copies: 1
    };
  }

  if (preset.id === 'custom' && preset.width && preset.height) {
    const dpi = preset.dpi || 300;
    const wMm = Number(((preset.width / dpi) * 25.4).toFixed(1));
    const hMm = Number(((preset.height / dpi) * 25.4).toFixed(1));
    const matched = PHOTO_SIZE_PRESETS.find(p =>
      p.id !== 'custom' &&
      ((Math.abs(p.widthMm - wMm) < 0.8 && Math.abs(p.heightMm - hMm) < 0.8) ||
       (Math.abs(p.widthMm - hMm) < 0.8 && Math.abs(p.heightMm - wMm) < 0.8))
    );
    const isLargePrint = Math.max(wMm, hMm) >= 80;
    return {
      paperId: matched?.id === 'photo-5x7' ? '5x7' : '4x6',
      photoId: matched ? matched.id : 'custom',
      unit: matched?.unit || (preset.name?.includes('"') ? 'in' : 'mm'),
      widthMm: wMm,
      heightMm: hMm,
      copies: isLargePrint ? 1 : (matched?.defaultCopies ?? 4)
    };
  }

  return fallback;
}

function formatPhotoDim(mm, unit) {
  if (unit === 'in') return (mm / 25.4).toFixed(2);
  return String(Number(mm.toFixed(1)));
}

export default function PrintSheetStudio({
  sourceImage,
  imageMeta: _imageMeta,
  currentPreset,
  fitMode: initialFitMode = 'pad',
  paddingBgColor = '#ffffff',
  focalX = 0.5,
  focalY = 0.5,
  zoom = 1.0,
  onSelectPreset: _onSelectPreset,
  onNavigate: _onNavigate
}) {
  const initialConfig = useMemo(() => resolveInitialSheetConfig(currentPreset), [currentPreset]);

  // 1. PAPER SELECTION
  const [selectedPaperId, setSelectedPaperId] = useState(initialConfig.paperId);
  const [orientation, setOrientation] = useState('auto'); // 'auto' | 'landscape' | 'portrait'
  const [alignment, setAlignment] = useState('top-left'); // 'top-left' (paper saver standard) | 'top-center' | 'center'
  const [customPaperW, setCustomPaperW] = useState(101.6);
  const [customPaperH, setCustomPaperH] = useState(152.4);
  const [customPaperWDraft, setCustomPaperWDraft] = useState('101.6');
  const [customPaperHDraft, setCustomPaperHDraft] = useState('152.4');

  // 2. PHOTO DIMENSION & PRESET
  const [photoFilter, setPhotoFilter] = useState('all'); // 'all' | 'photo' | 'id'
  const [selectedPhotoId, setSelectedPhotoId] = useState(initialConfig.photoId);
  const [dimensionUnit, setDimensionUnit] = useState(initialConfig.unit); // 'mm' | 'in'
  const [photoWidthMm, setPhotoWidthMm] = useState(initialConfig.widthMm);
  const [photoHeightMm, setPhotoHeightMm] = useState(initialConfig.heightMm);
  const [widthInput, setWidthInput] = useState(() => formatPhotoDim(initialConfig.widthMm, initialConfig.unit));
  const [heightInput, setHeightInput] = useState(() => formatPhotoDim(initialConfig.heightMm, initialConfig.unit));

  // 3. COPIES & SPACING
  const [copies, setCopies] = useState(initialConfig.copies);
  const [copiesDraft, setCopiesDraft] = useState(() => String(initialConfig.copies));
  const [marginMm, setMarginMm] = useState(4); // 4 mm margin
  const [marginDraft, setMarginDraft] = useState('4');
  const [gapMm, setGapMm] = useState(2.5); // 2.5 mm gap between photos
  const [gapDraft, setGapDraft] = useState('2.5');
  const [cutGuides, setCutGuides] = useState('dashed'); // 'dashed' | 'corner' | 'border' | 'none'
  const [showPhotoBorder, setShowPhotoBorder] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // 4. IMAGE FRAMING
  const [fitMode, setFitMode] = useState(initialFitMode); // 'pad' | 'crop'

  // 5. GENERATED PREVIEW & STATUS
  const previewCanvasRef = useRef(null);
  const [isRendering, setIsRendering] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [printFeedback, setPrintFeedback] = useState(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isExportingImage, setIsExportingImage] = useState(false);
  const [sheetMetrics, setSheetMetrics] = useState(null);

  // Sync draft text inputs when unit or numeric dimensions change programmatically
  useEffect(() => {
    setWidthInput(formatPhotoDim(photoWidthMm, dimensionUnit));
    setHeightInput(formatPhotoDim(photoHeightMm, dimensionUnit));
  }, [photoWidthMm, photoHeightMm, dimensionUnit]);

  useEffect(() => {
    setCopiesDraft(String(copies));
  }, [copies]);

  // Select photo preset explicitly without clobbering manual swaps/edits
  const handleSelectPhotoPreset = (preset) => {
    setSelectedPhotoId(preset.id);
    if (preset.id !== 'custom') {
      setPhotoWidthMm(preset.widthMm);
      setPhotoHeightMm(preset.heightMm);
      if (preset.unit) setDimensionUnit(preset.unit);
      if (preset.defaultCopies) {
        setCopies(preset.defaultCopies);
      }
    }
  };

  const handleSwapPhotoDimensions = () => {
    setPhotoWidthMm(photoHeightMm);
    setPhotoHeightMm(photoWidthMm);
    if (selectedPhotoId === 'custom') return;
    // Keep selection badge informative or mark custom if dimensions swapped
  };

  const handleMatchPaperSize = () => {
    setSelectedPhotoId('custom');
    setPhotoWidthMm(activePaper.widthMm);
    setPhotoHeightMm(activePaper.heightMm);
    setCopies(1);
  };

  const filteredPhotoPresets = useMemo(() => {
    if (photoFilter === 'all') return PHOTO_SIZE_PRESETS;
    return PHOTO_SIZE_PRESETS.filter(p => p.category === photoFilter || p.category === 'custom');
  }, [photoFilter]);

  // Compute paper dimensions in mm
  const activePaper = useMemo(() => {
    const preset = PAPER_PRESETS.find(p => p.id === selectedPaperId) || PAPER_PRESETS[0];
    if (selectedPaperId === 'custom') {
      return {
        ...preset,
        widthMm: customPaperW,
        heightMm: customPaperH
      };
    }
    return preset;
  }, [selectedPaperId, customPaperW, customPaperH]);

  // Compute Layout Grid
  const layout = useMemo(() => {
    return calculateSheetLayout({
      paperWidthMm: activePaper.widthMm,
      paperHeightMm: activePaper.heightMm,
      orientation,
      photoWidthMm,
      photoHeightMm,
      marginMm,
      gapMm,
      copiesRequested: copies,
      alignment
    });
  }, [activePaper, orientation, photoWidthMm, photoHeightMm, marginMm, gapMm, copies, alignment]);

  // Keep copies state clamped within the active sheet's capacity
  useEffect(() => {
    if (copies > layout.maxCapacity) {
      setCopies(Math.max(1, layout.maxCapacity));
    }
  }, [copies, layout.maxCapacity]);

  // Draw Live Preview Sheet on Canvas
  useEffect(() => {
    if (!sourceImage || !previewCanvasRef.current) return;

    let isMounted = true;
    setIsRendering(true);

    const timer = setTimeout(async () => {
      try {
        const fullSheet = await renderSheetToCanvas({
          sourceImage,
          layout,
          options: {
            fitMode,
            paddingBgColor,
            sharpening: 'subtle',
            focalX,
            focalY,
            zoom,
            cutGuides,
            showPhotoBorder,
            dpi: 150 // 150 DPI for snappy 60fps UI preview, 300 DPI for export/print
          }
        });

        if (isMounted && previewCanvasRef.current) {
          const displayCanvas = previewCanvasRef.current;
          displayCanvas.width = fullSheet.width;
          displayCanvas.height = fullSheet.height;
          const ctx = displayCanvas.getContext('2d');
          ctx.drawImage(fullSheet, 0, 0);

          setSheetMetrics({
            pxWidth: fullSheet.width * 2, // 300 DPI equivalent
            pxHeight: fullSheet.height * 2,
            aspectRatio: (layout.paperWidthMm / layout.paperHeightMm).toFixed(2)
          });
          setIsRendering(false);
        }
      } catch (err) {
        console.error('Failed to render sheet canvas:', err);
        if (isMounted) setIsRendering(false);
      }
    }, 40);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [sourceImage, layout, fitMode, paddingBgColor, focalX, focalY, zoom, cutGuides, showPhotoBorder]);

  // Auto-Fill Page Handler
  const handleFillPage = () => {
    setCopies(layout.maxCapacity);
  };

  // 1. ACTION: Print directly via Browser dialog
  const handlePrintDirect = async () => {
    if (!sourceImage || isPrinting) return;
    setIsPrinting(true);
    setPrintFeedback({
      type: 'info',
      message: 'Preparing 300 DPI sheet and launching print dialog...'
    });

    try {
      // Render full 300 DPI canvas for printing
      const printCanvas = await renderSheetToCanvas({
        sourceImage,
        layout,
        options: {
          fitMode,
          paddingBgColor,
          sharpening: 'subtle',
          focalX,
          focalY,
          zoom,
          cutGuides,
          showPhotoBorder,
          dpi: 300
        }
      });

      const dataUrl = printCanvas.toDataURL('image/jpeg', 0.98);

      // Primary: Print directly in-page via hidden iframe (no popups, no flashing, no close-race conditions)
      try {
        await printViaIframe(dataUrl, layout);
        setPrintFeedback({
          type: 'info',
          message: 'Print dialog opened. Select your printer or "Save as PDF" in the destination dropdown.'
        });
      } catch (iframeErr) {
        console.warn('Iframe printing encountered an issue, launching fallback print window:', iframeErr);
        fallbackPrintWindow(dataUrl, layout);
        setPrintFeedback({
          type: 'info',
          message: 'Print window opened. Click the "Print Dialog" button or press Ctrl+P.'
        });
      }
    } catch (err) {
      console.error('Print generation failed:', err);
      setPrintFeedback({
        type: 'error',
        message: 'Could not generate print sheet. Please try "Download PDF" instead.'
      });
    } finally {
      setIsPrinting(false);
      setTimeout(() => {
        setPrintFeedback(null);
      }, 7000);
    }
  };

  // Helper: In-Page Iframe Printing (Universal & No Flashing)
  const printViaIframe = (dataUrl, sheetLayout) => {
    return new Promise((resolve, reject) => {
      // Remove any lingering print frames
      const existing = document.getElementById('squish-print-frame');
      if (existing) existing.remove();

      const iframe = document.createElement('iframe');
      iframe.id = 'squish-print-frame';
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '10px';
      iframe.style.height = '10px';
      iframe.style.border = '0';
      iframe.style.opacity = '0.01';
      iframe.style.pointerEvents = 'none';
      iframe.style.zIndex = '-9999';

      document.body.appendChild(iframe);

      const frameWindow = iframe.contentWindow;
      const frameDoc = frameWindow?.document;
      if (!frameDoc || !frameWindow) {
        iframe.remove();
        reject(new Error('Unable to access print frame document'));
        return;
      }

      frameDoc.open();
      frameDoc.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Squish Print Sheet — ${sheetLayout.actualCopies}x Photos</title>
            <style>
              @page {
                size: ${sheetLayout.paperWidthMm}mm ${sheetLayout.paperHeightMm}mm;
                margin: 0;
              }
              * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
              }
              html, body {
                width: ${sheetLayout.paperWidthMm}mm;
                height: ${sheetLayout.paperHeightMm}mm;
                background: #ffffff;
                overflow: hidden;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
              img {
                width: ${sheetLayout.paperWidthMm}mm;
                height: ${sheetLayout.paperHeightMm}mm;
                display: block;
                page-break-inside: avoid;
                break-inside: avoid;
              }
            </style>
          </head>
          <body>
            <img id="printImage" src="${dataUrl}" alt="Print Sheet" />
          </body>
        </html>
      `);
      frameDoc.close();

      const img = frameDoc.getElementById('printImage');

      const trigger = () => {
        try {
          frameWindow.focus();
          frameWindow.print();
          resolve();
        } catch (err) {
          reject(err);
        }
      };

      if (img && img.complete) {
        setTimeout(trigger, 120);
      } else if (img) {
        img.onload = () => setTimeout(trigger, 120);
        img.onerror = () => reject(new Error('Image failed to load in print frame'));
      } else {
        reject(new Error('Print image element not found'));
      }
    });
  };

  // Helper: Fallback Print Window with Sticky Print Controls (Never closes prematurely)
  const fallbackPrintWindow = (dataUrl, sheetLayout) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups for print dialog, or use the "Download PDF" button.');
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Squish Print Sheet — ${sheetLayout.actualCopies}x Photos</title>
          <style>
            @page {
              size: ${sheetLayout.paperWidthMm}mm ${sheetLayout.paperHeightMm}mm;
              margin: 0;
            }
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              background: #f7f6f2;
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              display: flex;
              flex-direction: column;
              align-items: center;
              min-height: 100vh;
            }
            .toolbar {
              width: 100%;
              background: #1c1917;
              color: #ffffff;
              padding: 12px 24px;
              display: flex;
              align-items: center;
              justify-content: space-between;
              position: sticky;
              top: 0;
              z-index: 100;
              box-shadow: 0 2px 8px rgba(0,0,0,0.2);
            }
            .btn-print {
              background: #9b4d2b;
              color: white;
              border: 1px solid #9b4d2b;
              padding: 8px 20px;
              font-size: 13px;
              font-weight: 700;
              cursor: pointer;
              letter-spacing: 0.05em;
              text-transform: uppercase;
              transition: background 0.15s;
            }
            .btn-print:hover { background: #833f22; }
            .sheet-stage {
              margin: 24px auto;
              background: #ffffff;
              box-shadow: 0 10px 40px rgba(0,0,0,0.18);
              border: 1px solid #d6d3d1;
            }
            img.print-img {
              width: ${sheetLayout.paperWidthMm}mm;
              height: ${sheetLayout.paperHeightMm}mm;
              display: block;
            }
            @media print {
              body { background: #ffffff !important; }
              .toolbar { display: none !important; }
              .sheet-stage { margin: 0 !important; box-shadow: none !important; border: none !important; }
              img.print-img {
                width: ${sheetLayout.paperWidthMm}mm !important;
                height: ${sheetLayout.paperHeightMm}mm !important;
              }
            }
          </style>
        </head>
        <body>
          <div class="toolbar">
            <div>
              <strong>Squish Print Sheet</strong> — ${sheetLayout.actualCopies}x Photos (${sheetLayout.paperWidthMm}×${sheetLayout.paperHeightMm} mm)
              <div style="font-size: 11px; color: #a8a29e; margin-top: 2px;">
                Select your printer or "Save as PDF" in the destination dropdown
              </div>
            </div>
            <button class="btn-print" onclick="window.print()">🖨️ Open Print Dialog (Ctrl+P)</button>
          </div>
          <div class="sheet-stage">
            <img class="print-img" src="${dataUrl}" />
          </div>
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.focus();
                window.print();
              }, 250);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // 2. ACTION: Download Print-Ready PDF via jsPDF
  const handleDownloadPDF = async () => {
    if (!sourceImage) return;
    setIsGeneratingPdf(true);

    try {
      const photoPresetObj = PHOTO_SIZE_PRESETS.find(p => p.id === selectedPhotoId);
      const doc = await generatePrintSheetPDF({
        sourceImage,
        layout,
        options: {
          fitMode,
          paddingBgColor,
          sharpening: 'subtle',
          focalX,
          focalY,
          zoom,
          cutGuides,
          showPhotoBorder,
          photoPresetName: photoPresetObj?.name || 'Custom Photo'
        }
      });

      const paperName = activePaper.shortName.replace(/[^a-zA-Z0-9]/g, '_');
      const wLabel = Number(photoWidthMm.toFixed(1));
      const hLabel = Number(photoHeightMm.toFixed(1));
      const filename = `Squish_PrintSheet_${paperName}_${layout.actualCopies}copies_${wLabel}x${hLabel}mm.pdf`;
      doc.save(filename);
    } catch (err) {
      console.error('PDF generation error:', err);
      setPrintFeedback({ type: 'error', message: 'Failed to generate PDF sheet. Try lowering sheet dimensions or switching browser.' });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // 3. ACTION: Download 300 DPI Image (JPEG) for Walmart/CVS/Pharmacy Kiosks
  const handleDownloadImage = async () => {
    if (!sourceImage) return;
    setIsExportingImage(true);

    try {
      const fullCanvas = await renderSheetToCanvas({
        sourceImage,
        layout,
        options: {
          fitMode,
          paddingBgColor,
          sharpening: 'subtle',
          focalX,
          focalY,
          zoom,
          cutGuides,
          showPhotoBorder,
          dpi: 300
        }
      });

      const blob = await exportCanvasToBlob(fullCanvas, 'image/jpeg', 0.98);
      if (!blob) throw new Error('Image canvas export returned empty blob');
      const paperName = activePaper.shortName.replace(/[^a-zA-Z0-9]/g, '_');
      const filename = `Squish_PrintSheet_${paperName}_${layout.actualCopies}copies_300DPI.jpg`;

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Image export failed:', err);
      setPrintFeedback({ type: 'error', message: 'Could not export 300 DPI image. Sheet dimensions may exceed browser canvas limits.' });
    } finally {
      setIsExportingImage(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* LEFT: Print Sheet Configuration Panel */}
      <div className="lg:col-span-5 flex flex-col gap-5">
        
        {/* Main Card: Paper & Output Format */}
        <div className="bg-white border border-stone-300 rounded-none p-6 space-y-6">
          
          <div className="flex items-center justify-between pb-4 border-b border-stone-200">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 border border-stone-900 flex items-center justify-center text-stone-900">
                <Printer className="w-3.5 h-3.5" />
              </div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900">
                Multi-Copy Print Studio
              </h3>
            </div>
            <span className="text-[10px] bg-stone-100 border border-stone-300 px-2.5 py-0.5 text-stone-800 font-mono font-bold uppercase">
              PDF & Printer Ready
            </span>
          </div>

          {/* Paper Size Preset Selection */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-[10px] text-stone-500 uppercase tracking-wider font-semibold">
                1. Paper Size (Printer Sheet)
              </label>
              <span className="text-[10px] text-stone-500 font-mono">
                {layout.paperWidthMm} × {layout.paperHeightMm} mm
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {PAPER_PRESETS.map(paper => (
                <button
                  key={paper.id}
                  onClick={() => setSelectedPaperId(paper.id)}
                  className={`p-2.5 border text-left transition rounded-none ${
                    selectedPaperId === paper.id
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900'
                  }`}
                >
                  <div className="text-xs font-bold uppercase leading-tight">{paper.shortName}</div>
                  <div className={`text-[9px] mt-0.5 truncate ${selectedPaperId === paper.id ? 'text-stone-300' : 'text-stone-400'}`}>
                    {paper.desc}
                  </div>
                </button>
              ))}
            </div>

            {selectedPaperId === 'custom' && (
              <div className="grid grid-cols-2 gap-3 pt-3 mt-2 border-t border-stone-100">
                <div>
                  <label className="block text-[10px] text-stone-600 uppercase tracking-wider font-semibold mb-1">
                    Custom Sheet Width (mm)
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="2000"
                    step="1"
                    value={customPaperWDraft}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setCustomPaperWDraft(raw);
                      const val = parseFloat(raw);
                      if (Number.isFinite(val) && val >= 10 && val <= 2000) {
                        setCustomPaperW(val);
                      }
                    }}
                    onBlur={() => setCustomPaperWDraft(String(customPaperW))}
                    className="w-full bg-white border border-stone-400 rounded-none px-3 py-1.5 text-xs text-stone-900 font-mono font-bold focus:outline-hidden focus:border-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-stone-600 uppercase tracking-wider font-semibold mb-1">
                    Custom Sheet Height (mm)
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="2000"
                    step="1"
                    value={customPaperHDraft}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setCustomPaperHDraft(raw);
                      const val = parseFloat(raw);
                      if (Number.isFinite(val) && val >= 10 && val <= 2000) {
                        setCustomPaperH(val);
                      }
                    }}
                    onBlur={() => setCustomPaperHDraft(String(customPaperH))}
                    className="w-full bg-white border border-stone-400 rounded-none px-3 py-1.5 text-xs text-stone-900 font-mono font-bold focus:outline-hidden focus:border-stone-900"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Orientation Selector */}
          <div>
            <label className="block text-[10px] text-stone-500 uppercase tracking-wider font-semibold mb-2">
              Sheet Orientation
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'auto', label: 'Auto Optimal' },
                { id: 'landscape', label: 'Landscape' },
                { id: 'portrait', label: 'Portrait' }
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setOrientation(opt.id)}
                  className={`py-1.5 px-2 text-center text-xs border transition rounded-none uppercase font-semibold ${
                    orientation === opt.id
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sheet Origin / Alignment */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-[10px] text-stone-500 uppercase tracking-wider font-semibold">
                Sheet Origin / Layout Alignment
              </label>
              <span className="text-[10px] text-stone-400 font-mono">
                {alignment === 'top-left' ? 'Starts at Top-Left' : alignment === 'top-center' ? 'Top Centered' : 'Dead Center'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'top-left', label: 'Top-Left', desc: 'Paper Saver (Standard)' },
                { id: 'top-center', label: 'Top-Center', desc: 'Header Center' },
                { id: 'center', label: 'Centered', desc: 'Dead Center' }
              ].map(al => (
                <button
                  key={al.id}
                  onClick={() => setAlignment(al.id)}
                  className={`py-1.5 px-2 text-center border transition rounded-none uppercase ${
                    alignment === al.id
                      ? 'bg-stone-900 text-white border-stone-900 font-bold'
                      : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900 font-semibold'
                  }`}
                >
                  <div className="text-[11px] leading-tight">{al.label}</div>
                  <div className={`text-[8px] truncate mt-0.5 ${alignment === al.id ? 'text-stone-300' : 'text-stone-400'}`}>
                    {al.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Photo Size Selection (Postcards, Photo Prints & Passports/IDs) */}
          <div className="pt-2 border-t border-stone-200">
            <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
              <label className="text-[10px] text-stone-500 uppercase tracking-wider font-semibold">
                2. Print Photo Size (Each Photo)
              </label>
              <div className="flex items-center gap-1.5 text-[10px] font-mono">
                <button
                  type="button"
                  onClick={handleSwapPhotoDimensions}
                  className="px-1.5 py-0.5 border border-stone-300 bg-white hover:border-stone-900 text-stone-700 flex items-center gap-1"
                  title="Swap photo width and height (e.g. 4×6 portrait ⇄ 6×4 landscape)"
                >
                  <ArrowLeftRight className="w-2.5 h-2.5" />
                  <span>Swap</span>
                </button>
                <button
                  type="button"
                  onClick={handleMatchPaperSize}
                  className="px-1.5 py-0.5 border border-stone-300 bg-white hover:border-stone-900 text-stone-700"
                  title="Print 1 full-sheet photo matching the selected paper size"
                >
                  Full Sheet
                </button>
                <button
                  onClick={() => setDimensionUnit('mm')}
                  className={`px-1.5 py-0.5 border ${dimensionUnit === 'mm' ? 'bg-stone-900 text-white border-stone-900 font-bold' : 'bg-white border-stone-300 text-stone-600'}`}
                >
                  MM
                </button>
                <button
                  onClick={() => setDimensionUnit('in')}
                  className={`px-1.5 py-0.5 border ${dimensionUnit === 'in' ? 'bg-stone-900 text-white border-stone-900 font-bold' : 'bg-white border-stone-300 text-stone-600'}`}
                >
                  IN
                </button>
              </div>
            </div>

            {/* Category Filter for Photo Size */}
            <div className="flex items-center gap-1 mb-2">
              {[
                { id: 'all', label: 'All Sizes' },
                { id: 'photo', label: 'Postcard & Photo' },
                { id: 'id', label: 'Passports & IDs' }
              ].map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setPhotoFilter(f.id)}
                  className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider border transition ${
                    photoFilter === f.id
                      ? 'bg-stone-800 text-white border-stone-800'
                      : 'bg-stone-50 text-stone-600 border-stone-300 hover:border-stone-600'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-1.5 max-h-52 overflow-y-auto pr-1">
              {filteredPhotoPresets.map(preset => (
                <button
                  key={preset.id}
                  onClick={() => handleSelectPhotoPreset(preset)}
                  className={`p-2 border text-left transition rounded-none ${
                    selectedPhotoId === preset.id
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900'
                  }`}
                >
                  <div className="text-[11px] font-bold truncate leading-tight">{preset.name}</div>
                  <div className={`text-[9px] font-mono mt-0.5 ${selectedPhotoId === preset.id ? 'text-stone-300' : 'text-stone-400'}`}>
                    {dimensionUnit === 'in'
                      ? `${(preset.widthMm / 25.4).toFixed(2)} × ${(preset.heightMm / 25.4).toFixed(2)}"`
                      : `${preset.widthMm} × ${preset.heightMm} mm`}
                  </div>
                </button>
              ))}
            </div>

            {/* Custom / Editable Dimensions */}
            <div className="grid grid-cols-2 gap-3 pt-3 mt-2 border-t border-stone-100">
              <div>
                <label className="block text-[10px] text-stone-600 uppercase tracking-wider font-semibold mb-1">
                  Photo Width ({dimensionUnit.toUpperCase()})
                </label>
                <input
                  type="number"
                  min="0.1"
                  step={dimensionUnit === 'in' ? '0.05' : '1'}
                  value={widthInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setWidthInput(raw);
                    const val = parseFloat(raw);
                    if (Number.isFinite(val) && val > 0) {
                      setPhotoWidthMm(dimensionUnit === 'in' ? inToMm(val) : val);
                      setSelectedPhotoId('custom');
                    }
                  }}
                  onBlur={() => setWidthInput(formatPhotoDim(photoWidthMm, dimensionUnit))}
                  className="w-full bg-white border border-stone-400 rounded-none px-3 py-1.5 text-xs text-stone-900 font-mono font-bold focus:outline-hidden focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
                />
              </div>
              <div>
                <label className="block text-[10px] text-stone-600 uppercase tracking-wider font-semibold mb-1">
                  Photo Height ({dimensionUnit.toUpperCase()})
                </label>
                <input
                  type="number"
                  min="0.1"
                  step={dimensionUnit === 'in' ? '0.05' : '1'}
                  value={heightInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setHeightInput(raw);
                    const val = parseFloat(raw);
                    if (Number.isFinite(val) && val > 0) {
                      setPhotoHeightMm(dimensionUnit === 'in' ? inToMm(val) : val);
                      setSelectedPhotoId('custom');
                    }
                  }}
                  onBlur={() => setHeightInput(formatPhotoDim(photoHeightMm, dimensionUnit))}
                  className="w-full bg-white border border-stone-400 rounded-none px-3 py-1.5 text-xs text-stone-900 font-mono font-bold focus:outline-hidden focus:border-stone-900 focus:ring-1 focus:ring-stone-900"
                />
              </div>
            </div>
          </div>

          {/* Framing Mode: Quick Switch */}
          <div className="pt-2 border-t border-stone-200">
            <label className="block text-[10px] text-stone-500 uppercase tracking-wider font-semibold mb-2">
              Photo Framing Mode
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFitMode('pad')}
                className={`p-2 border text-left transition rounded-none ${
                  fitMode === 'pad'
                    ? 'bg-stone-900 text-white border-stone-900'
                    : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900'
                }`}
              >
                <div className="text-xs font-bold uppercase flex items-center gap-1.5">
                  <Scaling className="w-3.5 h-3.5" />
                  <span>Padding (Fit)</span>
                </div>
                <div className={`text-[9px] mt-0.5 ${fitMode === 'pad' ? 'text-stone-300' : 'text-stone-400'}`}>
                  100% photo preservation
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFitMode('crop')}
                className={`p-2 border text-left transition rounded-none ${
                  fitMode === 'crop'
                    ? 'bg-stone-900 text-white border-stone-900'
                    : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900'
                }`}
              >
                <div className="text-xs font-bold uppercase flex items-center gap-1.5">
                  <Crop className="w-3.5 h-3.5" />
                  <span>Smart Crop (Fill)</span>
                </div>
                <div className={`text-[9px] mt-0.5 ${fitMode === 'crop' ? 'text-stone-300' : 'text-stone-400'}`}>
                  Fills exact print frame
                </div>
              </button>
            </div>
          </div>

          {/* Number of Copies & Multiplier */}
          <div className="pt-2 border-t border-stone-200">
            <div className="flex justify-between items-center mb-2">
              <div>
                <label className="text-[10px] text-stone-600 uppercase tracking-wider font-bold block leading-none">
                  Copies on Sheet
                </label>
                <span className="text-[10px] text-stone-400 font-mono mt-0.5 block">
                  Capacity: up to {layout.maxCapacity} copies on this sheet
                </span>
              </div>

              <button
                onClick={handleFillPage}
                className="flex items-center gap-1 px-2.5 py-1 bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-900 text-[10px] font-semibold uppercase tracking-wider transition rounded-none"
                title="Fill entire page to maximum capacity"
              >
                <Sparkles className="w-3 h-3 text-[#9b4d2b]" />
                <span>Fill Max ({layout.maxCapacity})</span>
              </button>
            </div>

            {/* Stepper + Quick Count Pills */}
            <div className="flex items-center gap-2">
              <div className="flex items-center border border-stone-400 bg-white">
                <button
                  onClick={() => setCopies(Math.max(1, copies - 1))}
                  className="w-8 h-8 flex items-center justify-center text-stone-700 hover:bg-stone-100 transition"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="number"
                  min="1"
                  max={layout.maxCapacity}
                  value={copiesDraft}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setCopiesDraft(raw);
                    const parsed = parseInt(raw, 10);
                    if (Number.isFinite(parsed) && parsed >= 1) {
                      setCopies(Math.min(layout.maxCapacity, parsed));
                    }
                  }}
                  onBlur={() => setCopiesDraft(String(copies))}
                  className="w-12 h-8 text-center text-xs font-mono font-bold text-stone-900 focus:outline-hidden"
                />
                <button
                  onClick={() => setCopies(Math.min(layout.maxCapacity, copies + 1))}
                  className="w-8 h-8 flex items-center justify-center text-stone-700 hover:bg-stone-100 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Quick counts */}
              <div className="flex items-center gap-1 flex-1">
                {[1, 2, 4, 6, 8, 12].filter(c => c <= layout.maxCapacity).map(c => (
                  <button
                    key={c}
                    onClick={() => setCopies(c)}
                    className={`flex-1 py-1.5 text-xs font-mono font-bold border transition rounded-none ${
                      copies === c
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Progressive Disclosure: Cutting Guides & Spacing */}
          <div className="pt-2 border-t border-stone-200">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full flex items-center justify-between py-1.5 text-stone-700 hover:text-stone-900 text-xs font-semibold uppercase tracking-wider transition"
            >
              <span>Cutting Guides & Spacing Options</span>
              {showAdvanced ? (
                <ChevronUp className="w-4 h-4 text-stone-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-stone-500" />
              )}
            </button>

            {showAdvanced && (
              <div className="mt-3 pt-3 border-t border-stone-100 space-y-4 animate-in fade-in duration-150">
                
                {/* Cutting Guides Style */}
                <div>
                  <label className="block text-[10px] text-stone-500 uppercase tracking-wider font-semibold mb-1.5">
                    Cutting & Crop Mark Style
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { id: 'dashed', label: 'Scissors', desc: 'Dashed Lines' },
                      { id: 'corner', label: 'Corner Ticks', desc: 'Crop Marks' },
                      { id: 'border', label: 'Hairline', desc: 'Solid Frame' },
                      { id: 'none', label: 'None', desc: 'Frameless' }
                    ].map(g => (
                      <button
                        key={g.id}
                        onClick={() => setCutGuides(g.id)}
                        className={`p-2 border text-left transition rounded-none ${
                          cutGuides === g.id
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-white border-stone-300 text-stone-700 hover:border-stone-900'
                        }`}
                      >
                        <div className="text-[10px] font-bold uppercase">{g.label}</div>
                        <div className={`text-[8px] truncate ${cutGuides === g.id ? 'text-stone-300' : 'text-stone-400'}`}>
                          {g.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Spacing & Margin Inputs */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-stone-600 uppercase tracking-wider font-semibold mb-1">
                      Paper Margin (mm)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="30"
                      step="0.5"
                      value={marginDraft}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setMarginDraft(raw);
                        const val = parseFloat(raw);
                        if (Number.isFinite(val) && val >= 0 && val <= 30) {
                          setMarginMm(val);
                        }
                      }}
                      onBlur={() => setMarginDraft(String(marginMm))}
                      className="w-full bg-white border border-stone-400 rounded-none px-3 py-1.5 text-xs text-stone-900 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-stone-600 uppercase tracking-wider font-semibold mb-1">
                      Photo Gap (mm)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="20"
                      step="0.5"
                      value={gapDraft}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setGapDraft(raw);
                        const val = parseFloat(raw);
                        if (Number.isFinite(val) && val >= 0 && val <= 20) {
                          setGapMm(val);
                        }
                      }}
                      onBlur={() => setGapDraft(String(gapMm))}
                      className="w-full bg-white border border-stone-400 rounded-none px-3 py-1.5 text-xs text-stone-900 font-mono font-bold"
                    />
                  </div>
                </div>

                {/* Photo Delineation Border Toggle */}
                <label className="flex items-start gap-2.5 cursor-pointer select-none pt-1">
                  <input
                    type="checkbox"
                    checked={showPhotoBorder}
                    onChange={(e) => setShowPhotoBorder(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-stone-900 rounded-none border-stone-400"
                  />
                  <div>
                    <span className="text-xs font-semibold text-stone-900 block leading-tight">
                      Subtle Photo Edge Line (0.5 pt)
                    </span>
                    <span className="text-[10px] text-stone-500 block leading-normal mt-0.5">
                      Recommended for white-background passport photos so edges stay clearly visible on white photo paper for clean scissor cuts.
                    </span>
                  </div>
                </label>

              </div>
            )}
          </div>

        </div>

        {/* Print Guarantee & Calibration Note */}
        <div className="bg-white border border-stone-300 rounded-none p-5 text-xs text-stone-600 space-y-1.5 shadow-xs">
          <div className="flex items-center gap-1.5 text-stone-900 font-semibold text-[11px] uppercase tracking-wider">
            <Check className="w-4 h-4 text-emerald-800" />
            <span>100% True-to-Scale Guarantee</span>
          </div>
          <p className="text-[11px] text-stone-500 leading-relaxed">
            Both the PDF and browser print stylesheet render at exact 1:1 physical millimeter metrics (300 DPI). When printing, choose <strong>Scale: 100%</strong> (do not select &quot;Fit to Printable Area&quot;) to guarantee biometric government millimeter compliance.
          </p>
        </div>

      </div>

      {/* RIGHT: Live Interactive Print Sheet Stage */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        
        {/* Preview Container */}
        <div className="bg-white border border-stone-300 rounded-none p-6 flex flex-col flex-1 justify-between shadow-xs">
          
          {/* Top Bar Stats */}
          <div className="flex items-center justify-between pb-3 border-b border-stone-200 text-xs">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-stone-700" />
              <span className="font-bold text-stone-900 uppercase tracking-wider text-[11px]">
                {activePaper.shortName} • {layout.actualCopies} {layout.actualCopies === 1 ? 'Copy' : 'Copies'} ({layout.cols}×{layout.rows} Grid)
              </span>
            </div>

            <div className="flex items-center gap-3 font-mono text-[11px]">
              <span className="text-stone-500 hidden sm:inline">
                Photo: <strong>{Number(photoWidthMm.toFixed(1))}×{Number(photoHeightMm.toFixed(1))} mm</strong>
                {' '}({(photoWidthMm / 25.4).toFixed(2)}×{(photoHeightMm / 25.4).toFixed(2)}&quot;)
              </span>
              <span className="px-2 py-0.5 bg-stone-100 border border-stone-300 text-stone-900 text-[10px] font-bold uppercase">
                {layout.effectiveOrientation}
              </span>
            </div>
          </div>

          {layout.isOverflowing && (
            <div className="mt-3 p-2.5 bg-amber-50 border border-amber-300 text-amber-950 text-[11px] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                Selected photo ({Number(photoWidthMm.toFixed(1))}×{Number(photoHeightMm.toFixed(1))} mm) is larger than {activePaper.shortName} ({layout.paperWidthMm}×{layout.paperHeightMm} mm). Select a larger sheet like A4 or US Letter.
              </span>
            </div>
          )}

          {layout.isBorderlessAdjusted && (
            <div className="mt-3 px-3 py-1.5 bg-stone-100 border border-stone-300 text-stone-700 text-[10px] font-mono">
              Borderless full-sheet fit active (margin auto-adjusted to {Number(layout.effectiveMarginX.toFixed(1))}×{Number(layout.effectiveMarginY.toFixed(1))} mm for 100% true scale).
            </div>
          )}

          {/* Canvas Display Stage (Physical Paper Sheet Representation) */}
          <div className="flex-1 flex items-center justify-center p-6 bg-[#eae7de] border border-stone-300 min-h-[460px] my-4 relative overflow-hidden select-none">
            
            {/* White Paper Mockup with Authentic Print Drop-Shadow */}
            <div 
              className="relative bg-white shadow-2xl border border-stone-300 max-h-[420px] max-w-full flex items-center justify-center transition-all duration-150"
              style={{
                aspectRatio: `${layout.paperWidthMm} / ${layout.paperHeightMm}`
              }}
            >
              <canvas
                ref={previewCanvasRef}
                className="w-full h-full object-contain block"
              />

              {/* Watermark badge on sheet preview */}
              <div className="absolute bottom-1 right-2 pointer-events-none text-[8px] font-mono text-stone-400 uppercase tracking-widest opacity-80">
                Squish Print Sheet
              </div>
            </div>

            {isRendering && (
              <div className="absolute top-4 right-4 bg-white/95 border border-stone-300 px-3 py-1 text-[10px] font-mono text-stone-800 flex items-center gap-1.5 shadow-xs">
                <div className="w-1.5 h-1.5 bg-stone-900 animate-pulse" />
                CALCULATING 300 DPI SHEET...
              </div>
            )}
          </div>

          {/* Real-Time Print Feedback & Guidance */}
          {printFeedback && (
            <div className={`p-2.5 my-2 text-xs border flex items-center justify-between animate-in fade-in duration-100 ${
              printFeedback.type === 'error'
                ? 'bg-rose-50 border-rose-300 text-rose-900'
                : 'bg-stone-100 border-stone-400 text-stone-900 font-medium'
            }`}>
              <div className="flex items-center gap-2">
                <Printer className="w-3.5 h-3.5 text-stone-700 shrink-0" />
                <span className="text-[11px] leading-tight">{printFeedback.message}</span>
              </div>
              <button
                onClick={() => setPrintFeedback(null)}
                className="text-stone-400 hover:text-stone-900 font-bold px-1.5 ml-2 cursor-pointer"
                title="Dismiss"
              >
                ✕
              </button>
            </div>
          )}

          {/* Action CTAs: Direct Print + PDF Download + 300DPI Kiosk Image */}
          <div className="pt-3 border-t border-stone-200 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            
            <div className="text-[11px] text-stone-500 font-mono min-w-0">
              Sheet: {layout.paperWidthMm}×{layout.paperHeightMm} mm • {layout.actualCopies} of {layout.maxCapacity} slots filled {sheetMetrics && `• ${sheetMetrics.pxWidth}×${sheetMetrics.pxHeight} px @ 300 DPI`}
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto shrink-0">
              
              {/* Option A: Print Directly (Browser / Physical Printer / Save as PDF) */}
              <button
                onClick={handlePrintDirect}
                disabled={isRendering || isPrinting || !sourceImage}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-stone-900 hover:bg-black text-white rounded-none text-xs font-semibold tracking-wider uppercase transition flex items-center justify-center gap-2 shadow-xs active:scale-98 disabled:opacity-50 whitespace-nowrap"
                title="Open system print dialog to select physical printer or 'Save as PDF'"
              >
                {isPrinting ? (
                  <>
                    <div className="w-3 h-3 border-2 border-white border-t-transparent animate-spin" />
                    <span>Opening Dialog...</span>
                  </>
                ) : (
                  <>
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Sheet</span>
                  </>
                )}
              </button>

              {/* Option B: Download Vector-Accurate PDF (User's Core Requirement) */}
              <button
                onClick={handleDownloadPDF}
                disabled={isRendering || isGeneratingPdf || isPrinting || !sourceImage}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-[#9b4d2b] hover:bg-[#833f22] text-white border border-[#9b4d2b] rounded-none text-xs font-semibold tracking-wider uppercase transition flex items-center justify-center gap-1.5 shadow-xs active:scale-98 disabled:opacity-50 whitespace-nowrap"
                title="Download 100% true-to-scale vector PDF"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Download PDF ({layout.actualCopies}x)</span>
              </button>

              {/* Option C: 300 DPI Photo Lab / Drugstore Kiosk Image */}
              <button
                onClick={handleDownloadImage}
                disabled={isRendering || isExportingImage || isPrinting || !sourceImage}
                className="p-2.5 bg-white hover:bg-stone-50 text-stone-700 hover:text-stone-900 border border-stone-300 rounded-none text-xs font-medium transition active:scale-98 disabled:opacity-50 shrink-0"
                title="Download 300 DPI JPEG for Walmart, CVS, Walgreens photo kiosks"
              >
                <Download className="w-3.5 h-3.5" />
              </button>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
