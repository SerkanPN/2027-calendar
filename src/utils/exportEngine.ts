import { toPng, toJpeg } from 'html-to-image';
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

function injectPngMetadata(dataUrl: string, metadata: Record<string, string>): string {
  try {
    const src = dataUrlToUint8Array(dataUrl);
    if (src.length < 24 || src[0] !== 137 || src[1] !== 80 || src[2] !== 78 || src[3] !== 71) {
      return dataUrl;
    }

    const view = new DataView(src.buffer, src.byteOffset, src.byteLength);
    let pos = 8;
    let iendPos = -1;
    while (pos + 12 <= src.length) {
      const len = view.getUint32(pos, false);
      const t0 = src[pos + 4];
      const t1 = src[pos + 5];
      const t2 = src[pos + 6];
      const t3 = src[pos + 7];
      if (t0 === 73 && t1 === 69 && t2 === 78 && t3 === 68) {
        // "IEND"
        iendPos = pos;
        break;
      }
      pos += 12 + len;
    }
    if (iendPos < 0) return dataUrl;

    const chunks = Object.entries(metadata).map(([k, v]) => buildPngItxtChunk(k, v));
    const chunksTotal = chunks.reduce((sum, c) => sum + c.length, 0);
    const out = new Uint8Array(src.length + chunksTotal);
    out.set(src.subarray(0, iendPos), 0);
    let offset = iendPos;
    for (const c of chunks) {
      out.set(c, offset);
      offset += c.length;
    }
    out.set(src.subarray(iendPos), offset);
    return uint8ArrayToBlobUrl(out, 'image/png');
  } catch {
    return dataUrl;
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

function injectJpegMetadata(
  dataUrl: string,
  info: { title: string; software: string; artist: string; copyright: string; description: string }
): string {
  try {
    const src = dataUrlToUint8Array(dataUrl);
    if (src.length < 4 || src[0] !== 0xff || src[1] !== 0xd8) {
      return dataUrl;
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
    return dataUrl;
  }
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

  // Calculate target pixel dimensions based on DPI (1 inch = 25.4 mm)
  const dpi = options.qualityDpi || 300;
  const targetWidthPx = Math.round((widthMm / 25.4) * dpi);

  const baseFilename = options.filename || `calendar-poster-2027-${size.id}`;
  const posterTitle = config.mainTitle?.trim() || '2027 Calendar Poster';
  const localeName = getLocaleDisplayName(config.locale || 'en-US');
  const nowIso = new Date().toISOString();

  const clientWidth = element.clientWidth || 800;
  const scale = targetWidthPx / clientWidth;

  // Pre-build fontEmbedCSS safely so html-to-image never touches cross-origin document.styleSheets.cssRules
  const fontEmbedCSS = await buildFontEmbedCSS(element);

  const htmlToImageOptions = {
    quality: 0.98,
    pixelRatio: Math.min(scale, 4), // Cap at 4x for device memory safety
    fontEmbedCSS,
    filter: (node: HTMLElement) => {
      if (node.classList && (node.classList.contains('no-export') || node.classList.contains('drag-handle'))) {
        return false;
      }
      return true;
    },
  };

  if (options.format === 'png') {
    const rawDataUrl = await toPng(element, htmlToImageOptions);
    const enrichedUrl = injectPngMetadata(rawDataUrl, {
      Title: posterTitle,
      Author: PUBLISHER_NAME,
      Publisher: PUBLISHER_NAME,
      Application: APP_NAME,
      Software: `${APP_NAME} (${PUBLISHER_NAME})`,
      Copyright: `Published by ${PUBLISHER_NAME}`,
      Source: PUBLISHER_NAME,
      Description: `2027 Calendar Poster (${size.name}, ${localeName}) generated with ${APP_NAME} by ${PUBLISHER_NAME}`,
      'Creation Time': nowIso,
    });
    downloadUrl(enrichedUrl, `${baseFilename}.png`);
    triggerCelebration();
  } else if (options.format === 'jpeg') {
    const rawDataUrl = await toJpeg(element, { ...htmlToImageOptions, quality: 0.95 });
    const enrichedUrl = injectJpegMetadata(rawDataUrl, {
      title: posterTitle,
      software: APP_NAME,
      artist: PUBLISHER_NAME,
      copyright: `Published by ${PUBLISHER_NAME}`,
      description: `${posterTitle} - 2027 Calendar (${size.name}, ${localeName}) | ${APP_NAME} | ${PUBLISHER_NAME}`,
    });
    downloadUrl(enrichedUrl, `${baseFilename}.jpg`);
    triggerCelebration();
  } else if (options.format === 'pdf') {
    const dataUrl = await toPng(element, htmlToImageOptions);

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

    pdf.addImage(dataUrl, 'PNG', 0, 0, widthMm, heightMm, undefined, 'FAST');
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
