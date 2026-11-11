import { PosterConfig, PosterSize, ThemePreset } from '../types/calendar';

export const POSTER_SIZES: PosterSize[] = [
  {
    id: 'a3',
    name: 'A3 (297 × 420 mm)',
    category: 'ISO Metric',
    widthMm: 297,
    heightMm: 420,
    widthIn: 11.7,
    heightIn: 16.5,
    aspectRatio: 297 / 420,
    description: 'En popüler uluslararası duvar takvimi boyutu. Odalar ve ofisler için ideal.'
  },
  {
    id: 'a4',
    name: 'A4 (210 × 297 mm)',
    category: 'ISO Metric',
    widthMm: 210,
    heightMm: 297,
    widthIn: 8.3,
    heightIn: 11.7,
    aspectRatio: 210 / 297,
    description: 'Masaüstü, buzdolabı veya standart ev yazıcıları için kusursuz ebat.'
  },
  {
    id: '50x70',
    name: '50 × 70 cm (Büyük Tablo)',
    category: 'ISO Metric',
    widthMm: 500,
    heightMm: 700,
    widthIn: 19.7,
    heightIn: 27.6,
    aspectRatio: 500 / 700,
    description: 'IKEA çerçeveleri ve salon duvarları için estetik galeri ebatı.'
  },
  {
    id: '18x24',
    name: '18 × 24 inç (Etsy Best Seller)',
    category: 'Imperial Print',
    widthMm: 457,
    heightMm: 610,
    widthIn: 18,
    heightIn: 24,
    aspectRatio: 18 / 24,
    description: 'Etsy ABD ve global müşterilerin en çok tercih ettiği 3:4 poster boyutu.'
  },
  {
    id: '16x20',
    name: '16 × 20 inç (40 × 50 cm)',
    category: 'Imperial Print',
    widthMm: 406,
    heightMm: 508,
    widthIn: 16,
    heightIn: 20,
    aspectRatio: 16 / 20,
    description: 'Standart 4:5 çerçeve oranı.'
  },
  {
    id: '24x36',
    name: '24 × 36 inç (Dev Poster)',
    category: 'Imperial Print',
    widthMm: 610,
    heightMm: 914,
    widthIn: 24,
    heightIn: 36,
    aspectRatio: 24 / 36,
    description: 'Büyük format odak noktası duvar sanatı.'
  },
  {
    id: '11x14',
    name: '11 × 14 inç',
    category: 'Imperial Print',
    widthMm: 279,
    heightMm: 356,
    widthIn: 11,
    heightIn: 14,
    aspectRatio: 11 / 14,
    description: 'Küçük ve orta boy çerçeveler için şık oran.'
  },
  {
    id: 'square',
    name: 'Kare (12 × 12 inç / 30 × 30 cm)',
    category: 'Social & Digital',
    widthMm: 305,
    heightMm: 305,
    widthIn: 12,
    heightIn: 12,
    aspectRatio: 1,
    description: 'Modern albüm kapağı ve kare çerçeve tarzı.'
  },
  {
    id: 'wallpaper',
    name: 'Telefon / Kilit Ekranı (9:16)',
    category: 'Social & Digital',
    widthMm: 180,
    heightMm: 320,
    widthIn: 7.1,
    heightIn: 12.6,
    aspectRatio: 9 / 16,
    description: 'Akıllı telefonlar için estetik kilit ekranı takvimi.'
  }
];

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'scandi-warm',
    name: 'Scandi Minimalist',
    nameTr: 'İskandinav Sıcak (Buzlu Cam)',
    fontHeading: "'Cormorant Garamond', serif",
    fontBody: "'Plus Jakarta Sans', sans-serif",
    bgColor: '#FAF7F2',
    textColor: '#2C2825',
    accentColor: '#B08968',
    cardBgColor: 'rgba(255, 255, 255, 0.75)',
    filter: 'warm',
    layout: 'full-poster',
    borderStyle: 'none',
    badgeStyle: 'serif'
  },
  {
    id: 'editorial-vogue',
    name: 'Editorial Vogue',
    nameTr: 'Editorial Şıklık (Doğrudan Üzeri)',
    fontHeading: "'Playfair Display', serif",
    fontBody: "'Montserrat', sans-serif",
    bgColor: '#1A1817',
    textColor: '#FFFFFF',
    accentColor: '#E0A96D',
    cardBgColor: 'transparent',
    filter: 'bw',
    layout: 'full-poster',
    borderStyle: 'thin',
    badgeStyle: 'serif'
  },
  {
    id: 'botanical-sage',
    name: 'Botanical Sage',
    nameTr: 'Botanik Adaçayı (Buzlu Cam)',
    fontHeading: "'DM Serif Display', serif",
    fontBody: "'Plus Jakarta Sans', sans-serif",
    bgColor: '#EFF2EE',
    textColor: '#1D2A20',
    accentColor: '#4A6B56',
    cardBgColor: 'rgba(255, 255, 255, 0.8)',
    filter: 'soft',
    layout: 'full-poster',
    borderStyle: 'rounded',
    badgeStyle: 'clean'
  },
  {
    id: 'terracotta-sun',
    name: 'Terracotta Earth',
    nameTr: 'Toprak & Kiremit (Opak Panel)',
    fontHeading: "'Playfair Display', serif",
    fontBody: "'Outfit', sans-serif",
    bgColor: '#F9F5F0',
    textColor: '#3A2720',
    accentColor: '#C4623F',
    cardBgColor: '#F9F5F0',
    filter: 'warm',
    layout: 'split-bottom',
    borderStyle: 'none',
    badgeStyle: 'serif'
  },
  {
    id: 'dark-luxury',
    name: 'Midnight Gold',
    nameTr: 'Gece & Altın (Koyu Cam)',
    fontHeading: "'Cinzel', serif",
    fontBody: "'Montserrat', sans-serif",
    bgColor: '#121214',
    textColor: '#F5F5F5',
    accentColor: '#D4AF37',
    cardBgColor: 'rgba(18, 18, 20, 0.75)',
    filter: 'moody',
    layout: 'full-poster',
    borderStyle: 'thin',
    badgeStyle: 'clean'
  },
  {
    id: 'gallery-frame',
    name: 'Gallery Paspartu',
    nameTr: 'Galeri Çerçevesi (Beyaz Kenar)',
    fontHeading: "'Plus Jakarta Sans', sans-serif",
    fontBody: "'Inter', sans-serif",
    bgColor: '#FFFFFF',
    textColor: '#111111',
    accentColor: '#555555',
    cardBgColor: 'rgba(255, 255, 255, 0.85)',
    filter: 'none',
    layout: 'framed-poster',
    borderStyle: 'thin',
    badgeStyle: 'clean'
  }
];

