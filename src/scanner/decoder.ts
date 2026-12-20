import {
  prepareZXingModule,
  readBarcodes,
  type Binarizer,
  type ReaderOptions,
} from 'zxing-wasm/reader';
import wasmUrl from 'zxing-wasm/reader/zxing_reader.wasm?url';

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export interface DetectedBarcode {
  rawValue: string;
  format?: string;
}

interface NativeBarcodeDetector {
  detect(source: ImageBitmapSource): Promise<DetectedBarcode[]>;
}

interface BarcodeDetectorCtor {
  new (options?: { formats?: string[] }): NativeBarcodeDetector;
  getSupportedFormats?: () => Promise<string[]>;
}

export type Region = { x: number; y: number; w: number; h: number };

export interface DecodeAttempt {
  /** Region of the source in normalised (0..1) coordinates. */
  region: Region;
  /** Apply grayscale + contrast stretch + sharpen before decoding. */
  enhance: boolean;
  binarizer: Binarizer;
  tryDownscale: boolean;
  tryInvert?: boolean;
  minLineCount?: number;
  /** Longest side cap for the working canvas (pixels). */
  maxSide: number;
  /** If true, try native BarcodeDetector directly on video without WASM fallback on this tick. */
  nativeOnly?: boolean;
}

/* ------------------------------------------------------------------ */
/* WASM engine (ZXing-C++), self-hosted so it works offline in the PWA */
/* ------------------------------------------------------------------ */

let wasmReady: Promise<boolean> | null = null;

export function initWasmEngine(): Promise<boolean> {
  if (!wasmReady) {
    wasmReady = (async () => {
      try {
        await prepareZXingModule({
          overrides: {
            locateFile: (path: string, prefix: string) =>
              path.endsWith('.wasm') ? wasmUrl : prefix + path,
          },
          fireImmediately: true,
        });
        return true;
      } catch {
        return false;
      }
    })();
  }
  return wasmReady;
}

const READ_FORMATS: NonNullable<ReaderOptions['formats']> = [
  'EAN13',
  'EAN8',
  'UPCA',
  'Code128',
];

async function decodeImageDataWasm(
  imageData: ImageData,
  binarizer: Binarizer,
  tryDownscale: boolean,
  tryInvert = false,
  minLineCount = 2
): Promise<string[]> {
  const ok = await initWasmEngine();
  if (!ok) return [];
  const results = await readBarcodes(imageData, {
    formats: READ_FORMATS,
    tryHarder: true,
    tryRotate: true,
    tryInvert,
    tryDownscale,
    eanAddOnSymbol: 'Ignore',
    minLineCount,
    maxNumberOfSymbols: 3,
    binarizer,
  });
  return results.filter((r) => r.isValid && r.text).map((r) => r.text);
}

/* ------------------------------------------------------------------ */
/* Native BarcodeDetector (hardware accelerated where available)       */
/* ------------------------------------------------------------------ */

let nativeDetector: NativeBarcodeDetector | null | undefined;

