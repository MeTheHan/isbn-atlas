import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader, type IScannerControls } from '@zxing/browser';
import { BarcodeFormat, DecodeHintType } from '@zxing/library';
import {
  Camera,
  CameraOff,
  Flashlight,
  ImageUp,
  RefreshCw,
  Volume2,
  VolumeX,
  ZoomIn,
  Cpu,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import type { Translations } from '../i18n/translations';
import { cleanIsbn, isValidIsbn10, isValidIsbn13 } from '../utils/isbn';
import { playScanSuccessBeep, playScanWarnBeep } from '../utils/audio';

interface DetectedBarcode {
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

interface MediaTrackCapabilitiesExt extends MediaTrackCapabilities {
  torch?: boolean;
  zoom?: { min: number; max: number; step: number };
}

interface BarcodeScannerProps {
  t: Translations;
  onDetected: (isbn: string) => void;
  autoStart?: boolean;
}

type EngineType = 'native' | 'zxing';
type ScanFeedback =
  | { type: 'idle' }
  | { type: 'aiming' }
  | { type: 'locking'; code: string; progress: number }
  | { type: 'locked'; code: string }
  | { type: 'non-isbn'; code: string }
  | { type: 'error'; message: string };

function createZxingReader(): BrowserMultiFormatReader {
  const hints = new Map();
  hints.set(DecodeHintType.POSSIBLE_FORMATS, [
    BarcodeFormat.EAN_13,
    BarcodeFormat.EAN_8,
    BarcodeFormat.UPC_A,
    BarcodeFormat.CODE_128,
  ]);
  hints.set(DecodeHintType.TRY_HARDER, true);
  return new BrowserMultiFormatReader(hints, {
    delayBetweenScanAttempts: 120,
    delayBetweenScanSuccess: 500,
  });
}

export const BarcodeScanner: React.FC<BarcodeScannerProps> = ({
  t,
  onDetected,
  autoStart = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const zxingControlsRef = useRef<IScannerControls | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastCandidateRef = useRef<{ code: string; count: number; ts: number }>({
    code: '',
    count: 0,
    ts: 0,
  });
  const isStoppingRef = useRef(false);

  const [isScanning, setIsScanning] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [engine, setEngine] = useState<EngineType>('zxing');
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [zoomRange, setZoomRange] = useState<{ min: number; max: number; step: number } | null>(
    null
  );
  const [zoomValue, setZoomValue] = useState<number>(1);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [feedback, setFeedback] = useState<ScanFeedback>({ type: 'idle' });

  const stopScanner = useCallback(() => {
    isStoppingRef.current = true;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (zxingControlsRef.current) {
      try {
        zxingControlsRef.current.stop();
      } catch {
        // ignore
      }
      zxingControlsRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setTorchOn(false);
    setTorchSupported(false);
    setZoomRange(null);
    setIsScanning(false);
    lastCandidateRef.current = { code: '', count: 0, ts: 0 };
  }, []);

  const handleCandidateCode = useCallback(
    (rawValue: string, immediate = false) => {
      const cleaned = cleanIsbn(rawValue);
      if (!cleaned) return;

      const isIsbn =
        (cleaned.length === 13 && isValidIsbn13(cleaned)) ||
        (cleaned.length === 10 && isValidIsbn10(cleaned));

      if (!isIsbn) {
        if (cleaned.length >= 8) {
          setFeedback({ type: 'non-isbn', code: cleaned });
          if (soundEnabled) playScanWarnBeep();
        }
        return;
      }

      const now = Date.now();
      const prev = lastCandidateRef.current;

      // Multi-frame consensus: require 2 consistent reads within 1.8s (or 1 for image upload)
      const requiredHits = immediate ? 1 : 2;
      const nextCount = prev.code === cleaned && now - prev.ts < 1800 ? prev.count + 1 : 1;
      lastCandidateRef.current = { code: cleaned, count: nextCount, ts: now };

      if (nextCount < requiredHits) {
        setFeedback({
          type: 'locking',
          code: cleaned,
          progress: Math.round((nextCount / requiredHits) * 100),
        });
        return;
      }

      // Locked!
      setFeedback({ type: 'locked', code: cleaned });
      if (soundEnabled) playScanSuccessBeep();
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate([60, 40, 80]);
        } catch {
          // ignore
        }
      }

      stopScanner();
      onDetected(cleaned);
    },
    [onDetected, soundEnabled, stopScanner]
  );

  const inspectTrackCapabilities = useCallback((track: MediaStreamTrack) => {
    try {
      const caps = track.getCapabilities?.() as MediaTrackCapabilitiesExt | undefined;
      if (!caps) return;

      if (caps.torch) {
        setTorchSupported(true);
      }
      if (caps.zoom && caps.zoom.max > caps.zoom.min) {
        setZoomRange({
          min: caps.zoom.min,
          max: Math.min(caps.zoom.max, 5),
          step: caps.zoom.step || 0.1,
        });
        setZoomValue(caps.zoom.min);
      }
    } catch {
      // capabilities not supported on this browser
    }
  }, []);

  const startScanner = useCallback(
    async (preferredDeviceId?: string) => {
      stopScanner();
      isStoppingRef.current = false;
      setFeedback({ type: 'aiming' });

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setFeedback({ type: 'error', message: t.scannerNoCamera });
        return;
      }

      const targetDeviceId = preferredDeviceId ?? selectedDeviceId;

      const videoConstraints: MediaTrackConstraints = targetDeviceId
        ? {
            deviceId: { exact: targetDeviceId },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          }
        : {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          };

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false,
        });

        if (isStoppingRef.current) {
          stream.getTracks().forEach((tr) => tr.stop());
          return;
        }

        streamRef.current = stream;

        // Enumerate cameras once permission is granted
        const allDevices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = allDevices.filter((d) => d.kind === 'videoinput');
        setDevices(videoDevices);

        const activeTrack = stream.getVideoTracks()[0];
        if (activeTrack) {
          const settings = activeTrack.getSettings();
          if (settings.deviceId) {
            setSelectedDeviceId(settings.deviceId);
          }
          inspectTrackCapabilities(activeTrack);
        }

        const videoEl = videoRef.current;
        if (!videoEl) return;

        videoEl.srcObject = stream;
        videoEl.setAttribute('playsinline', 'true');
        await videoEl.play();
        setIsScanning(true);

        // Check for hardware-accelerated native BarcodeDetector API
        const BarcodeDetectorAPI = (
          window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }
        ).BarcodeDetector;

        let useNative = false;
        if (BarcodeDetectorAPI) {
          try {
            const supported = (await BarcodeDetectorAPI.getSupportedFormats?.()) ?? [];
            if (supported.includes('ean_13')) {
              useNative = true;
            }
          } catch {
            useNative = false;
          }
        }

        if (useNative && BarcodeDetectorAPI) {
          setEngine('native');
          const detector = new BarcodeDetectorAPI({
            formats: ['ean_13', 'ean_8', 'upc_a', 'code_128'],
          });

          let lastTick = 0;
          const scanLoop = async (timestamp: number) => {
            if (isStoppingRef.current || !videoRef.current) return;
            if (timestamp - lastTick >= 110 && videoRef.current.readyState >= 2) {
              lastTick = timestamp;
              try {
                const barcodes = await detector.detect(videoRef.current);
                if (barcodes.length > 0 && !isStoppingRef.current) {
                  handleCandidateCode(barcodes[0].rawValue);
                }
              } catch {
                // frame decode skipped
              }
            }
            if (!isStoppingRef.current) {
              rafRef.current = requestAnimationFrame(scanLoop);
            }
          };

          rafRef.current = requestAnimationFrame(scanLoop);
        } else {
          setEngine('zxing');
          const reader = createZxingReader();
          const controls = await reader.decodeFromStream(stream, videoEl, (result) => {
            if (result && !isStoppingRef.current) {
              handleCandidateCode(result.getText());
            }
          });
          zxingControlsRef.current = controls;
        }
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
      handleCandidateCode,
      inspectTrackCapabilities,
      selectedDeviceId,
      stopScanner,
      t.scannerErrorGeneric,
      t.scannerNoCamera,
      t.scannerPermissionDenied,
    ]
  );

  useEffect(() => {
    if (autoStart) {
      startScanner();
    }
    return () => {
      stopScanner();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !torchSupported) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setTorchOn(next);
    } catch {
      // ignore if unsupported
    }
  };

  const handleZoomChange = async (nextZoom: number) => {
    setZoomValue(nextZoom);
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !zoomRange) return;
    try {
      await track.applyConstraints({
        advanced: [{ zoom: nextZoom } as MediaTrackConstraintSet],
      });
    } catch {
      // ignore
    }
  };

  const handleSwitchCamera = () => {
    if (devices.length < 2) return;
    const idx = devices.findIndex((d) => d.deviceId === selectedDeviceId);
    const nextDevice = devices[(idx + 1) % devices.length];
    if (nextDevice) {
      setSelectedDeviceId(nextDevice.deviceId);
      if (isScanning) {
        startScanner(nextDevice.deviceId);
      }
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsProcessingImage(true);
    setFeedback({ type: 'idle' });

    const objectUrl = URL.createObjectURL(file);
    try {
      let decoded: string | null = null;

      // Try native BarcodeDetector first if available
      const BarcodeDetectorAPI = (
        window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }
      ).BarcodeDetector;

      if (BarcodeDetectorAPI) {
        try {
          const bitmap = await createImageBitmap(file);
          const detector = new BarcodeDetectorAPI({
            formats: ['ean_13', 'ean_8', 'upc_a', 'code_128'],
          });
          const results = await detector.detect(bitmap);
          bitmap.close();
          if (results.length > 0) {
            decoded = results[0].rawValue;
          }
        } catch {
          // fallback to ZXing
        }
      }

      if (!decoded) {
        const reader = createZxingReader();
        const result = await reader.decodeFromImageUrl(objectUrl);
        decoded = result.getText();
      }

      if (decoded) {
        handleCandidateCode(decoded, true);
      } else {
        setFeedback({ type: 'error', message: t.scannerNoBarcodeInImage });
      }
    } catch {
      setFeedback({ type: 'error', message: t.scannerNoBarcodeInImage });
    } finally {
      URL.revokeObjectURL(objectUrl);
      setIsProcessingImage(false);
    }
  };

  return (
    <section className="scanner-card" aria-label={t.scannerTitle}>
      <div className="scanner-header">
        <div>
          <h2 className="scanner-title">{t.scannerTitle}</h2>
          <p className="scanner-subtitle">{t.scannerSubtitle}</p>
        </div>
        {isScanning && (
          <span className="engine-badge" title="Active Decode Engine">
            <Cpu size={14} />
            {engine === 'native' ? t.engineNative : t.engineZxing}
          </span>
        )}
      </div>

      <div className={`scanner-viewport ${isScanning ? 'is-active' : ''}`}>
        <video
          ref={videoRef}
          className="scanner-video"
          muted
          playsInline
          autoPlay
        />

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
              {feedback.type === 'locking' ? (
                <span>
                  {t.scannerLocking} ({feedback.progress}%)
                </span>
              ) : (
                <span>{t.scannerAimHint}</span>
              )}
            </div>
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

      {/* Feedback Banner */}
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

      {/* Primary Controls */}
      <div className="scanner-controls">
        {!isScanning ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => startScanner()}
          >
            <Camera size={18} />
            {t.startCamera}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-danger"
            onClick={stopScanner}
          >
            <CameraOff size={18} />
            {t.stopCamera}
          </button>
        )}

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
          onChange={handleImageUpload}
          className="sr-only"
          aria-label={t.uploadImage}
        />

        {isScanning && devices.length > 1 && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleSwitchCamera}
            title={t.switchCamera}
          >
            <RefreshCw size={17} />
            <span>{t.switchCamera}</span>
          </button>
        )}

        {isScanning && torchSupported && (
          <button
            type="button"
            className={`btn btn-ghost ${torchOn ? 'is-toggled' : ''}`}
            onClick={toggleTorch}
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
      </div>

      {/* Zoom & Camera Selector Row */}
      {isScanning && (zoomRange || devices.length > 1) && (
        <div className="scanner-pro-bar">
          {zoomRange && (
            <label className="zoom-control">
              <span className="pro-label">
                <ZoomIn size={15} />
                {t.zoomLabel}: {zoomValue.toFixed(1)}x
              </span>
              <input
                type="range"
                min={zoomRange.min}
                max={zoomRange.max}
                step={zoomRange.step}
                value={zoomValue}
                onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
              />
            </label>
          )}

          {devices.length > 1 && (
            <label className="device-select-wrap">
              <span className="pro-label">{t.cameraLabel}:</span>
              <select
                value={selectedDeviceId}
                onChange={(e) => {
                  setSelectedDeviceId(e.target.value);
                  startScanner(e.target.value);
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