export const SAMPLE_IMAGES = [
  {
    id: 'architecture',
    name: 'Minimal Arch',
    url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
    description: 'Estetik bej kemerler ve sıcak gölgeler'
  },
  {
    id: 'couple-wedding',
    name: 'Love & Wedding',
    url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
    description: 'Romantik çift portresi ve doğal ışık'
  },
  {
    id: 'nature-lake',
    name: 'Misty Pines',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
    description: 'Huzurlu sisli göl ve çam ormanları'
  },
  {
    id: 'floral-botany',
    name: 'Botanical Bloom',
    url: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=80',
    description: 'Sıcak tonlu taze çiçekler ve yapraklar'
  },
  {
    id: 'vintage-interior',
    name: 'Cozy Atelier',
    url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
    description: 'Sıcak kahve, kitap ve huzurlu ev köşesi'
  }
];

export const AVAILABLE_FONTS = [
  { id: 'cormorant', name: 'Cormorant Garamond (Zarif Klasik Serif)', value: "'Cormorant Garamond', serif", category: 'Serif' },
  { id: 'playfair', name: 'Playfair Display (Lüks Moda & Başlık)', value: "'Playfair Display', serif", category: 'Serif' },
  { id: 'dm-serif', name: 'DM Serif Display (Sıcak & Dolgun Serif)', value: "'DM Serif Display', serif", category: 'Serif' },
  { id: 'cinzel', name: 'Cinzel (Antik Roma & Asil Roman)', value: "'Cinzel', serif", category: 'Serif' },
  { id: 'jakarta', name: 'Plus Jakarta Sans (Modern & Geometrik)', value: "'Plus Jakarta Sans', sans-serif", category: 'Sans-Serif' },
  { id: 'montserrat', name: 'Montserrat (Mimari & Güçlü Temiz)', value: "'Montserrat', sans-serif", category: 'Sans-Serif' },
  { id: 'outfit', name: 'Outfit (Yumuşak & Estetik Çağdaş)', value: "'Outfit', sans-serif", category: 'Sans-Serif' },
  { id: 'inter', name: 'Inter (Kusursuz Okunabilirlik)', value: "'Inter', sans-serif", category: 'Sans-Serif' }
];