export async function getNativeDetector(): Promise<NativeBarcodeDetector | null> {
  if (nativeDetector !== undefined) return nativeDetector;
  nativeDetector = null;
  const Ctor = (window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector;
  if (!Ctor) return nativeDetector;
  try {
    const supported = (await Ctor.getSupportedFormats?.()) ?? [];
    if (supported.includes('ean_13')) {
      nativeDetector = new Ctor({
        formats: ['ean_13', 'ean_8', 'upc_a', 'code_128'].filter(
          (f) => supported.length === 0 || supported.includes(f)
        ),
      });
    }
  } catch {
    nativeDetector = null;
  }
  return nativeDetector;
}

/* ------------------------------------------------------------------ */
/* Canvas helpers                                                      */
/* ------------------------------------------------------------------ */

let workCanvas: HTMLCanvasElement | null = null;

function getWorkCanvas(w: number, h: number): HTMLCanvasElement {
  if (!workCanvas) workCanvas = document.createElement('canvas');
  if (workCanvas.width !== w) workCanvas.width = w;
  if (workCanvas.height !== h) workCanvas.height = h;
  return workCanvas;
}

export interface SourceSize {
  width: number;
  height: number;
}

type DrawableSource = HTMLVideoElement | ImageBitmap | HTMLCanvasElement;

export function sourceSize(src: DrawableSource): SourceSize {
  if (src instanceof HTMLVideoElement) {
    return { width: src.videoWidth, height: src.videoHeight };
  }
  return { width: src.width, height: src.height };
}

/** Crop `region` out of `src` capped at `maxSide` for fast, crisp decoding. */
export function cropToCanvas(
  src: DrawableSource,
  region: Region,
  maxSide: number
): HTMLCanvasElement | null {
  const { width, height } = sourceSize(src);
  if (!width || !height) return null;

  const sx = Math.max(0, Math.round(region.x * width));
  const sy = Math.max(0, Math.round(region.y * height));
  const sw = Math.min(width - sx, Math.round(region.w * width));
  const sh = Math.min(height - sy, Math.round(region.h * height));
  if (sw < 16 || sh < 16) return null;

  const scale = Math.min(1, maxSide / Math.max(sw, sh));
  const dw = Math.max(16, Math.round(sw * scale));
  const dh = Math.max(16, Math.round(sh * scale));

  const canvas = getWorkCanvas(dw, dh);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'medium';
  ctx.drawImage(src, sx, sy, sw, sh, 0, 0, dw, dh);
  return canvas;
}

/**
 * Fast grayscale + percentile contrast stretch + light unsharp (3x3).
 * Helps with glossy book covers, low light, and slightly soft focus.
 */
export function enhanceInPlace(imageData: ImageData): ImageData {
  const { data, width, height } = imageData;
  const n = width * height;
  const gray = new Uint8ClampedArray(n);
  const hist = new Uint32Array(256);

  for (let i = 0, p = 0; i < n; i++, p += 4) {
    const g = (data[p] * 77 + data[p + 1] * 150 + data[p + 2] * 29) >> 8;
    gray[i] = g;
    hist[g]++;
  }

  const clip = Math.max(1, Math.floor(n * 0.02));
  let lo = 0;
  let acc = 0;
  while (lo < 255 && acc + hist[lo] < clip) acc += hist[lo++];
  let hi = 255;
  acc = 0;
  while (hi > 0 && acc + hist[hi] < clip) acc += hist[hi--];
  if (hi - lo < 24) {
    lo = Math.max(0, lo - 12);
    hi = Math.min(255, hi + 12);
  }
  const range = Math.max(1, hi - lo);

  const stretched = new Uint8ClampedArray(n);
  for (let i = 0; i < n; i++) {
    stretched[i] = ((gray[i] - lo) * 255) / range;
  }

  for (let y = 0; y < height; y++) {
    const row = y * width;
    const up = y > 0 ? row - width : row;
    const down = y < height - 1 ? row + width : row;
    for (let x = 0; x < width; x++) {
      const l = x > 0 ? x - 1 : x;
      const r = x < width - 1 ? x + 1 : x;
      const blur =
        (stretched[up + l] + stretched[up + x] + stretched[up + r] +
          stretched[row + l] + stretched[row + x] + stretched[row + r] +
          stretched[down + l] + stretched[down + x] + stretched[down + r]) / 9;
      const v = stretched[row + x] * 2 - blur;
      const p = (row + x) * 4;
      const c = v < 0 ? 0 : v > 255 ? 255 : v;
      data[p] = c;
      data[p + 1] = c;
      data[p + 2] = c;
      data[p + 3] = 255;
    }
  }
  return imageData;
}

/* ------------------------------------------------------------------ */
/* Public decode API                                                   */
/* ------------------------------------------------------------------ */

export interface DecodeOutcome {
  /** All barcode strings found (may contain non-ISBN codes). */
  texts: string[];
  engine: 'native' | 'wasm' | null;
  durationMs: number;
}

export async function decodeAttempt(
  src: DrawableSource,
  attempt: DecodeAttempt,
  useNative: boolean
): Promise<DecodeOutcome> {
  const t0 = performance.now();

  // Fast path: run hardware BarcodeDetector directly on the video/bitmap (zero canvas copy)
  if (useNative && attempt.nativeOnly) {
    const detector = await getNativeDetector();
    if (detector) {
      try {
        const found = await detector.detect(src);
        return {
          texts: found.map((f) => f.rawValue),
          engine: found.length > 0 ? 'native' : null,
          durationMs: Math.round(performance.now() - t0),
        };
      } catch {
        // fall through to WASM
      }
    }
  }

  const canvas = cropToCanvas(src, attempt.region, attempt.maxSide);
  if (!canvas) {
    return { texts: [], engine: null, durationMs: Math.round(performance.now() - t0) };
  }

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return { texts: [], engine: null, durationMs: Math.round(performance.now() - t0) };
  }
  let imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  if (attempt.enhance) imageData = enhanceInPlace(imageData);

  const texts = await decodeImageDataWasm(
    imageData,
    attempt.binarizer,
    attempt.tryDownscale,
    attempt.tryInvert ?? false,
    attempt.minLineCount ?? 2
  );
  return {
    texts,
    engine: texts.length > 0 ? 'wasm' : null,
    durationMs: Math.round(performance.now() - t0),
  };
}

