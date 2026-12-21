/**
 * Client-side image compression for user uploads.
 *
 * Every image is resized to fit within a small bounding box and re-encoded as
 * WebP before it is stored (base64 data URL in Firestore in this app).
 * Browsers without WebP canvas support automatically fall back to JPEG.
 * EXIF metadata (including GPS) is stripped because the image is redrawn onto
 * a fresh canvas.
 */

export interface ImageCompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  /** 0..1, default 0.8 */
  quality?: number;
  /** Safety limit for the original file; default 20 MB */
  maxInputBytes?: number;
}

export interface CompressedImage {
  dataUrl: string;
  mimeType: 'image/webp' | 'image/jpeg' | 'image/png';
  width: number;
  height: number;
  originalBytes: number;
  outputBytes: number;
}

const DEFAULT_MAX_WIDTH = 800;
const DEFAULT_MAX_HEIGHT = 800;
const DEFAULT_QUALITY = 0.8;
const DEFAULT_MAX_INPUT_BYTES = 20 * 1024 * 1024;

/** Scale (width, height) down to fit maxWidth × maxHeight; never upscales. */
export function fitDimensions(
  width: number,
  height: number,
  maxWidth: number,
  maxHeight: number,
): { width: number; height: number } {
  if (width <= 0 || height <= 0) return { width: 0, height: 0 };
  const scale = Math.min(1, maxWidth / width, maxHeight / height);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('IMAGE_DECODE_FAILED'));
    };
    img.src = objectUrl;
  });
}

function estimateDataUrlBytes(dataUrl: string): number {
  const comma = dataUrl.indexOf(',');
  if (comma < 0) return 0;
  const base64 = dataUrl.slice(comma + 1);
  return Math.round((base64.length * 3) / 4);
}

export async function compressImageFile(
  file: File,
  options: ImageCompressionOptions = {},
): Promise<CompressedImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error('INVALID_IMAGE_TYPE');
  }

  const maxInputBytes = options.maxInputBytes ?? DEFAULT_MAX_INPUT_BYTES;
  if (file.size > maxInputBytes) {
    throw new Error('IMAGE_TOO_LARGE');
  }

  const img = await loadImageFromFile(file);
  const maxWidth = options.maxWidth ?? DEFAULT_MAX_WIDTH;
  const maxHeight = options.maxHeight ?? DEFAULT_MAX_HEIGHT;
  const quality = options.quality ?? DEFAULT_QUALITY;
  const { width, height } = fitDimensions(img.naturalWidth || img.width, img.naturalHeight || img.height, maxWidth, maxHeight);
  if (!width || !height) throw new Error('IMAGE_EMPTY');

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('CANVAS_UNAVAILABLE');
  ctx.drawImage(img, 0, 0, width, height);

  // Prefer WebP. Browsers that do not support WebP encoding return a PNG
  // data URL here, in which case we use JPEG instead (much smaller than PNG).
  let dataUrl = canvas.toDataURL('image/webp', quality);
  let mimeType: CompressedImage['mimeType'] = 'image/webp';
  if (!dataUrl.startsWith('data:image/webp')) {
    dataUrl = canvas.toDataURL('image/jpeg', quality);
    mimeType = 'image/jpeg';
  }

  return {
    dataUrl,
    mimeType,
    width,
    height,
    originalBytes: file.size,
    outputBytes: estimateDataUrlBytes(dataUrl),
  };
}
