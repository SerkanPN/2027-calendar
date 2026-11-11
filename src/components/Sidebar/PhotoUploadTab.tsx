import React, { useRef } from 'react';
import { SAMPLE_IMAGES } from '../../constants/calendarPresets';
import { ImageFilter, PosterConfig } from '../../types/calendar';
import { Upload, RotateCcw, Trash2, Sliders, Image as ImageIcon, Sparkles } from 'lucide-react';

interface PhotoUploadTabProps {
  config: PosterConfig;
  onChangeConfig: (updater: (prev: PosterConfig) => PosterConfig) => void;
}

export const PhotoUploadTab: React.FC<PhotoUploadTabProps> = ({ config, onChangeConfig }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      onChangeConfig((prev) => ({
        ...prev,
        imageUrl: result,
        imageScale: 1,
        imageX: 0,
        imageY: 0,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleResetFit = () => {
    onChangeConfig((prev) => ({
      ...prev,
      imageScale: 1,
      imageX: 0,
      imageY: 0,
    }));
  };

  const handleRemovePhoto = () => {
    onChangeConfig((prev) => ({
      ...prev,
      imageUrl: null,
      imageScale: 1,
      imageX: 0,
      imageY: 0,
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const filters: { id: ImageFilter; label: string }[] = [
    { id: 'none', label: 'Doğal (Original)' },
    { id: 'warm', label: 'Sıcak Bej' },
    { id: 'bw', label: 'Siyah & Beyaz' },
    { id: 'vintage', label: 'Vintage Film' },
    { id: 'moody', label: 'Moody Kontrast' },
    { id: 'soft', label: 'Yumuşak Işık' },
    { id: 'sepia', label: 'Klasik Sepya' },
  ];

  return (
    <div className="space-y-6">
      {/* SECTION 1: UPLOAD PHOTO */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5 mb-1.5">
          <Upload className="w-3.5 h-3.5 text-amber-400" />
          <span>Kendi Fotoğrafınızı Yükleyin</span>
        </label>
        <p className="text-xs text-neutral-500 mb-3">
          JPG, PNG veya WEBP. Görseliniz tamamen tarayıcınızda yerel olarak işlenir.
        </p>

        <div className="flex gap-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 py-3 px-4 rounded-xl border border-dashed border-amber-500/40 hover:border-amber-400 bg-amber-500/5 hover:bg-amber-500/10 text-amber-300 text-xs font-medium transition-all flex items-center justify-center gap-2 group"
          >
            <Upload className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
            <span>Fotoğraf Seç veya Buraya Sürükle</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />

          {config.imageUrl && (
            <button
              onClick={handleRemovePhoto}
              title="Fotoğrafı Kaldır"
              className="p-3 rounded-xl border border-neutral-800 bg-neutral-900 text-neutral-400 hover:text-red-400 hover:border-red-500/40 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* SECTION 2: CURATED SAMPLE PHOTOS */}
      <div className="pt-4 border-t border-neutral-800">
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5 mb-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Örnek Estetik Fotoğraflar</span>
        </label>
        <p className="text-xs text-neutral-500 mb-2.5">
          Müşterilerinize ilham vermek için yüksek çözünürlüklü örnekler.
        </p>

        <div className="grid grid-cols-3 gap-2">
          {SAMPLE_IMAGES.map((img) => {
            const isCurrent = config.imageUrl === img.url;
            return (
              <button
                key={img.id}
                onClick={() =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    imageUrl: img.url,
                    imageScale: 1,
                    imageX: 0,
                    imageY: 0,
                  }))
                }
                className={`group relative rounded-lg overflow-hidden border transition-all ${
                  isCurrent
                    ? 'border-amber-500 ring-2 ring-amber-500/30'
                    : 'border-neutral-800 hover:border-neutral-600'
                }`}
              >
                <img
                  src={img.url}
                  alt={img.name}
                  className="w-full h-16 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-x-0 bottom-0 bg-neutral-950/80 p-1 text-[9px] text-neutral-300 truncate">
                  {img.name}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 3: CROP, ZOOM & PAN */}
      <div className="pt-4 border-t border-neutral-800 space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-amber-400" />
            <span>Yakınlaştırma & Konumlandırma</span>
          </label>
          <button
            onClick={handleResetFit}
            className="text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Sıfırla</span>
          </button>
        </div>

        {/* Zoom Slider */}
        <div>
          <div className="flex justify-between text-xs text-neutral-400 mb-1">
            <span>Yakınlaştırma (Zoom)</span>
            <span className="font-mono text-neutral-200">
              {config.imageScale.toFixed(2)}x
            </span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2.5"
            step="0.05"
            value={config.imageScale}
            onChange={(e) =>
              onChangeConfig((prev) => ({ ...prev, imageScale: parseFloat(e.target.value) }))
            }
            className="w-full"
          />
        </div>

        {/* Pan X Slider */}
        <div>
          <div className="flex justify-between text-xs text-neutral-400 mb-1">
            <span>Yatay Kaydır (Pan X)</span>
            <span className="font-mono text-neutral-200">{config.imageX}%</span>
          </div>
          <input
            type="range"
            min="-50"
            max="50"
            step="1"
            value={config.imageX}
            onChange={(e) =>
              onChangeConfig((prev) => ({ ...prev, imageX: parseInt(e.target.value) }))
            }
            className="w-full"
          />
        </div>

        {/* Pan Y Slider */}
        <div>
          <div className="flex justify-between text-xs text-neutral-400 mb-1">
            <span>Dikey Kaydır (Pan Y)</span>
            <span className="font-mono text-neutral-200">{config.imageY}%</span>
          </div>
          <input
            type="range"
            min="-50"
            max="50"
            step="1"
            value={config.imageY}
            onChange={(e) =>
              onChangeConfig((prev) => ({ ...prev, imageY: parseInt(e.target.value) }))
            }
            className="w-full"
          />
        </div>

        {/* Gallery Frame Padding */}
        <div>
          <div className="flex justify-between text-xs text-neutral-400 mb-1">
            <span>Galeri Paspartu Kenar Payı</span>
            <span className="font-mono text-neutral-200">{config.framePadding}px</span>
          </div>
          <input
            type="range"
            min="0"
            max="32"
            step="2"
            value={config.framePadding}
            onChange={(e) =>
              onChangeConfig((prev) => ({ ...prev, framePadding: parseInt(e.target.value) }))
            }
            className="w-full"
          />
        </div>
      </div>

      {/* SECTION 4: FILTERS */}
      <div className="pt-4 border-t border-neutral-800">
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 block mb-2.5">
          Fotoğraf Filtresi
        </label>
        <div className="grid grid-cols-2 gap-2">
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => onChangeConfig((prev) => ({ ...prev, imageFilter: f.id }))}
              className={`py-2 px-3 rounded-lg text-xs font-medium border text-left transition-all ${
                config.imageFilter === f.id
                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/50'
                  : 'bg-neutral-800/60 text-neutral-300 border-neutral-700/80 hover:bg-neutral-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 5: BORDER & CORNER RADIUS */}
      <div className="pt-4 border-t border-neutral-800 space-y-3">
        <label className="flex items-center gap-2 cursor-pointer text-xs text-neutral-300">
          <input
            type="checkbox"
            checked={config.imageBorder}
            onChange={(e) =>
              onChangeConfig((prev) => ({ ...prev, imageBorder: e.target.checked }))
            }
            className="rounded bg-neutral-800 border-neutral-700 text-amber-500 focus:ring-0"
          />
          <span>Fotoğraf etrafında zarif ince çerçeve çizgisi</span>
        </label>

        <div>
          <div className="flex justify-between text-xs text-neutral-400 mb-1">
            <span>Köşe Yuvarlaklığı</span>
            <span className="font-mono text-neutral-200">{config.borderRadius}px</span>
          </div>
          <input
            type="range"
            min="0"
            max="24"
            step="2"
            value={config.borderRadius}
            onChange={(e) =>
              onChangeConfig((prev) => ({ ...prev, borderRadius: parseInt(e.target.value) }))
            }
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
};
