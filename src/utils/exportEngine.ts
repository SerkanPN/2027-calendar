import { toCanvas } from 'html-to-image';
import { jsPDF } from 'jspdf';
import confetti from 'canvas-confetti';
import { PosterConfig, PosterSize } from '../types/calendar';
import { APP_NAME, PUBLISHER_NAME } from '../constants/calendarPresets';
import { getLocaleDisplayName } from './calendarEngine';

export interface ExportOptions {
  format: 'png' | 'jpeg' | 'pdf';
  qualityDpi: 150 | 300;
  filename?: string;
}

const fontDataUrlCache = new Map<string, string>();
const fontCssCache = new Map<string, string>();

function collectUsedFontFamilies(root: HTMLElement): Set<string> {
  const used = new Set<string>();
  const walk = (el: Element) => {
    if (el instanceof HTMLElement) {
      const fam = el.style.fontFamily || getComputedStyle(el).fontFamily;
      fam.split(',').forEach((part) => {
        const clean = part.trim().replace(/^["']|["']$/g, '').toLowerCase();
        if (clean) used.add(clean);
      });
    }
    for (let i = 0; i < el.children.length; i++) {
      walk(el.children[i]);
    }
  };
  walk(root);
  return used;
}

async function fetchAsDataUrl(url: string): Promise<string | null> {
  const cached = fontDataUrlCache.get(url);
  if (cached) return cached;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('FileReader error'));
      reader.readAsDataURL(blob);
    });
    if (dataUrl) fontDataUrlCache.set(url, dataUrl);
    return dataUrl || null;
  } catch {
    return null;
  }
}

