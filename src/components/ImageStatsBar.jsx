import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function ImageStatsBar({ fitStats, fitMode, imageMeta, activeView = 'single' }) {
  if (!fitStats) return null;

  const isStudioTargetView = activeView === 'single' || activeView === 'multi' || activeView === 'compare';

  return (
    <div className="bg-white border border-stone-300 p-4 flex flex-wrap items-center justify-between gap-4 text-xs text-stone-700">
      
      {/* Source to Target Dimension Flow */}
      <div className="flex items-center gap-4 sm:gap-6">
        <div className="flex flex-col">
          <span className="text-[10px] text-stone-500 uppercase tracking-widest font-semibold flex items-center gap-1.5">
            <span>Source Image</span>
            {imageMeta?.name && (
              <span className="text-stone-400 font-normal truncate max-w-[180px]">
                • {imageMeta.name}
              </span>
            )}
          </span>
          <span className="font-mono font-bold text-stone-900 text-sm">
            {fitStats.srcDimensions}
          </span>
          <span className="text-[10px] text-stone-500 font-mono">
            {fitStats.srcMP} • {fitStats.srcAspect}:1{imageMeta?.size ? ` • ${imageMeta.size}` : ''}
          </span>
        </div>

        {isStudioTargetView && (
          <>
            <div className="flex items-center text-stone-400">
              <ArrowRight className="w-4 h-4" />
            </div>

            <div className="flex flex-col">
              <span className="text-[10px] text-stone-500 uppercase tracking-widest font-semibold">
                Target Resolution
              </span>
              <span className="font-mono font-bold text-stone-900 text-sm">
                {fitStats.targetDimensions}
              </span>
              <span className="text-[10px] text-stone-500 font-mono">
                {fitStats.targetMP} • {fitStats.aspectRatioName || `${fitStats.targetAspect}:1`}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Metrics & Guarantee Indicators (Sharp Square Badges) */}
      {isStudioTargetView && (
        <div className="flex items-center gap-2.5 text-xs">
          {fitMode === 'pad' && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 border border-stone-900 bg-white text-stone-900 font-medium">
              <span className="w-1.5 h-1.5 bg-stone-900" />
              <span className="text-[11px] uppercase tracking-wider">
                100% Intact ({fitStats.paddingAddedPercent}% padding)
              </span>
            </div>
          )}

          {fitMode === 'crop' && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 border border-stone-900 bg-white text-stone-900 font-medium">
              <span className="w-1.5 h-1.5 bg-stone-900" />
              <span className="text-[11px] uppercase tracking-wider">
                Full Bleed ({fitStats.cropLossPercent}% crop)
              </span>
            </div>
          )}

          {fitStats.isUpscaling && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 border border-stone-400 bg-stone-50 text-stone-700 text-[11px] font-mono">
              <span>Upscaling ({fitStats.scaleRatio})</span>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
