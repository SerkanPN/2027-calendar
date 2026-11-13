import { SpecialDate, WeekStartDay } from '../types/calendar';

export interface CalendarDayCell {
  day: number | null;
  dateKey: string; // "M-D" e.g. "0-1" for Jan 1
  isCurrentMonth: boolean;
  specialDate?: SpecialDate;
  isWeekend: boolean;
}

export interface MonthData {
  monthIndex: number;
  monthName: string;
  year: number;
  weekdayHeaders: string[];
  weeks: CalendarDayCell[][];
}

/**
 * Returns localized month name
 */
export function getMonthName(year: number, monthIndex: number, locale: string, format: 'long' | 'short' = 'long'): string {
  try {
    const date = new Date(Date.UTC(year, monthIndex, 1));
    return new Intl.DateTimeFormat(locale, { month: format, timeZone: 'UTC' }).format(date);
  } catch {
    const fallback = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return fallback[monthIndex] || '';
  }
}

/**
 * Returns localized weekday abbreviations in the correct order based on weekStart (0 = Sunday, 1 = Monday).
 * 2026-01-04 is a Sunday, 2026-01-05 is a Monday.
 */
export function getWeekdayNames(locale: string, weekStart: WeekStartDay, format: 'narrow' | 'short' = 'short'): string[] {
  try {
    const fmt = new Intl.DateTimeFormat(locale, { weekday: format, timeZone: 'UTC' });
    // If weekStart is Monday (1), start on Jan 5, 2026 (Monday).
    // If weekStart is Sunday (0), start on Jan 4, 2026 (Sunday).
    const baseDay = weekStart === 1 ? 5 : 4;
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(Date.UTC(2026, 0, baseDay + i));
      return fmt.format(d);
    });
  } catch {
    return weekStart === 1 
      ? ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] 
      : ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  }
}

/**
 * Calculates complete calendar grid for a given year and month with 100% mathematical accuracy.
 */
export function getMonthCalendarData(
  year: number, 
  monthIndex: number, 
  locale: string, 
  weekStart: WeekStartDay,
  specialDates: SpecialDate[] = [],
  weekdayFormat: 'narrow' | 'short' = 'short'
): MonthData {
  const monthName = getMonthName(year, monthIndex, locale, 'long');
  const weekdayHeaders = getWeekdayNames(locale, weekStart, weekdayFormat);
  
  const firstDay = new Date(Date.UTC(year, monthIndex, 1));
  const totalDays = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  
  // Calculate day-of-week offset (0 to 6)
  const rawDayOfWeek = firstDay.getUTCDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  const offset = weekStart === 1 
    ? (rawDayOfWeek + 6) % 7 // Monday = 0, Sunday = 6
    : rawDayOfWeek;          // Sunday = 0, Saturday = 6

  const totalCellsNeeded = offset + totalDays;
  const numRows = Math.ceil(totalCellsNeeded / 7);
  
  const specialMap = new Map<string, SpecialDate>();
  specialDates.forEach(sd => {
    if (sd.month === monthIndex) {
      specialMap.set(`${sd.month}-${sd.day}`, sd);
    }
  });

  const weeks: CalendarDayCell[][] = [];

  for (let r = 0; r < numRows; r++) {
    const weekRow: CalendarDayCell[] = [];
    for (let c = 0; c < 7; c++) {
      const dayNum = r * 7 + c - offset + 1;
      const isWeekendCol = weekStart === 1 ? (c === 5 || c === 6) : (c === 0 || c === 6);
      
      if (dayNum > 0 && dayNum <= totalDays) {
        const dateKey = `${monthIndex}-${dayNum}`;
        weekRow.push({
          day: dayNum,
          dateKey,
          isCurrentMonth: true,
          specialDate: specialMap.get(dateKey),
          isWeekend: isWeekendCol
        });
      } else {
        weekRow.push({
          day: null,
          dateKey: `empty-${r}-${c}`,
          isCurrentMonth: false,
          isWeekend: isWeekendCol
        });
      }
    }
    weeks.push(weekRow);
  }

  return {
    monthIndex,
    monthName,
    year,
    weekdayHeaders,
    weeks
  };
}

export interface ArrangementOption {
  value: 'auto' | 1 | 2 | 3 | 4 | 6;
  label: string;
}

export function getArrangementOptions(monthCount: number): ArrangementOption[] {
  if (monthCount <= 1) {
    return [{ value: 'auto', label: '1 × 1 (Single Month)' }];
  }
  if (monthCount === 2) {
    return [
      { value: 'auto', label: 'Auto' },
      { value: 2, label: '2 × 1 (Side by Side)' },
      { value: 1, label: '1 × 2 (Stacked)' },
    ];
  }
  if (monthCount === 3) {
    return [
      { value: 'auto', label: 'Auto' },
      { value: 3, label: '3 × 1 (Row)' },
      { value: 2, label: '2 Cols' },
      { value: 1, label: '1 × 3 (Stacked)' },
    ];
  }
  if (monthCount === 4) {
    return [
      { value: 'auto', label: 'Auto' },
      { value: 4, label: '4 × 1 (Row)' },
      { value: 2, label: '2 × 2 (Grid)' },
      { value: 1, label: '1 × 4 (Stacked)' },
    ];
  }
  if (monthCount <= 6) {
    return [
      { value: 'auto', label: 'Auto' },
      { value: 6, label: '6 × 1 (Row)' },
      { value: 3, label: '3 × 2 (Grid)' },
      { value: 2, label: '2 × 3 (Grid)' },
      { value: 1, label: '1 × 6 (Stacked)' },
    ];
  }
  return [
    { value: 'auto', label: 'Auto' },
    { value: 6, label: '6 × 2 (Wide)' },
    { value: 4, label: '4 × 3 (Classic)' },
    { value: 3, label: '3 × 4 (Tall)' },
    { value: 2, label: '2 × 6 (Column)' },
  ];
}