async function buildFontEmbedCSS(element: HTMLElement): Promise<string> {
  try {
    const usedFonts = collectUsedFontFamilies(element);
    const links = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"][href]'));
    const embeddedBlocks: string[] = [];

    for (const link of links) {
      const href = link.href;
      if (!href || !href.includes('fonts.googleapis.com')) continue;

      let cssText = fontCssCache.get(href);
      if (cssText == null) {
        try {
          const res = await fetch(href);
          if (!res.ok) continue;
          cssText = await res.text();
          fontCssCache.set(href, cssText);
        } catch {
          continue;
        }
      }

      const faceBlocks = cssText.match(/@font-face\s*\{[^}]*\}/g) || [];
      const matchingBlocks = faceBlocks.filter((block) => {
        const famMatch = block.match(/font-family:\s*([^;]+);/i);
        if (!famMatch) return false;
        const fam = famMatch[1].trim().replace(/^["']|["']$/g, '').toLowerCase();
        return usedFonts.has(fam);
      });

      const resolvedBlocks = await Promise.all(
        matchingBlocks.map(async (block) => {
          const urlMatches = Array.from(block.matchAll(/url\((["']?)([^"')]+)\1\)/g));
          let resolved = block;
          for (const m of urlMatches) {
            const rawUrl = m[2];
            if (!rawUrl || rawUrl.startsWith('data:')) continue;
            const absoluteUrl = new URL(rawUrl, href).href;
            const dataUrl = await fetchAsDataUrl(absoluteUrl);
            if (dataUrl) {
              resolved = resolved.replace(m[0], `url("${dataUrl}")`);
            }
          }
          return resolved;
        })
      );

      embeddedBlocks.push(...resolvedBlocks);
    }

    return embeddedBlocks.join('\n');
  } catch {
    return '';
  }
}

/* ============================================================================
 * BINARY METADATA INJECTORS (PNG iTXt + JPEG APP1 EXIF/COM + PDF Properties)
 * Ensures every exported file embeds Application Name & Publisher Name.
 * ========================================================================== */

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const comma = dataUrl.indexOf(',');
  const base64 = dataUrl.slice(comma + 1);
  const bin = atob(base64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return arr;
}

function uint8ArrayToBlobUrl(bytes: Uint8Array, mime: string): string {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy], { type: mime });
  return URL.createObjectURL(blob);
}

function buildPngItxtChunk(keyword: string, text: string): Uint8Array {
  const enc = new TextEncoder();
  const keyBytes = enc.encode(keyword);
  const valBytes = enc.encode(text);
  // key + \0 + compFlag(0) + compMethod(0) + langTag(\0) + transKey(\0) + utf8 text
  const dataLen = keyBytes.length + 5 + valBytes.length;
  const chunk = new Uint8Array(12 + dataLen);
  const view = new DataView(chunk.buffer);

  view.setUint32(0, dataLen, false);
  chunk.set([105, 84, 88, 116], 4); // "iTXt"
  chunk.set(keyBytes, 8);
  let p = 8 + keyBytes.length;
  chunk[p++] = 0; // null terminator after keyword
  chunk[p++] = 0; // compression flag = 0
  chunk[p++] = 0; // compression method = 0
  chunk[p++] = 0; // empty language tag
  chunk[p++] = 0; // empty translated keyword
  chunk.set(valBytes, p);

  const crc = crc32(chunk.subarray(4, 8 + dataLen));
  view.setUint32(8 + dataLen, crc, false);
  return chunk;
}

function buildPngPhysChunk(dpi: number): Uint8Array {
  const ppm = Math.round(dpi / 0.0254);
  const chunk = new Uint8Array(12 + 9);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, 9, false);
  chunk.set([112, 72, 89, 115], 4); // "pHYs"
  view.setUint32(8, ppm, false);
  view.setUint32(12, ppm, false);
  chunk[16] = 1; // unit: meter
  const crc = crc32(chunk.subarray(4, 17));
  view.setUint32(17, crc, false);
  return chunk;
}

function injectPngMetadataBytes(
  src: Uint8Array,
  metadata: Record<string, string>,
  dpi: number
): string {
  try {
    if (src.length < 24 || src[0] !== 137 || src[1] !== 80 || src[2] !== 78 || src[3] !== 71) {
      return uint8ArrayToBlobUrl(src, 'image/png');
    }

    const view = new DataView(src.buffer, src.byteOffset, src.byteLength);
    let pos = 8;
    let firstIdatPos = -1;
    let iendPos = -1;
    let hasPhys = false;

    while (pos + 12 <= src.length) {
      const len = view.getUint32(pos, false);
      const t0 = src[pos + 4];
      const t1 = src[pos + 5];
      const t2 = src[pos + 6];
      const t3 = src[pos + 7];
      if (t0 === 112 && t1 === 72 && t2 === 89 && t3 === 115) {
        hasPhys = true;
      } else if (firstIdatPos < 0 && t0 === 73 && t1 === 68 && t2 === 65 && t3 === 84) {
        // "IDAT"
        firstIdatPos = pos;
      } else if (t0 === 73 && t1 === 69 && t2 === 78 && t3 === 68) {
        // "IEND"
        iendPos = pos;
        break;
      }
      pos += 12 + len;
    }
    if (iendPos < 0) return uint8ArrayToBlobUrl(src, 'image/png');

    const physChunk = !hasPhys && firstIdatPos > 0 ? buildPngPhysChunk(dpi) : new Uint8Array(0);
    const itxtChunks = Object.entries(metadata).map(([k, v]) => buildPngItxtChunk(k, v));
    const itxtTotal = itxtChunks.reduce((sum, c) => sum + c.length, 0);
    const out = new Uint8Array(src.length + physChunk.length + itxtTotal);

    let offset = 0;
    if (physChunk.length > 0) {
      out.set(src.subarray(0, firstIdatPos), offset);
      offset += firstIdatPos;
      out.set(physChunk, offset);
      offset += physChunk.length;
      out.set(src.subarray(firstIdatPos, iendPos), offset);
      offset += iendPos - firstIdatPos;
    } else {
      out.set(src.subarray(0, iendPos), offset);
      offset += iendPos;
    }

    for (const c of itxtChunks) {
      out.set(c, offset);
      offset += c.length;
    }
    out.set(src.subarray(iendPos), offset);
    return uint8ArrayToBlobUrl(out, 'image/png');
  } catch {
    return uint8ArrayToBlobUrl(src, 'image/png');
  }
}

function toAsciiBytesNull(str: string): Uint8Array {
  const clean = str.replace(/[^\x20-\x7E]/g, '?');
  const bytes = new Uint8Array(clean.length + 1);
  for (let i = 0; i < clean.length; i++) bytes[i] = clean.charCodeAt(i);
  bytes[clean.length] = 0;
  return bytes;
}

function formatExifDateTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}:${pad(date.getMonth() + 1)}:${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function buildJpegApp1Exif(entries: { tag: number; value: string }[]): Uint8Array {
  // TIFF Little-Endian ("II") + magic 42 + IFD0 offset 8
  const ifdStart = 8;
  const dirSize = 2 + entries.length * 12 + 4;
  let dataCursor = ifdStart + dirSize;

  const encoded = entries.map((e) => {
    const b = toAsciiBytesNull(e.value);
    const offset = b.length <= 4 ? 0 : dataCursor;
    if (b.length > 4) dataCursor += b.length;
    return { tag: e.tag, bytes: b, offset };
  });

  const tiffLen = dataCursor;
  const app1TotalLen = 4 + 6 + tiffLen; // FF E1 + 2-byte len + "Exif\0\0" + TIFF
  const seg = new Uint8Array(app1TotalLen);
  const view = new DataView(seg.buffer);

  seg[0] = 0xff;
  seg[1] = 0xe1;
  view.setUint16(2, 2 + 6 + tiffLen, false);
  // "Exif\0\0"
  seg.set([0x45, 0x78, 0x69, 0x66, 0x00, 0x00], 4);

  const tiffBase = 10;
  // Little-endian TIFF header
  seg[tiffBase] = 0x49;
  seg[tiffBase + 1] = 0x49;
  view.setUint16(tiffBase + 2, 42, true);
  view.setUint32(tiffBase + 4, ifdStart, true);

  // IFD0 entry count
  view.setUint16(tiffBase + ifdStart, encoded.length, true);
  let entryCursor = tiffBase + ifdStart + 2;

  for (const item of encoded) {
    view.setUint16(entryCursor, item.tag, true);
    view.setUint16(entryCursor + 2, 2, true); // ASCII
    view.setUint32(entryCursor + 4, item.bytes.length, true);
    if (item.bytes.length <= 4) {
      for (let i = 0; i < 4; i++) {
        seg[entryCursor + 8 + i] = i < item.bytes.length ? item.bytes[i] : 0;
      }
    } else {
      view.setUint32(entryCursor + 8, item.offset, true);
      seg.set(item.bytes, tiffBase + item.offset);
    }
    entryCursor += 12;
  }
  view.setUint32(entryCursor, 0, true); // Next IFD = 0
  return seg;
}

function buildJpegComSegment(comment: string): Uint8Array {
  const textBytes = new TextEncoder().encode(comment);
  const seg = new Uint8Array(4 + textBytes.length);
  const view = new DataView(seg.buffer);
  seg[0] = 0xff;
  seg[1] = 0xfe; // COM marker
  view.setUint16(2, 2 + textBytes.length, false);
  seg.set(textBytes, 4);
  return seg;
}

function injectJpegMetadataBytes(
  src: Uint8Array,
  info: { title: string; software: string; artist: string; copyright: string; description: string }
): string {
  try {
    if (src.length < 4 || src[0] !== 0xff || src[1] !== 0xd8) {
      return uint8ArrayToBlobUrl(src, 'image/jpeg');
    }
    const app1 = buildJpegApp1Exif([
      { tag: 0x010e, value: info.description }, // ImageDescription
      { tag: 0x0131, value: info.software }, // Software
      { tag: 0x0132, value: formatExifDateTime(new Date()) }, // DateTime
      { tag: 0x013b, value: info.artist }, // Artist / Publisher
      { tag: 0x8298, value: info.copyright }, // Copyright
    ]);
    const com = buildJpegComSegment(
      `Application: ${info.software} | Publisher: ${info.artist} | Title: ${info.title} | ${info.description}`
    );

    const out = new Uint8Array(2 + app1.length + com.length + (src.length - 2));
    out[0] = 0xff;
    out[1] = 0xd8;
    out.set(app1, 2);
    out.set(com, 2 + app1.length);
    out.set(src.subarray(2), 2 + app1.length + com.length);
    return uint8ArrayToBlobUrl(out, 'image/jpeg');
  } catch {
    return uint8ArrayToBlobUrl(src, 'image/jpeg');
  }
}

export function getExportTargetDimensions(widthMm: number, heightMm: number, dpi: number) {
  const rawWidthPx = Math.round((widthMm / 25.4) * dpi);
  const rawHeightPx = Math.round((heightMm / 25.4) * dpi);
  const MAX_EDGE = 16000;
  const MAX_AREA = 220_000_000;
  const edgeScale = Math.min(1, MAX_EDGE / Math.max(rawWidthPx, rawHeightPx));
  const areaScale = Math.min(1, Math.sqrt(MAX_AREA / (rawWidthPx * rawHeightPx)));
  const clamp = Math.min(edgeScale, areaScale);
  return {
    widthPx: Math.round(rawWidthPx * clamp),
    heightPx: Math.round(rawHeightPx * clamp),
  };
}

async function canvasToBlobBytes(
  canvas: HTMLCanvasElement,
  mime: 'image/png' | 'image/jpeg',
  quality?: number
): Promise<Uint8Array> {
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b && b.size > 0 ? resolve(b) : reject(new Error('Canvas encoding failed'))),
      mime,
      quality
    );
  });
  return new Uint8Array(await blob.arrayBuffer());
}

