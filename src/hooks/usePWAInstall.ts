import {useCallback, useEffect, useState} from 'react';
import {
  clearCapturedInstallPrompt,
  detectPlatform,
  getCapturedInstallPrompt,
  markAppInstalled,
  type BeforeInstallPromptEvent,
  type PlatformInfo,
} from '../pwa/installCore';

export type InstallOutcome = 'accepted' | 'dismissed' | 'unavailable';

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(() =>
    getCapturedInstallPrompt(),
  );
  const [platform, setPlatform] = useState<PlatformInfo>(() => detectPlatform());

  useEffect(() => {
    const syncPlatform = () => setPlatform(detectPlatform());
    const syncPrompt = () => setDeferredPrompt(getCapturedInstallPrompt());

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      window.__cafemasterPrompt = e as BeforeInstallPromptEvent;
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      markAppInstalled();
      setDeferredPrompt(null);
      syncPlatform();
    };

    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleMediaChange = () => syncPlatform();

    syncPlatform();
    syncPrompt();

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('cafemaster:prompt-ready', syncPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('cafemaster:app-installed', handleAppInstalled);
    mediaQuery.addEventListener('change', handleMediaChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('cafemaster:prompt-ready', syncPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('cafemaster:app-installed', handleAppInstalled);
      mediaQuery.removeEventListener('change', handleMediaChange);
    };
  }, []);

  const install = useCallback(async (): Promise<InstallOutcome> => {
    const promptEvent = deferredPrompt ?? getCapturedInstallPrompt();
    if (!promptEvent) return 'unavailable';

    await promptEvent.prompt();
    const {outcome} = await promptEvent.userChoice;
    clearCapturedInstallPrompt();
    setDeferredPrompt(null);

    if (outcome === 'accepted') {
      markAppInstalled();
      setPlatform(detectPlatform());
      return 'accepted';
    }

    return 'dismissed';
  }, [deferredPrompt]);

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled: platform.isStandalone,
    isIOS: platform.isIOS,
    isAndroid: platform.isAndroid,
    isDesktop: platform.isDesktop,
    install,
  };
}
