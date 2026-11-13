import { toPng, toJpeg } from 'html-to-image';
import { jsPDF } from 'jspdf';
import confetti from 'canvas-confetti';
import { PosterConfig, PosterSize } from '../types/calendar';

export interface ExportOptions {
  format: 'png' | 'jpeg' | 'pdf';
  qualityDpi: 150 | 300;
  filename?: string;
}

export async function exportPoster(
  element: HTMLElement,
  size: PosterSize,
  config: PosterConfig,
  options: ExportOptions
): Promise<void> {
  const isLandscape = config.orientation === 'landscape';
  const widthMm = isLandscape ? size.heightMm : size.widthMm;
  const heightMm = isLandscape ? size.widthMm : size.heightMm;

  // Calculate target pixel dimensions based on DPI (1 inch = 25.4 mm)
  const dpi = options.qualityDpi || 300;
  const targetWidthPx = Math.round((widthMm / 25.4) * dpi);

  const baseFilename = options.filename || `calendar-poster-2027-${size.id}`;

  const clientWidth = element.clientWidth || 800;
  const scale = targetWidthPx / clientWidth;

  const htmlToImageOptions = {
    quality: 0.98,
    pixelRatio: Math.min(scale, 4), // Cap at 4x for device memory safety
    cacheBust: true,
    filter: (node: HTMLElement) => {
      if (node.classList && (node.classList.contains('no-export') || node.classList.contains('drag-handle'))) {
        return false;
      }
      return true;
    },
  };

  if (options.format === 'png') {
    const dataUrl = await toPng(element, htmlToImageOptions);
    downloadDataUrl(dataUrl, `${baseFilename}.png`);
    triggerCelebration();
  } else if (options.format === 'jpeg') {
    const dataUrl = await toJpeg(element, { ...htmlToImageOptions, quality: 0.95 });
    downloadDataUrl(dataUrl, `${baseFilename}.jpg`);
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

    pdf.addImage(dataUrl, 'PNG', 0, 0, widthMm, heightMm, undefined, 'FAST');
    pdf.save(`${baseFilename}.pdf`);
    triggerCelebration();
  }
}

function downloadDataUrl(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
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
