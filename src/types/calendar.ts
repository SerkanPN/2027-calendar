export type CalendarZoneStyle = 'blur' | 'solid' | 'overlay';

export type CalendarPosition = 
  | 'bottom-band' 
  | 'bottom-card' 
  | 'top-band' 
  | 'side-right' 
  | 'center-overlay';

export type LayoutMode = 
  | 'full-poster' // 100% full bleed photo poster with calendar overlay/band
  | 'framed-poster' // 90% photo with thin aesthetic gallery frame margin
  | 'split-bottom' // 75% photo on top, 25% bottom calendar band
  | 'split-side' // 70% photo, 30% side calendar band
  | 'minimal-hero'; // Large artistic photo with subtle floating calendar

export type WeekStartDay = 0 | 1; // 0 = Sunday, 1 = Monday

export type ImageFilter = 'none' | 'bw' | 'warm' | 'moody' | 'sepia' | 'vintage' | 'soft';

export interface SpecialDate {
  id: string;
  month: number; // 0-11
  day: number; // 1-31
  label: string;
  type: 'heart' | 'dot' | 'circle' | 'star';
  color?: string;
}

export interface PosterSize {
  id: string;
  name: string;
  category: 'ISO Metric' | 'Imperial Print' | 'Social & Digital';
  widthMm: number;
  heightMm: number;
  widthIn: number;
  heightIn: number;
  aspectRatio: number; // width / height
  description: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  nameTr: string;
  fontHeading: string;
  fontBody: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  cardBgColor?: string;
  filter: ImageFilter;
  layout: LayoutMode;
  borderStyle: 'none' | 'thin' | 'double' | 'rounded';
  badgeStyle: 'minimal' | 'serif' | 'clean';
}

export interface PosterConfig {
  // Calendar Core
  year: number;
  locale: string;
  weekStart: WeekStartDay;
  selectedMonths: number[]; // Array of month indices 0-11
  showWeekdays: boolean;
  showWeekNumbers: boolean;
  activeSingleMonth: number;
  
  // Size & Orientation
  sizeId: string;
  orientation: 'portrait' | 'landscape' | 'square';
  
  // Layout & Calendar Zone Style (Requested: Blur vs Solid vs Direct Overlay)
  layout: LayoutMode;
  zoneStyle: CalendarZoneStyle; // 'blur' | 'solid' | 'overlay'
  calendarPosition: CalendarPosition; // 'bottom-band' | 'bottom-card' | 'top-band' | 'side-right' | 'center-overlay'
  monthColumns: 3 | 4 | 6;
  blurIntensity: number; // 8 to 40 px
  zoneBgColor: string; // Background color for solid or tint for blur
  zoneOpacity: number; // 0.1 to 1.0
  monthGroupScale: number; // 0.7 to 1.3 - scales entire month atomic groups together without distortion!
  
  // Image & Styling (The Artwork is the Hero!)
  imageUrl: string | null;
  imageScale: number; // 0.5 to 3.0
  imageX: number; // -100 to 100 percentage pan
  imageY: number; // -100 to 100 percentage pan
  imageFilter: ImageFilter;
  imageBorder: boolean;
  framePadding: number; // in mm or percentage (0 to 30)
  borderRadius: number; // 0 to 24px
  
  // Colors & Typography
  bgColor: string; // Poster background / border color
  textColor: string;
  accentColor: string;
  textShadowEnabled: boolean;
  
  fontHeading: string;
  fontBody: string;
  headingSizeMultiplier: number;
  daySizeMultiplier: number;
  letterSpacing: 'tight' | 'normal' | 'wide' | 'widest';
  
  // Custom Texts
  mainTitle: string;
  subtitle: string;
  footerQuote: string;
  showYearBadge: boolean;
  
  // Special Dates
  specialDates: SpecialDate[];
}
