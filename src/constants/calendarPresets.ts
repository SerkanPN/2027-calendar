import { PosterConfig, PosterSize, ThemePreset } from '../types/calendar';

export const POSTER_SIZES: PosterSize[] = [
  {
    id: '18x24',
    name: '18 × 24 in (Etsy Best Seller)',
    category: 'Imperial Print',
    widthMm: 457,
    heightMm: 610,
    widthIn: 18,
    heightIn: 24,
    aspectRatio: 18 / 24,
    description: 'Most popular 3:4 aspect ratio for US & international wall art prints.'
  },
  {
    id: 'a3',
    name: 'A3 (297 × 420 mm)',
    category: 'ISO Metric',
    widthMm: 297,
    heightMm: 420,
    widthIn: 11.7,
    heightIn: 16.5,
    aspectRatio: 297 / 420,
    description: 'Standard international wall calendar size. Ideal for bedrooms and home offices.'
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
    description: 'Perfect for desktop display, clipboard framing, or standard home printers.'
  },
  {
    id: '50x70',
    name: '50 × 70 cm (Gallery Frame)',
    category: 'ISO Metric',
    widthMm: 500,
    heightMm: 700,
    widthIn: 19.7,
    heightIn: 27.6,
    aspectRatio: 500 / 700,
    description: 'Standard IKEA frame size. Statement wall art for living rooms.'
  },
  {
    id: '16x20',
    name: '16 × 20 in (4:5 Ratio)',
    category: 'Imperial Print',
    widthMm: 406,
    heightMm: 508,
    widthIn: 16,
    heightIn: 20,
    aspectRatio: 16 / 20,
    description: 'Classic 4:5 frame ratio for medium-large wall prints.'
  },
  {
    id: '24x36',
    name: '24 × 36 in (Giant Poster)',
    category: 'Imperial Print',
    widthMm: 610,
    heightMm: 914,
    widthIn: 24,
    heightIn: 36,
    aspectRatio: 24 / 36,
    description: 'Dramatic focal point wall poster for modern spaces.'
  },
  {
    id: '11x14',
    name: '11 × 14 in',
    category: 'Imperial Print',
    widthMm: 279,
    heightMm: 356,
    widthIn: 11,
    heightIn: 14,
    aspectRatio: 11 / 14,
    description: 'Compact frame size, great for gallery walls and gifts.'
  },
  {
    id: 'square',
    name: 'Square (12 × 12 in / 30 × 30 cm)',
    category: 'Social & Digital',
    widthMm: 305,
    heightMm: 305,
    widthIn: 12,
    heightIn: 12,
    aspectRatio: 1,
    description: 'Modern 1:1 square canvas, vinyl album sleeve aesthetic.'
  },
  {
    id: 'wallpaper',
    name: 'Phone Lock Screen (9:16)',
    category: 'Social & Digital',
    widthMm: 180,
    heightMm: 320,
    widthIn: 7.1,
    heightIn: 12.6,
    aspectRatio: 9 / 16,
    description: 'High-res smartphone wallpaper & lock screen calendar.'
  }
];

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'scandi-warm',
    name: 'Scandi Minimalist',
    nameTr: 'Scandi Minimalist (Frosted Glass)',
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
    nameTr: 'Editorial Vogue (Direct Overlay)',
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
    nameTr: 'Botanical Sage (Frosted Glass)',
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
    nameTr: 'Terracotta Earth (Solid Panel)',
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
    nameTr: 'Midnight Gold (Dark Glass)',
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
    name: 'Gallery Mat',
    nameTr: 'Gallery Mat (Crisp White)',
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
    name: 'Minimal Arch & Shadows',
    url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
    description: 'Neutral beige architecture with warm geometric shadows'
  },
  {
    id: 'couple-wedding',
    name: 'Love & Wedding Moments',
    url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
    description: 'Romantic couple portrait in soft natural golden light'
  },
  {
    id: 'nature-lake',
    name: 'Misty Alpine Lake',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
    description: 'Peaceful misty lake surrounded by evergreen pine trees'
  },
  {
    id: 'floral-botany',
    name: 'Botanical Bloom',
    url: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=80',
    description: 'Soft warm aesthetic floral arrangement and delicate petals'
  },
  {
    id: 'vintage-interior',
    name: 'Cozy Sunlit Corner',
    url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
    description: 'Warm coffee, curated art books, and cozy interior vibes'
  }
];

export const AVAILABLE_FONTS = [
  { id: 'cormorant', name: 'Cormorant Garamond (Graceful Serif)', value: "'Cormorant Garamond', serif", category: 'Serif' },
  { id: 'playfair', name: 'Playfair Display (Editorial Luxury)', value: "'Playfair Display', serif", category: 'Serif' },
  { id: 'dm-serif', name: 'DM Serif Display (Warm & Punchy Serif)', value: "'DM Serif Display', serif", category: 'Serif' },
  { id: 'cinzel', name: 'Cinzel (Classical Roman Elegance)', value: "'Cinzel', serif", category: 'Serif' },
  { id: 'jakarta', name: 'Plus Jakarta Sans (Modern Geometric)', value: "'Plus Jakarta Sans', sans-serif", category: 'Sans-Serif' },
  { id: 'montserrat', name: 'Montserrat (Architectural Clean)', value: "'Montserrat', sans-serif", category: 'Sans-Serif' },
  { id: 'outfit', name: 'Outfit (Contemporary Soft)', value: "'Outfit', sans-serif", category: 'Sans-Serif' },
  { id: 'inter', name: 'Inter (Crisp Legibility)', value: "'Inter', sans-serif", category: 'Sans-Serif' }
];

