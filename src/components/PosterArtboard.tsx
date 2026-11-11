import React, { forwardRef } from 'react';
import { PosterConfig, PosterSize } from '../types/calendar';
import { getMonthCalendarData, MonthData } from '../utils/calendarEngine';

interface PosterArtboardProps {
  config: PosterConfig;
  size: PosterSize;
}

export const PosterArtboard = forwardRef<HTMLDivElement, PosterArtboardProps>(
  ({ config, size }, ref) => {
    const isLandscape = config.orientation === 'landscape';
    const isSquare = config.orientation === 'square';

    // Calculate canvas aspect ratio
    let aspectRatio = size.aspectRatio;
    if (isLandscape && aspectRatio < 1) aspectRatio = 1 / aspectRatio;
    if (isSquare) aspectRatio = 1;

    // Filter style
    const getFilterStyle = () => {
      switch (config.imageFilter) {
        case 'bw':
          return 'grayscale(100%) contrast(110%)';
        case 'warm':
          return 'sepia(25%) saturate(120%) brightness(102%)';
        case 'vintage':
          return 'sepia(45%) contrast(95%) brightness(96%) saturate(110%)';
        case 'moody':
          return 'contrast(125%) brightness(90%) saturate(110%)';
        case 'soft':
          return 'brightness(104%) contrast(92%) saturate(90%)';
        case 'sepia':
          return 'sepia(80%) saturate(110%) brightness(95%)';
        default:
          return 'none';
      }
    };

    // Calculate calendar data for selected months (Year is strictly 2027)
    const currentYear = 2027;
    const monthsData: MonthData[] = config.selectedMonths.map((m) =>
      getMonthCalendarData(
        currentYear,
        m,
        config.locale || 'en-US',
        config.weekStart !== undefined ? config.weekStart : 0, // 0 = Sunday US
        config.specialDates,
        'narrow'
      )
    );

    const monthCount = monthsData.length;

    // Letter spacing class
    const trackingClass =
      config.letterSpacing === 'widest'
        ? 'tracking-[0.25em]'
        : config.letterSpacing === 'wide'
        ? 'tracking-[0.14em]'
        : config.letterSpacing === 'tight'
        ? 'tracking-tight'
        : 'tracking-normal';

    // High contrast text shadow for readability directly over artwork
    const textShadowStyle = config.textShadowEnabled
      ? { textShadow: '0 1px 3px rgba(0,0,0,0.9), 0 0 8px rgba(0,0,0,0.7)' }
      : {};

    // Specific granular color overrides or fallbacks
    const titleColor = config.titleColor || config.textColor;
    const monthTitleColor = config.monthTitleColor || config.textColor;
    const weekdayHeaderColor = config.weekdayHeaderColor || config.textColor;
    const dayNumberColor = config.dayNumberColor || config.textColor;
    const weekendColor = config.weekendColor || config.accentColor;

    // Safe, non-breaking font size calculation based on monthCount & safe scale slider
    // Using real font sizes instead of transform:scale ensures ZERO OVERFLOW and ZERO COLLISIONS.
    const safeScale = Math.min(Math.max(config.monthGroupScale || 1.0, 0.75), 1.25);

    const getMonthHeadingFontSize = () => {
      let base = 11;
      if (monthCount === 1) base = 18;
      else if (monthCount === 2) base = 14;
      else if (monthCount === 3) base = 12.5;
      else if (monthCount === 4) base = 12;
      else if (monthCount <= 6) base = 11;
      else base = 10;
      return `${Math.round(base * safeScale * config.headingSizeMultiplier)}px`;
    };

    const getWeekdayFontSize = () => {
      let base = 8;
      if (monthCount === 1) base = 12;
      else if (monthCount === 2) base = 9.5;
      else if (monthCount === 3) base = 8.5;
      else if (monthCount <= 6) base = 8;
      else base = 7.5;
      return `${Math.round(base * safeScale * config.daySizeMultiplier)}px`;
    };

    const getDayNumberFontSize = () => {
      let base = 8.5;
      if (monthCount === 1) base = 13.5;
      else if (monthCount === 2) base = 10.5;
      else if (monthCount === 3) base = 9.5;
      else if (monthCount <= 6) base = 8.5;
      else base = 7.5;
      return `${Math.round(base * safeScale * config.daySizeMultiplier)}px`;
    };

    // ATOMIC MONTH GROUP (No transform:scale; 100% mathematically bounded)
    const renderAtomicMonthGroup = (data: MonthData) => {
      const isSingleMonth = monthCount === 1;

      return (
        <div
          key={data.monthIndex}
          className={`atomic-month-group flex flex-col justify-start select-none w-full min-w-0 ${
            isSingleMonth ? 'p-3 max-w-sm sm:max-w-md mx-auto' : 'p-1.5'
          }`}
          style={{
            fontFamily: config.fontBody,
          }}
        >
          {/* Month Title */}
          <div
            className={`font-bold uppercase text-center mb-1 pb-1 border-b border-current/20 ${trackingClass} truncate`}
            style={{
              fontFamily: config.fontHeading,
              color: monthTitleColor,
              fontSize: getMonthHeadingFontSize(),
              lineHeight: 1.2,
              ...textShadowStyle,
            }}
          >
            {data.monthName}
          </div>

          {/* Weekday Row (7 columns) */}
          {config.showWeekdays && (
            <div
              className="grid grid-cols-7 text-center font-semibold mb-0.5 uppercase opacity-90"
              style={{
                color: weekdayHeaderColor,
                fontSize: getWeekdayFontSize(),
                lineHeight: 1.2,
                ...textShadowStyle,
              }}
            >
              {data.weekdayHeaders.map((dh, i) => (
                <span key={i} className="py-0.5 truncate">
                  {dh}
                </span>
              ))}
            </div>
          )}

          {/* Day Grid Matrix (7 columns x rows) */}
          <div
            className="grid grid-cols-7 text-center font-medium font-mono tabular-nums leading-none"
            style={{
              fontSize: getDayNumberFontSize(),
              rowGap: isSingleMonth ? '5px' : '2px',
              ...textShadowStyle,
            }}
          >
            {data.weeks.flatMap((week, wIdx) =>
              week.map((cell, cIdx) => {
                if (cell.day === null) {
                  return <span key={`empty-${wIdx}-${cIdx}`} className="py-0.5" />;
                }

                const special = cell.specialDate;
                const cellColor = cell.isWeekend ? weekendColor : dayNumberColor;

                return (
                  <span
                    key={cell.dateKey}
                    className={`relative py-0.5 flex items-center justify-center ${
                      cell.isWeekend ? 'opacity-95' : 'opacity-100'
                    } ${special ? 'font-bold' : ''}`}
                    style={{ color: special?.color || cellColor }}
                  >
                    {cell.day}
                    {special && (
                      <span
                        className="absolute -top-1 right-0 text-[7px]"
                        style={{ color: special.color || config.accentColor }}
                        title={special.label}
                      >
                        {special.type === 'heart' ? '♥' : special.type === 'star' ? '★' : '•'}
                      </span>
                    )}
                  </span>
                );
              })
            )}
          </div>
        </div>
      );
    };

    // Shared Header Banner on Poster
    const renderHeaderBanner = () => {
      if (!config.mainTitle && !config.showYearBadge && !config.subtitle) return null;
      return (
        <div className="poster-header-banner text-center mb-1.5 select-none w-full min-w-0">
          {config.showYearBadge && (
            <div
              className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full border border-current/25 text-[10px] font-semibold tracking-widest uppercase mb-1"
              style={{
                color: config.accentColor,
                ...textShadowStyle,
              }}
            >
              <span>✦</span>
              <span>2027</span>
              <span>✦</span>
            </div>
          )}
          {config.mainTitle && (
            <h2
              className={`font-bold uppercase leading-tight ${trackingClass} truncate px-2`}
              style={{
                fontFamily: config.fontHeading,
                color: titleColor,
                fontSize: `${Math.round(16 * config.headingSizeMultiplier)}px`,
                ...textShadowStyle,
              }}
            >
              {config.mainTitle}
            </h2>
          )}
          {config.subtitle && (
            <p
              className="text-[9px] opacity-85 uppercase tracking-widest mt-0.5 truncate px-2"
              style={{
                fontFamily: config.fontBody,
                color: titleColor,
                ...textShadowStyle,
              }}
            >
              {config.subtitle}
            </p>
          )}
        </div>
      );
    };

    // Shared Footer Quote
    const renderFooterQuote = () => {
      if (!config.footerQuote) return null;
      return (
        <div
          className="poster-footer-quote text-center text-[8px] opacity-80 uppercase tracking-widest pt-1.5 border-t border-current/20 mt-1 truncate px-2"
          style={{
            fontFamily: config.fontBody,
            color: titleColor,
            ...textShadowStyle,
          }}
        >
          {config.footerQuote}
        </div>
      );
    };

    // CALENDAR CONTAINER STYLING (3 Core Options):
    // 1. 'blur' (Frosted Glass / Backdrop Blur)
    // 2. 'solid' (Solid Panel with Custom Color & Opacity)
    // 3. 'overlay' (Directly on Artwork / Transparent)
    const getZoneStyleProps = () => {
      if (config.zoneStyle === 'blur') {
        return {
          backdropFilter: `blur(${config.blurIntensity}px)`,
          WebkitBackdropFilter: `blur(${config.blurIntensity}px)`,
          backgroundColor: config.zoneBgColor || 'rgba(0, 0, 0, 0.45)',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.35)',
          border: '1px solid rgba(255, 255, 255, 0.15)',
        };
      }
      if (config.zoneStyle === 'solid') {
        return {
          backgroundColor: config.zoneBgColor || config.bgColor,
          opacity: config.zoneOpacity,
          border: '1px solid rgba(255, 255, 255, 0.12)',
        };
      }
      // 'overlay' -> Direct on artwork
      return {
        backgroundColor: 'transparent',
        border: 'none',
      };
    };

    // AUTOMATIC DYNAMIC GRID COLUMNS (Perfect fitting for 1, 2, 3, 4, 6, 12 months)
    const getAdaptiveGridClass = () => {
      if (monthCount === 1) return 'grid-cols-1 max-w-sm sm:max-w-md mx-auto';
      if (monthCount === 2) return 'grid-cols-2 max-w-xl mx-auto gap-3 sm:gap-4';
      if (monthCount === 3) return 'grid-cols-3 max-w-2xl mx-auto gap-2 sm:gap-3';
      if (monthCount === 4) return 'grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3';
      if (monthCount === 5 || monthCount === 6) return 'grid-cols-3 sm:grid-cols-6 gap-1.5 sm:gap-2';
      
      // 7-12 months (Full Year)
      if (config.monthColumns === 3) return 'grid-cols-3 gap-1.5 sm:gap-2';
      if (config.monthColumns === 6) return 'grid-cols-3 sm:grid-cols-6 gap-1 sm:gap-1.5';
      return 'grid-cols-3 sm:grid-cols-4 gap-1.5 sm:gap-2';
    };

    return (
      <div
        ref={ref}
        id="calendar-poster-artboard"
        className="poster-artboard relative w-full overflow-hidden select-none transition-all duration-300 shadow-2xl"
        style={{
          aspectRatio: `${aspectRatio}`,
          backgroundColor: config.bgColor,
          color: config.textColor,
          padding: config.layout === 'framed-poster' ? `${config.framePadding}px` : 0,
        }}
      >
        {/* AMBIENT BACKDROP FILL: When photo ratio differs from canvas ratio, fill empty margins with blurred photo */}
        {config.imageUrl && config.backdropFill === 'blur-image' && (
          <div
            className="absolute inset-0 w-full h-full bg-cover bg-center filter blur-xl scale-110 opacity-60 z-0 pointer-events-none"
            style={{
              backgroundImage: `url(${config.imageUrl})`,
            }}
          />
        )}

        {/* HERO ARTWORK LAYER (UNTOUCHED & NEVER FORCIBLY CROPPED IN 'contain' MODE) */}
        <div className="absolute inset-0 w-full h-full flex items-center justify-center overflow-hidden z-1">
          {config.imageUrl ? (
            <img
              src={config.imageUrl}
              alt="Calendar Artwork"
              crossOrigin="anonymous"
              draggable={false}
              className={`w-full h-full transition-transform ${
                config.imageFit === 'contain' ? 'object-contain' : 'object-cover'
              }`}
              style={{
                filter: getFilterStyle(),
                transform: `scale(${config.imageScale}) translate(${config.imageX}%, ${config.imageY}%)`,
                transformOrigin: 'center center',
              }}
            />
          ) : (
            <div className="w-full h-full bg-neutral-900 flex flex-col items-center justify-center text-neutral-400 p-6 text-center">
              <span className="text-3xl text-amber-400 mb-2">✧</span>
              <span className="text-sm font-semibold tracking-wider uppercase">YOUR ARTWORK GOES HERE</span>
              <span className="text-xs opacity-70 mt-1">Upload your photo or choose an aesthetic preset from the left panel</span>
            </div>
          )}
        </div>

        {/* 
          CRITICAL INVISIBLE BOUNDARY (SAFE MARGIN):
          All calendar content, titles, dates, and zones are strictly enclosed within a 3% inset boundary.
          Nothing ever reaches or overflows the canvas edge!
        */}
        <div className="absolute inset-[3%] z-20 pointer-events-none flex flex-col justify-end">
          {/* CALENDAR OVERLAY ZONE (Positioned according to config.calendarPosition) */}
          {config.calendarPosition === 'bottom-band' && (
            <div className="w-full pointer-events-auto">
              <div
                className="w-full p-3 sm:p-4 transition-all overflow-hidden"
                style={{
                  ...getZoneStyleProps(),
                  borderRadius: `${config.borderRadius}px`,
                }}
              >
                {renderHeaderBanner()}
                <div className={`grid ${getAdaptiveGridClass()} items-start justify-items-stretch w-full`}>
                  {monthsData.map((m) => renderAtomicMonthGroup(m))}
                </div>
                {renderFooterQuote()}
              </div>
            </div>
          )}

          {config.calendarPosition === 'bottom-card' && (
            <div className="w-full px-2 sm:px-4 pb-2 pointer-events-auto">
              <div
                className="w-full p-3 sm:p-5 rounded-2xl transition-all overflow-hidden"
                style={{
                  ...getZoneStyleProps(),
                  borderRadius: `${config.borderRadius}px`,
                }}
              >
                {renderHeaderBanner()}
                <div className={`grid ${getAdaptiveGridClass()} items-start justify-items-stretch w-full`}>
                  {monthsData.map((m) => renderAtomicMonthGroup(m))}
                </div>
                {renderFooterQuote()}
              </div>
            </div>
          )}

          {config.calendarPosition === 'top-band' && (
            <div className="w-full pointer-events-auto mb-auto">
              <div
                className="w-full p-3 sm:p-4 transition-all overflow-hidden"
                style={{
                  ...getZoneStyleProps(),
                  borderRadius: `${config.borderRadius}px`,
                }}
              >
                {renderHeaderBanner()}
                <div className={`grid ${getAdaptiveGridClass()} items-start justify-items-stretch w-full`}>
                  {monthsData.map((m) => renderAtomicMonthGroup(m))}
                </div>
                {renderFooterQuote()}
              </div>
            </div>
          )}

          {config.calendarPosition === 'side-right' && (
            <div className="w-full sm:w-[42%] ml-auto h-full pointer-events-auto flex flex-col justify-center">
              <div
                className="w-full p-3 sm:p-4 flex flex-col justify-between overflow-y-auto max-h-full transition-all"
                style={{
                  ...getZoneStyleProps(),
                  borderRadius: `${config.borderRadius}px`,
                }}
              >
                {renderHeaderBanner()}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-start w-full">
                  {monthsData.map((m) => renderAtomicMonthGroup(m))}
                </div>
                {renderFooterQuote()}
              </div>
            </div>
          )}

          {config.calendarPosition === 'center-overlay' && (
            <div className="w-full my-auto flex items-center justify-center pointer-events-auto">
              <div
                className="w-full max-w-xl p-4 sm:p-5 transition-all overflow-hidden"
                style={{
                  ...getZoneStyleProps(),
                  borderRadius: `${config.borderRadius}px`,
                }}
              >
                {renderHeaderBanner()}
                <div className={`grid ${getAdaptiveGridClass()} items-start justify-items-stretch w-full`}>
                  {monthsData.map((m) => renderAtomicMonthGroup(m))}
                </div>
                {renderFooterQuote()}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
);

PosterArtboard.displayName = 'PosterArtboard';
