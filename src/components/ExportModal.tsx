import React, { useState } from 'react';
import { PosterConfig, PosterSize } from '../types/calendar';
import { exportPoster, downloadStandaloneHtmlFile } from '../utils/exportEngine';
import { X, Check, FileDown, Image as ImageIcon, FileText, CodeXml, Sparkles, Loader2 } from 'lucide-react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  artboardElement: HTMLElement | null;
  config: PosterConfig;
  size: PosterSize;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  artboardElement,
  config,
  size,
}) => {
  const [format, setFormat] = useState<'png' | 'pdf' | 'jpeg'>('png');
  const [qualityDpi, setQualityDpi] = useState<150 | 300>(300);
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState('');

  if (!isOpen) return null;

  const isLandscape = config.orientation === 'landscape';
  const widthMm = isLandscape ? size.heightMm : size.widthMm;
  const heightMm = isLandscape ? size.widthMm : size.heightMm;
  const targetWidthPx = Math.round((widthMm / 25.4) * qualityDpi);
  const targetHeightPx = Math.round((heightMm / 25.4) * qualityDpi);

  const handleExport = async () => {
    if (!artboardElement) return;
    setIsExporting(true);
    setExportMessage(`${qualityDpi} DPI çözünürlükte hazırlanıyor…`);

    try {
      await exportPoster(artboardElement, size, config, {
        format,
        qualityDpi,
        filename: `${config.mainTitle.toLowerCase().replace(/[^a-z0-9]/g, '-') || 'calendar'}-${config.year}-${size.id}`,
      });
      setExportMessage('Tamamlandı! Dosyanız indiriliyor.');
      setTimeout(() => {
        setIsExporting(false);
        setExportMessage('');
        onClose();
      }, 1200);
    } catch (err: unknown) {
      console.error(err);
      const message = err instanceof Error ? err.message : 'Bilinmeyen hata';
      setExportMessage(`Hata oluştu: ${message}`);
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <FileDown className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base text-neutral-100">
                Poster Baskı ve Dışa Aktarma
              </h3>
              <p className="text-[11px] text-neutral-400">
                Etsy müşterileri ve profesyonel matbaa baskısı için hazırla
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-200 p-1.5 rounded-lg hover:bg-neutral-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Output Dimensions Card */}
          <div className="p-3.5 rounded-xl bg-neutral-950/70 border border-neutral-800 flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase font-mono tracking-wider text-neutral-400">
                Çıkış Çözünürlüğü ({qualityDpi} DPI)
              </div>
              <div className="text-base font-bold text-amber-300 font-mono mt-0.5">
                {targetWidthPx.toLocaleString()} × {targetHeightPx.toLocaleString()} px
              </div>
              <div className="text-[11px] text-neutral-400">
                {size.name} · {widthMm} × {heightMm} mm
              </div>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                <Sparkles className="w-3 h-3" />
                Ultra Net
              </span>
            </div>
          </div>

          {/* Format Picker */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2">
              Dosya Formatı
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setFormat('png')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  format === 'png'
                    ? 'border-amber-500 bg-amber-500/10 text-amber-200'
                    : 'border-neutral-800 bg-neutral-950/50 text-neutral-400 hover:border-neutral-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <ImageIcon className="w-4 h-4 text-amber-400" />
                  {format === 'png' && <Check className="w-3.5 h-3.5 text-amber-400" />}
                </div>
                <div className="text-xs font-bold text-neutral-100">PNG Resim</div>
                <div className="text-[10px] text-neutral-500">Kayıpsız & Net</div>
              </button>

              <button
                onClick={() => setFormat('pdf')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  format === 'pdf'
                    ? 'border-amber-500 bg-amber-500/10 text-amber-200'
                    : 'border-neutral-800 bg-neutral-950/50 text-neutral-400 hover:border-neutral-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <FileText className="w-4 h-4 text-amber-400" />
                  {format === 'pdf' && <Check className="w-3.5 h-3.5 text-amber-400" />}
                </div>
                <div className="text-xs font-bold text-neutral-100">PDF Baskı</div>
                <div className="text-[10px] text-neutral-500">Doğrudan Matbaa</div>
              </button>

              <button
                onClick={() => setFormat('jpeg')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  format === 'jpeg'
                    ? 'border-amber-500 bg-amber-500/10 text-amber-200'
                    : 'border-neutral-800 bg-neutral-950/50 text-neutral-400 hover:border-neutral-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <ImageIcon className="w-4 h-4 text-amber-400" />
                  {format === 'jpeg' && <Check className="w-3.5 h-3.5 text-amber-400" />}
                </div>
                <div className="text-xs font-bold text-neutral-100">JPEG</div>
                <div className="text-[10px] text-neutral-500">Kompakt Boyut</div>
              </button>
            </div>
          </div>

          {/* Quality DPI Selection */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2">
              Çıktı Kalitesi (DPI)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setQualityDpi(300)}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  qualityDpi === 300
                    ? 'border-amber-500 bg-amber-500/10 text-amber-200'
                    : 'border-neutral-800 bg-neutral-950/50 text-neutral-400 hover:border-neutral-700'
                }`}
              >
                <div className="text-xs font-bold text-neutral-100">300 DPI (Önerilen)</div>
                <div className="text-[10px] text-neutral-500">Matbaa ve poster çerçeveletme</div>
              </button>

              <button
                onClick={() => setQualityDpi(150)}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  qualityDpi === 150
                    ? 'border-amber-500 bg-amber-500/10 text-amber-200'
                    : 'border-neutral-800 bg-neutral-950/50 text-neutral-400 hover:border-neutral-700'
                }`}
              >
                <div className="text-xs font-bold text-neutral-100">150 DPI (Hızlı)</div>
                <div className="text-[10px] text-neutral-500">Ekran ve dijital paylaşım</div>
              </button>
            </div>
          </div>

          {/* Etsy Standalone Bundle Box */}
          <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/5 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                <CodeXml className="w-3.5 h-3.5" />
                <span>Etsy Dijital Ürün Çıktısı</span>
              </div>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Müşterilerinize tek dosya HTML verin; istedikleri her cihazda açıp tasarlasınlar.
              </p>
            </div>
            <button
              onClick={downloadStandaloneHtmlFile}
              className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-amber-300 text-xs font-medium border border-amber-500/40 shrink-0 transition-colors"
            >
              HTML İndir
            </button>
          </div>

          {/* Status Message */}
          {exportMessage && (
            <div className="text-center text-xs text-amber-300 animate-pulse font-mono py-1">
              {exportMessage}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-neutral-800 bg-neutral-950/50 flex justify-end gap-2">
          <button
            onClick={onClose}
            disabled={isExporting}
            className="px-4 py-2 rounded-xl text-neutral-400 hover:text-neutral-200 text-xs font-medium transition-colors"
          >
            Vazgeç
          </button>
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-neutral-950 text-xs font-bold shadow-md shadow-amber-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Hazırlanıyor…</span>
              </>
            ) : (
              <>
                <FileDown className="w-4 h-4" />
                <span>Posteri İndir ({format.toUpperCase()})</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
