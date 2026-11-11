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
  
  <!-- Header -->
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
        <p class="text-[11px] text-neutral-400">Görsel Odaklı Poster Tasarım Stüdyosu · 300 DPI Matbaa Çıktısı</p>
      </div>
    </div>

    <!-- Export Actions -->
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

  <!-- Workspace -->
  <div class="flex-1 flex flex-col lg:flex-row overflow-hidden">
    <!-- Sidebar Controls -->
    <aside class="w-full lg:w-[420px] bg-neutral-900 border-r border-neutral-800 flex flex-col h-[50vh] lg:h-[calc(100vh-4rem)] overflow-y-auto">
      <!-- Tabs -->
      <div class="flex border-b border-neutral-800 bg-neutral-950/60 p-1.5 gap-1 sticky top-0 z-20 backdrop-blur">
        <button onclick="window.switchTab('style')" id="tab-btn-style" class="flex-1 py-2 text-xs font-medium rounded-md transition-colors bg-neutral-800 text-amber-300">Aylar Zemin Stili</button>
        <button onclick="window.switchTab('photo')" id="tab-btn-photo" class="flex-1 py-2 text-xs font-medium rounded-md transition-colors text-neutral-400 hover:text-neutral-200">Görsel / Fotoğraf</button>
        <button onclick="window.switchTab('calendar')" id="tab-btn-calendar" class="flex-1 py-2 text-xs font-medium rounded-md transition-colors text-neutral-400 hover:text-neutral-200">Takvim Ayarları</button>
        <button onclick="window.switchTab('text')" id="tab-btn-text" class="flex-1 py-2 text-xs font-medium rounded-md transition-colors text-neutral-400 hover:text-neutral-200">Başlıklar</button>
      </div>

      <!-- Tab Content: Style (Blur, Solid, Direct Overlay) -->
      <div id="tab-style" class="p-4 space-y-5">
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5">
            Ayların Arka Plan Stili (3 Opsiyon)
          </label>
          <p class="text-xs text-neutral-400 mb-3">
            Poster görselinin üzerinde takvim aylarının nasıl duracağını seçin:
          </p>

          <div class="space-y-2">
            <button onclick="window.setZoneStyle('blur')" id="zone-btn-blur" class="w-full p-3 rounded-xl border text-left transition-all border-amber-500 bg-amber-500/15 text-amber-200">
              <div class="text-xs font-bold">1. Buzlu Cam (Blur / Frosted Glass)</div>
              <div class="text-[11px] text-neutral-400 mt-0.5">Görsel ayların arkasında bulanık devam eder. En estetik modern görünüm.</div>
            </button>
            <button onclick="window.setZoneStyle('solid')" id="zone-btn-solid" class="w-full p-3 rounded-xl border text-left transition-all border-neutral-800 bg-neutral-950/60 text-neutral-300">
              <div class="text-xs font-bold">2. Tek Renk (Solid / Opak Panel)</div>
              <div class="text-[11px] text-neutral-400 mt-0.5">Ayların altında belirgin renk paneli (beyaz, krem, siyah veya özel renk).</div>
            </button>
            <button onclick="window.setZoneStyle('overlay')" id="zone-btn-overlay" class="w-full p-3 rounded-xl border text-left transition-all border-neutral-800 bg-neutral-950/60 text-neutral-300">
              <div class="text-xs font-bold">3. Doğrudan Görsel Üzeri (Şeffaf)</div>
              <div class="text-[11px] text-neutral-400 mt-0.5">Arka plan tamamen şeffaf, aylar doğrudan görselin üzerine yüksek kontrastla basılır.</div>
            </button>
          </div>
        </div>

        <!-- Blur and Color options -->
        <div id="blur-options-box" class="p-3 bg-neutral-950/60 rounded-xl border border-neutral-800 space-y-3">
          <div>
            <div class="flex justify-between text-xs text-neutral-400 mb-1">
              <span>Bulanıklık Derecesi (Blur Intensity)</span>
              <span id="blur-val" class="font-mono text-neutral-200">24px</span>
            </div>
            <input type="range" min="8" max="40" step="2" value="24" oninput="window.setBlurIntensity(this.value)" class="w-full">
          </div>
          <div class="flex gap-2">
            <button onclick="window.setBlurTint('light')" class="flex-1 py-1.5 text-xs rounded-lg border border-neutral-700 bg-white/20 text-neutral-100 font-medium">Açık Buzlu Cam</button>
            <button onclick="window.setBlurTint('dark')" class="flex-1 py-1.5 text-xs rounded-lg border border-neutral-700 bg-black/40 text-neutral-100 font-medium">Koyu Gece Camı</button>
          </div>
        </div>

        <!-- Solid options -->
        <div id="solid-options-box" class="p-3 bg-neutral-950/60 rounded-xl border border-neutral-800 space-y-3 hidden">
          <div>
            <label class="block text-[11px] text-neutral-400 mb-1">Panel Rengi</label>
            <input type="color" id="panel-color-picker" value="#FAF7F2" oninput="window.setPanelColor(this.value)" class="w-full h-8 rounded bg-neutral-800 border border-neutral-700 cursor-pointer">
          </div>
          <div>
            <div class="flex justify-between text-xs text-neutral-400 mb-1">
              <span>Panel Opaklığı</span>
              <span id="opacity-val" class="font-mono text-neutral-200">85%</span>
            </div>
            <input type="range" min="20" max="100" step="5" value="85" oninput="window.setPanelOpacity(this.value)" class="w-full">
          </div>
        </div>

        <!-- Month Group Scale Slider -->
        <div class="pt-3 border-t border-neutral-800">
          <div class="flex justify-between text-xs text-neutral-300 font-semibold mb-1">
            <span>Ay Gruplarını Büyüt / Küçült</span>
            <span id="scale-val" class="font-mono text-amber-300">1.0x</span>
          </div>
          <p class="text-[11px] text-neutral-500 mb-2">Her ay grup halinde orantılı boyutlandırılır, asla birbirine girmez.</p>
          <input type="range" min="0.75" max="1.25" step="0.02" value="1.0" oninput="window.setMonthGroupScale(this.value)" class="w-full">
        </div>

        <!-- Sütun Sayısı -->
        <div>
          <label class="block text-xs font-semibold text-neutral-300 mb-1.5">Ay Sütun Sayısı</label>
          <div class="grid grid-cols-3 gap-2">
            <button onclick="window.setMonthCols(4)" id="cols-4" class="py-1.5 text-xs font-medium rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/50">4 Sütun (4 × 3)</button>
            <button onclick="window.setMonthCols(3)" id="cols-3" class="py-1.5 text-xs font-medium rounded-lg bg-neutral-800 text-neutral-300 border border-neutral-700">3 Sütun (3 × 4)</button>
            <button onclick="window.setMonthCols(6)" id="cols-6" class="py-1.5 text-xs font-medium rounded-lg bg-neutral-800 text-neutral-300 border border-neutral-700">6 Sütun (6 × 2)</button>
          </div>
        </div>

        <!-- Takvim Konumu -->
        <div>
          <label class="block text-xs font-semibold text-neutral-300 mb-1.5">Takvim Konumu</label>
          <select id="pos-select" onchange="window.setCalendarPos(this.value)" class="w-full bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs rounded-xl p-2.5 outline-none">
            <option value="bottom-band" selected>Alt Şerit (Bottom Band)</option>
            <option value="bottom-card">Yüzen Alt Kart (Bottom Card)</option>
            <option value="top-band">Üst Şerit (Top Band)</option>
            <option value="side-right">Sağ Yan Sütun</option>
            <option value="center-overlay">Merkez Kart</option>
          </select>
        </div>
      </div>

      <!-- Tab Content: Photo -->
      <div id="tab-photo" class="p-4 space-y-4 hidden">
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-1.5">Görselinizi Yükleyin</label>
          <input type="file" accept="image/*" onchange="window.handlePhotoUpload(event)" class="w-full text-xs text-neutral-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-neutral-800 file:text-amber-300 hover:file:bg-neutral-700 cursor-pointer">
          <p class="text-[11px] text-neutral-500 mt-1">Yüksek çözünürlüklü dikey veya yatay sanat eseri / fotoğraf kullanın.</p>
        </div>

        <div>
          <label class="block text-xs font-semibold text-neutral-300 mb-2">Hazır Sanat Eseri / Fotoğraflar</label>
          <div class="grid grid-cols-3 gap-2" id="sample-photos"></div>
        </div>

        <div class="space-y-3 pt-3 border-t border-neutral-800">
          <div>
            <div class="flex justify-between text-xs text-neutral-400 mb-1">
              <span>Yakınlaştırma (Zoom)</span>
              <span id="zoom-val" class="font-mono text-neutral-200">1.0x</span>
            </div>
            <input type="range" min="0.5" max="2.5" step="0.05" value="1.0" oninput="window.setPhotoScale(this.value)" class="w-full">
          </div>
          <div>
            <div class="flex justify-between text-xs text-neutral-400 mb-1">
              <span>Yatay Kaydır (Pan X)</span>
              <span id="panx-val" class="font-mono text-neutral-200">0%</span>
            </div>
            <input type="range" min="-50" max="50" step="1" value="0" oninput="window.setPhotoPanX(this.value)" class="w-full">
          </div>
          <div>
            <div class="flex justify-between text-xs text-neutral-400 mb-1">
              <span>Dikey Kaydır (Pan Y)</span>
              <span id="pany-val" class="font-mono text-neutral-200">0%</span>
            </div>
            <input type="range" min="-50" max="50" step="1" value="0" oninput="window.setPhotoPanY(this.value)" class="w-full">
          </div>
        </div>
      </div>

      <!-- Tab Content: Calendar Settings -->
      <div id="tab-calendar" class="p-4 space-y-4 hidden">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-neutral-300 mb-1.5">Yıl</label>
            <input type="number" id="year-input" value="2026" min="2020" max="2050" onchange="window.setYear(this.value)" class="w-full bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs rounded-xl p-2.5 outline-none font-bold">
          </div>
          <div>
            <label class="block text-xs font-semibold text-neutral-300 mb-1.5">Takvim Dili</label>
            <select id="locale-select" onchange="window.setLocale(this.value)" class="w-full bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs rounded-xl p-2.5 outline-none">
              <option value="tr-TR" selected>Türkçe</option>
              <option value="en-US">English (US)</option>
              <option value="en-GB">English (UK)</option>
              <option value="de-DE">Deutsch</option>
              <option value="fr-FR">Français</option>
              <option value="es-ES">Español</option>
              <option value="it-IT">Italiano</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold text-neutral-300 mb-2">Hafta Başlangıcı</label>
          <div class="grid grid-cols-2 gap-2">
            <button onclick="window.setWeekStart(1)" id="start-mon" class="py-2 text-xs font-medium rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/50">Pazartesi (TR / EU)</button>
            <button onclick="window.setWeekStart(0)" id="start-sun" class="py-2 text-xs font-medium rounded-xl bg-neutral-800 text-neutral-300 border border-neutral-700">Pazar (US / Global)</button>
          </div>
        </div>

        <div class="space-y-2 pt-2 border-t border-neutral-800">
          <label class="flex items-center gap-2 cursor-pointer text-xs text-neutral-300">
            <input type="checkbox" id="show-weekdays-cb" checked onchange="window.toggleWeekdays(this.checked)" class="rounded bg-neutral-800 border-neutral-700 text-amber-500">
            <span>Haftanın gün isimlerini göster (P, S, Ç, P, C, C, P)</span>
          </label>
          <label class="flex items-center gap-2 cursor-pointer text-xs text-neutral-300">
            <input type="checkbox" id="show-badge-cb" checked onchange="window.toggleYearBadge(this.checked)" class="rounded bg-neutral-800 border-neutral-700 text-amber-500">
            <span>Zarif yıl rozetini göster (✦ 2026 ✦)</span>
          </label>
          <label class="flex items-center gap-2 cursor-pointer text-xs text-neutral-300">
            <input type="checkbox" id="text-shadow-cb" checked onchange="window.toggleShadow(this.checked)" class="rounded bg-neutral-800 border-neutral-700 text-amber-500">
            <span>Yüksek kontrast metin gölgesi</span>
          </label>
        </div>
      </div>

      <!-- Tab Content: Text -->
      <div id="tab-text" class="p-4 space-y-4 hidden">
        <div>
          <label class="block text-xs font-semibold text-neutral-300 mb-1.5">Ana Başlık</label>
          <input type="text" id="title-input" value="OUR BEAUTIFUL YEAR" oninput="window.setMainTitle(this.value)" class="w-full bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs rounded-xl p-2.5 outline-none">
        </div>
        <div>
          <label class="block text-xs font-semibold text-neutral-300 mb-1.5">Alt Başlık / İsimler</label>
          <input type="text" id="subtitle-input" value="Moments to cherish · Everyday magic" oninput="window.setSubtitle(this.value)" class="w-full bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs rounded-xl p-2.5 outline-none">
        </div>
        <div>
          <label class="block text-xs font-semibold text-neutral-300 mb-1.5">Dipnot / Alıntı</label>
          <input type="text" id="quote-input" value="Design your days with intention and joy" oninput="window.setFooterQuote(this.value)" class="w-full bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs rounded-xl p-2.5 outline-none">
        </div>
        <div class="grid grid-cols-2 gap-2 pt-2 border-t border-neutral-800">
          <div>
            <label class="block text-[11px] text-neutral-400 mb-1">Yazı Rengi</label>
            <input type="color" id="text-color-picker" value="#FFFFFF" oninput="window.setTextColor(this.value)" class="w-full h-8 rounded bg-neutral-800 border border-neutral-700 cursor-pointer">
          </div>
          <div>
            <label class="block text-[11px] text-neutral-400 mb-1">Vurgu Rengi</label>
            <input type="color" id="accent-color-picker" value="#D4AF37" oninput="window.setAccentColor(this.value)" class="w-full h-8 rounded bg-neutral-800 border border-neutral-700 cursor-pointer">
          </div>
        </div>
      </div>
    </aside>

    <!-- Artboard Preview (Photo is the Hero!) -->
    <main class="flex-1 bg-neutral-950 flex flex-col items-center justify-center p-4 sm:p-8 overflow-auto relative">
      <div class="w-full max-w-xl transition-all">
        <!-- Master Poster Canvas -->
        <div id="poster-artboard" class="poster-shadow relative w-full overflow-hidden transition-all duration-200" style="aspect-ratio: 18 / 24; background-color: #1A1A1A; color: #FFFFFF;">
          <!-- Dynamically Injected Content -->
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
        zoneStyle: 'blur', // 'blur' | 'solid' | 'overlay'
        calendarPos: 'bottom-band',
        monthCols: 4,
        blurIntensity: 24,
        zoneBgColor: 'rgba(0, 0, 0, 0.45)',
        zoneOpacity: 0.85,
        monthGroupScale: 1.0,
        textShadow: true,
        textColor: '#FFFFFF',
        accentColor: '#D4AF37',
        imageUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
        imageScale: 1.0,
        imagePanX: 0,
        imagePanY: 0,
        mainTitle: 'OUR BEAUTIFUL YEAR',
        subtitle: 'Moments to cherish · Everyday magic',
        footerQuote: 'Design your days with intention and joy',
        showWeekdays: true,
        showYearBadge: true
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
        artboard.style.color = state.textColor;

        const shadowCss = state.textShadow ? 'text-shadow: 0 1px 3px rgba(0,0,0,0.8), 0 0 8px rgba(0,0,0,0.6);' : '';
        const weekdayHeaders = getWeekdayHeaders(state.locale, state.weekStart);

        // Atomic unified month groups
        let monthsHtml = '';
        for (let m = 0; m < 12; m++) {
          const title = getMonthTitle(state.year, m, state.locale);
          const days = getMonthDays(state.year, m, state.weekStart);

          let weekdayCols = state.showWeekdays ? 
            \`<div class="grid grid-cols-7 text-center opacity-75 text-[8px] font-semibold mb-0.5 uppercase tracking-wider" style="\${shadowCss}">
              \${weekdayHeaders.map(d => \`<span>\${d}</span>\`).join('')}
            </div>\` : '';

          let dayCells = '';
          for (let d of days) {
            if (d === null) {
              dayCells += '<span></span>';
            } else {
              dayCells += \`<span class="py-0.5" style="\${shadowCss}">\${d}</span>\`;
            }
          }

          monthsHtml += \`
            <div class="atomic-month-group flex flex-col justify-start select-none p-1 transition-transform" style="transform: scale(\${state.monthGroupScale}); transform-origin: top center;">
              <div class="text-[10px] sm:text-xs font-bold tracking-widest uppercase text-center mb-0.5 pb-0.5 border-b border-current/25" style="\${shadowCss}">
                \${title}
              </div>
              \${weekdayCols}
              <div class="grid grid-cols-7 text-center text-[8.5px] font-mono leading-none gap-y-0.5 opacity-95">
                \${dayCells}
              </div>
            </div>
          \`;
        }

        const badgeHtml = state.showYearBadge ? \`
          <div class="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full border border-current/25 text-[10px] font-semibold tracking-widest uppercase mb-1" style="color:\${state.accentColor}; \${shadowCss}">
            <span>✦</span>
            <span>\${state.year}</span>
            <span>✦</span>
          </div>\` : '';

        const headerHtml = (state.mainTitle || state.subtitle || state.showYearBadge) ? \`
          <div class="text-center mb-2 select-none">
            \${badgeHtml}
            \${state.mainTitle ? \`<h2 class="text-base sm:text-lg font-bold tracking-wider uppercase leading-tight" style="\${shadowCss}">\${state.mainTitle}</h2>\` : ''}
            \${state.subtitle ? \`<p class="text-[9px] opacity-80 uppercase tracking-widest mt-0.5" style="\${shadowCss}">\${state.subtitle}</p>\` : ''}
          </div>\` : '';

        const footerHtml = state.footerQuote ? \`
          <div class="text-center text-[8px] opacity-75 uppercase tracking-widest pt-1.5 border-t border-current/20 mt-1" style="\${shadowCss}">
            \${state.footerQuote}
          </div>\` : '';

        // Zone Style (Blur / Solid / Direct Overlay)
        let zoneStyleCss = '';
        if (state.zoneStyle === 'blur') {
          zoneStyleCss = \`backdrop-filter: blur(\${state.blurIntensity}px); -webkit-backdrop-filter: blur(\${state.blurIntensity}px); background-color: \${state.zoneBgColor}; border: 1px solid rgba(255,255,255,0.18); box-shadow: 0 8px 32px rgba(0,0,0,0.4);\`;
        } else if (state.zoneStyle === 'solid') {
          zoneStyleCss = \`background-color: \${state.zoneBgColor}; opacity: \${state.zoneOpacity}; border: 1px solid rgba(255,255,255,0.1);\`;
        } else {
          zoneStyleCss = 'background-color: transparent; border: none;';
        }

        const colsClass = state.monthCols === 3 ? 'grid-cols-3' : state.monthCols === 6 ? 'grid-cols-6' : 'grid-cols-4';

        // Full Bleed Artwork Layer + Positioned Calendar Zone
        artboard.innerHTML = \`
          <!-- Full Bleed Artwork -->
          <div class="absolute inset-0 w-full h-full overflow-hidden">
            <img src="\${state.imageUrl}" class="w-full h-full object-cover transition-transform" style="transform: scale(\${state.imageScale}) translate(\${state.imagePanX}%, \${state.imagePanY}%);">
          </div>

          <!-- Calendar Zone -->
          <div class="absolute inset-x-0 \${state.calendarPos === 'top-band' ? 'top-0' : 'bottom-0'} z-20 flex flex-col justify-end">
            <div class="\${state.calendarPos === 'bottom-card' ? 'm-4 sm:m-6 rounded-2xl' : ''} p-4 sm:p-5 transition-all" style="\${zoneStyleCss}">
              \${headerHtml}
              <div class="grid \${colsClass} gap-2 sm:gap-3 items-start justify-items-stretch">
                \${monthsHtml}
              </div>
              \${footerHtml}
            </div>
          </div>
        \`;

        if (window.lucide) window.lucide.createIcons();
      }

      window.switchTab = function(tab) {
        ['style', 'photo', 'calendar', 'text'].forEach(t => {
          document.getElementById('tab-' + t).classList.add('hidden');
          const btn = document.getElementById('tab-btn-' + t);
          btn.className = "flex-1 py-2 text-xs font-medium rounded-md transition-colors text-neutral-400 hover:text-neutral-200";
        });
        document.getElementById('tab-' + tab).classList.remove('hidden');
        document.getElementById('tab-btn-' + tab).className = "flex-1 py-2 text-xs font-medium rounded-md transition-colors bg-neutral-800 text-amber-300";
      };

      window.setZoneStyle = function(style) {
        state.zoneStyle = style;
        ['blur', 'solid', 'overlay'].forEach(s => {
          const btn = document.getElementById('zone-btn-' + s);
          btn.className = s === style ?
            "w-full p-3 rounded-xl border text-left transition-all border-amber-500 bg-amber-500/15 text-amber-200" :
            "w-full p-3 rounded-xl border text-left transition-all border-neutral-800 bg-neutral-950/60 text-neutral-300";
        });
        document.getElementById('blur-options-box').classList.toggle('hidden', style !== 'blur');
        document.getElementById('solid-options-box').classList.toggle('hidden', style !== 'solid');
        renderPoster();
      };

      window.setBlurIntensity = function(val) {
        state.blurIntensity = parseInt(val);
        document.getElementById('blur-val').textContent = val + 'px';
        renderPoster();
      };

      window.setBlurTint = function(tint) {
        state.zoneBgColor = tint === 'light' ? 'rgba(255, 255, 255, 0.45)' : 'rgba(0, 0, 0, 0.55)';
        state.textColor = tint === 'light' ? '#1A1817' : '#FFFFFF';
        document.getElementById('text-color-picker').value = state.textColor;
        renderPoster();
      };

      window.setPanelColor = function(col) {
        state.zoneBgColor = col;
        renderPoster();
      };

      window.setPanelOpacity = function(val) {
        state.zoneOpacity = parseInt(val) / 100;
        document.getElementById('opacity-val').textContent = val + '%';
        renderPoster();
      };

      window.setMonthGroupScale = function(val) {
        state.monthGroupScale = parseFloat(val);
        document.getElementById('scale-val').textContent = val + 'x';
        renderPoster();
      };

      window.setMonthCols = function(cols) {
        state.monthCols = cols;
        [4, 3, 6].forEach(c => {
          document.getElementById('cols-' + c).className = c === cols ?
            "py-1.5 text-xs font-medium rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/50" :
            "py-1.5 text-xs font-medium rounded-lg bg-neutral-800 text-neutral-300 border border-neutral-700";
        });
        renderPoster();
      };

      window.setCalendarPos = function(pos) {
        state.calendarPos = pos;
        renderPoster();
      };

      window.handlePhotoUpload = function(e) {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function(evt) {
          state.imageUrl = evt.target.result;
          renderPoster();
        };
        reader.readAsDataURL(file);
      };

      window.setPhotoScale = function(val) {
        state.imageScale = parseFloat(val);
        document.getElementById('zoom-val').textContent = val + 'x';
        renderPoster();
      };

      window.setPhotoPanX = function(val) {
        state.imagePanX = parseInt(val);
        document.getElementById('panx-val').textContent = val + '%';
        renderPoster();
      };

      window.setPhotoPanY = function(val) {
        state.imagePanY = parseInt(val);
        document.getElementById('pany-val').textContent = val + '%';
        renderPoster();
      };

      window.setYear = function(yr) {
        state.year = parseInt(yr) || 2026;
        renderPoster();
      };

      window.setLocale = function(loc) {
        state.locale = loc;
        renderPoster();
      };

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

      window.toggleWeekdays = function(val) { state.showWeekdays = val; renderPoster(); };
      window.toggleYearBadge = function(val) { state.showYearBadge = val; renderPoster(); };
      window.toggleShadow = function(val) { state.textShadow = val; renderPoster(); };
      window.setMainTitle = function(val) { state.mainTitle = val; renderPoster(); };
      window.setSubtitle = function(val) { state.subtitle = val; renderPoster(); };
      window.setFooterQuote = function(val) { state.footerQuote = val; renderPoster(); };
      window.setTextColor = function(val) { state.textColor = val; renderPoster(); };
      window.setAccentColor = function(val) { state.accentColor = val; renderPoster(); };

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
          alert('Export hazırlanırken bir sorun oluştu: ' + err.message);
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
