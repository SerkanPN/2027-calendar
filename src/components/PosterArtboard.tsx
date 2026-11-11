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

    // Calculate aspect ratio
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

    // Calculate calendar data for all selected months
    const monthsData: MonthData[] = config.selectedMonths.map((m) =>
      getMonthCalendarData(
        config.year,
        m,
        config.locale,
        config.weekStart,
        config.specialDates,
        'narrow'
      )
    );

    // Letter spacing class
    const trackingClass =
      config.letterSpacing === 'widest'
        ? 'tracking-[0.25em]'
        : config.letterSpacing === 'wide'
        ? 'tracking-[0.14em]'
        : config.letterSpacing === 'tight'
        ? 'tracking-tight'
        : 'tracking-normal';

    // Text shadow style for high readability on photos
    const textShadowStyle = config.textShadowEnabled
      ? { textShadow: '0 1px 3px rgba(0,0,0,0.8), 0 0 10px rgba(0,0,0,0.5)' }
      : {};

    // ATOMIC, UNIFIED MONTH GROUP COMPONENT
    // Each month is an unbreakable single unit that scales as a cohesive group!
    const renderAtomicMonthGroup = (data: MonthData) => {
      return (
        <div
          key={data.monthIndex}
          className="atomic-month-group flex flex-col justify-start select-none p-1.5 transition-transform"
          style={{
            fontFamily: config.fontBody,
            transform: `scale(${config.monthGroupScale})`,
            transformOrigin: 'top center',
          }}
        >
          {/* Month Title */}
          <div
            className={`font-bold uppercase text-center mb-1 pb-0.5 border-b border-current/25 ${trackingClass} whitespace-nowrap`}
            style={{
              fontFamily: config.fontHeading,
              fontSize: `${Math.round(11 * config.headingSizeMultiplier)}px`,
              lineHeight: 1.1,
              ...textShadowStyle,
            }}
          >
            {data.monthName}
          </div>

          {/* Weekday Row (7 columns) */}
          {config.showWeekdays && (
            <div
              className="grid grid-cols-7 text-center font-semibold mb-0.5 uppercase opacity-75"
              style={{
                fontSize: `${Math.round(8 * config.daySizeMultiplier)}px`,
                lineHeight: 1.1,
                ...textShadowStyle,
              }}
            >
              {data.weekdayHeaders.map((dh, i) => (
                <span key={i} className="py-0.2">
                  {dh}
                </span>
              ))}
            </div>
          )}

          {/* Day Grid Matrix (7 columns x rows) */}
          <div
            className="grid grid-cols-7 text-center font-medium font-mono tabular-nums leading-none"
            style={{
              fontSize: `${Math.round(8.5 * config.daySizeMultiplier)}px`,
              rowGap: '2px',
              ...textShadowStyle,
            }}
          >
            {data.weeks.flatMap((week, wIdx) =>
              week.map((cell, cIdx) => {
                if (cell.day === null) {
                  return <span key={`empty-${wIdx}-${cIdx}`} className="py-0.5" />;
                }

                const special = cell.specialDate;
                return (
                  <span
                    key={cell.dateKey}
                    className={`relative py-0.5 flex items-center justify-center ${
                      cell.isWeekend ? 'opacity-90' : 'opacity-100'
                    } ${special ? 'font-bold' : ''}`}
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
        <div className="poster-header-banner text-center mb-1.5 select-none">
          {config.showYearBadge && (
            <div
              className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full border border-current/25 text-[10px] font-semibold tracking-widest uppercase mb-1"
              style={{
                color: config.accentColor,
                ...textShadowStyle,
              }}
            >
              <span>✦</span>
              <span>{config.year}</span>
              <span>✦</span>
            </div>
          )}
          {config.mainTitle && (
            <h2
              className={`font-bold uppercase leading-tight ${trackingClass}`}
              style={{
                fontFamily: config.fontHeading,
                fontSize: `${Math.round(18 * config.headingSizeMultiplier)}px`,
                ...textShadowStyle,
              }}
            >
              {config.mainTitle}
            </h2>
          )}
          {config.subtitle && (
            <p
              className="text-[9px] opacity-80 uppercase tracking-widest mt-0.5"
              style={{
                fontFamily: config.fontBody,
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
          className="poster-footer-quote text-center text-[8px] opacity-75 uppercase tracking-widest pt-1.5 border-t border-current/20 mt-1"
          style={{
            fontFamily: config.fontBody,
            ...textShadowStyle,
          }}
        >
          {config.footerQuote}
        </div>
      );
    };

    // CALENDAR CONTAINER STYLING BASED ON USER CHOICE:
    // Option 1: 'blur' (Buzlu Cam / Bulanık Görsel)
    // Option 2: 'solid' (Tek Renk Panel)
    // Option 3: 'overlay' (Doğrudan Görsel Üzeri / Şeffaf)
    const getZoneStyleProps = () => {
      if (config.zoneStyle === 'blur') {
        return {
          backdropFilter: `blur(${config.blurIntensity}px)`,
          WebkitBackdropFilter: `blur(${config.blurIntensity}px)`,
          backgroundColor: config.zoneBgColor || 'rgba(0, 0, 0, 0.45)',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
          border: '1px solid rgba(255, 255, 255, 0.18)',
        };
      }
      if (config.zoneStyle === 'solid') {
        return {
          backgroundColor: config.zoneBgColor || config.bgColor,
          opacity: config.zoneOpacity,
          border: '1px solid rgba(255, 255, 255, 0.1)',
        };
      }
      // 'overlay' -> Direct on image
      return {
        backgroundColor: 'transparent',
        border: 'none',
      };
    };

    // Grid columns class based on user choice (3, 4, or 6 columns)
    const getColsClass = () => {
      if (config.monthColumns === 3) return 'grid-cols-3';
      if (config.monthColumns === 6) return 'grid-cols-6';
      return 'grid-cols-4'; // default 4 columns x 3 rows = 12 months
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
        {/* THE HERO ARTWORK / PHOTO LAYER (Dominates the entire poster!) */}
        <div className="absolute inset-0 w-full h-full overflow-hidden">
          {config.imageUrl ? (
            <img
              src={config.imageUrl}
              alt="Calendar Artwork"
              crossOrigin="anonymous"
              draggable={false}
              className="w-full h-full object-cover transition-transform"
              style={{
                filter: getFilterStyle(),
                transform: `scale(${config.imageScale}) translate(${config.imageX}%, ${config.imageY}%)`,
                transformOrigin: 'center center',
              }}
            />
          ) : (
            <div className="w-full h-full bg-neutral-900 flex flex-col items-center justify-center text-neutral-400 p-6 text-center">
              <span className="text-3xl text-amber-400 mb-2">✧</span>
              <span className="text-sm font-semibold tracking-wider uppercase">FOTOĞRAFINIZ BURAYA GELECEK</span>
              <span className="text-xs opacity-70 mt-1">Sol menüden fotoğraf yükleyin veya hazır örnek seçin</span>
            </div>
          )}
        </div>

        {/* CALENDAR OVERLAY ZONE (Placed strategically according to calendarPosition) */}
        {config.calendarPosition === 'bottom-band' && (
          <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col justify-end">
            <div
              className="w-full p-4 sm:p-5 transition-all"
              style={getZoneStyleProps()}
            >
              {renderHeaderBanner()}
              <div className={`grid ${getColsClass()} gap-2 sm:gap-3 items-start justify-items-stretch`}>
                {monthsData.map((m) => renderAtomicMonthGroup(m))}
              </div>
              {renderFooterQuote()}
            </div>
          </div>
        )}

        {config.calendarPosition === 'bottom-card' && (
          <div className="absolute inset-x-4 sm:inset-x-6 bottom-4 sm:bottom-6 z-20">
            <div
              className="w-full p-4 sm:p-5 rounded-2xl transition-all"
              style={{
                ...getZoneStyleProps(),
                borderRadius: `${config.borderRadius}px`,
              }}
            >
              {renderHeaderBanner()}
              <div className={`grid ${getColsClass()} gap-2 sm:gap-3 items-start justify-items-stretch`}>
                {monthsData.map((m) => renderAtomicMonthGroup(m))}
              </div>
              {renderFooterQuote()}
            </div>
          </div>
        )}

        {config.calendarPosition === 'top-band' && (
          <div className="absolute inset-x-0 top-0 z-20 flex flex-col justify-start">
            <div
              className="w-full p-4 sm:p-5 transition-all"
              style={getZoneStyleProps()}
            >
              {renderHeaderBanner()}
              <div className={`grid ${getColsClass()} gap-2 sm:gap-3 items-start justify-items-stretch`}>
                {monthsData.map((m) => renderAtomicMonthGroup(m))}
              </div>
              {renderFooterQuote()}
            </div>
          </div>
        )}

        {config.calendarPosition === 'side-right' && (
          <div className="absolute inset-y-0 right-0 w-2/5 sm:w-1/3 z-20 flex flex-col justify-between">
            <div
              className="w-full h-full p-4 flex flex-col justify-between overflow-y-auto transition-all"
              style={getZoneStyleProps()}
            >
              {renderHeaderBanner()}
              <div className="grid grid-cols-2 gap-2 items-start">
                {monthsData.map((m) => renderAtomicMonthGroup(m))}
              </div>
              {renderFooterQuote()}
            </div>
          </div>
        )}

        {config.calendarPosition === 'center-overlay' && (
          <div className="absolute inset-4 sm:inset-8 z-20 flex items-center justify-center">
            <div
              className="w-full max-w-xl p-5 sm:p-6 rounded-2xl transition-all"
              style={{
                ...getZoneStyleProps(),
                borderRadius: `${config.borderRadius}px`,
              }}
            >
              {renderHeaderBanner()}
              <div className={`grid ${getColsClass()} gap-2 sm:gap-3 items-start justify-items-stretch`}>
                {monthsData.map((m) => renderAtomicMonthGroup(m))}
              </div>
              {renderFooterQuote()}
            </div>
          </div>
        )}
      </div>
    );
  }
);
PosterArtboard.displayName = 'PosterArtboard';
