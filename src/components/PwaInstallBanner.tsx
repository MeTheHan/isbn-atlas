import React, { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import type { Language } from '../i18n/translations';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface PwaInstallBannerProps {
  lang: Language;
}

const DISMISS_KEY = 'isbn_atlas_pwa_banner_dismissed';

function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    nav.standalone === true
  );
}

function isIosSafari(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|OPiOS|EdgiOS/.test(ua);
  return isIos && isSafari;
}

export const PwaInstallBanner: React.FC<PwaInstallBannerProps> = ({ lang }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (isStandaloneMode() || dismissed) return;

    if (isIosSafari()) {
      setShowIosGuide(true);
      return;
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setDeferredPrompt(null);
      setShowIosGuide(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, [dismissed]);

  if (dismissed || (!deferredPrompt && !showIosGuide)) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore
    }
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  return (
    <div className="pwa-banner" role="region" aria-label="Install app">
      <div className="pwa-banner-content">
        {showIosGuide ? (
          <>
            <span className="pwa-banner-icon">
              <Share size={17} />
            </span>
            <p className="pwa-banner-text">
              {lang === 'tr' ? (
                <>
                  <strong>iPhone / iPad Uygulaması:</strong> Safari alt menüsünden{' '}
                  <strong>Paylaş</strong> simgesine dokunup{' '}
                  <strong>Ana Ekrana Ekle</strong> seçeneğini seçin.
                </>
              ) : (
                <>
                  <strong>Install on iPhone / iPad:</strong> Tap the Safari{' '}
                  <strong>Share</strong> button and choose{' '}
                  <strong>Add to Home Screen</strong>.
                </>
              )}
            </p>
          </>
        ) : (
          <>
            <span className="pwa-banner-icon">
              <Download size={17} />
            </span>
            <p className="pwa-banner-text">
              {lang === 'tr' ? (
                <>
                  <strong>ISBN Atlas Uygulamasını Yükle:</strong> Hızlı kamera taraması ve
                  çevrimdışı erişim için cihazına ekle.
                </>
              ) : (
                <>
                  <strong>Install ISBN Atlas:</strong> Add to your device for instant camera
                  scanning and offline access.
                </>
              )}
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleInstallClick}
            >
              {lang === 'tr' ? 'Yükle' : 'Install'}
            </button>
          </>
        )}
      </div>

      <button
        type="button"
        className="pwa-banner-close"
        onClick={handleDismiss}
        aria-label={lang === 'tr' ? 'Kapat' : 'Dismiss'}
      >
        <X size={16} />
      </button>
    </div>
  );
};
