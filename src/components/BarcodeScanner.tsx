import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  Aperture,
  Camera,
  CameraOff,
  CheckCircle2,
  Cpu,
  Flashlight,
  ImageUp,
  RefreshCw,
  Smartphone,
  Volume2,
  VolumeX,
  ZoomIn,
  AlertTriangle,
} from 'lucide-react';
import type { Translations } from '../i18n/translations';
import { cleanIsbn, isValidIsbn10, isValidIsbn13 } from '../utils/isbn';
import { playScanSuccessBeep, playScanWarnBeep } from '../utils/audio';
import {
  blobToBitmap,
  decodeAttempt,
  decodeStillDeep,
  getNativeDetector,
  initWasmEngine,
  LIVE_ATTEMPTS,
} from '../scanner/decoder';
import {
  focusAt,
  isImageCaptureSupported,
  openBestStream,
  setTorch,
  setZoom,
  takeHiResPhoto,
  tuneTrack,
  type CameraSetup,
} from '../scanner/camera';
import { measureQuality, type FrameQuality } from '../scanner/quality';

interface BarcodeScannerProps {
  t: Translations;
  onDetected: (isbn: string) => void;
  autoStart?: boolean;
}

type ScanFeedback =
  | { type: 'idle' }
  | { type: 'aiming' }
  | { type: 'locked'; code: string }
  | { type: 'non-isbn'; code: string }
  | { type: 'error'; message: string };

interface ScanStats {
  ms: number;
  frames: number;
  lastRaw: string;
}

const HINT_AFTER_SECONDS = 4;

/**
 * Extract a valid ISBN-13 or ISBN-10 from raw barcode text.
 * Handles Bookland EAN-13+2 / EAN-13+5 price add-on barcodes (15 or 18 digits)
 * by checking the leading 13 digits when starting with 978/979.
 */
function extractValidIsbn(text: string): string | null {
  const c = cleanIsbn(text);
  if (c.length === 13 && isValidIsbn13(c)) return c;
  if ((c.length === 15 || c.length === 18) && (c.startsWith('978') || c.startsWith('979'))) {
    const head13 = c.slice(0, 13);
    if (isValidIsbn13(head13)) return head13;
  }
  if (c.length === 10 && isValidIsbn10(c)) return c;
  return null;
}