const FULL: Region = { x: 0, y: 0, w: 1, h: 1 };
const CENTER_GENEROUS: Region = { x: 0.06, y: 0.16, w: 0.88, h: 0.68 };

/**
 * Fast, responsive live-camera attempt rotation (~15-45ms per frame on mobile).
 * Always checks the full frame first so barcode position / portrait aspect ratio
 * never causes misses, then alternates with high-detail center & enhanced passes.
 */
export const LIVE_ATTEMPTS: DecodeAttempt[] = [
  // 1. Ultra-fast native GPU check (falls through to WASM on Safari/iOS)
  { region: FULL, enhance: false, binarizer: 'LocalAverage', tryDownscale: true, minLineCount: 2, maxSide: 1280, nativeOnly: true },
  // 2. Full frame ZXing-C++ (handles barcode anywhere in viewfinder)
  { region: FULL, enhance: false, binarizer: 'LocalAverage', tryDownscale: true, minLineCount: 2, maxSide: 1280 },
  // 3. Center crop at higher effective pixel density (tiny barcodes)
  { region: CENTER_GENEROUS, enhance: false, binarizer: 'LocalAverage', tryDownscale: false, minLineCount: 1, maxSide: 1440 },
  // 4. Enhanced center crop (glossy covers / low light / soft focus)
  { region: CENTER_GENEROUS, enhance: true, binarizer: 'LocalAverage', tryDownscale: true, minLineCount: 1, maxSide: 1024 },
  // 5. Inverted / GlobalHistogram fallback (dark-background / reversed covers)
  { region: CENTER_GENEROUS, enhance: true, binarizer: 'GlobalHistogram', tryDownscale: false, tryInvert: true, minLineCount: 1, maxSide: 1024 },
];

function buildDeepPlan(): DecodeAttempt[] {
  const plan: DecodeAttempt[] = [];
  const regions: Region[] = [
    FULL,
    { x: 0.1, y: 0.1, w: 0.8, h: 0.8 },
    { x: 0.2, y: 0.2, w: 0.6, h: 0.6 },
    // Overlapping 2x2 tiles at high resolution (tiny barcode in a big photo)
    { x: 0, y: 0, w: 0.6, h: 0.6 },
    { x: 0.4, y: 0, w: 0.6, h: 0.6 },
    { x: 0, y: 0.4, w: 0.6, h: 0.6 },
    { x: 0.4, y: 0.4, w: 0.6, h: 0.6 },
    // Horizontal bands (book back covers: barcode usually near bottom or middle)
    { x: 0, y: 0.5, w: 1, h: 0.5 },
    { x: 0, y: 0.3, w: 1, h: 0.4 },
  ];
  for (const region of regions) {
    plan.push({ region, enhance: false, binarizer: 'LocalAverage', tryDownscale: true, minLineCount: 1, maxSide: 2800 });
    plan.push({ region, enhance: true, binarizer: 'LocalAverage', tryDownscale: true, minLineCount: 1, maxSide: 2400 });
    plan.push({ region, enhance: true, binarizer: 'GlobalHistogram', tryDownscale: false, tryInvert: true, minLineCount: 1, maxSide: 2400 });
  }
  return plan;
}

const DEEP_PLAN = buildDeepPlan();

const nextTick = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/**
 * Exhaustive still-image decode (photo upload, native camera capture,
 * ImageCapture hi-res stills). Stops at the first ISBN-valid hit.
 */
export async function decodeStillDeep(
  src: DrawableSource,
  isAcceptable: (text: string) => boolean
): Promise<string | null> {
  // Fast native check on full still image first
  const detector = await getNativeDetector();
  if (detector) {
    try {
      const found = await detector.detect(src);
      const hit = found.map((f) => f.rawValue).find(isAcceptable);
      if (hit) return hit;
    } catch {
      // continue to deep WASM plan
    }
  }

  for (const attempt of DEEP_PLAN) {
    const outcome = await decodeAttempt(src, attempt, false);
    const hit = outcome.texts.find(isAcceptable);
    if (hit) return hit;
    await nextTick();
  }
  return null;
}

export async function blobToBitmap(blob: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(blob, { imageOrientation: 'from-image' });
  } catch {
    return await createImageBitmap(blob);
  }
}