export const APP_NAME = 'PODSY PRO - 2027 Calendar Wizard';
export const PUBLISHER_NAME = 'musicposter.shop';

// Alphabetically sorted by English UI label; English ('en-US') is always the default
export const SUPPORTED_LOCALES = [
  { code: 'eu-ES', name: 'Basque', defaultStart: 1 as const },
  { code: 'ca-ES', name: 'Catalan', defaultStart: 1 as const },
  { code: 'zh-CN', name: 'Chinese', defaultStart: 1 as const },
  { code: 'nl-NL', name: 'Dutch', defaultStart: 1 as const },
  { code: 'en-US', name: 'English', defaultStart: 0 as const },
  { code: 'fr-FR', name: 'French', defaultStart: 1 as const },
  { code: 'de-DE', name: 'German', defaultStart: 1 as const },
  { code: 'el-GR', name: 'Greek', defaultStart: 1 as const },
  { code: 'hi-IN', name: 'Hindi', defaultStart: 0 as const },
  { code: 'id-ID', name: 'Indonesian', defaultStart: 1 as const },
  { code: 'it-IT', name: 'Italian', defaultStart: 1 as const },
  { code: 'ja-JP', name: 'Japanese', defaultStart: 0 as const },
  { code: 'ko-KR', name: 'Korean', defaultStart: 0 as const },
  { code: 'pt-PT', name: 'Portuguese', defaultStart: 1 as const },
  { code: 'ru-RU', name: 'Russian', defaultStart: 1 as const },
  { code: 'es-ES', name: 'Spanish', defaultStart: 1 as const },
  { code: 'tr-TR', name: 'Turkish', defaultStart: 1 as const }
];

export const DEFAULT_CONFIG: PosterConfig = {
  // Calendar strictly locked to 2027
  year: 2027,
  locale: 'en-US',
  weekStart: 0, // US Standard: Sunday first
  selectedMonths: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  monthCountPreset: 12,
  showWeekdays: true,
  showWeekNumbers: false,
  activeSingleMonth: 0, // January by default
  
  sizeId: '18x24',
  orientation: 'portrait',
  
  // The Artwork is the Hero!
  layout: 'full-poster',
  zoneStyle: 'blur', // 'blur' (Frosted Glass) | 'solid' (Solid Panel) | 'overlay' (Direct on Artwork)
  calendarPosition: 'bottom-band',
  calendarWidthPercent: 100,
  calendarHeightMode: 'auto',
  calendarHeightPercent: 38,
  calendarAlignX: 'center',
  monthColumns: 'auto',
  blurIntensity: 24,
  zoneBgColor: 'rgba(0, 0, 0, 0.45)',
  zoneOpacity: 0.85,
  monthGroupScale: 1.0,
  textShadowEnabled: true,
  
  imageUrl: SAMPLE_IMAGES[0].url,
  imageFit: 'contain', // Artwork is NEVER cropped! Original aspect ratio preserved!
  backdropFill: 'blur-image', // Ambient blur fills empty canvas margins if aspect ratios differ
  imageScale: 1,
  imageX: 0,
  imageY: 0,
  imageFilter: 'none',
  imageBorder: false,
  framePadding: 16,
  borderRadius: 12,
  
  // Granular Colors (Full Freedom for the User!)
  bgColor: '#18181B',
  textColor: '#FFFFFF',
  monthTitleColor: '#F5F5F5',
  weekdayHeaderColor: '#E4E4E7',
  dayNumberColor: '#FFFFFF',
  weekendColor: '#FBBF24',
  titleColor: '#F5F5F5',
  accentColor: '#D4AF37',
  
  fontHeading: "'Cormorant Garamond', serif",
  fontBody: "'Plus Jakarta Sans', sans-serif",
  headingSizeMultiplier: 1.0,
  daySizeMultiplier: 1.0,
  letterSpacing: 'wide',
  
  mainTitle: 'OUR 2027 MEMORIES',
  subtitle: 'Moments to cherish · Everyday magic',
  footerQuote: 'Design your days with intention and joy',
  showYearBadge: true,
  
  specialDates: [
    { id: '1', month: 0, day: 1, label: "New Year's Day", type: 'star', color: '#D4AF37' },
    { id: '2', month: 1, day: 14, label: "Valentine's Day", type: 'heart', color: '#F43F5E' },
    { id: '3', month: 6, day: 4, label: "Independence Day", type: 'star', color: '#38BDF8' }
  ]
};