export const SUPPORTED_LOCALES = [
  { code: 'tr-TR', name: 'Türkçe', defaultStart: 1 as const },
  { code: 'en-US', name: 'English (US)', defaultStart: 0 as const },
  { code: 'en-GB', name: 'English (UK / EU)', defaultStart: 1 as const },
  { code: 'de-DE', name: 'Deutsch', defaultStart: 1 as const },
  { code: 'fr-FR', name: 'Français', defaultStart: 1 as const },
  { code: 'es-ES', name: 'Español', defaultStart: 1 as const },
  { code: 'it-IT', name: 'Italiano', defaultStart: 1 as const },
  { code: 'nl-NL', name: 'Nederlands', defaultStart: 1 as const }
];

export const DEFAULT_CONFIG: PosterConfig = {
  year: 2026,
  locale: 'tr-TR',
  weekStart: 1, // Pazartesi
  selectedMonths: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  showWeekdays: true,
  showWeekNumbers: false,
  activeSingleMonth: 0,
  
  sizeId: '18x24',
  orientation: 'portrait',
  
  // The Artwork is the Hero!
  layout: 'full-poster', // Full bleed poster with calendar panel
  zoneStyle: 'blur', // 'blur' (Buzlu Cam) | 'solid' (Tek Renk) | 'overlay' (Doğrudan Görsel Üzeri)
  calendarPosition: 'bottom-band', // 'bottom-band' | 'bottom-card' | 'top-band' | 'side-right' | 'center-overlay'
  monthColumns: 4,
  blurIntensity: 24,
  zoneBgColor: 'rgba(255, 255, 255, 0.65)',
  zoneOpacity: 0.85,
  monthGroupScale: 1.0,
  textShadowEnabled: true,
  
  imageUrl: SAMPLE_IMAGES[0].url,
  imageScale: 1,
  imageX: 0,
  imageY: 0,
  imageFilter: 'warm',
  imageBorder: false,
  framePadding: 16,
  borderRadius: 12,
  
  bgColor: '#FAF7F2',
  textColor: '#1A1817',
  accentColor: '#B08968',
  
  fontHeading: "'Cormorant Garamond', serif",
  fontBody: "'Plus Jakarta Sans', sans-serif",
  headingSizeMultiplier: 1.0,
  daySizeMultiplier: 1.0,
  letterSpacing: 'wide',
  
  mainTitle: 'OUR BEAUTIFUL YEAR',
  subtitle: 'Moments to cherish · Everyday magic',
  footerQuote: 'Design your days with intention and joy',
  showYearBadge: true,
  
  specialDates: [
    { id: '1', month: 0, day: 1, label: 'Yeni Yıl', type: 'star', color: '#D4AF37' },
    { id: '2', month: 1, day: 14, label: 'Sevgililer Günü', type: 'heart', color: '#E63946' }
  ]
};
