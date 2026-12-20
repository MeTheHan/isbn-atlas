export interface TrackCaps {
  torch?: boolean;
  zoom?: { min: number; max: number; step: number };
  focusMode?: string[];
  focusDistance?: { min: number; max: number; step: number };
  exposureMode?: string[];
  whiteBalanceMode?: string[];
  pointsOfInterest?: unknown;
}

export interface CameraSetup {
  caps: TrackCaps;
  zoomRange: { min: number; max: number; step: number } | null;
  initialZoom: number;
  torchSupported: boolean;
  focusSupported: boolean;
  singleShotFocus: boolean;
}

const FACING_DEFAULT = { facingMode: { ideal: 'environment' } } as const;

/**
 * Open the rear camera at crisp 1080p @ 30fps (falling back to 720p).
 * 1080p is the sweet spot for live barcode scanning: sharp enough for tiny
 * book barcodes while keeping mobile autofocus responsive and frame decode fast.
 */
export async function openBestStream(deviceId?: string): Promise<MediaStream> {
  const facing: MediaTrackConstraints = deviceId
    ? { deviceId: { exact: deviceId } }
    : { ...FACING_DEFAULT };

  const tiers: MediaTrackConstraints[] = [
    { width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } },
    { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } },
    {},
  ];

  let lastError: unknown = null;
  for (const tier of tiers) {
    try {
      return await navigator.mediaDevices.getUserMedia({
        video: { ...facing, ...tier },
        audio: false,
      });
    } catch (err) {
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'NotFoundError') {
        throw err;
      }
      lastError = err;
    }
  }
  throw lastError ?? new Error('camera_unavailable');
}

async function applyOne(track: MediaStreamTrack, constraint: Record<string, unknown>): Promise<boolean> {
  try {
    await track.applyConstraints({ advanced: [constraint as MediaTrackConstraintSet] });
    return true;
  } catch {
    return false;
  }
}

/**
 * Best-effort camera tuning. Starts at native 1x optical zoom so close-up
 * autofocus works reliably; users can tap 1.5x/2x or drag the zoom slider.
 */
export async function tuneTrack(track: MediaStreamTrack, defaultZoom = 1): Promise<CameraSetup> {
  let caps: TrackCaps = {};
  try {
    caps = (track.getCapabilities?.() ?? {}) as unknown as TrackCaps;
  } catch {
    caps = {};
  }

  const hasMode = (list: string[] | undefined, mode: string) => Array.isArray(list) && list.includes(mode);

  if (hasMode(caps.focusMode, 'continuous')) await applyOne(track, { focusMode: 'continuous' });
  if (hasMode(caps.exposureMode, 'continuous')) await applyOne(track, { exposureMode: 'continuous' });
  if (hasMode(caps.whiteBalanceMode, 'continuous')) await applyOne(track, { whiteBalanceMode: 'continuous' });

  let zoomRange: CameraSetup['zoomRange'] = null;
  let initialZoom = 1;
  if (caps.zoom && caps.zoom.max > caps.zoom.min) {
    zoomRange = {
      min: caps.zoom.min,
      max: Math.min(caps.zoom.max, 5),
      step: caps.zoom.step || 0.1,
    };
    initialZoom = Math.min(zoomRange.max, Math.max(zoomRange.min, defaultZoom));
    if (defaultZoom !== zoomRange.min) {
      const ok = await applyOne(track, { zoom: initialZoom });
      if (!ok) initialZoom = zoomRange.min;
    }
  }

  return {
    caps,
    zoomRange,
    initialZoom,
    torchSupported: Boolean(caps.torch),
    focusSupported: Array.isArray(caps.focusMode) && caps.focusMode.length > 0,
    singleShotFocus: hasMode(caps.focusMode, 'single-shot'),
  };
}

export async function setZoom(track: MediaStreamTrack, value: number): Promise<boolean> {
  return applyOne(track, { zoom: value });
}

export async function setTorch(track: MediaStreamTrack, on: boolean): Promise<boolean> {
  return applyOne(track, { torch: on });
}

/** Tap-to-focus: re-trigger AF at a normalised point, then return to continuous. */
export async function focusAt(
  track: MediaStreamTrack,
  setup: CameraSetup,
  x: number,
  y: number
): Promise<void> {
  if (!setup.focusSupported) return;
  const mode = setup.singleShotFocus ? 'single-shot' : 'continuous';
  const withPoi = await applyOne(track, {
    focusMode: mode,
    pointsOfInterest: [{ x, y }],
  });
  if (!withPoi) {
    await applyOne(track, { focusMode: mode });
  }
  if (mode === 'single-shot') {
    window.setTimeout(() => {
      void applyOne(track, { focusMode: 'continuous' });
    }, 1600);
  }
}

interface ImageCaptureLike {
  takePhoto(settings?: Record<string, unknown>): Promise<Blob>;
  getPhotoCapabilities?: () => Promise<{
    imageWidth?: { min: number; max: number; step: number };
    imageHeight?: { min: number; max: number; step: number };
  }>;
}

export function isImageCaptureSupported(): boolean {
  return typeof window !== 'undefined' && 'ImageCapture' in window;
}

/** Full-sensor still (Android Chrome): much sharper than a video frame. */
export async function takeHiResPhoto(track: MediaStreamTrack): Promise<Blob | null> {
  const Ctor = (window as unknown as { ImageCapture?: new (t: MediaStreamTrack) => ImageCaptureLike })
    .ImageCapture;
  if (!Ctor) return null;
  try {
    const capture = new Ctor(track);
    let settings: Record<string, unknown> | undefined;
    try {
      const pc = await capture.getPhotoCapabilities?.();
      if (pc?.imageWidth && pc?.imageHeight) {
        settings = { imageWidth: pc.imageWidth.max, imageHeight: pc.imageHeight.max };
      }
    } catch {
      settings = undefined;
    }
    return await capture.takePhoto(settings);
  } catch {
    return null;
  }
}
