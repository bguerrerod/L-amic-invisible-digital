export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{outcome: 'accepted' | 'dismissed'; platform: string}>;
}

declare global {
  interface Window {
    __cafemasterPrompt?: BeforeInstallPromptEvent | null;
    __cafemasterInstalled?: boolean;
  }
}

export interface PlatformInfo {
  isStandalone: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  isDesktop: boolean;
}

export function detectPlatform(): PlatformInfo {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      isStandalone: false,
      isIOS: false,
      isAndroid: false,
      isDesktop: true,
    };
  }

  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  const maxTouchPoints = navigator.maxTouchPoints || 0;

  // Detects iPhone, iPad, iPod, and iPadOS (which reports MacIntel + touch points)
  const isIOS =
    /iPhone|iPad|iPod/i.test(ua) || (platform === 'MacIntel' && maxTouchPoints > 1);

  const isAndroid = /Android/i.test(ua);
  const isDesktop = !isIOS && !isAndroid;

  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as unknown as {standalone?: boolean}).standalone === true ||
    window.__cafemasterInstalled === true;

  return {
    isStandalone,
    isIOS,
    isAndroid,
    isDesktop,
  };
}

export function getCapturedInstallPrompt(): BeforeInstallPromptEvent | null {
  if (typeof window === 'undefined') return null;
  return window.__cafemasterPrompt ?? null;
}

export function clearCapturedInstallPrompt(): void {
  if (typeof window !== 'undefined') {
    window.__cafemasterPrompt = null;
    const btn = document.getElementById('cafemaster-install-btn');
    if (btn) btn.style.display = 'none';
  }
}

export function markAppInstalled(): void {
  if (typeof window !== 'undefined') {
    window.__cafemasterPrompt = null;
    window.__cafemasterInstalled = true;
    const btn = document.getElementById('cafemaster-install-btn');
    if (btn) btn.style.display = 'none';
  }
}
