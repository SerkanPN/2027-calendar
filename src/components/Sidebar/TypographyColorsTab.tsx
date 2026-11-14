import React from 'react';
import { AVAILABLE_FONTS } from '../../constants/calendarPresets';
import { PosterConfig } from '../../types/calendar';
import { Type, Palette } from 'lucide-react';

interface TypographyColorsTabProps {
  config: PosterConfig;
  onChangeConfig: (updater: (prev: PosterConfig) => PosterConfig) => void;
}

export const TypographyColorsTab: React.FC<TypographyColorsTabProps> = ({
  config,
  onChangeConfig,
}) => {
  const quickPalettes = [
    {
      name: 'Modern Crisp White',
      bg: '#18181B',
      month: '#FFFFFF',
      weekday: '#A1A1AA',
      day: '#FAFAFA',
      weekend: '#E4E4E7',
      title: '#FFFFFF',
      accent: '#D4AF37',
    },
    {
      name: 'Warm Gold & Midnight',
      bg: '#121214',
      month: '#F59E0B',
      weekday: '#D97706',
      day: '#F3F4F6',
      weekend: '#FBBF24',
      title: '#FCD34D',
      accent: '#D97706',
    },
    {
      name: 'Warm Cream & Walnut',
      bg: '#FAF7F2',
      month: '#2C2825',
      weekday: '#78716C',
      day: '#1C1917',
      weekend: '#B45309',
      title: '#2C2825',
      accent: '#C2410C',
    },
    {
      name: 'Botanical Sage',
      bg: '#EFF2EE',
      month: '#1D2A20',
      weekday: '#576F5E',
      day: '#1D2A20',
      weekend: '#2D6A4F',
      title: '#1D2A20',
      accent: '#40916C',
    },
    {
      name: 'Terracotta Earth',
      bg: '#F9F5F0',
      month: '#9A3412',
      weekday: '#78716C',
      day: '#292524',
      weekend: '#EA580C',
      title: '#7C2D12',
      accent: '#C2410C',
    },
  ];

  return (
    <div className="space-y-6">
      {/* SECTION 1: FONTS */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5 mb-1.5">
          <Type className="w-3.5 h-3.5 text-amber-400" />
          <span>Typography & Fonts</span>
        </label>
        <p className="text-xs text-neutral-400 mb-3">
          High-resolution Google Fonts optimized for wall poster printing.
        </p>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-neutral-400 mb-1">
              Heading &amp; Month Names Font
            </label>
            <select
              value={config.fontHeading}
              onChange={(e) =>
                onChangeConfig((prev) => ({ ...prev, fontHeading: e.target.value }))
              }
              style={{ fontFamily: config.fontHeading }}
              className="w-full bg-neutral-800/90 border border-neutral-700 text-neutral-200 text-xs rounded-xl p-2.5 outline-none focus:border-amber-500"
            >
              {(['Retro', 'Handdrawn', 'Serif', 'Sans-Serif'] as const).map((cat) => (
                <optgroup
                  key={cat}
                  label={
                    cat === 'Retro'
                      ? 'Retro & Vintage Display'
                      : cat === 'Handdrawn'
                      ? 'Handdrawn & Handwritten'
                      : cat === 'Serif'
                      ? 'Editorial Serif'
                      : 'Clean Sans-Serif'
                  }
                >
                  {AVAILABLE_FONTS.filter((f) => f.category === cat).map((f) => (
                    <option key={f.id} value={f.value}>
                      {f.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-400 mb-1">
              Calendar Dates &amp; Body Font
            </label>
            <select
              value={config.fontBody}
              onChange={(e) =>
                onChangeConfig((prev) => ({ ...prev, fontBody: e.target.value }))
              }
              style={{ fontFamily: config.fontBody }}
              className="w-full bg-neutral-800/90 border border-neutral-700 text-neutral-200 text-xs rounded-xl p-2.5 outline-none focus:border-amber-500"
            >
              {(['Retro', 'Handdrawn', 'Serif', 'Sans-Serif'] as const).map((cat) => (
                <optgroup
                  key={cat}
                  label={
                    cat === 'Retro'
                      ? 'Retro & Vintage Display'
                      : cat === 'Handdrawn'
                      ? 'Handdrawn & Handwritten'
                      : cat === 'Serif'
                      ? 'Editorial Serif'
                      : 'Clean Sans-Serif'
                  }
                >
                  {AVAILABLE_FONTS.filter((f) => f.category === cat).map((f) => (
                    <option key={f.id} value={f.value}>
                      {f.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* SECTION 2: GRANULAR COLOR CONTROLS */}
      <div className="pt-4 border-t border-neutral-800">
        <label className="text-xs font-semibold uppercase tracking-wider text-amber-300 flex items-center gap-1.5 mb-1.5">
          <Palette className="w-3.5 h-3.5 text-amber-400" />
          <span>Custom Element Colors</span>
        </label>
        <p className="text-xs text-neutral-400 mb-3">
          Pick custom colors for every individual element of your calendar:
        </p>

        {/* Quick Palettes */}
        <div className="mb-4">
          <label className="block text-[11px] text-neutral-400 mb-1.5">Quick Palette Starters:</label>
          <div className="grid grid-cols-2 gap-1.5">
            {quickPalettes.map((p) => (
              <button
                key={p.name}
                onClick={() =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    bgColor: p.bg,
                    monthTitleColor: p.month,
                    weekdayHeaderColor: p.weekday,
                    dayNumberColor: p.day,
                    weekendColor: p.weekend,
                    titleColor: p.title,
                    accentColor: p.accent,
                  }))
                }
                className="p-2 rounded-xl border border-neutral-800 bg-neutral-900/60 hover:border-neutral-700 text-left flex items-center gap-2 transition-all"
              >
                <div className="flex -space-x-1.5 shrink-0">
                  <span className="w-3.5 h-3.5 rounded-full border border-neutral-700" style={{ backgroundColor: p.bg }} />
                  <span className="w-3.5 h-3.5 rounded-full border border-neutral-700" style={{ backgroundColor: p.month }} />
                  <span className="w-3.5 h-3.5 rounded-full border border-neutral-700" style={{ backgroundColor: p.weekend }} />
                </div>
                <span className="text-[11px] text-neutral-300 font-medium truncate">{p.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Individual Element Color Pickers */}
        <div className="space-y-2.5 p-3 bg-neutral-950/70 border border-neutral-800 rounded-xl">
          {/* Month Titles Color */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-neutral-300">Month Names (January, February...)</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={config.monthTitleColor.startsWith('#') ? config.monthTitleColor : '#FFFFFF'}
                onChange={(e) =>
                  onChangeConfig((prev) => ({ ...prev, monthTitleColor: e.target.value }))
                }
                className="w-7 h-7 rounded-lg bg-neutral-800 border border-neutral-700 cursor-pointer p-0.5"
              />
              <span className="text-[11px] font-mono text-neutral-400 w-16 text-right">
                {config.monthTitleColor}
              </span>
            </div>
          </div>

          {/* Weekday Headers Color */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-neutral-300">Weekday Headers (S, M, T, W...)</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={config.weekdayHeaderColor.startsWith('#') ? config.weekdayHeaderColor : '#E4E4E7'}
                onChange={(e) =>
                  onChangeConfig((prev) => ({ ...prev, weekdayHeaderColor: e.target.value }))
                }
                className="w-7 h-7 rounded-lg bg-neutral-800 border border-neutral-700 cursor-pointer p-0.5"
              />
              <span className="text-[11px] font-mono text-neutral-400 w-16 text-right">
                {config.weekdayHeaderColor}
              </span>
            </div>
          </div>

          {/* Weekday Dates Color */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-neutral-300">Weekday Day Numbers</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={config.dayNumberColor.startsWith('#') ? config.dayNumberColor : '#FFFFFF'}
                onChange={(e) =>
                  onChangeConfig((prev) => ({ ...prev, dayNumberColor: e.target.value }))
                }
                className="w-7 h-7 rounded-lg bg-neutral-800 border border-neutral-700 cursor-pointer p-0.5"
              />
              <span className="text-[11px] font-mono text-neutral-400 w-16 text-right">
                {config.dayNumberColor}
              </span>
            </div>
          </div>

          {/* Weekend Dates Color */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-neutral-300">Weekend Day Numbers</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={config.weekendColor.startsWith('#') ? config.weekendColor : '#FBBF24'}
                onChange={(e) =>
                  onChangeConfig((prev) => ({ ...prev, weekendColor: e.target.value }))
                }
                className="w-7 h-7 rounded-lg bg-neutral-800 border border-neutral-700 cursor-pointer p-0.5"
              />
              <span className="text-[11px] font-mono text-neutral-400 w-16 text-right">
                {config.weekendColor}
              </span>
            </div>
          </div>

          {/* Main Title & Year Badge Color */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-neutral-300">Main Title & Year Badge</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={config.titleColor.startsWith('#') ? config.titleColor : '#F5F5F5'}
                onChange={(e) =>
                  onChangeConfig((prev) => ({ ...prev, titleColor: e.target.value }))
                }
                className="w-7 h-7 rounded-lg bg-neutral-800 border border-neutral-700 cursor-pointer p-0.5"
              />
              <span className="text-[11px] font-mono text-neutral-400 w-16 text-right">
                {config.titleColor}
              </span>
            </div>
          </div>

          {/* Special Day & Accent Color */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-neutral-300">Special Dates & Accent Icons</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={config.accentColor.startsWith('#') ? config.accentColor : '#D4AF37'}
                onChange={(e) =>
                  onChangeConfig((prev) => ({ ...prev, accentColor: e.target.value }))
                }
                className="w-7 h-7 rounded-lg bg-neutral-800 border border-neutral-700 cursor-pointer p-0.5"
              />
              <span className="text-[11px] font-mono text-neutral-400 w-16 text-right">
                {config.accentColor}
              </span>
            </div>
          </div>

          {/* Canvas Background Color */}
          <div className="flex items-center justify-between pt-2 border-t border-neutral-800">
            <span className="text-xs text-neutral-300">Poster Canvas Background</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={config.bgColor.startsWith('#') ? config.bgColor : '#18181B'}
                onChange={(e) =>
                  onChangeConfig((prev) => ({ ...prev, bgColor: e.target.value }))
                }
                className="w-7 h-7 rounded-lg bg-neutral-800 border border-neutral-700 cursor-pointer p-0.5"
              />
              <span className="text-[11px] font-mono text-neutral-400 w-16 text-right">
                {config.bgColor}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
