import React from 'react';
import { AVAILABLE_FONTS } from '../../constants/calendarPresets';
import { PosterConfig } from '../../types/calendar';
import { Type, Palette, Move } from 'lucide-react';

interface TypographyColorsTabProps {
  config: PosterConfig;
  onChangeConfig: (updater: (prev: PosterConfig) => PosterConfig) => void;
}

export const TypographyColorsTab: React.FC<TypographyColorsTabProps> = ({
  config,
  onChangeConfig,
}) => {
  const quickPalettes = [
    { name: 'Warm Paper', bg: '#FAF7F2', text: '#2C2825', accent: '#B08968' },
    { name: 'Pure Minimal', bg: '#FFFFFF', text: '#111111', accent: '#71717A' },
    { name: 'Sage Linen', bg: '#EFF2EE', text: '#1D2A20', accent: '#4A6B56' },
    { name: 'Clay Terracotta', bg: '#F9F5F0', text: '#3A2720', accent: '#C4623F' },
    { name: 'Midnight Charcoal', bg: '#121214', text: '#ECECEC', accent: '#D4AF37' },
  ];

  return (
    <div className="space-y-6">
      {/* SECTION 1: FONTS */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5 mb-1.5">
          <Type className="w-3.5 h-3.5 text-amber-400" />
          <span>Tipografi & Yazı Tipleri</span>
        </label>
        <p className="text-xs text-neutral-500 mb-3">
          Baskıda yüksek çözünürlüklü ve net render edilen Google Fontları.
        </p>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-neutral-400 mb-1">
              Başlık & Ay İsimleri Fontu
            </label>
            <select
              value={config.fontHeading}
              onChange={(e) =>
                onChangeConfig((prev) => ({ ...prev, fontHeading: e.target.value }))
              }
              className="w-full bg-neutral-800/90 border border-neutral-700 text-neutral-200 text-xs rounded-xl p-2.5 outline-none focus:border-amber-500"
            >
              {AVAILABLE_FONTS.map((f) => (
                <option key={f.id} value={f.value}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-400 mb-1">
              Takvim Rakamları & Açıklama Fontu
            </label>
            <select
              value={config.fontBody}
              onChange={(e) =>
                onChangeConfig((prev) => ({ ...prev, fontBody: e.target.value }))
              }
              className="w-full bg-neutral-800/90 border border-neutral-700 text-neutral-200 text-xs rounded-xl p-2.5 outline-none focus:border-amber-500"
            >
              {AVAILABLE_FONTS.map((f) => (
                <option key={f.id} value={f.value}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* SECTION 2: PALETTE & COLORS */}
      <div className="pt-4 border-t border-neutral-800">
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5 mb-1.5">
          <Palette className="w-3.5 h-3.5 text-amber-400" />
          <span>Renk Paleti</span>
        </label>
        <p className="text-xs text-neutral-500 mb-2.5">
          Hızlı paletlerden seçin veya özel renk kodlarınızı girin.
        </p>

        {/* Quick Palettes */}
        <div className="grid grid-cols-2 gap-1.5 mb-3">
          {quickPalettes.map((p) => (
            <button
              key={p.name}
              onClick={() =>
                onChangeConfig((prev) => ({
                  ...prev,
                  bgColor: p.bg,
                  textColor: p.text,
                  accentColor: p.accent,
                }))
              }
              className="p-2 rounded-lg border border-neutral-800 bg-neutral-900/60 hover:border-neutral-700 text-left flex items-center gap-2 transition-all"
            >
              <div className="flex -space-x-1.5 shrink-0">
                <span
                  className="w-3.5 h-3.5 rounded-full border border-neutral-700"
                  style={{ backgroundColor: p.bg }}
                />
                <span
                  className="w-3.5 h-3.5 rounded-full border border-neutral-700"
                  style={{ backgroundColor: p.text }}
                />
                <span
                  className="w-3.5 h-3.5 rounded-full border border-neutral-700"
                  style={{ backgroundColor: p.accent }}
                />
              </div>
              <span className="text-[11px] text-neutral-300 font-medium truncate">{p.name}</span>
            </button>
          ))}
        </div>

        {/* Detailed Color Pickers */}
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-[11px] text-neutral-400 mb-1">Arka Plan</label>
            <div className="flex items-center gap-1.5 bg-neutral-800 p-1 rounded-lg border border-neutral-700">
              <input
                type="color"
                value={config.bgColor.startsWith('#') ? config.bgColor : '#FAF7F2'}
                onChange={(e) =>
                  onChangeConfig((prev) => ({ ...prev, bgColor: e.target.value }))
                }
                className="w-6 h-6 rounded bg-transparent cursor-pointer border-0"
              />
              <span className="text-[10px] font-mono text-neutral-300 truncate">
                {config.bgColor}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-neutral-400 mb-1">Yazı Rengi</label>
            <div className="flex items-center gap-1.5 bg-neutral-800 p-1 rounded-lg border border-neutral-700">
              <input
                type="color"
                value={config.textColor.startsWith('#') ? config.textColor : '#2C2825'}
                onChange={(e) =>
                  onChangeConfig((prev) => ({ ...prev, textColor: e.target.value }))
                }
                className="w-6 h-6 rounded bg-transparent cursor-pointer border-0"
              />
              <span className="text-[10px] font-mono text-neutral-300 truncate">
                {config.textColor}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-neutral-400 mb-1">Vurgu & Yıldız</label>
            <div className="flex items-center gap-1.5 bg-neutral-800 p-1 rounded-lg border border-neutral-700">
              <input
                type="color"
                value={config.accentColor.startsWith('#') ? config.accentColor : '#B08968'}
                onChange={(e) =>
                  onChangeConfig((prev) => ({ ...prev, accentColor: e.target.value }))
                }
                className="w-6 h-6 rounded bg-transparent cursor-pointer border-0"
              />
              <span className="text-[10px] font-mono text-neutral-300 truncate">
                {config.accentColor}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: SPACING & SCALE */}
      <div className="pt-4 border-t border-neutral-800 space-y-4">
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
          <Move className="w-3.5 h-3.5 text-amber-400" />
          <span>Kenar Boşlukları & Boyutlandırma</span>
        </label>

        <div>
          <div className="flex justify-between text-xs text-neutral-400 mb-1">
            <span>Dış Çerçeve Boşluğu (Padding)</span>
            <span className="font-mono text-neutral-200">{config.framePadding}px</span>
          </div>
          <input
            type="range"
            min="6"
            max="36"
            step="2"
            value={config.framePadding}
            onChange={(e) =>
              onChangeConfig((prev) => ({ ...prev, framePadding: parseInt(e.target.value) }))
            }
            className="w-full"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs text-neutral-400 mb-1">
            <span>Ay Grubu Ölçeği (Month Group Scale)</span>
            <span className="font-mono text-neutral-200">{config.monthGroupScale.toFixed(2)}x</span>
          </div>
          <input
            type="range"
            min="0.75"
            max="1.25"
            step="0.02"
            value={config.monthGroupScale}
            onChange={(e) =>
              onChangeConfig((prev) => ({ ...prev, monthGroupScale: parseFloat(e.target.value) }))
            }
            className="w-full"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs text-neutral-400 mb-1">
            <span>Başlık Yazı Boyutu</span>
            <span className="font-mono text-neutral-200">
              {config.headingSizeMultiplier.toFixed(1)}x
            </span>
          </div>
          <input
            type="range"
            min="0.8"
            max="1.5"
            step="0.05"
            value={config.headingSizeMultiplier}
            onChange={(e) =>
              onChangeConfig((prev) => ({
                ...prev,
                headingSizeMultiplier: parseFloat(e.target.value),
              }))
            }
            className="w-full"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs text-neutral-400 mb-1">
            <span>Rakam Yazı Boyutu</span>
            <span className="font-mono text-neutral-200">
              {config.daySizeMultiplier.toFixed(1)}x
            </span>
          </div>
          <input
            type="range"
            min="0.8"
            max="1.4"
            step="0.05"
            value={config.daySizeMultiplier}
            onChange={(e) =>
              onChangeConfig((prev) => ({
                ...prev,
                daySizeMultiplier: parseFloat(e.target.value),
              }))
            }
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
};
