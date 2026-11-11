import React, { useState } from 'react';
import { PosterConfig, SpecialDate } from '../../types/calendar';
import { AlignLeft, Heart, Plus, Trash2, CalendarHeart } from 'lucide-react';
import { getMonthName } from '../../utils/calendarEngine';

interface TextPersonalizeTabProps {
  config: PosterConfig;
  onChangeConfig: (updater: (prev: PosterConfig) => PosterConfig) => void;
}

export const TextPersonalizeTab: React.FC<TextPersonalizeTabProps> = ({
  config,
  onChangeConfig,
}) => {
  const [newMonth, setNewMonth] = useState(0);
  const [newDay, setNewDay] = useState(1);
  const [newLabel, setNewLabel] = useState('');
  const [newType, setNewType] = useState<'heart' | 'star' | 'dot'>('heart');

  const handleAddSpecialDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;

    const newDateItem: SpecialDate = {
      id: String(Date.now()),
      month: newMonth,
      day: newDay,
      label: newLabel.trim(),
      type: newType,
    };

    onChangeConfig((prev) => ({
      ...prev,
      specialDates: [...prev.specialDates, newDateItem],
    }));

    setNewLabel('');
  };

  const handleRemoveSpecialDate = (id: string) => {
    onChangeConfig((prev) => ({
      ...prev,
      specialDates: prev.specialDates.filter((sd) => sd.id !== id),
    }));
  };

  return (
    <div className="space-y-6">
      {/* SECTION 1: TITLES & TEXT */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5 mb-1.5">
          <AlignLeft className="w-3.5 h-3.5 text-amber-400" />
          <span>Başlıklar & Özel Metinler</span>
        </label>
        <p className="text-xs text-neutral-500 mb-3">
          Posterinizi aile ismi, mekan veya anlamlı bir alıntı ile özelleştirin.
        </p>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-neutral-400 mb-1">
              Ana Başlık (Title)
            </label>
            <input
              type="text"
              value={config.mainTitle}
              placeholder="Örn: OUR BEAUTIFUL YEAR veya AİLE İSMİ"
              onChange={(e) =>
                onChangeConfig((prev) => ({ ...prev, mainTitle: e.target.value }))
              }
              className="w-full bg-neutral-800/90 border border-neutral-700 text-neutral-200 text-xs rounded-xl p-2.5 outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-400 mb-1">
              Alt Başlık / İsimler / Konum
            </label>
            <input
              type="text"
              value={config.subtitle}
              placeholder="Örn: Moments to cherish · Everyday magic"
              onChange={(e) =>
                onChangeConfig((prev) => ({ ...prev, subtitle: e.target.value }))
              }
              className="w-full bg-neutral-800/90 border border-neutral-700 text-neutral-200 text-xs rounded-xl p-2.5 outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-400 mb-1">
              Alt Dipnot / İlham Verici Söz (Quote)
            </label>
            <input
              type="text"
              value={config.footerQuote}
              placeholder="Örn: Design your days with intention and joy"
              onChange={(e) =>
                onChangeConfig((prev) => ({ ...prev, footerQuote: e.target.value }))
              }
              className="w-full bg-neutral-800/90 border border-neutral-700 text-neutral-200 text-xs rounded-xl p-2.5 outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-400 mb-1">
              Harf Aralığı (Tracking / Letter Spacing)
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: 'tight', label: 'Sıkı' },
                { id: 'normal', label: 'Normal' },
                { id: 'wide', label: 'Geniş' },
                { id: 'widest', label: 'Lüks' },
              ].map((sp) => (
                <button
                  key={sp.id}
                  onClick={() =>
                    onChangeConfig((prev) => ({
                      ...prev,
                      letterSpacing: sp.id as PosterConfig['letterSpacing'],
                    }))
                  }
                  className={`py-1.5 text-xs rounded-lg border transition-all ${
                    config.letterSpacing === sp.id
                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/50'
                      : 'bg-neutral-800/60 text-neutral-400 border-neutral-700/80 hover:bg-neutral-800'
                  }`}
                >
                  {sp.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: SPECIAL DATES & ANNIVERSARIES */}
      <div className="pt-4 border-t border-neutral-800">
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5 mb-1.5">
          <CalendarHeart className="w-3.5 h-3.5 text-amber-400" />
          <span>Özel Gün & Doğum Günü İşaretleme</span>
        </label>
        <p className="text-xs text-neutral-500 mb-3">
          Tarihlerin yanına zarif kalp (♥) veya yıldız (★) simgesi ekleyin.
        </p>

        {/* Existing Dates List */}
        <div className="space-y-1.5 mb-3">
          {config.specialDates.length === 0 ? (
            <div className="text-center py-3 px-2 border border-dashed border-neutral-800 rounded-xl text-neutral-500 text-xs">
              Henüz özel gün eklenmedi. Aşağıdan ekleyebilirsiniz.
            </div>
          ) : (
            config.specialDates.map((sd) => {
              const mName = getMonthName(config.year, sd.month, config.locale, 'short');
              return (
                <div
                  key={sd.id}
                  className="flex items-center justify-between p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-amber-400 text-sm font-bold">
                      {sd.type === 'heart' ? '♥' : sd.type === 'star' ? '★' : '•'}
                    </span>
                    <span className="font-semibold text-neutral-200">
                      {sd.day} {mName}
                    </span>
                    <span className="text-neutral-400 truncate max-w-[140px]">— {sd.label}</span>
                  </div>
                  <button
                    onClick={() => handleRemoveSpecialDate(sd.id)}
                    className="text-neutral-500 hover:text-red-400 p-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Add New Date Form */}
        <form onSubmit={handleAddSpecialDate} className="p-3 bg-neutral-900/60 rounded-xl border border-neutral-800 space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] text-neutral-400 mb-1">Ay</label>
              <select
                value={newMonth}
                onChange={(e) => setNewMonth(parseInt(e.target.value))}
                className="w-full bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs rounded-lg p-2 outline-none"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i} value={i}>
                    {getMonthName(config.year, i, config.locale, 'long')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-neutral-400 mb-1">Gün</label>
              <input
                type="number"
                min={1}
                max={31}
                value={newDay}
                onChange={(e) => setNewDay(parseInt(e.target.value) || 1)}
                className="w-full bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs rounded-lg p-2 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label className="block text-[10px] text-neutral-400 mb-1">Etiket / Not</label>
              <input
                type="text"
                value={newLabel}
                placeholder="Örn: Evlilik Yıldönümü"
                onChange={(e) => setNewLabel(e.target.value)}
                className="w-full bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs rounded-lg p-2 outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] text-neutral-400 mb-1">Simge</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as 'heart' | 'star' | 'dot')}
                className="w-full bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs rounded-lg p-2 outline-none"
              >
                <option value="heart">Kalp (♥)</option>
                <option value="star">Yıldız (★)</option>
                <option value="dot">Nokta (•)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm shadow-amber-500/20"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Listeye Ekle</span>
          </button>
        </form>
      </div>
    </div>
  );
};