export const BarcodeScanner: React.FC<BarcodeScannerProps> = ({
  t,
  onDetected,
  autoStart = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const captureInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const setupRef = useRef<CameraSetup | null>(null);
  const loopCancelRef = useRef<(() => void) | null>(null);
  const stoppingRef = useRef(false);
  const startedAtRef = useRef(0);
  const lastWarnRef = useRef<{ code: string; ts: number }>({ code: '', ts: 0 });
  const soundRef = useRef(true);
  const onDetectedRef = useRef(onDetected);

  const [isScanning, setIsScanning] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isHiresBusy, setIsHiresBusy] = useState(false);
  const [engineLabel, setEngineLabel] = useState('');
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [zoomRange, setZoomRange] = useState<{ min: number; max: number; step: number } | null>(null);
  const [zoomValue, setZoomValue] = useState(1);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showDebug, setShowDebug] = useState(false);
  const [stats, setStats] = useState<ScanStats>({ ms: 0, frames: 0, lastRaw: '' });
  const [feedback, setFeedback] = useState<ScanFeedback>({ type: 'idle' });
  const [resolution, setResolution] = useState('');
  const [quality, setQuality] = useState<FrameQuality | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [focusRing, setFocusRing] = useState<{ x: number; y: number; key: number } | null>(null);

  const hiresSupported = isImageCaptureSupported();

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    onDetectedRef.current = onDetected;
  }, [onDetected]);

  const stopScanner = useCallback(() => {
    stoppingRef.current = true;
    loopCancelRef.current?.();
    loopCancelRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    setupRef.current = null;
    setTorchOn(false);
    setTorchSupported(false);
    setZoomRange(null);
    setQuality(null);
    setElapsed(0);
    setIsScanning(false);
  }, []);

  /**
   * Lock immediately on the first mathematically valid ISBN-13 / ISBN-10 read.
   * EAN-13 has built-in guard patterns + parity encoding + Mod-10 checksum + 978/979 prefix,
   * so requiring multiple hits only slows down real-world mobile scanning.
   */
  const handleTexts = useCallback(
    (texts: string[]) => {
      if (texts.length === 0) return;

      const valid = texts.map(extractValidIsbn).find((v): v is string => v !== null);
      if (!valid) {
        const other = cleanIsbn(texts[0]);
        if (other.length >= 8) {
          const now = Date.now();
          const last = lastWarnRef.current;
          if (last.code !== other || now - last.ts > 2500) {
            lastWarnRef.current = { code: other, ts: now };
            setFeedback({ type: 'non-isbn', code: other });
            if (soundRef.current) playScanWarnBeep();
          }
        }
        return;
      }

      setFeedback({ type: 'locked', code: valid });
      if (soundRef.current) playScanSuccessBeep();
      if ('vibrate' in navigator) {
        try {
          navigator.vibrate([60, 40, 80]);
        } catch {
          // ignore
        }
      }
      stopScanner();
      onDetectedRef.current(valid);
    },
    [stopScanner]
  );

  const startDecodeLoop = useCallback(
    (video: HTMLVideoElement) => {
      let attemptIdx = 0;
      let frameCount = 0;
      let busy = false;
      let handle: number | null = null;
      let timer: number | null = null;
      let cancelled = false;

      const schedule = () => {
        if (cancelled) return;
        if ('requestVideoFrameCallback' in video) {
          handle = video.requestVideoFrameCallback(() => void step());
        } else {
          timer = window.setTimeout(() => void step(), 35);
        }
      };

      const step = async () => {
        if (cancelled || stoppingRef.current) return;
        if (!busy && video.readyState >= 2 && video.videoWidth > 0) {
          busy = true;
          try {
            const attempt = LIVE_ATTEMPTS[attemptIdx++ % LIVE_ATTEMPTS.length];
            const outcome = await decodeAttempt(video, attempt, true);
            frameCount++;
            if (frameCount % 3 === 0 || outcome.texts.length > 0) {
              setStats({
                ms: outcome.durationMs,
                frames: frameCount,
                lastRaw: outcome.texts[0] ?? '',
              });
            }
            if (!cancelled && !stoppingRef.current && outcome.texts.length > 0) {
              handleTexts(outcome.texts);
            }
          } catch {
            // skip frame
          } finally {
            busy = false;
          }
        }
        schedule();
      };

      schedule();
      loopCancelRef.current = () => {
        cancelled = true;
        if (handle !== null && 'cancelVideoFrameCallback' in video) {
          video.cancelVideoFrameCallback(handle);
        }
        if (timer !== null) window.clearTimeout(timer);
      };
    },
    [handleTexts]
  );

  const startScanner = useCallback(
    async (preferredDeviceId?: string) => {
      stopScanner();
      stoppingRef.current = false;
      setFeedback({ type: 'aiming' });
      setStats({ ms: 0, frames: 0, lastRaw: '' });

      if (!navigator.mediaDevices?.getUserMedia) {
        setFeedback({ type: 'error', message: t.scannerNoCamera });
        return;
      }

      const wasmReady = initWasmEngine();

      try {
        const stream = await openBestStream(preferredDeviceId || selectedDeviceId || undefined);
        if (stoppingRef.current) {
          stream.getTracks().forEach((tr) => tr.stop());
          return;
        }
        streamRef.current = stream;

        const track = stream.getVideoTracks()[0];
        // Start at native 1.0x optical zoom so close-up autofocus works reliably
        const setup = await tuneTrack(track, 1);
        setupRef.current = setup;
        setTorchSupported(setup.torchSupported);
        setZoomRange(setup.zoomRange);
        setZoomValue(setup.initialZoom);

        const settings = track.getSettings();
        if (settings.deviceId) setSelectedDeviceId(settings.deviceId);

        const allDevices = await navigator.mediaDevices.enumerateDevices();
        setDevices(allDevices.filter((d) => d.kind === 'videoinput'));

        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        video.setAttribute('playsinline', 'true');
        await video.play();

        const s = track.getSettings();
        setResolution(`${video.videoWidth || s.width}×${video.videoHeight || s.height}`);

        const [ok, native] = await Promise.all([wasmReady, getNativeDetector()]);
        if (!ok && !native) {
          stopScanner();
          setFeedback({ type: 'error', message: t.scannerEngineFail });
          return;
        }
        setEngineLabel(native ? t.engineNative : t.engineZxing);

        startedAtRef.current = Date.now();
        setIsScanning(true);
        startDecodeLoop(video);
      } catch (err) {
        stopScanner();
        const name = err instanceof DOMException ? err.name : '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setFeedback({ type: 'error', message: t.scannerPermissionDenied });
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setFeedback({ type: 'error', message: t.scannerNoCamera });
        } else {
          setFeedback({ type: 'error', message: t.scannerErrorGeneric });
        }
      }
    },
    [
      selectedDeviceId,
      startDecodeLoop,
      stopScanner,
      t.engineNative,
      t.engineZxing,
      t.scannerEngineFail,
      t.scannerErrorGeneric,
      t.scannerNoCamera,
      t.scannerPermissionDenied,
    ]
  );

  useEffect(() => {
    void initWasmEngine();
    if (autoStart) void startScanner();
    return () => stopScanner();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Focus / exposure probe + elapsed timer for contextual hints
  useEffect(() => {
    if (!isScanning) return;
    const id = window.setInterval(() => {
      const video = videoRef.current;
      if (video) setQuality(measureQuality(video));
      setElapsed(Math.round((Date.now() - startedAtRef.current) / 1000));
    }, 800);
    return () => window.clearInterval(id);
  }, [isScanning]);

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !torchSupported) return;
    const next = !torchOn;
    if (await setTorch(track, next)) setTorchOn(next);
  };

  const handleZoomChange = async (value: number) => {
    setZoomValue(value);
    const track = streamRef.current?.getVideoTracks()[0];
    if (track) await setZoom(track, value);
  };

  const handleSwitchCamera = () => {
    if (devices.length < 2) return;
    const idx = devices.findIndex((d) => d.deviceId === selectedDeviceId);
    const next = devices[(idx + 1) % devices.length];
    if (next) {
      setSelectedDeviceId(next.deviceId);
      if (isScanning) void startScanner(next.deviceId);
    }
  };

  const handleViewportTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const setup = setupRef.current;
    const track = streamRef.current?.getVideoTracks()[0];
    if (!isScanning || !setup || !track || !setup.focusSupported) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setFocusRing({ x: e.clientX - rect.left, y: e.clientY - rect.top, key: Date.now() });
    void focusAt(track, setup, Math.min(1, Math.max(0, x)), Math.min(1, Math.max(0, y)));
  };

  const decodeBlob = useCallback(
    async (blob: Blob) => {
      const bitmap = await blobToBitmap(blob);
      try {
        await initWasmEngine();
        const hit = await decodeStillDeep(bitmap, (text) => extractValidIsbn(text) !== null);
        if (hit) {
          handleTexts([hit]);
        } else {
          setFeedback({ type: 'error', message: t.scannerNoBarcodeInImage });
        }
      } finally {
        bitmap.close();
      }
    },
    [handleTexts, t.scannerNoBarcodeInImage]
  );

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsProcessingImage(true);
    setFeedback({ type: 'idle' });
    try {
      await decodeBlob(file);
    } catch {
      setFeedback({ type: 'error', message: t.scannerNoBarcodeInImage });
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleHiresCapture = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    setIsHiresBusy(true);
    try {
      const blob = await takeHiResPhoto(track);
      if (!blob) {
        setFeedback({ type: 'error', message: t.scannerNoBarcodeInImage });
        return;
      }
      await decodeBlob(blob);
    } catch {
      setFeedback({ type: 'error', message: t.scannerNoBarcodeInImage });
    } finally {
      setIsHiresBusy(false);
    }
  };

  let hint = t.scannerAimHint;
  if (isScanning && elapsed >= HINT_AFTER_SECONDS && quality) {
    if (quality.brightness < 55) hint = t.scannerHintDark;
    else if (quality.sharpness < 14) hint = t.scannerHintBlurry;
    else if (setupRef.current?.focusSupported) hint = t.scannerHintTapFocus;
  }

  const zoomPresets = zoomRange
    ? [1, 1.5, 2].filter((z) => z >= zoomRange.min && z <= zoomRange.max)
    : [];

  return (
    <section className="scanner-card" aria-label={t.scannerTitle}>
      <div className="scanner-header">
        <div>
          <h2 className="scanner-title">{t.scannerTitle}</h2>
          <p className="scanner-subtitle">{t.scannerSubtitle}</p>
        </div>
        {isScanning && (
          <div className="scanner-chips">
            <span className="engine-badge" title="Active decode engine">
              <Cpu size={14} />
              {engineLabel}
            </span>
            {resolution && (
              <span className="engine-badge neutral" title={t.resolutionLabel}>
                {resolution}
              </span>
            )}
          </div>
        )}
      </div>

      <div
        className={`scanner-viewport ${isScanning ? 'is-active' : ''}`}
        onClick={handleViewportTap}
      >
        <video ref={videoRef} className="scanner-video" muted playsInline autoPlay />

        {isScanning ? (
          <div className="scanner-hud" aria-hidden="true">
            <div className="hud-reticle">
              <span className="corner tl" />
              <span className="corner tr" />
              <span className="corner bl" />
              <span className="corner br" />
              <div className="laser-line" />
            </div>
            <div className="hud-status-pill">
              <span>{hint}</span>
            </div>
            {showDebug && (
              <div className="hud-debug-pill">
                {stats.ms}ms · #{stats.frames} · {resolution || '—'}
                {stats.lastRaw ? ` · ${stats.lastRaw}` : ''}
              </div>
            )}
            {focusRing && (
              <span
                key={focusRing.key}
                className="focus-ring"
                style={{ left: focusRing.x, top: focusRing.y }}
              />
            )}
          </div>
        ) : (
          <div className="scanner-placeholder">
            <div className="scanner-placeholder-icon">
              <Camera size={32} />
            </div>
            <p className="scanner-placeholder-text">{t.scannerIdleHint}</p>
          </div>
        )}
      </div>

      {feedback.type === 'locked' && (
        <div className="scanner-alert success" role="status">
          <CheckCircle2 size={18} />
          <span>
            {t.scannerLocked} <strong>{feedback.code}</strong>
          </span>
        </div>
      )}
      {feedback.type === 'non-isbn' && (
        <div className="scanner-alert warn" role="status">
          <AlertTriangle size={18} />
          <span>{t.scannerNonIsbn.replace('{code}', feedback.code)}</span>
        </div>
      )}
      {feedback.type === 'error' && (
        <div className="scanner-alert error" role="alert">
          <AlertTriangle size={18} />
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="scanner-controls">
        {!isScanning ? (
          <button type="button" className="btn btn-primary" onClick={() => void startScanner()}>
            <Camera size={18} />
            {t.startCamera}
          </button>
        ) : (
          <button type="button" className="btn btn-danger" onClick={stopScanner}>
            <CameraOff size={18} />
            {t.stopCamera}
          </button>
        )}

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => captureInputRef.current?.click()}
          disabled={isProcessingImage}
        >
          <Smartphone size={18} />
          {t.nativeCamera}
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => fileInputRef.current?.click()}
          disabled={isProcessingImage}
        >
          <ImageUp size={18} />
          {isProcessingImage ? t.uploadingImage : t.uploadImage}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageFile}
          className="sr-only"
          aria-label={t.uploadImage}
        />
        <input
          ref={captureInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleImageFile}
          className="sr-only"
          aria-label={t.nativeCamera}
        />

        {isScanning && hiresSupported && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => void handleHiresCapture()}
            disabled={isHiresBusy}
          >
            <Aperture size={17} />
            <span>{isHiresBusy ? t.hiresCapturing : t.hiresCapture}</span>
          </button>
        )}

        {isScanning && devices.length > 1 && (
          <button type="button" className="btn btn-ghost" onClick={handleSwitchCamera} title={t.switchCamera}>
            <RefreshCw size={17} />
            <span>{t.switchCamera}</span>
          </button>
        )}

        {isScanning && torchSupported && (
          <button
            type="button"
            className={`btn btn-ghost ${torchOn ? 'is-toggled' : ''}`}
            onClick={() => void toggleTorch()}
          >
            <Flashlight size={17} />
            <span>{torchOn ? t.torchOn : t.torchOff}</span>
          </button>
        )}

        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setSoundEnabled((v) => !v)}
          title={soundEnabled ? t.soundOn : t.soundOff}
        >
          {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
          <span>{soundEnabled ? t.soundOn : t.soundOff}</span>
        </button>

        {isScanning && (
          <button
            type="button"
            className={`btn btn-ghost ${showDebug ? 'is-toggled' : ''}`}
            onClick={() => setShowDebug((v) => !v)}
            title="Diagnostics"
          >
            <Activity size={17} />
            <span>HUD</span>
          </button>
        )}
      </div>

      {isScanning && (zoomRange || devices.length > 1 || quality) && (
        <div className="scanner-pro-bar">
          {zoomRange && (
            <div className="zoom-control">
              <label className="pro-label" htmlFor="zoom-range">
                <ZoomIn size={15} />
                {t.zoomLabel}: {zoomValue.toFixed(1)}x
              </label>
              <input
                id="zoom-range"
                type="range"
                min={zoomRange.min}
                max={zoomRange.max}
                step={zoomRange.step}
                value={zoomValue}
                onChange={(e) => void handleZoomChange(parseFloat(e.target.value))}
              />
              {zoomPresets.length > 1 && (
                <div className="zoom-presets">
                  {zoomPresets.map((z) => (
                    <button
                      key={z}
                      type="button"
                      className={`btn btn-ghost btn-sm ${Math.abs(zoomValue - z) < 0.15 ? 'is-toggled' : ''}`}
                      onClick={() => void handleZoomChange(z)}
                    >
                      {z}x
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {quality && (
            <div className="sharpness-meter" title={t.sharpnessLabel}>
              <span className="pro-label">{t.sharpnessLabel}</span>
              <span className="meter-track">
                <span
                  className="meter-fill"
                  style={{ width: `${Math.round(quality.sharpness)}%` }}
                />
              </span>
            </div>
          )}

          {devices.length > 1 && (
            <label className="device-select-wrap">
              <span className="pro-label">{t.cameraLabel}:</span>
              <select
                value={selectedDeviceId}
                onChange={(e) => {
                  setSelectedDeviceId(e.target.value);
                  void startScanner(e.target.value);
                }}
              >
                {devices.map((d, i) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label || `${t.cameraLabel} ${i + 1}`}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      )}
    </section>
  );
};
