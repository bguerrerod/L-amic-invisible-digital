import React, {useEffect, useMemo, useState} from 'react';
import {Download, ExternalLink, LocateFixed, MoreVertical, Share, Smartphone, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {generateQRMatrix} from '../pwa/qrCode';

type GuideMode = 'android' | 'ios' | 'desktop' | null;

interface PWAInstallButtonProps {
  variant?: 'landing' | 'header';
  locale?: 'ca' | 'es';
  theme?: 'cosmos' | 'app';
  appHref?: string;
  onLocate?: () => void;
  isLocating?: boolean;
  className?: string;
}

const COPY = {
  ca: {
    download: 'Descarregar',
    openApp: "Obrir l'app",
    installApp: "Instal·lar l'app",
    installIOS: 'Instal·lar a iOS',
    close: 'Tancar',
    understood: 'Entesos',
    androidTitle: 'Instal·lar CafeMaster a Android',
    androidSteps: [
      'Obre el menú del navegador (icona ⋮ a la cantonada superior dreta).',
      "Toca «Instal·la l'aplicació» o «Afegeix a la pantalla d'inici».",
      'Confirma per tenir CafeMaster com a aplicació independent.',
    ],
    iosTitle: 'Instal·lar CafeMaster a iPhone i iPad',
    iosSteps: [
      'Assegura’t d’obrir aquesta pàgina amb Safari.',
      'Prem la icona Compartir a la barra del navegador.',
      "Desplaça't i tria «Afegir a la pantalla d'inici».",
    ],
    desktopTitle: 'Instal·lar CafeMaster al mòbil',
    desktopHint: "Escaneja'l amb el mòbil per instal·lar-la",
    desktopSub: "Obre la càmera del telèfon i apunta al codi per obrir l'app directament.",
  },
  es: {
    download: 'Descargar',
    openApp: 'Abrir app',
    installApp: 'Instalar app',
    installIOS: 'Instalar en iOS',
    close: 'Cerrar',
    understood: 'Entendido',
    androidTitle: 'Instalar CafeMaster en Android',
    androidSteps: [
      'Abre el menú del navegador (icono ⋮ en la esquina superior derecha).',
      'Pulsa «Instalar aplicación» o «Añadir a pantalla de inicio».',
      'Confirma para usar CafeMaster como app independiente.',
    ],
    iosTitle: 'Instalar CafeMaster en iPhone y iPad',
    iosSteps: [
      'Asegúrate de abrir esta página en Safari.',
      'Pulsa el botón Compartir en la barra del navegador.',
      'Desplázate hacia abajo y selecciona «Añadir a pantalla de inicio».',
    ],
    desktopTitle: 'Instalar CafeMaster en el móvil',
    desktopHint: 'Escanéalo con el móvil para instalarla',
    desktopSub: 'Apunta con la cámara del teléfono para abrir directamente la app.',
  },
} as const;

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
  locale = variant === 'landing' ? 'ca' : 'es',
  theme = variant === 'landing' ? 'cosmos' : 'app',
  appHref = '/app',
  onLocate,
  isLocating = false,
  className = '',
}) => {
  const {isInstallable, isInstalled, isIOS, isAndroid, install} = usePWAInstall();
  const [guideMode, setGuideMode] = useState<GuideMode>(null);

  const copy = COPY[locale];
  const isCosmos = theme === 'cosmos';

  const primaryBtnClass = isCosmos
    ? 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#6c5ce7] bg-[#6c5ce7] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(0,0,0,0.3)] transition-all duration-150 ease-out hover:scale-[1.01] hover:bg-[#5b4bd6] hover:border-[#7d6ff0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a] whitespace-nowrap shrink-0 cursor-pointer'
    : 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[8px] bg-[#6c5ce7] px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#5b4bd6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a] whitespace-nowrap shrink-0 cursor-pointer';

  const accentIconColor = isCosmos ? 'text-[#a29bfe]' : 'text-[#6c5ce7]';
  const focusRingClass = 'focus-visible:ring-[#6c5ce7]';

  useEffect(() => {
    if (!guideMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setGuideMode(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [guideMode]);

  const targetUrl = useMemo(() => {
    if (typeof window === 'undefined') return 'https://amic-invisible-joel.vercel.app/app';
    return new URL(appHref, window.location.origin).toString();
  }, [appHref]);

  const qrMatrix = useMemo(() => {
    if (guideMode !== 'desktop') return null;
    return generateQRMatrix(targetUrl);
  }, [guideMode, targetUrl]);

  const handleInstallAction = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'accepted') return;
      if (isAndroid) {
        setGuideMode('android');
        return;
      }
    }

    if (isIOS) {
      setGuideMode('ios');
    } else if (isAndroid) {
      setGuideMode('android');
    } else {
      setGuideMode('desktop');
    }
  };

  if (isInstalled) {
    if (variant === 'landing') {
      return (
        <a href={appHref} className={`${primaryBtnClass} ${className}`}>
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          <span>{copy.openApp}</span>
        </a>
      );
    }

    if (onLocate) {
      return (
        <button
          type="button"
          onClick={onLocate}
          disabled={isLocating}
          className={`${primaryBtnClass} disabled:opacity-60 ${className}`}
        >
          <LocateFixed className="h-4 w-4" aria-hidden="true" />
          <span>{isLocating ? 'Ubicando...' : 'Mi ubicación'}</span>
        </button>
      );
    }

    return null;
  }

  if (variant === 'header' && !isInstallable && !isIOS && !isAndroid && onLocate) {
    return (
      <button
        type="button"
        onClick={onLocate}
        disabled={isLocating}
        className={`${primaryBtnClass} disabled:opacity-60 ${className}`}
      >
        <LocateFixed className="h-4 w-4" aria-hidden="true" />
        <span>{isLocating ? 'Ubicando...' : 'Mi ubicación'}</span>
      </button>
    );
  }

  const buttonLabel =
    variant === 'landing' ? copy.download : isIOS ? copy.installIOS : copy.installApp;

  const ButtonIcon = isIOS && variant === 'header' ? Share : Download;

  return (
    <>
      <button
        type="button"
        onClick={handleInstallAction}
        className={`${primaryBtnClass} ${className}`}
      >
        <ButtonIcon className="h-4 w-4" aria-hidden="true" />
        <span>{buttonLabel}</span>
      </button>

      {guideMode && (
        <div
          className="fixed inset-0 z-[1200] flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4 animate-panel-fade"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setGuideMode(null)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl border border-[#2a2a2a] bg-[#161616] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                {guideMode === 'android' ? (
                  <MoreVertical className={`h-5 w-5 shrink-0 ${accentIconColor}`} aria-hidden="true" />
                ) : guideMode === 'ios' ? (
                  <Share className={`h-5 w-5 shrink-0 ${accentIconColor}`} aria-hidden="true" />
                ) : (
                  <Smartphone className={`h-5 w-5 shrink-0 ${accentIconColor}`} aria-hidden="true" />
                )}
                <h2
                  id="pwa-guide-title"
                  className="text-lg font-extrabold tracking-[-0.02em] text-[#f5f5f5]"
                >
                  {guideMode === 'android'
                    ? copy.androidTitle
                    : guideMode === 'ios'
                      ? copy.iosTitle
                      : copy.desktopTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setGuideMode(null)}
                aria-label={copy.close}
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#a0a0a0] transition-colors duration-150 hover:bg-[#242424] hover:text-[#f5f5f5] focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} cursor-pointer`}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {guideMode === 'desktop' && qrMatrix ? (
              <div className="mt-5 flex flex-col items-center text-center">
                <div className="rounded-2xl border border-[#2a2a2a] bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.3)]">
                  <svg
                    width={196}
                    height={196}
                    viewBox={`0 0 ${qrMatrix.size + 4} ${qrMatrix.size + 4}`}
                    role="img"
                    aria-label={copy.desktopHint}
                    className="block"
                  >
                    <rect
                      width={qrMatrix.size + 4}
                      height={qrMatrix.size + 4}
                      fill="#ffffff"
                    />
                    {qrMatrix.modules.map((row, r) =>
                      row.map((dark, c) =>
                        dark ? (
                          <rect
                            key={`${r}-${c}`}
                            x={c + 2}
                            y={r + 2}
                            width={1}
                            height={1}
                            fill="#0a0a0a"
                          />
                        ) : null,
                      ),
                    )}
                  </svg>
                </div>
                <p className="mt-4 text-sm font-semibold text-[#f5f5f5]">{copy.desktopHint}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#a0a0a0]">{copy.desktopSub}</p>
                <div className="mt-5 flex w-full flex-col sm:flex-row gap-2.5">
                  <a href={appHref} className={`${primaryBtnClass} flex-1`}>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    <span>{copy.openApp}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setGuideMode(null)}
                    className={`min-h-[44px] rounded-xl border border-[#2a2a2a] bg-transparent px-4 py-2 text-sm font-semibold text-[#f5f5f5] transition-colors duration-150 hover:bg-[#222222] focus-visible:outline-none focus-visible:ring-2 ${focusRingClass} cursor-pointer`}
                  >
                    {copy.close}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <ol className="mt-4 space-y-3 rounded-xl border border-[#2a2a2a] bg-[#0a0a0a] p-4 text-sm leading-[1.7] text-[#a0a0a0]">
                  {(guideMode === 'android' ? copy.androidSteps : copy.iosSteps).map(
                    (step, index) => (
                      <li key={step} className="flex gap-2.5">
                        <span className={`font-semibold tabular-nums ${accentIconColor}`}>
                          {index + 1}.
                        </span>
                        <span className="text-[#f5f5f5]">{step}</span>
                      </li>
                    ),
                  )}
                </ol>
                <button
                  type="button"
                  onClick={() => setGuideMode(null)}
                  className={`${primaryBtnClass} mt-5 w-full`}
                >
                  {copy.understood}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};
