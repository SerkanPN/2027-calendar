import React from 'react';
import { SUPPORTED_LOCALES } from '../../constants/calendarPresets';
import { PosterConfig } from '../../types/calendar';
import { Calendar as CalendarIcon, Globe, CalendarDays, CheckSquare, Square } from 'lucide-react';
import { getMonthName } from '../../utils/calendarEngine';

interface CalendarEngineTabProps {
  config: PosterConfig;
  onChangeConfig: (updater: (prev: PosterConfig) => PosterConfig) => void;
}

export const CalendarEngineTab: React.FC<CalendarEngineTabProps> = ({ config, onChangeConfig }) => {
  const allMonthsIndices = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  const handleToggleMonth = (mIdx: number) => {
    onChangeConfig((prev) => {
      const exists = prev.selectedMonths.includes(mIdx);
      let updated: number[];
      if (exists) {
        if (prev.selectedMonths.length === 1) return prev; // Keep at least one
        updated = prev.selectedMonths.filter((m) => m !== mIdx);
      } else {
        updated = [...prev.selectedMonths, mIdx].sort((a, b) => a - b);
      }
      return { ...prev, selectedMonths: updated };
    });
  };

  const handleSelectAllMonths = () => {
    onChangeConfig((prev) => ({ ...prev, selectedMonths: allMonthsIndices }));
  };

  const handleSelectH1 = () => {
    onChangeConfig((prev) => ({ ...prev, selectedMonths: [0, 1, 2, 3, 4, 5] }));
  };

  const handleSelectH2 = () => {
    onChangeConfig((prev) => ({ ...prev, selectedMonths: [6, 7, 8, 9, 10, 11] }));
  };

  return (
    <div className="space-y-6">
      {/* SECTION 1: YEAR & LOCALE */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5 mb-1.5">
            <CalendarIcon className="w-3.5 h-3.5 text-amber-400" />
            <span>Yıl (Year)</span>
          </label>
          <input
            type="number"
            min={2020}
            max={2050}
            value={config.year}
            onChange={(e) =>
              onChangeConfig((prev) => ({
                ...prev,
                year: parseInt(e.target.value) || 2026,
              }))
            }
            className="w-full bg-neutral-800/90 border border-neutral-700 text-neutral-200 text-xs rounded-xl p-2.5 outline-none focus:border-amber-500 font-mono font-bold transition-colors"
          />
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5 mb-1.5">
            <Globe className="w-3.5 h-3.5 text-amber-400" />
            <span>Takvim Dili</span>
          </label>
          <select
            value={config.locale}
            onChange={(e) => {
              const selected = SUPPORTED_LOCALES.find((l) => l.code === e.target.value);
              onChangeConfig((prev) => ({
                ...prev,
                locale: e.target.value,
                weekStart: selected ? selected.defaultStart : prev.weekStart,
              }));
            }}
            className="w-full bg-neutral-800/90 border border-neutral-700 text-neutral-200 text-xs rounded-xl p-2.5 outline-none focus:border-amber-500 transition-colors"
          >
            {SUPPORTED_LOCALES.map((loc) => (
              <option key={loc.code} value={loc.code}>
                {loc.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* SECTION 2: WEEK START DAY */}
      <div className="pt-4 border-t border-neutral-800">
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5 block">
          Haftanın İlk Günü (Week Start)
        </label>
        <p className="text-xs text-neutral-500 mb-2.5">
          Tarihlerin gün başlıklarıyla kusursuz eşleşmesini sağlar.
        </p>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onChangeConfig((prev) => ({ ...prev, weekStart: 1 }))}
            className={`py-2 px-3 rounded-xl border text-xs font-medium transition-all ${
              config.weekStart === 1
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/50 shadow-xs'
                : 'bg-neutral-800/60 text-neutral-300 border-neutral-700/80 hover:bg-neutral-800'
            }`}
          >
            <div>Pazartesi (Monday)</div>
            <div className="text-[10px] text-neutral-500 mt-0.5">TR / Avrupa Standart</div>
          </button>

          <button
            onClick={() => onChangeConfig((prev) => ({ ...prev, weekStart: 0 }))}
            className={`py-2 px-3 rounded-xl border text-xs font-medium transition-all ${
              config.weekStart === 0
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/50 shadow-xs'
                : 'bg-neutral-800/60 text-neutral-300 border-neutral-700/80 hover:bg-neutral-800'
            }`}
          >
            <div>Pazar (Sunday)</div>
            <div className="text-[10px] text-neutral-500 mt-0.5">ABD / Global Standart</div>
          </button>
        </div>
      </div>

      {/* SECTION 3: TOGGLES */}
      <div className="pt-4 border-t border-neutral-800 space-y-2.5">
        <label className="flex items-center gap-2 cursor-pointer text-xs text-neutral-300">
          <input
            type="checkbox"
            checked={config.showWeekdays}
            onChange={(e) =>
              onChangeConfig((prev) => ({ ...prev, showWeekdays: e.target.checked }))
            }
            className="rounded bg-neutral-800 border-neutral-700 text-amber-500 focus:ring-0"
          />
          <span>Haftanın gün isimlerini göster (P, S, Ç, P, C, C, P)</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer text-xs text-neutral-300">
          <input
            type="checkbox"
            checked={config.showYearBadge}
            onChange={(e) =>
              onChangeConfig((prev) => ({ ...prev, showYearBadge: e.target.checked }))
            }
            className="rounded bg-neutral-800 border-neutral-700 text-amber-500 focus:ring-0"
          />
          <span>Üstte zarif yıl rozetini göster (✦ {config.year} ✦)</span>
        </label>
      </div>

      {/* SECTION 4: MONTH SELECTION */}
      <div className="pt-4 border-t border-neutral-800">
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
            <CalendarDays className="w-3.5 h-3.5 text-amber-400" />
            <span>Görüntülenecek Aylar ({config.selectedMonths.length}/12)</span>
          </label>
        </div>

        {/* Quick select buttons */}
        <div className="flex gap-1.5 mb-3">
          <button
            onClick={handleSelectAllMonths}
            className="flex-1 py-1.5 px-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[11px] rounded-lg border border-neutral-700 transition-colors"
          >
            Tüm 12 Ay
          </button>
          <button
            onClick={handleSelectH1}
            className="flex-1 py-1.5 px-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[11px] rounded-lg border border-neutral-700 transition-colors"
          >
            1. Yarı (Oca-Haz)
          </button>
          <button
            onClick={handleSelectH2}
            className="flex-1 py-1.5 px-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[11px] rounded-lg border border-neutral-700 transition-colors"
          >
            2. Yarı (Tem-Ara)
          </button>
        </div>

        {/* 12 Months Checkbox Grid */}
        <div className="grid grid-cols-3 gap-1.5">
          {allMonthsIndices.map((mIdx) => {
            const isChecked = config.selectedMonths.includes(mIdx);
            const mName = getMonthName(config.year, mIdx, config.locale, 'short');
            return (
              <button
                key={mIdx}
                onClick={() => handleToggleMonth(mIdx)}
                className={`py-1.5 px-2 rounded-lg text-xs font-medium border flex items-center justify-between transition-all ${
                  isChecked
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                    : 'border-neutral-800 bg-neutral-900/50 text-neutral-400 hover:border-neutral-700'
                }`}
              >
                <span>{mName}</span>
                {isChecked ? (
                  <CheckSquare className="w-3.5 h-3.5 text-amber-400" />
                ) : (
                  <Square className="w-3.5 h-3.5 text-neutral-600" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
