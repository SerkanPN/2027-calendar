import React from 'react';
import { POSTER_SIZES, THEME_PRESETS } from '../../constants/calendarPresets';
import { CalendarPosition, CalendarZoneStyle, PosterConfig, ThemePreset } from '../../types/calendar';
import { Sparkles, Layers, Sliders, Check } from 'lucide-react';

interface ThemePresetsTabProps {
  config: PosterConfig;
  onChangeConfig: (updater: (prev: PosterConfig) => PosterConfig) => void;
}

export const ThemePresetsTab: React.FC<ThemePresetsTabProps> = ({ config, onChangeConfig }) => {
  const handleApplyPreset = (preset: ThemePreset) => {
    onChangeConfig((prev) => ({
      ...prev,
      fontHeading: preset.fontHeading,
      fontBody: preset.fontBody,
      bgColor: preset.bgColor,
      textColor: preset.textColor,
      accentColor: preset.accentColor,
      imageFilter: preset.filter,
      layout: preset.layout,
      zoneStyle:
        preset.id === 'editorial-vogue'
          ? 'overlay'
          : preset.id === 'terracotta-sun'
          ? 'solid'
          : 'blur',
      zoneBgColor:
        preset.textColor === '#FFFFFF' || preset.textColor === '#F5F5F5'
          ? 'rgba(0, 0, 0, 0.45)'
          : 'rgba(255, 255, 255, 0.65)',
    }));
  };

  const zoneStyles: { id: CalendarZoneStyle; name: string; desc: string }[] = [
    {
      id: 'blur',
      name: '1. Frosted Glass (Backdrop Blur)',
      desc: 'The artwork softly blurs behind calendar dates. Modern, aesthetic & premium.',
    },
    {
      id: 'solid',
      name: '2. Solid Panel (Custom Color)',
      desc: 'Clean opaque or translucent panel with customizable color and opacity.',
    },
    {
      id: 'overlay',
      name: '3. Direct Overlay (Transparent)',
      desc: 'No background panel. Dates render directly over artwork with contrast shadows.',
    },
  ];

  const positions: { id: CalendarPosition; name: string }[] = [
    { id: 'bottom-band', name: 'Bottom Band (Full Width)' },
    { id: 'bottom-card', name: 'Floating Bottom Card' },
    { id: 'top-band', name: 'Top Band' },
    { id: 'side-right', name: 'Right Side Column' },
    { id: 'center-overlay', name: 'Center Card' },
  ];

  return (
    <div className="space-y-6">
      {/* SECTION 1: PRESETS */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Curated Theme Presets</span>
          </label>
          <span className="text-[10px] text-neutral-500">One-Click Apply</span>
        </div>
        <p className="text-xs text-neutral-400 mb-3">
          Handcrafted aesthetic typography & color pairings designed for wall posters.
        </p>

        <div className="grid grid-cols-2 gap-2">
          {THEME_PRESETS.map((p) => {
            const isSelected =
              config.bgColor === p.bgColor && config.textColor === p.textColor;
            return (
              <button
                key={p.id}
                onClick={() => handleApplyPreset(p)}
                className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between relative group ${
                  isSelected
                    ? 'border-amber-500 bg-amber-500/10 shadow-sm shadow-amber-500/10'
                    : 'border-neutral-800 bg-neutral-900/60 hover:border-neutral-700 hover:bg-neutral-800/50'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-2">
                  <span
                    className="w-4 h-4 rounded-full border border-neutral-700/60 shadow-xs"
                    style={{ backgroundColor: p.bgColor }}
                    title="Background"
                  />
                  <span
                    className="w-4 h-4 rounded-full border border-neutral-700/60 shadow-xs"
                    style={{ backgroundColor: p.textColor }}
                    title="Text"
                  />
                  <span
                    className="w-4 h-4 rounded-full border border-neutral-700/60 shadow-xs"
                    style={{ backgroundColor: p.accentColor }}
                    title="Accent"
                  />
                  {isSelected && (
                    <span className="ml-auto w-4 h-4 rounded-full bg-amber-500 text-neutral-950 flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </div>

                <div>
                  <div className="text-xs font-semibold text-neutral-200 group-hover:text-amber-300 transition-colors">
                    {p.name}
                  </div>
                  <div className="text-[10px] text-neutral-500 font-mono mt-0.5">
                    {p.id}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: 3 CORE BACKGROUND MODES */}
      <div className="pt-4 border-t border-neutral-800">
        <label className="text-xs font-semibold uppercase tracking-wider text-amber-300 flex items-center gap-1.5 mb-1.5">
          <Layers className="w-4 h-4 text-amber-400" />
          <span>Calendar Background Style (3 Modes)</span>
        </label>
        <p className="text-xs text-neutral-400 mb-3">
          Control how dates and months sit above your artwork:
        </p>

        <div className="space-y-2">
          {zoneStyles.map((zs) => {
            const isSelected = config.zoneStyle === zs.id;
            return (
              <button
                key={zs.id}
                onClick={() =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    zoneStyle: zs.id,
                    textShadowEnabled: zs.id === 'overlay' ? true : prev.textShadowEnabled,
                  }))
                }
                className={`w-full p-3 rounded-xl border text-left transition-all flex items-start justify-between ${
                  isSelected
                    ? 'border-amber-500 bg-amber-500/15 text-amber-200 shadow-sm'
                    : 'border-neutral-800 bg-neutral-900/60 text-neutral-300 hover:border-neutral-700'
                }`}
              >
                <div>
                  <div className="text-xs font-bold text-neutral-100 flex items-center gap-1.5">
                    <span>{zs.name}</span>
                    {isSelected && (
                      <span className="text-[9px] px-1.5 py-0.5 bg-amber-500 text-neutral-950 rounded-full font-bold">
                        ACTIVE
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-neutral-400 mt-1 leading-relaxed">
                    {zs.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Zone Blur / Opacity Fine-Tuning */}
        {config.zoneStyle === 'blur' && (
          <div className="mt-3 p-3 bg-neutral-950/70 border border-neutral-800 rounded-xl space-y-2">
            <div className="flex justify-between text-xs text-neutral-400">
              <span>Glass Blur Strength</span>
              <span className="font-mono text-neutral-200">{config.blurIntensity}px</span>
            </div>
            <input
              type="range"
              min="8"
              max="40"
              step="2"
              value={config.blurIntensity}
              onChange={(e) =>
                onChangeConfig((prev) => ({
                  ...prev,
                  blurIntensity: parseInt(e.target.value),
                }))
              }
              className="w-full accent-amber-500"
            />
          </div>
        )}

        {config.zoneStyle === 'solid' && (
          <div className="mt-3 p-3 bg-neutral-950/70 border border-neutral-800 rounded-xl space-y-2">
            <div className="flex justify-between text-xs text-neutral-400">
              <span>Panel Opacity</span>
              <span className="font-mono text-neutral-200">
                {Math.round(config.zoneOpacity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0.2"
              max="1.0"
              step="0.05"
              value={config.zoneOpacity}
              onChange={(e) =>
                onChangeConfig((prev) => ({
                  ...prev,
                  zoneOpacity: parseFloat(e.target.value),
                }))
              }
              className="w-full accent-amber-500"
            />
          </div>
        )}
      </div>

      {/* SECTION 3: CALENDAR PLACEMENT ON POSTER */}
      <div className="pt-4 border-t border-neutral-800">
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 block mb-1.5">
          Calendar Zone Position
        </label>
        <p className="text-xs text-neutral-400 mb-2.5">
          Select where the calendar block is placed within the 3% safe margin.
        </p>

        <div className="grid grid-cols-1 gap-1.5">
          {positions.map((pos) => {
            const isSelected = config.calendarPosition === pos.id;
            return (
              <button
                key={pos.id}
                onClick={() =>
                  onChangeConfig((prev) => ({ ...prev, calendarPosition: pos.id }))
                }
                className={`py-2 px-3 text-xs rounded-xl border text-left transition-all flex items-center justify-between ${
                  isSelected
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                    : 'bg-neutral-850 text-neutral-300 border-neutral-800 hover:border-neutral-700'
                }`}
              >
                <span>{pos.name}</span>
                {isSelected && <span className="text-amber-400 font-bold">✓</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 4: SAFE SCALE & PROPORTIONS */}
      <div className="pt-4 border-t border-neutral-800 space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-amber-400" />
            <span>Calendar Proportion Scale</span>
          </label>
          <span className="text-xs font-mono text-neutral-300">
            {config.monthGroupScale.toFixed(2)}x
          </span>
        </div>
        <p className="text-xs text-neutral-400">
          Scales typography comfortably within the safe 3% canvas boundary.
        </p>
        <input
          type="range"
          min="0.8"
          max="1.2"
          step="0.05"
          value={config.monthGroupScale}
          onChange={(e) =>
            onChangeConfig((prev) => ({
              ...prev,
              monthGroupScale: parseFloat(e.target.value),
            }))
          }
          className="w-full accent-amber-500"
        />
      </div>

      {/* SECTION 5: POSTER ASPECT RATIO & PRINT SIZE */}
      <div className="pt-4 border-t border-neutral-800">
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 block mb-1.5">
          Print Dimension / Canvas Size
        </label>
        <select
          value={config.sizeId}
          onChange={(e) => onChangeConfig((prev) => ({ ...prev, sizeId: e.target.value }))}
          className="w-full bg-neutral-800/90 border border-neutral-700 text-neutral-200 text-xs rounded-xl p-2.5 outline-none focus:border-amber-500"
        >
          {POSTER_SIZES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} - {s.category}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
