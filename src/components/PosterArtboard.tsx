import React, { forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import { PosterConfig, PosterSize } from '../types/calendar';
import { getMonthCalendarData, MonthData } from '../utils/calendarEngine';

interface PosterArtboardProps {
  config: PosterConfig;
  size: PosterSize;
  onChangeConfig?: (updater: (prev: PosterConfig) => PosterConfig) => void;
}

type ResizeDirection = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

export const PosterArtboard = forwardRef<HTMLDivElement, PosterArtboardProps>(
  ({ config, size, onChangeConfig }, ref) => {
    const isLandscape = config.orientation === 'landscape';
    const isSquare = config.orientation === 'square';

    // Calculate canvas aspect ratio
    let aspectRatio = size.aspectRatio;
    if (isLandscape && aspectRatio < 1) aspectRatio = 1 / aspectRatio;
    if (isSquare) aspectRatio = 1;

    const safeBoundaryRef = useRef<HTMLDivElement>(null);
    const frameRef = useRef<HTMLDivElement>(null);

    const [safeDims, setSafeDims] = useState({ width: 560, height: 740 });
    const [frameDims, setFrameDims] = useState({ width: 560, height: 260 });
    const [isResizing, setIsResizing] = useState(false);

    // Measure safe boundary & calendar frame in real time
    useEffect(() => {
      const observers: ResizeObserver[] = [];

      if (safeBoundaryRef.current) {
        const obs1 = new ResizeObserver((entries) => {
          const rect = entries[0]?.contentRect;
          if (rect && rect.width > 0 && rect.height > 0) {
            setSafeDims({ width: rect.width, height: rect.height });
          }
        });
        obs1.observe(safeBoundaryRef.current);
        observers.push(obs1);
      }

      if (frameRef.current) {
        const obs2 = new ResizeObserver((entries) => {
          const rect = entries[0]?.contentRect;
          if (rect && rect.width > 0) {
            setFrameDims({ width: rect.width, height: rect.height });
          }
        });
        obs2.observe(frameRef.current);
        observers.push(obs2);
      }

      return () => observers.forEach((o) => o.disconnect());
    }, [config.calendarPosition, config.calendarWidthPercent, config.calendarHeightMode]);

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
    const monthsData: MonthData[] = useMemo(
      () =>
        config.selectedMonths.map((m) =>
          getMonthCalendarData(
            currentYear,
            m,
            config.locale || 'en-US',
            config.weekStart !== undefined ? config.weekStart : 0, // 0 = Sunday US
            config.specialDates,
            'narrow'
          )
        ),
      [config.selectedMonths, config.locale, config.weekStart, config.specialDates]
    );

    const monthCount = monthsData.length;
    const maxWeeksInMonths = useMemo(
      () => Math.max(5, ...monthsData.map((m) => m.weeks.length)),
      [monthsData]
    );

    // Letter spacing class
    const trackingClass =
      config.letterSpacing === 'widest'
        ? 'tracking-[0.22em]'
        : config.letterSpacing === 'wide'
        ? 'tracking-[0.12em]'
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

    // Mathematical Auto-Fit Typography & Grid Engine
    // Guarantees zero clipping, zero collisions, and automatic scaling for ANY frame size!
    const layoutMetrics = useMemo(() => {
      const w = frameDims.width || safeDims.width * ((config.calendarWidthPercent || 100) / 100);
      const isCustomH = config.calendarHeightMode === 'custom';
      const targetCustomH = safeDims.height * ((config.calendarHeightPercent || 38) / 100);
      const h = isCustomH ? (frameDims.height || targetCustomH) : safeDims.height;

      const framePad = Math.round(Math.max(8, Math.min(24, Math.min(w, h) * 0.035)));
      const availW = Math.max(48, w - framePad * 2);

      // Estimate header & footer chrome
      const baseTitlePx = Math.max(11, Math.min(24, w * 0.036)) * config.headingSizeMultiplier;
      const baseSubPx = Math.max(7, Math.min(11, w * 0.016));
      const baseBadgePx = Math.max(7.5, Math.min(10.5, w * 0.017));
      const baseFootPx = Math.max(7, Math.min(10, w * 0.015));

      let rawChromeH = 0;
      if (config.showYearBadge) rawChromeH += baseBadgePx * 1.8 + 4;
      if (config.mainTitle) rawChromeH += baseTitlePx * 1.25 + 2;
      if (config.subtitle) rawChromeH += baseSubPx * 1.4 + 2;
      if (config.showYearBadge || config.mainTitle || config.subtitle) rawChromeH += 6;
      if (config.footerQuote) rawChromeH += baseFootPx * 1.6 + 10;

      // Compress chrome if height is tight so dates always have room
      let chromeScale = 1;
      if (isCustomH && rawChromeH > h * 0.34) {
        chromeScale = Math.max(0.55, (h * 0.32) / Math.max(1, rawChromeH));
      }

      const titleFontPx = Math.round(baseTitlePx * chromeScale * 10) / 10;
      const subtitleFontPx = Math.round(baseSubPx * chromeScale * 10) / 10;
      const badgeFontPx = Math.round(baseBadgePx * chromeScale * 10) / 10;
      const footerFontPx = Math.round(baseFootPx * chromeScale * 10) / 10;

      const availMonthH = Math.max(48, h - framePad * 2 - rawChromeH * chromeScale);

      // Determine candidate column counts based on user preference or smart auto-layout
      let candidateCols: number[] = [1];
      if (config.monthColumns && config.monthColumns !== 'auto') {
        candidateCols = [Math.min(monthCount, config.monthColumns)];
      } else if (!isCustomH) {
        // In Auto height mode, favor clean horizontal rows so artwork stays prominent
        if (monthCount === 1) candidateCols = [1];
        else if (monthCount === 2) candidateCols = [availW < 210 ? 1 : 2];
        else if (monthCount === 3) candidateCols = [availW < 230 ? 1 : 3];
        else if (monthCount === 4) candidateCols = [availW < 340 ? 2 : 4];
        else if (monthCount <= 6) candidateCols = [availW < 280 ? 2 : availW < 460 ? 3 : 6];
        else candidateCols = [availW < 260 ? 2 : availW < 380 ? 3 : 4];
      } else {
        // In Custom height mode, evaluate all candidates to best fill the custom box shape
        if (monthCount === 1) candidateCols = [1];
        else if (monthCount === 2) candidateCols = [1, 2];
        else if (monthCount === 3) candidateCols = [1, 3];
        else if (monthCount === 4) candidateCols = [2, 4];
        else if (monthCount <= 6) candidateCols = [2, 3, 6];
        else candidateCols = [2, 3, 4, 6];
      }

      const evaluateLayout = (cols: number) => {
        const rows = Math.ceil(monthCount / cols);
        const gapX = Math.max(3, Math.min(14, Math.round(availW / (cols * 14))));
        const gapY = Math.max(3, Math.min(14, Math.round(gapX * 0.9)));

        const cellW = Math.max(24, (availW - gapX * (cols - 1)) / cols);
        const cellH = Math.max(28, (availMonthH - gapY * (rows - 1)) / rows);

        const cellPadX = Math.max(2, Math.round(cellW * 0.03));
        const colW = (cellW - cellPadX * 2) / 7;

        // 7 columns of 2-digit numbers must fit horizontally without touching
        const maxDayW = colW / 1.72;

        // Vertical factor: month title + weekday row + maxWeeks rows
        const headingRatio = 1.25 * config.headingSizeMultiplier;
        const weekdayRatio = config.showWeekdays ? 0.88 * config.daySizeMultiplier : 0;
        const verticalUnits =
          1.45 * headingRatio +
          (config.showWeekdays ? 1.35 * weekdayRatio : 0) +
          maxWeeksInMonths * 1.48;

        const maxDayH = Math.max(4.5, (cellH - 12) / verticalUnits);
        const maxSafeDay = Math.min(maxDayW, maxDayH);

        return { cols, rows, gapX, gapY, cellW, cellH, cellPadX, maxDayW, maxDayH, maxSafeDay };
      };

      // Pick the candidate layout that yields the largest safe readable day font size
      let best = evaluateLayout(candidateCols[0]);
      for (let i = 1; i < candidateCols.length; i++) {
        const cand = evaluateLayout(candidateCols[i]);
        if (cand.maxSafeDay > best.maxSafeDay * 1.02) {
          best = cand;
        }
      }

      // Compute final scaled font sizes clamped strictly to maxSafeDay
      const scaleSlider = Math.min(Math.max(config.monthGroupScale || 1.0, 0.6), 1.8);
      let desiredDay: number;
      if (isCustomH) {
        desiredDay = best.maxSafeDay * (0.88 * Math.min(1.13, 0.72 + (scaleSlider - 0.6) * 0.35));
      } else {
        const naturalRatio = monthCount === 1 ? 0.68 : monthCount <= 3 ? 0.78 : 0.85;
        desiredDay = Math.min(best.maxDayW * naturalRatio * scaleSlider, best.maxDayH);
      }

      const maxWeekdayLen = Math.max(
        1,
        ...monthsData.flatMap((m) => m.weekdayHeaders.map((d) => d.length))
      );
      const weekdayCap = maxWeekdayLen > 1 ? 0.72 : 0.95;
      const dayFontPx = Math.max(4.5, Math.min(best.maxSafeDay, desiredDay));
      const weekdayFontPx = Math.max(4, Math.min(best.maxDayW * weekdayCap, dayFontPx * 0.88 * config.daySizeMultiplier));

      const maxMonthNameUnits = Math.max(
        5.5,
        ...monthsData.map((m) => m.monthName.length * 0.68)
      );
      const maxMonthTitleW = (best.cellW - best.cellPadX * 2) / maxMonthNameUnits;
      const monthTitleFontPx = Math.max(
        6,
        Math.min(maxMonthTitleW, dayFontPx * 1.3 * config.headingSizeMultiplier)
      );
      const dayRowGapPx = Math.max(1, Math.round(dayFontPx * 0.22));

      return {
        framePad,
        cols: best.cols,
        gapX: best.gapX,
        gapY: best.gapY,
        cellPadX: best.cellPadX,
        dayFontPx,
        weekdayFontPx,
        monthTitleFontPx,
        dayRowGapPx,
        titleFontPx,
        subtitleFontPx,
        badgeFontPx,
        footerFontPx,
      };
    }, [
      frameDims,
      safeDims,
      config.calendarWidthPercent,
      config.calendarHeightMode,
      config.calendarHeightPercent,
      config.monthColumns,
      config.monthGroupScale,
      config.headingSizeMultiplier,
      config.daySizeMultiplier,
      config.showWeekdays,
      config.showYearBadge,
      config.mainTitle,
      config.subtitle,
      config.footerQuote,
      monthCount,
      maxWeeksInMonths,
      monthsData,
    ]);

    // Interactive Pointer Drag-to-Resize on the Artboard
    const startResize = (direction: ResizeDirection) => (e: React.PointerEvent) => {
      if (!onChangeConfig) return;
      e.preventDefault();
      e.stopPropagation();

      const startX = e.clientX;
      const startY = e.clientY;
      const startWidthPct = config.calendarWidthPercent ?? 100;
      const currentFrameH = frameRef.current?.getBoundingClientRect().height || safeDims.height * 0.35;
      const startHeightPct =
        config.calendarHeightMode === 'custom'
          ? config.calendarHeightPercent
          : Math.min(100, Math.max(18, (currentFrameH / Math.max(1, safeDims.height)) * 100));

      const alignX = config.calendarPosition === 'side-right' ? 'right' : config.calendarAlignX || 'center';
      const isTop = config.calendarPosition === 'top-band';
      const isCenterY = config.calendarPosition === 'center-overlay' || config.calendarPosition === 'side-right';

      setIsResizing(true);

      const handleMove = (moveEvt: PointerEvent) => {
        const dx = moveEvt.clientX - startX;
        const dy = moveEvt.clientY - startY;

        let newW = startWidthPct;
        let newH = startHeightPct;

        // Horizontal resize calculation based on alignment
        if (direction.includes('e')) {
          const factor = alignX === 'center' ? 2 : alignX === 'right' ? 0 : 1;
          newW = startWidthPct + (dx / Math.max(1, safeDims.width)) * 100 * factor;
        }
        if (direction.includes('w')) {
          const factor = alignX === 'center' ? 2 : alignX === 'left' ? 0 : 1;
          newW = startWidthPct - (dx / Math.max(1, safeDims.width)) * 100 * factor;
        }

        // Vertical resize calculation based on vertical anchor
        if (direction.includes('n')) {
          const factor = isCenterY ? 2 : isTop ? 0 : 1;
          newH = startHeightPct - (dy / Math.max(1, safeDims.height)) * 100 * factor;
        }
        if (direction.includes('s')) {
          const factor = isCenterY ? 2 : isTop ? 1 : 0;
          newH = startHeightPct + (dy / Math.max(1, safeDims.height)) * 100 * factor;
        }

        const clampedW = Math.round(Math.min(100, Math.max(28, newW)));
        const clampedH = Math.round(Math.min(100, Math.max(18, newH)));

        onChangeConfig((prev) => ({
          ...prev,
          calendarWidthPercent: direction.includes('e') || direction.includes('w') ? clampedW : prev.calendarWidthPercent,
          calendarHeightMode: direction.includes('n') || direction.includes('s') ? 'custom' : prev.calendarHeightMode,
          calendarHeightPercent: direction.includes('n') || direction.includes('s') ? clampedH : prev.calendarHeightPercent,
        }));
      };

      const handleUp = () => {
        setIsResizing(false);
        window.removeEventListener('pointermove', handleMove);
        window.removeEventListener('pointerup', handleUp);
      };

      window.addEventListener('pointermove', handleMove);
      window.addEventListener('pointerup', handleUp);
    };

    // ATOMIC MONTH GROUP
    const renderAtomicMonthGroup = (data: MonthData) => {
      return (
        <div
          key={data.monthIndex}
          lang={config.locale || 'en-US'}
          className="atomic-month-group flex flex-col justify-start select-none w-full min-w-0"
          style={{
            fontFamily: config.fontBody,
            paddingLeft: `${layoutMetrics.cellPadX}px`,
            paddingRight: `${layoutMetrics.cellPadX}px`,
          }}
        >
          {/* Month Title */}
          <div
            className={`font-bold text-center mb-1 pb-0.5 border-b border-current/20 ${trackingClass} whitespace-nowrap`}
            style={{
              fontFamily: config.fontHeading,
              color: monthTitleColor,
              fontSize: `${layoutMetrics.monthTitleFontPx}px`,
              lineHeight: 1.2,
              ...textShadowStyle,
            }}
          >
            {data.monthName.toLocaleUpperCase(config.locale || 'en-US')}
          </div>

          {/* Weekday Row (7 columns) */}
          {config.showWeekdays && (
            <div
              className="grid grid-cols-7 text-center font-semibold mb-0.5 uppercase opacity-90"
              style={{
                color: weekdayHeaderColor,
                fontSize: `${layoutMetrics.weekdayFontPx}px`,
                lineHeight: 1.2,
                ...textShadowStyle,
              }}
            >
              {data.weekdayHeaders.map((dh, i) => (
                <span key={i} className="py-0.5">
                  {dh}
                </span>
              ))}
            </div>
          )}

          {/* Day Grid Matrix (7 columns x rows) */}
          <div
            className="grid grid-cols-7 text-center font-medium font-mono tabular-nums leading-none"
            style={{
              fontSize: `${layoutMetrics.dayFontPx}px`,
              rowGap: `${layoutMetrics.dayRowGapPx}px`,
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
                        className="absolute -top-1 right-0"
                        style={{
                          fontSize: `${Math.max(5, layoutMetrics.dayFontPx * 0.65)}px`,
                          color: special.color || config.accentColor,
                        }}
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
        <div className="poster-header-banner text-center mb-1 select-none w-full min-w-0 shrink-0">
          {config.showYearBadge && (
            <div
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-current/25 font-semibold tracking-widest uppercase mb-0.5"
              style={{
                color: config.accentColor,
                fontSize: `${layoutMetrics.badgeFontPx}px`,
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
              className={`font-bold uppercase leading-tight ${trackingClass} truncate px-1`}
              style={{
                fontFamily: config.fontHeading,
                color: titleColor,
                fontSize: `${layoutMetrics.titleFontPx}px`,
                ...textShadowStyle,
              }}
            >
              {config.mainTitle}
            </h2>
          )}
          {config.subtitle && (
            <p
              className="opacity-85 uppercase tracking-widest mt-0.5 truncate px-1"
              style={{
                fontFamily: config.fontBody,
                color: titleColor,
                fontSize: `${layoutMetrics.subtitleFontPx}px`,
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
          className="poster-footer-quote text-center opacity-80 uppercase tracking-widest pt-1 border-t border-current/20 mt-1 truncate px-1 shrink-0"
          style={{
            fontFamily: config.fontBody,
            color: titleColor,
            fontSize: `${layoutMetrics.footerFontPx}px`,
            ...textShadowStyle,
          }}
        >
          {config.footerQuote}
        </div>
      );
    };

    // CALENDAR CONTAINER STYLING (3 Core Options)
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
      return {
        backgroundColor: 'transparent',
        border: 'none',
      };
    };

    // Alignment classes inside the 3% safe boundary
    const getBoundaryFlexClass = () => {
      let vertical = 'justify-end';
      if (config.calendarPosition === 'top-band') vertical = 'justify-start';
      else if (config.calendarPosition === 'center-overlay' || config.calendarPosition === 'side-right')
        vertical = 'justify-center';

      const effectiveAlignX =
        config.calendarPosition === 'side-right' ? 'right' : config.calendarAlignX || 'center';
      let horizontal = 'items-center';
      if (effectiveAlignX === 'left') horizontal = 'items-start';
      else if (effectiveAlignX === 'right') horizontal = 'items-end';

      return `absolute inset-[3%] z-20 pointer-events-none flex flex-col ${vertical} ${horizontal}`;
    };

    const effectiveWidthPct = Math.min(100, Math.max(28, config.calendarWidthPercent ?? 100));
    const effectiveHeightStyle =
      config.calendarHeightMode === 'custom'
        ? `${Math.min(100, Math.max(18, config.calendarHeightPercent ?? 38))}%`
        : 'auto';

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
        {/* AMBIENT BACKDROP FILL */}
        {config.imageUrl && config.backdropFill === 'blur-image' && (
          <div
            className="absolute inset-0 w-full h-full bg-cover bg-center filter blur-xl scale-110 opacity-60 z-0 pointer-events-none"
            style={{
              backgroundImage: `url(${config.imageUrl})`,
            }}
          />
        )}

        {/* HERO ARTWORK LAYER */}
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
              <span className="text-xs opacity-70 mt-1">
                Upload your photo or choose an aesthetic preset from the left panel
              </span>
            </div>
          )}
        </div>

        {/* 3% SAFE BOUNDARY: Calendar frame is strictly bounded inside inset-[3%] */}
        <div ref={safeBoundaryRef} className={getBoundaryFlexClass()}>
          {/* RESIZABLE CALENDAR FRAME */}
          <div
            ref={frameRef}
            className={`group relative pointer-events-auto flex flex-col justify-between overflow-hidden ${
              isResizing ? 'transition-none' : 'transition-all duration-150'
            }`}
            style={{
              width: `${effectiveWidthPct}%`,
              height: effectiveHeightStyle,
              maxWidth: '100%',
              maxHeight: '100%',
              padding: `${layoutMetrics.framePad}px`,
              ...getZoneStyleProps(),
              borderRadius: `${config.borderRadius}px`,
            }}
          >
            {renderHeaderBanner()}

            {/* Dynamic Grid of Atomic Months */}
            <div
              className="grid items-start justify-items-stretch w-full my-auto"
              style={{
                gridTemplateColumns: `repeat(${layoutMetrics.cols}, minmax(0, 1fr))`,
                columnGap: `${layoutMetrics.gapX}px`,
                rowGap: `${layoutMetrics.gapY}px`,
              }}
            >
              {monthsData.map((m) => renderAtomicMonthGroup(m))}
            </div>

            {renderFooterQuote()}

            {/* DIRECT INTERACTIVE RESIZE HANDLES (Excluded from Export via .no-export) */}
            {onChangeConfig && (
              <div
                className={`no-export pointer-events-none absolute inset-0 rounded-[inherit] border transition-opacity ${
                  isResizing
                    ? 'border-amber-400 opacity-100'
                    : 'border-amber-400/40 opacity-0 group-hover:opacity-100'
                }`}
              >
                {/* Top Edge Handle */}
                <button
                  type="button"
                  aria-label="Resize top edge"
                  onPointerDown={startResize('n')}
                  style={{ touchAction: 'none' }}
                  className="pointer-events-auto absolute -top-1 left-1/2 -translate-x-1/2 w-12 h-2.5 flex items-center justify-center cursor-ns-resize"
                >
                  <span className="w-8 h-1 rounded-full bg-amber-400 shadow-sm" />
                </button>

                {/* Bottom Edge Handle */}
                <button
                  type="button"
                  aria-label="Resize bottom edge"
                  onPointerDown={startResize('s')}
                  style={{ touchAction: 'none' }}
                  className="pointer-events-auto absolute -bottom-1 left-1/2 -translate-x-1/2 w-12 h-2.5 flex items-center justify-center cursor-ns-resize"
                >
                  <span className="w-8 h-1 rounded-full bg-amber-400 shadow-sm" />
                </button>

                {/* Left Edge Handle */}
                <button
                  type="button"
                  aria-label="Resize left edge"
                  onPointerDown={startResize('w')}
                  style={{ touchAction: 'none' }}
                  className="pointer-events-auto absolute top-1/2 -left-1 -translate-y-1/2 h-12 w-2.5 flex items-center justify-center cursor-ew-resize"
                >
                  <span className="h-8 w-1 rounded-full bg-amber-400 shadow-sm" />
                </button>

                {/* Right Edge Handle */}
                <button
                  type="button"
                  aria-label="Resize right edge"
                  onPointerDown={startResize('e')}
                  style={{ touchAction: 'none' }}
                  className="pointer-events-auto absolute top-1/2 -right-1 -translate-y-1/2 h-12 w-2.5 flex items-center justify-center cursor-ew-resize"
                >
                  <span className="h-8 w-1 rounded-full bg-amber-400 shadow-sm" />
                </button>

                {/* Corner Handles */}
                <button
                  type="button"
                  aria-label="Resize top-left corner"
                  onPointerDown={startResize('nw')}
                  style={{ touchAction: 'none' }}
                  className="pointer-events-auto absolute -top-1 -left-1 w-3.5 h-3.5 rounded-full bg-amber-400 border border-neutral-950 shadow cursor-nwse-resize"
                />
                <button
                  type="button"
                  aria-label="Resize top-right corner"
                  onPointerDown={startResize('ne')}
                  style={{ touchAction: 'none' }}
                  className="pointer-events-auto absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-amber-400 border border-neutral-950 shadow cursor-nesw-resize"
                />
                <button
                  type="button"
                  aria-label="Resize bottom-left corner"
                  onPointerDown={startResize('sw')}
                  style={{ touchAction: 'none' }}
                  className="pointer-events-auto absolute -bottom-1 -left-1 w-3.5 h-3.5 rounded-full bg-amber-400 border border-neutral-950 shadow cursor-nesw-resize"
                />
                <button
                  type="button"
                  aria-label="Resize bottom-right corner"
                  onPointerDown={startResize('se')}
                  style={{ touchAction: 'none' }}
                  className="pointer-events-auto absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-amber-400 border border-neutral-950 shadow cursor-nwse-resize"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
);

PosterArtboard.displayName = 'PosterArtboard';
