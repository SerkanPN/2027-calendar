import React from 'react';
import { FileDown, Sparkles } from 'lucide-react';
import { PosterConfig } from '../types/calendar';
import { APP_NAME, PUBLISHER_NAME } from '../constants/calendarPresets';

interface StudioHeaderProps {
  config: PosterConfig;
  onChangeConfig: (updater: (prev: PosterConfig) => PosterConfig) => void;
  onOpenExportModal: () => void;
}

export const StudioHeader: React.FC<StudioHeaderProps> = ({
  onOpenExportModal,
}) => {
  return (
    <header className="h-16 border-b border-neutral-800 bg-neutral-900/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between sticky top-0 z-40 select-none">
      {/* Brand & Title */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-600 via-amber-500 to-amber-300 flex items-center justify-center text-neutral-950 font-bold shadow-md shadow-amber-500/20 text-lg">
          ✦
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-serif font-bold text-base sm:text-lg tracking-wide text-neutral-100">
              {APP_NAME}
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] uppercase font-mono font-semibold tracking-wider px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
              <Sparkles className="w-2.5 h-2.5" />
              {PUBLISHER_NAME}
            </span>
          </div>
          <p className="text-[11px] text-neutral-400 hidden xs:block">
            Published by {PUBLISHER_NAME} · High-Resolution 300 DPI Print Export
          </p>
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Fixed 2027 Badge */}
        <div className="flex items-center px-3 py-1 rounded-lg bg-neutral-800/90 border border-neutral-700/80 text-xs font-mono font-bold text-amber-300">
          <span>YEAR 2027</span>
        </div>

        {/* High-Resolution Export Button */}
        <button
          onClick={onOpenExportModal}
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-neutral-950 text-xs font-bold shadow-md shadow-amber-500/20 transition-all flex items-center gap-1.5"
        >
          <FileDown className="w-4 h-4" />
          <span>Export Poster (PNG / PDF)</span>
        </button>
      </div>
    </header>
  );
};
