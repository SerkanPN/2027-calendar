import React from 'react';
import { Calendar, Download, FileDown, Sparkles, CodeXml } from 'lucide-react';
import { PosterConfig } from '../types/calendar';
import { downloadStandaloneHtmlFile } from '../utils/exportEngine';

interface StudioHeaderProps {
  config: PosterConfig;
  onChangeConfig: (updater: (prev: PosterConfig) => PosterConfig) => void;
  onOpenExportModal: () => void;
}

export const StudioHeader: React.FC<StudioHeaderProps> = ({
  config,
  onChangeConfig,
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
              Aesthetic Calendar Studio
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] uppercase font-mono font-semibold tracking-wider px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
              <Sparkles className="w-2.5 h-2.5" />
              Etsy & Print Ready
            </span>
          </div>
          <p className="text-[11px] text-neutral-400 hidden xs:block">
            Mac, PC, iOS & Android uyumlu · 300 DPI Matbaa & Dijital Poster Motoru
          </p>
        </div>
      </div>

      {/* Quick Actions & Header Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Quick Year Switcher */}
        <div className="hidden md:flex items-center bg-neutral-800/80 rounded-lg p-0.5 border border-neutral-700/80">
          {[2025, 2026, 2027, 2028].map((yr) => (
            <button
              key={yr}
              onClick={() => onChangeConfig((prev) => ({ ...prev, year: yr }))}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                config.year === yr
                  ? 'bg-amber-500 text-neutral-950 shadow-sm'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              {yr}
            </button>
          ))}
        </div>

        {/* Etsy Standalone HTML Download Button */}
        <button
          onClick={downloadStandaloneHtmlFile}
          title="Etsy müşterilerinize gönderebileceğiniz, her tarayıcıda çalışan tek dosya HTML çıktısını indirin"
          className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700/90 text-amber-300 hover:text-amber-200 text-xs font-medium border border-amber-500/30 transition-all flex items-center gap-1.5 shadow-sm hover:border-amber-500/60"
        >
          <CodeXml className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">Etsy İçin</span> Tek Dosya HTML İndir
        </button>

        {/* Export Modal Trigger */}
        <button
          onClick={onOpenExportModal}
          className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-neutral-950 text-xs font-bold shadow-md shadow-amber-500/20 transition-all flex items-center gap-1.5"
        >
          <FileDown className="w-3.5 h-3.5" />
          <span>Baskı / Çıktı Al</span>
        </button>
      </div>
    </header>
  );
};
