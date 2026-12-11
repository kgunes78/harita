import { isSafeImageSrc } from './textOverrides';

const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB raw file limit
const MAX_OUTPUT_DIMENSION = 1280;

export async function readAndOptimizeUploadedImage(
  file: File
): Promise<{ ok: true; dataUrl: string } | { ok: false; error: string }> {
  if (!ALLOWED_IMAGE_MIME.has(file.type.toLowerCase())) {
    return {
      ok: false,
      error: 'Yalnızca JPG, PNG, WebP veya GIF görsel dosyaları yüklenebilir.',
    };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      error: 'Görsel boyutu en fazla 8 MB olabilir.',
    };
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Dosya okunamadı'));
      }
    };
    reader.onerror = () => reject(new Error('Dosya okunamadı'));
    reader.readAsDataURL(file);
  }).catch(() => null);

  if (!rawDataUrl || !isSafeImageSrc(rawDataUrl)) {
    return {
      ok: false,
      error: 'Seçilen dosya geçerli bir görsel olarak okunamadı.',
    };
  }

  // Keep GIFs as-is when small enough so animation isn't lost
  if (file.type.toLowerCase() === 'image/gif' && rawDataUrl.length < 900_000) {
    return { ok: true, dataUrl: rawDataUrl };
  }

  // Downscale large images via offscreen canvas so localStorage stays fast & safe
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Görsel çözümlenemedi'));
      el.src = rawDataUrl;
    });

    const { naturalWidth, naturalHeight } = img;
    if (!naturalWidth || !naturalHeight) {
      return { ok: true, dataUrl: rawDataUrl };
    }

    const scale = Math.min(
      1,
      MAX_OUTPUT_DIMENSION / Math.max(naturalWidth, naturalHeight)
    );
    const targetW = Math.max(1, Math.round(naturalWidth * scale));
    const targetH = Math.max(1, Math.round(naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { ok: true, dataUrl: rawDataUrl };
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const outputMime =
      file.type.toLowerCase() === 'image/png' ? 'image/png' : 'image/jpeg';
    let compressed = canvas.toDataURL(
      outputMime,
      outputMime === 'image/jpeg' ? 0.84 : undefined
    );
    // If PNG is still large, fall back to JPEG compression
    if (compressed.length > 750_000 && outputMime === 'image/png') {
      compressed = canvas.toDataURL('image/jpeg', 0.82);
    }

    if (!isSafeImageSrc(compressed)) {
      return { ok: false, error: 'Görsel işlenemedi.' };
    }
    return { ok: true, dataUrl: compressed };
  } catch {
    return { ok: true, dataUrl: rawDataUrl };
  }
}
