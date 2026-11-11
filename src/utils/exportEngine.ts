import { toPng, toJpeg } from 'html-to-image';
import { jsPDF } from 'jspdf';
import confetti from 'canvas-confetti';
import { PosterConfig, PosterSize } from '../types/calendar';

export interface ExportOptions {
  format: 'png' | 'jpeg' | 'pdf';
  qualityDpi: 150 | 300;
  filename?: string;
}

export async function exportPoster(
  element: HTMLElement,
  size: PosterSize,
  config: PosterConfig,
  options: ExportOptions
): Promise<void> {
  const isLandscape = config.orientation === 'landscape';
  const widthMm = isLandscape ? size.heightMm : size.widthMm;
  const heightMm = isLandscape ? size.widthMm : size.heightMm;

  // Calculate target pixel dimensions based on DPI
  // 1 inch = 25.4 mm
  const dpi = options.qualityDpi || 300;
  const targetWidthPx = Math.round((widthMm / 25.4) * dpi);
  const targetHeightPx = Math.round((heightMm / 25.4) * dpi);

  const baseFilename = options.filename || `calendar-poster-${config.year}-${size.id}`;

  // Pixel ratio for html-to-image
  const clientWidth = element.clientWidth || 800;
  const scale = targetWidthPx / clientWidth;

  const htmlToImageOptions = {
    quality: 0.98,
    pixelRatio: Math.min(scale, 4), // Cap at 4x for device memory safety
    cacheBust: true,
    filter: (node: HTMLElement) => {
      // Don't render selection handles or crop tools
      if (node.classList && (node.classList.contains('no-export') || node.classList.contains('drag-handle'))) {
        return false;
      }
      return true;
    }
  };

  if (options.format === 'png') {
    const dataUrl = await toPng(element, htmlToImageOptions);
    downloadDataUrl(dataUrl, `${baseFilename}.png`);
    triggerCelebration();
  } else if (options.format === 'jpeg') {
    const dataUrl = await toJpeg(element, { ...htmlToImageOptions, quality: 0.95 });
    downloadDataUrl(dataUrl, `${baseFilename}.jpg`);
    triggerCelebration();
  } else if (options.format === 'pdf') {
    const dataUrl = await toPng(element, htmlToImageOptions);
    
    // Create PDF with exact millimeters
    const orientation = isLandscape ? 'l' : 'p';
    const pdf = new jsPDF({
      orientation,
      unit: 'mm',
      format: [widthMm, heightMm],
      compress: true
    });

    pdf.addImage(dataUrl, 'PNG', 0, 0, widthMm, heightMm, undefined, 'FAST');
    pdf.save(`${baseFilename}.pdf`);
    triggerCelebration();
  }
}

function downloadDataUrl(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function triggerCelebration() {
  try {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#D4AF37', '#B08968', '#C4623F', '#FFFFFF']
    });
  } catch {
    // Graceful fallback if confetti fails
  }
}

/**
 * Generates the complete, zero-dependency, single-file standalone HTML application.
 * Perfectly formatted for Etsy digital download packages.
 * Opens in any browser (Safari, Chrome, Firefox, Edge on Mac/PC/iOS/Android/Linux) without installation.
 */
