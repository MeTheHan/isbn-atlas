export interface FrameQuality {
  /** Mean luminance 0..255 */
  brightness: number;
  /** Laplacian-variance based sharpness, normalised 0..100 (heuristic). */
  sharpness: number;
}

let probeCanvas: HTMLCanvasElement | null = null;

/**
 * Cheap focus / exposure probe on a small centre crop of the live video.
 * Sharpness is a heuristic (variance of a 3x3 Laplacian) used only for
 * user guidance, never to accept or reject a barcode.
 */
export function measureQuality(video: HTMLVideoElement): FrameQuality | null {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (!vw || !vh) return null;

  const cw = Math.round(vw * 0.6);
  const ch = Math.round(vh * 0.4);
  const sx = Math.round((vw - cw) / 2);
  const sy = Math.round((vh - ch) / 2);

  const outW = 240;
  const outH = Math.max(40, Math.round((outW * ch) / cw));

  if (!probeCanvas) probeCanvas = document.createElement('canvas');
  probeCanvas.width = outW;
  probeCanvas.height = outH;
  const ctx = probeCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(video, sx, sy, cw, ch, 0, 0, outW, outH);
  const { data } = ctx.getImageData(0, 0, outW, outH);

  const gray = new Float32Array(outW * outH);
  let sum = 0;
  for (let i = 0, p = 0; i < gray.length; i++, p += 4) {
    const g = data[p] * 0.299 + data[p + 1] * 0.587 + data[p + 2] * 0.114;
    gray[i] = g;
    sum += g;
  }
  const brightness = sum / gray.length;

  let lapSum = 0;
  let lapSq = 0;
  let count = 0;
  for (let y = 1; y < outH - 1; y++) {
    for (let x = 1; x < outW - 1; x++) {
      const i = y * outW + x;
      const lap =
        4 * gray[i] - gray[i - 1] - gray[i + 1] - gray[i - outW] - gray[i + outW];
      lapSum += lap;
      lapSq += lap * lap;
      count++;
    }
  }
  const mean = lapSum / count;
  const variance = lapSq / count - mean * mean;
  const sharpness = Math.max(0, Math.min(100, (variance / 900) * 100));

  return { brightness, sharpness };
}
