import React from 'react';
import { POSTER_SIZES, THEME_PRESETS } from '../../constants/calendarPresets';
import { CalendarPosition, CalendarZoneStyle, PosterConfig, ThemePreset } from '../../types/calendar';
import { Sparkles, Layers, Sliders, Maximize2, Check, Eye } from 'lucide-react';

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
      name: '1. Buzlu Cam (Blur / Frosted Glass)',
      desc: 'Görsel ayların arkasında bulanık devam eder. En estetik ve modern görünüm.',
    },
    {
      id: 'solid',
      name: '2. Tek Renk (Solid / Opak Panel)',
      desc: 'Özel renk tonu ve opaklık ile belirlenen temiz zemin paneli.',
    },
    {
      id: 'overlay',
      name: '3. Doğrudan Görsel Üzeri (Şeffaf)',
      desc: 'Zemin tamamen şeffaftır, aylar doğrudan görselin üzerine yüksek kontrastla basılır.',
    },
  ];

  const positions: { id: CalendarPosition; name: string }[] = [
    { id: 'bottom-band', name: 'Alt Şerit (Bottom Band)' },
    { id: 'bottom-card', name: 'Yüzen Alt Kart (Bottom Card)' },
    { id: 'top-band', name: 'Üst Şerit (Top Band)' },
    { id: 'side-right', name: 'Sağ Yan Sütun' },
    { id: 'center-overlay', name: 'Merkez Kart' },
  ];

  return (
    <div className="space-y-6">
      {/* SECTION 1: PRESETS */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Hazır Estetik Temalar</span>
          </label>
          <span className="text-[10px] text-neutral-500">Tek Tıkla Uygula</span>
        </div>
        <p className="text-xs text-neutral-400 mb-3">
          Posterinizdeki görseli ön plana çıkaran profesyonel renk ve font kombinasyonları.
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
                    title="Arka Plan"
                  />
                  <span
                    className="w-4 h-4 rounded-full border border-neutral-700/60 shadow-xs"
                    style={{ backgroundColor: p.textColor }}
                    title="Yazı Rengi"
                  />
                  <span
                    className="w-4 h-4 rounded-full border border-neutral-700/60 shadow-xs"
                    style={{ backgroundColor: p.accentColor }}
                    title="Vurgu Rengi"
                  />
                  {isSelected && (
                    <span className="ml-auto w-4 h-4 rounded-full bg-amber-500 text-neutral-950 flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </div>

                <div>
                  <div className="text-xs font-semibold text-neutral-200 group-hover:text-amber-300 transition-colors">
                    {p.nameTr}
                  </div>
                  <div className="text-[10px] text-neutral-500 font-mono mt-0.5">
                    {p.name}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: 3 CORE BACKGROUND MODES REQUESTED */}
      <div className="pt-4 border-t border-neutral-800">
        <label className="text-xs font-semibold uppercase tracking-wider text-amber-300 flex items-center gap-1.5 mb-1.5">
          <Layers className="w-4 h-4 text-amber-400" />
          <span>Ayların Arka Plan Stili (3 Opsiyon)</span>
        </label>
        <p className="text-xs text-neutral-400 mb-3">
          Ayların fotoğraf üzerindeki görsel zeminini belirleyin:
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
                        AKTİF
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-neutral-400 mt-1">{zs.desc}</div>
                </div>
                {isSelected && (
                  <div className="w-4 h-4 rounded-full bg-amber-500 text-neutral-950 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Dynamic Controls based on selected Zone Style */}
        {config.zoneStyle === 'blur' && (
          <div className="mt-3 p-3 rounded-xl bg-neutral-950/60 border border-neutral-800 space-y-3">
            <div>
              <div className="flex justify-between text-xs text-neutral-400 mb-1">
                <span>Bulanıklık Yoğunluğu (Blur)</span>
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
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-[11px] text-neutral-400 mb-1">
                Cam Ton Rengi (Açık veya Koyu Cam)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() =>
                    onChangeConfig((prev) => ({
                      ...prev,
                      zoneBgColor: 'rgba(255, 255, 255, 0.45)',
                      textColor: '#1A1817',
                    }))
                  }
                  className="py-1.5 text-xs rounded-lg border border-neutral-700 bg-white/20 text-white font-medium hover:bg-white/30"
                >
                  Açık Buzlu Cam
                </button>
                <button
                  onClick={() =>
                    onChangeConfig((prev) => ({
                      ...prev,
                      zoneBgColor: 'rgba(0, 0, 0, 0.55)',
                      textColor: '#FFFFFF',
                    }))
                  }
                  className="py-1.5 text-xs rounded-lg border border-neutral-700 bg-black/40 text-neutral-200 font-medium hover:bg-black/60"
                >
                  Koyu Gece Camı
                </button>
              </div>
            </div>
          </div>
        )}

        {config.zoneStyle === 'solid' && (
          <div className="mt-3 p-3 rounded-xl bg-neutral-950/60 border border-neutral-800 space-y-3">
            <div>
              <label className="block text-[11px] text-neutral-400 mb-1">Panel Rengi</label>
              <input
                type="color"
                value={config.zoneBgColor.startsWith('#') ? config.zoneBgColor : '#FAF7F2'}
                onChange={(e) =>
                  onChangeConfig((prev) => ({ ...prev, zoneBgColor: e.target.value }))
                }
                className="w-full h-8 rounded bg-neutral-800 border border-neutral-700 cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs text-neutral-400 mb-1">
                <span>Panel Opaklığı</span>
                <span className="font-mono text-neutral-200">
                  %{Math.round(config.zoneOpacity * 100)}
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
                className="w-full"
              />
            </div>
          </div>
        )}

        {config.zoneStyle === 'overlay' && (
          <div className="mt-3 p-3 rounded-xl bg-neutral-950/60 border border-neutral-800">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-neutral-300">
              <input
                type="checkbox"
                checked={config.textShadowEnabled}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    textShadowEnabled: e.target.checked,
                  }))
                }
                className="rounded bg-neutral-800 border-neutral-700 text-amber-500 focus:ring-0"
              />
              <span>Yüksek Kontrast Gölgesi (Görsel üzerinde net okunabilirlik)</span>
            </label>
          </div>
        )}
      </div>

      {/* SECTION 3: GROUP RESIZING (SCALES MONTHS AS ATOMIC COHESIVE UNITS) */}
      <div className="pt-4 border-t border-neutral-800">
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5 mb-1.5">
          <Sliders className="w-3.5 h-3.5 text-amber-400" />
          <span>Ay Gruplarını Büyüt / Küçült</span>
        </label>
        <p className="text-xs text-neutral-500 mb-2.5">
          Aylar bağımsız kırılmadan, grup halinde orantılı boyutlandırılır.
        </p>

        <div>
          <div className="flex justify-between text-xs text-neutral-400 mb-1">
            <span>Ay Grubu Ölçeği</span>
            <span className="font-mono text-neutral-200">
              {config.monthGroupScale.toFixed(2)}x
            </span>
          </div>
          <input
            type="range"
            min="0.75"
            max="1.25"
            step="0.02"
            value={config.monthGroupScale}
            onChange={(e) =>
              onChangeConfig((prev) => ({
                ...prev,
                monthGroupScale: parseFloat(e.target.value),
              }))
            }
            className="w-full"
          />
        </div>

        <div className="mt-3">
          <label className="block text-xs font-medium text-neutral-400 mb-1.5">
            Ay Sütun Düzeni
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { cols: 4 as const, label: '4 Sütun (4 × 3)' },
              { cols: 3 as const, label: '3 Sütun (3 × 4)' },
              { cols: 6 as const, label: '6 Sütun (6 × 2)' },
            ].map((c) => (
              <button
                key={c.cols}
                onClick={() =>
                  onChangeConfig((prev) => ({ ...prev, monthColumns: c.cols }))
                }
                className={`py-1.5 text-xs rounded-lg border font-medium transition-all ${
                  config.monthColumns === c.cols
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                    : 'bg-neutral-800 text-neutral-300 border-neutral-700 hover:bg-neutral-700'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 4: CALENDAR POSITION */}
      <div className="pt-4 border-t border-neutral-800">
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2 block">
          Takvim Konumu
        </label>
        <div className="grid grid-cols-2 gap-2">
          {positions.map((pos) => (
            <button
              key={pos.id}
              onClick={() =>
                onChangeConfig((prev) => ({ ...prev, calendarPosition: pos.id }))
              }
              className={`p-2.5 text-xs font-medium rounded-xl border text-left transition-all ${
                config.calendarPosition === pos.id
                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/50'
                  : 'bg-neutral-800/60 text-neutral-300 border-neutral-700/80 hover:bg-neutral-800'
              }`}
            >
              {pos.name}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 5: PRINT SIZE */}
      <div className="pt-4 border-t border-neutral-800">
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5 mb-1.5">
          <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
          <span>Baskı Boyutu (Etsy Standartları)</span>
        </label>
        <select
          value={config.sizeId}
          onChange={(e) =>
            onChangeConfig((prev) => ({ ...prev, sizeId: e.target.value }))
          }
          className="w-full bg-neutral-800/90 border border-neutral-700 text-neutral-200 text-xs rounded-xl p-2.5 outline-none focus:border-amber-500 transition-colors"
        >
          {POSTER_SIZES.map((sz) => (
            <option key={sz.id} value={sz.id}>
              {sz.name} — {sz.description}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