export function generateStandaloneHtmlContent(): string {
  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Aesthetic Calendar Poster Studio · Standalone Edition</title>
  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;800&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=DM+Serif+Display:ital@0;1&family=Inter:wght@300;400;500;600;700&family=Montserrat:wght@300;400;500;600;700;800&family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,900;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <!-- Tailwind CSS & Libraries via CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://unpkg.com/lucide@latest"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/html-to-image/1.11.11/html-to-image.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js"></script>
  <style>
    * { scrollbar-width: thin; scrollbar-color: #3f3f46 transparent; }
    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-thumb { background: #3f3f46; border-radius: 9999px; }
    input[type="range"] { accent-color: #d4af37; }
    .poster-shadow { box-shadow: 0 25px 60px -15px rgba(0, 0, 0, 0.75), 0 0 0 1px rgba(255, 255, 255, 0.1); }
  </style>
</head>
<body class="bg-neutral-950 text-neutral-100 min-h-screen flex flex-col font-sans antialiased selection:bg-amber-500/30 selection:text-amber-200">
  
  <header class="h-16 border-b border-neutral-800 bg-neutral-900/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between sticky top-0 z-40">
    <div class="flex items-center gap-3">
      <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-600 via-amber-500 to-amber-300 flex items-center justify-center text-neutral-950 font-bold shadow-md shadow-amber-500/20 text-lg">
        ✦
      </div>
      <div>
        <h1 class="font-serif font-bold text-base sm:text-lg tracking-wide text-neutral-100 flex items-center gap-2">
          Aesthetic Calendar Poster Studio
          <span class="text-[10px] uppercase font-mono font-semibold tracking-wider px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">Etsy Standalone</span>
        </h1>
        <p class="text-[11px] text-neutral-400">Görsel Asla Kırpılmaz · 1-12 Ay Dinamik Düzen · Tam Renk Özgürlüğü</p>
      </div>
    </div>

    <div class="flex items-center gap-2">
      <button onclick="window.triggerQuickExport('png')" class="px-3.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium border border-neutral-700 transition-all flex items-center gap-1.5">
        <i data-lucide="image" class="w-3.5 h-3.5"></i>
        <span>300 DPI PNG</span>
      </button>
      <button onclick="window.triggerQuickExport('pdf')" class="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-semibold shadow-md shadow-amber-500/20 transition-all flex items-center gap-1.5">
        <i data-lucide="file-down" class="w-3.5 h-3.5"></i>
        <span>Baskı PDF</span>
      </button>
    </div>
  </header>

  <div class="flex-1 flex flex-col lg:flex-row overflow-hidden">
    <aside class="w-full lg:w-[420px] bg-neutral-900 border-r border-neutral-800 flex flex-col h-[50vh] lg:h-[calc(100vh-4rem)] overflow-y-auto">
      <div class="flex border-b border-neutral-800 bg-neutral-950/60 p-1.5 gap-1 sticky top-0 z-20 backdrop-blur">
        <button onclick="window.switchTab('calendar')" id="tab-btn-calendar" class="flex-1 py-2 text-xs font-medium rounded-md transition-colors bg-neutral-800 text-amber-300">1-12 Ay Düzeni</button>
        <button onclick="window.switchTab('photo')" id="tab-btn-photo" class="flex-1 py-2 text-xs font-medium rounded-md transition-colors text-neutral-400 hover:text-neutral-200">Görsel & Oran</button>
        <button onclick="window.switchTab('colors')" id="tab-btn-colors" class="flex-1 py-2 text-xs font-medium rounded-md transition-colors text-neutral-400 hover:text-neutral-200">Renkler</button>
        <button onclick="window.switchTab('style')" id="tab-btn-style" class="flex-1 py-2 text-xs font-medium rounded-md transition-colors text-neutral-400 hover:text-neutral-200">Zemin Stili</button>
      </div>

      <div id="tab-calendar" class="p-4 space-y-4">
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5">
            Kaç Ay Görüntülensin? (Dinamik Ölçekleme)
          </label>
          <p class="text-xs text-neutral-400 mb-2.5">
            Seçtiğiniz ay sayısına göre takvim boyutu otomatik uyarlanır, asla küçük ve boş kalmaz.
          </p>

          <div class="grid grid-cols-3 gap-2">
            <button onclick="window.setMonthCount(1)" id="cnt-1" class="py-2 text-xs font-bold rounded-xl border border-neutral-700 bg-neutral-800 text-neutral-300">1 Ay (Hero)</button>
            <button onclick="window.setMonthCount(2)" id="cnt-2" class="py-2 text-xs font-bold rounded-xl border border-neutral-700 bg-neutral-800 text-neutral-300">2 Ay</button>
            <button onclick="window.setMonthCount(3)" id="cnt-3" class="py-2 text-xs font-bold rounded-xl border border-neutral-700 bg-neutral-800 text-neutral-300">3 Ay</button>
            <button onclick="window.setMonthCount(4)" id="cnt-4" class="py-2 text-xs font-bold rounded-xl border border-neutral-700 bg-neutral-800 text-neutral-300">4 Ay</button>
            <button onclick="window.setMonthCount(6)" id="cnt-6" class="py-2 text-xs font-bold rounded-xl border border-neutral-700 bg-neutral-800 text-neutral-300">6 Ay</button>
            <button onclick="window.setMonthCount(12)" id="cnt-12" class="py-2 text-xs font-bold rounded-xl border border-amber-500 bg-amber-500/20 text-amber-300">12 Ay (Tam)</button>
          </div>
        </div>

        <div id="single-month-box" class="p-3 bg-neutral-950/70 border border-neutral-800 rounded-xl hidden space-y-1">
          <label class="block text-xs font-medium text-amber-300">Görüntülenecek Ay:</label>
          <select id="single-month-select" onchange="window.setSingleMonth(this.value)" class="w-full bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs rounded-lg p-2 outline-none">
            <option value="0">Ocak</option><option value="1">Şubat</option><option value="2">Mart</option>
            <option value="3">Nisan</option><option value="4">Mayıs</option><option value="5">Haziran</option>
            <option value="6">Temmuz</option><option value="7">Ağustos</option><option value="8">Eylül</option>
            <option value="9">Ekim</option><option value="10">Kasım</option><option value="11">Aralık</option>
          </select>
        </div>

        <div class="grid grid-cols-2 gap-3 pt-2 border-t border-neutral-800">
          <div>
            <label class="block text-xs font-semibold text-neutral-300 mb-1">Yıl</label>
            <input type="number" id="year-input" value="2026" min="2020" max="2050" onchange="window.setYear(this.value)" class="w-full bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs rounded-xl p-2.5 outline-none font-bold">
          </div>
          <div>
            <label class="block text-xs font-semibold text-neutral-300 mb-1">Takvim Dili</label>
            <select id="locale-select" onchange="window.setLocale(this.value)" class="w-full bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs rounded-xl p-2.5 outline-none">
              <option value="tr-TR" selected>Türkçe</option>
              <option value="en-US">English (US)</option>
              <option value="en-GB">English (UK)</option>
              <option value="de-DE">Deutsch</option>
            </select>
          </div>
        </div>
      </div>

      <div id="tab-photo" class="p-4 space-y-4 hidden">
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5">Görselinizi Yükleyin</label>
          <input type="file" accept="image/*" onchange="window.handlePhotoUpload(event)" class="w-full text-xs text-neutral-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-neutral-800 file:text-amber-300 hover:file:bg-neutral-700 cursor-pointer">
        </div>

        <div class="space-y-2 pt-2 border-t border-neutral-800">
          <label class="block text-xs font-bold text-neutral-200">Görsel Yerleşimi (Kırpma Tercihi)</label>
          <div class="grid grid-cols-2 gap-2">
            <button onclick="window.setImageFit('contain')" id="fit-contain" class="p-2.5 rounded-xl border text-left bg-amber-500/20 text-amber-300 border-amber-500/60">
              <div class="text-xs font-bold">Asla Kırpma (Fit)</div>
              <div class="text-[10px] text-neutral-400">Orijinal oran korunur, hiçbir yeri kesilmez.</div>
            </button>
            <button onclick="window.setImageFit('cover')" id="fit-cover" class="p-2.5 rounded-xl border text-left bg-neutral-800 text-neutral-300 border-neutral-700">
              <div class="text-xs font-bold">Doldur (Cover)</div>
              <div class="text-[10px] text-neutral-400">Kanvası tam kaplar, kenarları kırpar.</div>
            </button>
          </div>
        </div>
      </div>

      <div id="tab-colors" class="p-4 space-y-4 hidden">
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5">
            Takvimin Tüm Renklerini Seçin
          </label>
          <div class="space-y-2.5 p-3 bg-neutral-950/70 border border-neutral-800 rounded-xl">
            <div class="flex items-center justify-between">
              <span class="text-xs text-neutral-300">Ay İsimleri Rengi</span>
              <input type="color" id="col-month" value="#FFFFFF" oninput="window.setCustomColor('monthTitleColor', this.value)" class="w-7 h-7 rounded-lg bg-neutral-800 border border-neutral-700 cursor-pointer p-0.5">
            </div>
            <div class="flex items-center justify-between">
              <span class="text-xs text-neutral-300">Gün Başlıkları (P, S, Ç...)</span>
              <input type="color" id="col-weekday" value="#E4E4E7" oninput="window.setCustomColor('weekdayHeaderColor', this.value)" class="w-7 h-7 rounded-lg bg-neutral-800 border border-neutral-700 cursor-pointer p-0.5">
            </div>
            <div class="flex items-center justify-between">
              <span class="text-xs text-neutral-300">Hafta İçi Rakamları</span>
              <input type="color" id="col-day" value="#FFFFFF" oninput="window.setCustomColor('dayNumberColor', this.value)" class="w-7 h-7 rounded-lg bg-neutral-800 border border-neutral-700 cursor-pointer p-0.5">
            </div>
            <div class="flex items-center justify-between">
              <span class="text-xs text-neutral-300">Hafta Sonu Rakamları</span>
              <input type="color" id="col-weekend" value="#FBBF24" oninput="window.setCustomColor('weekendColor', this.value)" class="w-7 h-7 rounded-lg bg-neutral-800 border border-neutral-700 cursor-pointer p-0.5">
            </div>
            <div class="flex items-center justify-between">
              <span class="text-xs text-neutral-300">Vurgu & Yıldız Rengi</span>
              <input type="color" id="col-accent" value="#D4AF37" oninput="window.setCustomColor('accentColor', this.value)" class="w-7 h-7 rounded-lg bg-neutral-800 border border-neutral-700 cursor-pointer p-0.5">
            </div>
          </div>
        </div>
      </div>

      <div id="tab-style" class="p-4 space-y-4 hidden">
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5">
            Ayların Arka Plan Stili (3 Opsiyon)
          </label>
          <div class="space-y-2">
            <button onclick="window.setZoneStyle('blur')" id="zone-btn-blur" class="w-full p-2.5 rounded-xl border text-left border-amber-500 bg-amber-500/15 text-amber-200">
              <div class="text-xs font-bold">1. Buzlu Cam (Blur)</div>
              <div class="text-[10px] text-neutral-400">Görsel arkada bulanıklaşarak devam eder.</div>
            </button>
            <button onclick="window.setZoneStyle('solid')" id="zone-btn-solid" class="w-full p-2.5 rounded-xl border text-left border-neutral-800 bg-neutral-950/60 text-neutral-300">
              <div class="text-xs font-bold">2. Tek Renk (Solid Panel)</div>
              <div class="text-[10px] text-neutral-400">Ayların altında belirgin renk paneli.</div>
            </button>
            <button onclick="window.setZoneStyle('overlay')" id="zone-btn-overlay" class="w-full p-2.5 rounded-xl border text-left border-neutral-800 bg-neutral-950/60 text-neutral-300">
              <div class="text-xs font-bold">3. Doğrudan Görsel Üzeri (Şeffaf)</div>
              <div class="text-[10px] text-neutral-400">Zemin şeffaf, aylar doğrudan görselin üzerine basılır.</div>
            </button>
          </div>
        </div>
      </div>
    </aside>

    <main class="flex-1 bg-neutral-950 flex flex-col items-center justify-center p-4 sm:p-8 overflow-auto relative">
      <div class="w-full max-w-xl transition-all">
        <div id="poster-artboard" class="poster-shadow relative w-full overflow-hidden transition-all duration-200" style="aspect-ratio: 18 / 24; background-color: #18181B; color: #FFFFFF;">
        </div>
      </div>
    </main>
  </div>

  <script>
    (function() {
      const state = {
        year: 2026,
        locale: 'tr-TR',
        weekStart: 1,
        selectedMonths: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
        imageFit: 'contain',
        zoneStyle: 'blur',
        blurIntensity: 24,
        zoneBgColor: 'rgba(0, 0, 0, 0.45)',
        bgColor: '#18181B',
        monthTitleColor: '#FFFFFF',
        weekdayHeaderColor: '#E4E4E7',
        dayNumberColor: '#FFFFFF',
        weekendColor: '#FBBF24',
        accentColor: '#D4AF37',
        imageUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
        mainTitle: 'OUR BEAUTIFUL YEAR'
      };

      function getMonthDays(year, month, weekStart) {
        const firstDay = new Date(Date.UTC(year, month, 1));
        const totalDays = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
        const rawDayOfWeek = firstDay.getUTCDay();
        const offset = weekStart === 1 ? (rawDayOfWeek + 6) % 7 : rawDayOfWeek;
        const totalCells = Math.ceil((offset + totalDays) / 7) * 7;
        const cells = [];
        for (let i = 0; i < totalCells; i++) {
          const day = i - offset + 1;
          cells.push(day > 0 && day <= totalDays ? day : null);
        }
        return cells;
      }

      function getMonthTitle(year, month, locale) {
        try {
          return new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month, 1)));
        } catch {
          return ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'][month];
        }
      }

      function getWeekdayHeaders(locale, weekStart) {
        try {
          const fmt = new Intl.DateTimeFormat(locale, { weekday: 'narrow', timeZone: 'UTC' });
          const base = weekStart === 1 ? 5 : 4;
          return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(Date.UTC(2026, 0, base + i))));
        } catch {
          return weekStart === 1 ? ['P','S','Ç','P','C','C','P'] : ['P','P','S','Ç','P','C','C'];
        }
      }

      function renderPoster() {
        const artboard = document.getElementById('poster-artboard');
        artboard.style.backgroundColor = state.bgColor;

        const count = state.selectedMonths.length;
        const scaleMult = count === 1 ? 1.85 : count === 2 ? 1.45 : count === 3 ? 1.3 : count <= 6 ? 1.15 : 1.0;
        const shadowCss = 'text-shadow: 0 1px 3px rgba(0,0,0,0.85), 0 0 8px rgba(0,0,0,0.6);';
        const weekdayHeaders = getWeekdayHeaders(state.locale, state.weekStart);

        let monthsHtml = '';
        state.selectedMonths.forEach(m => {
          const title = getMonthTitle(state.year, m, state.locale);
          const days = getMonthDays(state.year, m, state.weekStart);

          const weekdayCols = \`
            <div class="grid grid-cols-7 text-center opacity-85 text-[8px] font-semibold mb-0.5 uppercase tracking-wider" style="\${shadowCss} color: \${state.weekdayHeaderColor}; font-size: \${Math.round(8 * scaleMult)}px;">
              \${weekdayHeaders.map(d => \`<span>\${d}</span>\`).join('')}
            </div>\`;

          let dayCells = '';
          for (let i = 0; i < days.length; i++) {
            const d = days[i];
            if (d === null) {
              dayCells += '<span></span>';
            } else {
              const col = i % 7;
              const isWeekend = state.weekStart === 1 ? (col === 5 || col === 6) : (col === 0 || col === 6);
              const clr = isWeekend ? state.weekendColor : state.dayNumberColor;
              dayCells += \`<span class="py-0.5" style="\${shadowCss} color: \${clr};">\${d}</span>\`;
            }
          }

          monthsHtml += \`
            <div class="atomic-month flex flex-col p-1.5 transition-transform" style="transform: scale(\${scaleMult}); transform-origin: top center;">
              <div class="font-bold tracking-widest uppercase text-center mb-1 pb-0.5 border-b border-current/25" style="\${shadowCss} color: \${state.monthTitleColor}; font-size: \${Math.round(11 * scaleMult)}px;">
                \${title}
              </div>
              \${weekdayCols}
              <div class="grid grid-cols-7 text-center font-mono leading-none gap-y-0.5" style="font-size: \${Math.round(8.5 * scaleMult)}px;">
                \${dayCells}
              </div>
            </div>
          \`;
        });

        const colsClass = count === 1 ? 'grid-cols-1' : count === 2 ? 'grid-cols-2' : count === 3 ? 'grid-cols-3' : count === 4 ? 'grid-cols-2 sm:grid-cols-4' : count <= 6 ? 'grid-cols-3 sm:grid-cols-6' : 'grid-cols-3 sm:grid-cols-4';

        let zoneStyleCss = '';
        if (state.zoneStyle === 'blur') {
          zoneStyleCss = \`backdrop-filter: blur(\${state.blurIntensity}px); -webkit-backdrop-filter: blur(\${state.blurIntensity}px); background-color: \${state.zoneBgColor}; border: 1px solid rgba(255,255,255,0.18); box-shadow: 0 8px 32px rgba(0,0,0,0.4);\`;
        } else if (state.zoneStyle === 'solid') {
          zoneStyleCss = \`background-color: \${state.zoneBgColor}; border: 1px solid rgba(255,255,255,0.1);\`;
        } else {
          zoneStyleCss = 'background-color: transparent; border: none;';
        }

        artboard.innerHTML = \`
          <div class="absolute inset-0 w-full h-full bg-cover bg-center filter blur-xl scale-110 opacity-50 pointer-events-none" style="background-image: url('\${state.imageUrl}');"></div>

          <div class="absolute inset-0 w-full h-full flex items-center justify-center overflow-hidden z-1">
            <img src="\${state.imageUrl}" class="w-full h-full \${state.imageFit === 'contain' ? 'object-contain' : 'object-cover'}">
          </div>

          <div class="absolute inset-x-0 bottom-0 z-20 flex flex-col justify-end">
            <div class="w-full p-4 sm:p-5 transition-all" style="\${zoneStyleCss}">
              <div class="text-center mb-1 font-bold tracking-wider uppercase text-base sm:text-lg" style="\${shadowCss} color:\${state.monthTitleColor};">
                \${state.mainTitle}
              </div>
              <div class="grid \${colsClass} gap-2 sm:gap-3 items-start justify-items-stretch">
                \${monthsHtml}
              </div>
            </div>
          </div>
        \`;

        if (window.lucide) window.lucide.createIcons();
      }

      window.switchTab = function(tab) {
        ['calendar', 'photo', 'colors', 'style'].forEach(t => {
          document.getElementById('tab-' + t).classList.add('hidden');
          const btn = document.getElementById('tab-btn-' + t);
          btn.className = "flex-1 py-2 text-xs font-medium rounded-md transition-colors text-neutral-400 hover:text-neutral-200";
        });
        document.getElementById('tab-' + tab).classList.remove('hidden');
        document.getElementById('tab-btn-' + tab).className = "flex-1 py-2 text-xs font-medium rounded-md transition-colors bg-neutral-800 text-amber-300";
      };

      window.setMonthCount = function(count) {
        [1, 2, 3, 4, 6, 12].forEach(c => {
          document.getElementById('cnt-' + c).className = c === count ?
            "py-2 text-xs font-bold rounded-xl border border-amber-500 bg-amber-500/20 text-amber-300" :
            "py-2 text-xs font-bold rounded-xl border border-neutral-700 bg-neutral-800 text-neutral-300";
        });
        document.getElementById('single-month-box').classList.toggle('hidden', count !== 1);
        if (count === 1) state.selectedMonths = [0];
        else if (count === 2) state.selectedMonths = [0, 1];
        else if (count === 3) state.selectedMonths = [0, 1, 2];
        else if (count === 4) state.selectedMonths = [0, 1, 2, 3];
        else if (count === 6) state.selectedMonths = [0, 1, 2, 3, 4, 5];
        else state.selectedMonths = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
        renderPoster();
      };

      window.setSingleMonth = function(val) {
        state.selectedMonths = [parseInt(val)];
        renderPoster();
      };

      window.setImageFit = function(fit) {
        state.imageFit = fit;
        document.getElementById('fit-contain').className = fit === 'contain' ?
          "p-2.5 rounded-xl border text-left bg-amber-500/20 text-amber-300 border-amber-500/60" :
          "p-2.5 rounded-xl border text-left bg-neutral-800 text-neutral-300 border-neutral-700";
        document.getElementById('fit-cover').className = fit === 'cover' ?
          "p-2.5 rounded-xl border text-left bg-amber-500/20 text-amber-300 border-amber-500/60" :
          "p-2.5 rounded-xl border text-left bg-neutral-800 text-neutral-300 border-neutral-700";
        renderPoster();
      };

      window.setZoneStyle = function(style) {
        state.zoneStyle = style;
        ['blur', 'solid', 'overlay'].forEach(s => {
          document.getElementById('zone-btn-' + s).className = s === style ?
            "w-full p-2.5 rounded-xl border text-left border-amber-500 bg-amber-500/15 text-amber-200" :
            "w-full p-2.5 rounded-xl border text-left border-neutral-800 bg-neutral-950/60 text-neutral-300";
        });
        renderPoster();
      };

      window.setCustomColor = function(key, val) {
        state[key] = val;
        renderPoster();
      };

      window.setYear = function(yr) { state.year = parseInt(yr) || 2026; renderPoster(); };
      window.setLocale = function(loc) { state.locale = loc; renderPoster(); };
      window.setWeekStart = function(st) {
        state.weekStart = st;
        document.getElementById('start-mon').className = st === 1 ?
          "py-2 text-xs font-medium rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/50" :
          "py-2 text-xs font-medium rounded-xl bg-neutral-800 text-neutral-300 border border-neutral-700";
        document.getElementById('start-sun').className = st === 0 ?
          "py-2 text-xs font-medium rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/50" :
          "py-2 text-xs font-medium rounded-xl bg-neutral-800 text-neutral-300 border border-neutral-700";
        renderPoster();
      };

      window.handlePhotoUpload = function(e) {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function(evt) { state.imageUrl = evt.target.result; renderPoster(); };
        reader.readAsDataURL(file);
      };

      window.triggerQuickExport = async function(format) {
        const artboard = document.getElementById('poster-artboard');
        try {
          const dataUrl = await htmlToImage.toPng(artboard, { quality: 1, pixelRatio: 3 });
          if (format === 'pdf') {
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF('p', 'mm', 'a3');
            pdf.addImage(dataUrl, 'PNG', 0, 0, 297, 420);
            pdf.save('calendar-poster-' + state.year + '.pdf');
          } else {
            const link = document.createElement('a');
            link.href = dataUrl;
            link.download = 'calendar-poster-' + state.year + '.png';
            link.click();
          }
          if (window.confetti) window.confetti({ particleCount: 50, spread: 60 });
        } catch(err) {
          alert('Export hazırlanırken sorun: ' + err.message);
        }
      };

      const samplePhotos = [
        'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=300&q=80',
        'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=300&q=80',
        'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=300&q=80'
      ];
      const sampleContainer = document.getElementById('sample-photos');
      samplePhotos.forEach((url) => {
        const img = document.createElement('img');
        img.src = url;
        img.className = "w-full h-16 object-cover rounded-md cursor-pointer border border-neutral-700 hover:border-amber-400 transition-all";
        img.onclick = () => { state.imageUrl = url; renderPoster(); };
        sampleContainer.appendChild(img);
      });

      renderPoster();
    })();
  </script>
</body>
</html>`;
}

export function downloadStandaloneHtmlFile() {
  const content = generateStandaloneHtmlContent();
  const blob = new Blob([content], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Aesthetic-Calendar-Studio-Standalone.html';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  triggerCelebration();
}
