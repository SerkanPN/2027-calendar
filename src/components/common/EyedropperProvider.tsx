import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { toCanvas } from 'html-to-image';
import { Pipette, X } from 'lucide-react';

interface EyedropperContextValue {
  isPicking: boolean;
  openEyedropper: (onPicked: (hex: string) => void) => void;
}

const EyedropperContext = createContext<EyedropperContextValue>({
  isPicking: false,
  openEyedropper: () => {},
});

export const useEyedropper = () => useContext(EyedropperContext);

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function parseCssColorToHex(cssColor: string): string | null {
  if (!cssColor || cssColor === 'transparent') return null;
  const m = cssColor.match(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)/i);
  if (m) {
    if (m[4] !== undefined && parseFloat(m[4]) === 0) return null;
    return rgbToHex(parseInt(m[1], 10), parseInt(m[2], 10), parseInt(m[3], 10));
  }
  return null;
}

export const EyedropperProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isPicking, setIsPicking] = useState(false);
  const [hoverInfo, setHoverInfo] = useState<{
    x: number;
    y: number;
    hex: string;
    patch: string[];
  } | null>(null);

  const callbackRef = useRef<((hex: string) => void) | null>(null);
  const artCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const artRectRef = useRef<DOMRect | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);

  const stopPicking = useCallback(() => {
    setIsPicking(false);
    setHoverInfo(null);
    callbackRef.current = null;
    artCanvasRef.current = null;
    artRectRef.current = null;
  }, []);

  const activateLoupeMode = useCallback(async () => {
    setIsPicking(true);
    const artEl = document.getElementById('calendar-poster-artboard');
    if (artEl) {
      artRectRef.current = artEl.getBoundingClientRect();
      try {
        const snap = await toCanvas(artEl, {
          pixelRatio: 1,
          skipFonts: true,
          filter: (node) =>
            !(
              node instanceof HTMLElement &&
              node.classList &&
              node.classList.contains('no-export')
            ),
        });
        artCanvasRef.current = snap;
      } catch {
        artCanvasRef.current = null;
      }
    }
  }, []);

  const sampleColorAtClientPoint = useCallback((clientX: number, clientY: number) => {
    const snap = artCanvasRef.current;
    const rect = artRectRef.current;

    if (
      snap &&
      rect &&
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top &&
      clientY <= rect.bottom
    ) {
      const ctx = snap.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        const sx = Math.max(
          0,
          Math.min(snap.width - 1, Math.floor(((clientX - rect.left) / rect.width) * snap.width))
        );
        const sy = Math.max(
          0,
          Math.min(snap.height - 1, Math.floor(((clientY - rect.top) / rect.height) * snap.height))
        );
        try {
          const p = ctx.getImageData(sx, sy, 1, 1).data;
          const centerHex = rgbToHex(p[0], p[1], p[2]);
          const gridSize = 5;
          const half = 2;
          const gx = Math.max(0, Math.min(snap.width - gridSize, sx - half));
          const gy = Math.max(0, Math.min(snap.height - gridSize, sy - half));
          const patchData = ctx.getImageData(gx, gy, gridSize, gridSize).data;
          const patch: string[] = [];
          for (let i = 0; i < gridSize * gridSize; i++) {
            const o = i * 4;
            patch.push(rgbToHex(patchData[o], patchData[o + 1], patchData[o + 2]));
          }
          return { hex: centerHex, patch };
        } catch {
          // Fallback below
        }
      }
    }

    // Fallback DOM sampling anywhere on screen
    let pickedHex = '#18181B';
    const overlay = overlayRef.current;
    if (overlay) overlay.style.pointerEvents = 'none';
    const el = document.elementFromPoint(clientX, clientY);
    if (overlay) overlay.style.pointerEvents = 'auto';

    if (el instanceof HTMLImageElement && el.complete && el.naturalWidth > 0) {
      try {
        const imgRect = el.getBoundingClientRect();
        const c = document.createElement('canvas');
        c.width = 1;
        c.height = 1;
        const cctx = c.getContext('2d');
        if (cctx) {
          const rx = ((clientX - imgRect.left) / Math.max(1, imgRect.width)) * el.naturalWidth;
          const ry = ((clientY - imgRect.top) / Math.max(1, imgRect.height)) * el.naturalHeight;
          cctx.drawImage(el, rx, ry, 1, 1, 0, 0, 1, 1);
          const px = cctx.getImageData(0, 0, 1, 1).data;
          pickedHex = rgbToHex(px[0], px[1], px[2]);
        }
      } catch {
        // Cross-origin fallback to background
      }
    } else if (el instanceof HTMLElement) {
      let cur: HTMLElement | null = el;
      while (cur) {
        const bg = parseCssColorToHex(getComputedStyle(cur).backgroundColor);
        if (bg) {
          pickedHex = bg;
          break;
        }
        cur = cur.parentElement;
      }
    }

    return {
      hex: pickedHex,
      patch: Array(25).fill(pickedHex),
    };
  }, []);

  const openEyedropper = useCallback(
    async (onPicked: (hex: string) => void) => {
      callbackRef.current = onPicked;

      const AnyWin = window as unknown as {
        EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> };
      };

      if (typeof AnyWin.EyeDropper === 'function') {
        try {
          const dropper = new AnyWin.EyeDropper();
          const res = await dropper.open();
          if (res?.sRGBHex) {
            onPicked(res.sRGBHex.toUpperCase());
            callbackRef.current = null;
            return;
          }
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') {
            callbackRef.current = null;
            return;
          }
          // Blocked by iframe Permissions-Policy or unsupported -> seamless fallback to In-App Loupe
        }
      }

      await activateLoupeMode();
    },
    [activateLoupeMode]
  );

  useEffect(() => {
    if (!isPicking) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopPicking();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPicking, stopPicking]);

  return (
    <EyedropperContext.Provider value={{ isPicking, openEyedropper }}>
      {children}

      {isPicking && (
        <div
          ref={overlayRef}
          onPointerMove={(e) => {
            const sample = sampleColorAtClientPoint(e.clientX, e.clientY);
            setHoverInfo({
              x: e.clientX,
              y: e.clientY,
              hex: sample.hex,
              patch: sample.patch,
            });
          }}
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (e.button === 2) {
              stopPicking();
              return;
            }
            const sample = sampleColorAtClientPoint(e.clientX, e.clientY);
            if (callbackRef.current) {
              callbackRef.current(sample.hex);
            }
            stopPicking();
          }}
          className="fixed inset-0 z-[9999] cursor-crosshair select-none"
        >
          {/* Floating Top Helper Banner */}
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="fixed top-4 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-neutral-950/95 border border-amber-500/60 text-neutral-100 px-4 py-2 rounded-full shadow-2xl text-xs font-medium"
          >
            <Pipette className="w-4 h-4 text-amber-400" />
            <span>Click anywhere on the canvas or workspace to sample a color</span>
            <button
              type="button"
              onClick={stopPicking}
              className="px-2 py-0.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[11px] flex items-center gap-1"
            >
              <X className="w-3 h-3" /> Esc
            </button>
          </div>

          {/* Magnifier Loupe Following Cursor */}
          {hoverInfo && (
            <div
              style={{
                left: Math.min(window.innerWidth - 110, hoverInfo.x + 18),
                top: Math.min(window.innerHeight - 120, hoverInfo.y + 18),
              }}
              className="fixed pointer-events-none bg-neutral-950/95 border border-neutral-700 rounded-2xl p-2 shadow-2xl flex flex-col items-center gap-1.5"
            >
              <div className="grid grid-cols-5 w-16 h-16 rounded-lg overflow-hidden border border-neutral-600">
                {hoverInfo.patch.map((c, idx) => (
                  <div
                    key={idx}
                    style={{ backgroundColor: c }}
                    className={
                      idx === 12
                        ? 'ring-2 ring-inset ring-white shadow-sm'
                        : ''
                    }
                  />
                ))}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-neutral-100">
                <span
                  className="w-3 h-3 rounded-full border border-white/40"
                  style={{ backgroundColor: hoverInfo.hex }}
                />
                <span>{hoverInfo.hex}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </EyedropperContext.Provider>
  );
};