async function renderPosterCanvasWithFallback(
  element: HTMLElement,
  targetW: number,
  targetH: number,
  fontEmbedCSS: string,
  mime: 'image/png' | 'image/jpeg',
  quality?: number
): Promise<{ canvas: HTMLCanvasElement; bytes: Uint8Array }> {
  const attempts = [1, 0.78, 0.58];
  let lastError: unknown;

  for (const factor of attempts) {
    const attemptW = Math.max(100, Math.round(targetW * factor));
    const attemptH = Math.max(100, Math.round(targetH * factor));
    try {
      const canvas = await toCanvas(element, {
        pixelRatio: 1,
        canvasWidth: attemptW,
        canvasHeight: attemptH,
        skipAutoScale: true,
        fontEmbedCSS,
        filter: (node: HTMLElement) => {
          if (node.classList && (node.classList.contains('no-export') || node.classList.contains('drag-handle'))) {
            return false;
          }
          return true;
        },
      });
      if (!canvas || canvas.width === 0 || canvas.height === 0) {
        throw new Error('Rendered canvas is empty');
      }
      const bytes = await canvasToBlobBytes(canvas, mime, quality);
      return { canvas, bytes };
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Failed to render high-resolution poster');
}

export async function exportPoster(
  element: HTMLElement,
  size: PosterSize,
  config: PosterConfig,
  options: ExportOptions
): Promise<void> {
  const isLandscape = config.orientation === 'landscape';
  const isSquare = config.orientation === 'square';
  const widthMm = isSquare ? size.widthMm : isLandscape ? size.heightMm : size.widthMm;
  const heightMm = isSquare ? size.widthMm : isLandscape ? size.widthMm : size.heightMm;

  const dpi = options.qualityDpi || 300;
  const { widthPx: targetWidthPx, heightPx: targetHeightPx } = getExportTargetDimensions(
    widthMm,
    heightMm,
    dpi
  );

  const baseFilename = options.filename || `calendar-poster-2027-${size.id}`;
  const posterTitle = config.mainTitle?.trim() || '2027 Calendar Poster';
  const localeName = getLocaleDisplayName(config.locale || 'en-US');
  const nowIso = new Date().toISOString();

  // Pre-build fontEmbedCSS safely so html-to-image never touches cross-origin document.styleSheets.cssRules
  const fontEmbedCSS = await buildFontEmbedCSS(element);

  if (options.format === 'png') {
    const { bytes } = await renderPosterCanvasWithFallback(
      element,
      targetWidthPx,
      targetHeightPx,
      fontEmbedCSS,
      'image/png'
    );
    const enrichedUrl = injectPngMetadataBytes(
      bytes,
      {
        Title: posterTitle,
        Author: PUBLISHER_NAME,
        Publisher: PUBLISHER_NAME,
        Application: APP_NAME,
        Software: `${APP_NAME} (${PUBLISHER_NAME})`,
        Copyright: `Published by ${PUBLISHER_NAME}`,
        Source: PUBLISHER_NAME,
        Description: `2027 Calendar Poster (${size.name}, ${localeName}) generated with ${APP_NAME} by ${PUBLISHER_NAME}`,
        'Creation Time': nowIso,
      },
      dpi
    );
    downloadUrl(enrichedUrl, `${baseFilename}.png`);
    triggerCelebration();
  } else if (options.format === 'jpeg') {
    const { bytes } = await renderPosterCanvasWithFallback(
      element,
      targetWidthPx,
      targetHeightPx,
      fontEmbedCSS,
      'image/jpeg',
      0.95
    );
    const enrichedUrl = injectJpegMetadataBytes(bytes, {
      title: posterTitle,
      software: APP_NAME,
      artist: PUBLISHER_NAME,
      copyright: `Published by ${PUBLISHER_NAME}`,
      description: `${posterTitle} - 2027 Calendar (${size.name}, ${localeName}) | ${APP_NAME} | ${PUBLISHER_NAME}`,
    });
    downloadUrl(enrichedUrl, `${baseFilename}.jpg`);
    triggerCelebration();
  } else if (options.format === 'pdf') {
    const pdfScale = Math.min(1, 9600 / Math.max(targetWidthPx, targetHeightPx));
    const pdfW = Math.round(targetWidthPx * pdfScale);
    const pdfH = Math.round(targetHeightPx * pdfScale);
    const { canvas } = await renderPosterCanvasWithFallback(
      element,
      pdfW,
      pdfH,
      fontEmbedCSS,
      'image/jpeg',
      0.96
    );
    const dataUrl = canvas.toDataURL('image/jpeg', 0.96);

    const orientation = isLandscape ? 'l' : 'p';
    const pdf = new jsPDF({
      orientation,
      unit: 'mm',
      format: [widthMm, heightMm],
      compress: true,
    });

    pdf.setProperties({
      title: `${posterTitle} — ${APP_NAME}`,
      subject: `2027 Printable Calendar Poster (${size.name}, ${localeName}) · Published by ${PUBLISHER_NAME}`,
      author: PUBLISHER_NAME,
      keywords: `${APP_NAME}, ${PUBLISHER_NAME}, 2027 Calendar, Printable Poster, ${localeName}`,
      creator: `${APP_NAME} (${PUBLISHER_NAME})`,
    });

    pdf.addImage(dataUrl, 'JPEG', 0, 0, widthMm, heightMm, undefined, 'FAST');
    pdf.save(`${baseFilename}.pdf`);
    triggerCelebration();
  }
}

function downloadUrl(url: string, filename: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  if (url.startsWith('blob:')) {
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
}

function triggerCelebration() {
  try {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#D4AF37', '#B08968', '#C4623F', '#FFFFFF'],
    });
  } catch {
    // Graceful fallback if confetti fails
  }
}
