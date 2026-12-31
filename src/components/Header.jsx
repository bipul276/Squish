import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, 
  Layers, 
  Columns, 
  SplitSquareVertical, 
  Download, 
  RotateCcw,
  GitCommit,
  SlidersHorizontal,
  ArrowRightLeft,
  Minimize2,
  ChevronDown,
  Printer
} from 'lucide-react';
import SquishLogo from './SquishLogo';

export default function Header({
  activeView,
  setActiveView,
  onImageUpload,
  onReset,
  onOpenBatchModal,
  selectedPresetsCount
}) {
  const fileInputRef = useRef(null);
  const [toolsDropdownOpen, setToolsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
    e.target.value = '';
  };

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setToolsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const secondaryTools = [
    { id: 'converter', label: 'PNG ⇄ JPG Converter', shortLabel: 'Converter', icon: <ArrowRightLeft className="w-3.5 h-3.5" /> },
    { id: 'reducer', label: 'Adaptive Size Reducer', shortLabel: 'Reducer', icon: <Minimize2 className="w-3.5 h-3.5" /> },
    { id: 'multi', label: 'Multi-Device Matrix', shortLabel: 'Multi-Device', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'compare', label: 'Quality Loupe Compare', shortLabel: 'Compare', icon: <SplitSquareVertical className="w-3.5 h-3.5" /> }
  ];

  const activeSecondary = secondaryTools.find(t => t.id === activeView);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#fcfbf9] border-b border-stone-300 text-stone-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        
        {/* Brand (Sharp Geometric - Squish) */}
        <div className="flex items-center gap-2.5 shrink-0">
          <SquishLogo className="w-8 h-8 border border-stone-900 shadow-2xs" />
          <div className="flex flex-col">
            <h1 className="font-bold text-sm tracking-wider text-stone-900 uppercase font-sans leading-none">
              SQUISH
            </h1>
            <span className="text-[9px] text-stone-500 tracking-wider uppercase font-medium mt-0.5">
              Precision Image Engine
            </span>
          </div>
        </div>

        {/* Clean, Uncrowded Mode Navigation (Primary Views + Tools Dropdown) */}
        <div className="flex items-center border border-stone-400 bg-white shadow-2xs">
          
          {/* 1. Studio Canvas */}
          <button
            onClick={() => { setActiveView('single'); setToolsDropdownOpen(false); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition whitespace-nowrap ${
              activeView === 'single'
                ? 'bg-stone-900 text-white'
                : 'bg-white text-stone-700 hover:text-stone-900 hover:bg-stone-50'
            }`}
          >
            <Columns className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Studio</span>
          </button>

          {/* 2. Print Sheet */}
          <button
            onClick={() => { setActiveView('print'); setToolsDropdownOpen(false); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition border-l border-stone-300 whitespace-nowrap ${
              activeView === 'print'
                ? 'bg-stone-900 text-white'
                : 'bg-white text-stone-700 hover:text-stone-900 hover:bg-stone-50'
            }`}
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Print Sheet</span>
          </button>

          {/* 3. Pipeline Tunnel */}
          <button
            onClick={() => { setActiveView('tunnel'); setToolsDropdownOpen(false); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition border-l border-stone-300 whitespace-nowrap ${
              activeView === 'tunnel'
                ? 'bg-stone-900 text-white'
                : 'bg-white text-stone-700 hover:text-stone-900 hover:bg-stone-50'
            }`}
          >
            <GitCommit className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tunnel</span>
          </button>

          {/* 4. Pixel Resizer */}
          <button
            onClick={() => { setActiveView('pixel'); setToolsDropdownOpen(false); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition border-l border-stone-300 whitespace-nowrap ${
              activeView === 'pixel'
                ? 'bg-stone-900 text-white'
                : 'bg-white text-stone-700 hover:text-stone-900 hover:bg-stone-50'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Pixel Resizer</span>
          </button>

          {/* 5. Secondary Tools Dropdown */}
          <div className="relative border-l border-stone-300" ref={dropdownRef}>
            <button
              onClick={() => setToolsDropdownOpen(!toolsDropdownOpen)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition whitespace-nowrap ${
                activeSecondary
                  ? 'bg-stone-900 text-white'
                  : 'bg-white text-stone-700 hover:text-stone-900 hover:bg-stone-50'
              }`}
              title="More Conversion & Inspection Tools"
            >
              {activeSecondary ? activeSecondary.icon : <ArrowRightLeft className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">
                {activeSecondary ? activeSecondary.shortLabel : 'Tools'}
              </span>
              <ChevronDown className={`w-3 h-3 transition-transform ${toolsDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {toolsDropdownOpen && (
              <div className="absolute right-0 mt-1 w-56 bg-white border border-stone-400 shadow-xl py-1 z-50 rounded-none animate-in fade-in duration-100">
                <div className="text-[10px] font-bold text-stone-400 uppercase tracking-wider px-3 py-1.5 border-b border-stone-100">
                  Specialized Utilities
                </div>
                {secondaryTools.map(t => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setActiveView(t.id);
                      setToolsDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition ${
                      activeView === t.id
                        ? 'bg-stone-100 text-stone-900 font-bold'
                        : 'text-stone-700 hover:bg-stone-50 hover:text-stone-900'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {t.icon}
                      {t.label}
                    </span>
                    {activeView === t.id && <span className="w-1.5 h-1.5 bg-stone-900" />}
                  </button>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Clean Action Buttons with Distinct CTA Accent */}
        <div className="flex items-center gap-2 shrink-0">
          
          {/* Upload Button */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-stone-100 text-stone-900 text-xs font-medium border border-stone-400 transition rounded-none"
            title="Upload local image"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Upload</span>
          </button>

          {/* Reset Settings */}
          <button
            onClick={onReset}
            className="w-8 h-8 flex items-center justify-center bg-white hover:bg-stone-100 text-stone-600 hover:text-stone-900 border border-stone-400 transition rounded-none"
            title="Reset settings to defaults"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Primary Action CTA: Distinct Warm Terracotta Accent */}
          <button
            onClick={onOpenBatchModal}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-[#9b4d2b] hover:bg-[#833f22] text-white text-xs font-semibold tracking-wide uppercase transition active:scale-98 rounded-none shadow-xs border border-transparent"
            title="Batch render and download ZIP"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export ZIP</span>
            {selectedPresetsCount > 0 && (
              <span className="bg-white/20 text-white px-1 py-0.2 text-[9px] font-mono ml-0.5">
                {selectedPresetsCount}
              </span>
            )}
          </button>
        </div>

      </div>
    </header>
  );
}
