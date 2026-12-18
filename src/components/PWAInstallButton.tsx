import React, {useState} from 'react';
import {Download, LocateFixed, Share, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  onLocate: () => void;
  isLocating: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({onLocate, isLocating}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstallable && !isInstalled) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-[8px] bg-[#6c5ce7] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#7b6df0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span>Instalar app</span>
      </button>
    );
  }

  if (isIOS && !isInstalled) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-[8px] bg-[#6c5ce7] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#7b6df0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Share className="h-4 w-4" aria-hidden="true" />
          <span>Instalar en iOS</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/75 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-[8px] border border-[#333333] bg-[#161616] p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <h2 id="ios-install-title" className="text-lg font-semibold text-[#f5f5f5]">
                  Instalar CafeMaster en iOS
                </h2>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Cerrar instrucciones de instalación"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] text-[#a0a0a0] transition-colors hover:bg-[#2a2a2a] hover:text-[#f5f5f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#a0a0a0]">
                <li>
                  1. Pulsa el botón <strong className="font-medium text-[#f5f5f5]">Compartir</strong>{' '}
                  en la barra inferior de Safari.
                </li>
                <li>
                  2. Desplázate hacia abajo y selecciona{' '}
                  <strong className="font-medium text-[#f5f5f5]">Añadir a pantalla de inicio</strong>.
                </li>
                <li>
                  3. Pulsa <strong className="font-medium text-[#f5f5f5]">Añadir</strong> para usar
                  CafeMaster como app independiente.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full min-h-[44px] rounded-[8px] bg-[#6c5ce7] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#7b6df0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <button
      type="button"
      onClick={onLocate}
      disabled={isLocating}
      className="inline-flex min-h-[40px] items-center gap-2 rounded-[8px] bg-[#6c5ce7] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#7b6df0] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a] whitespace-nowrap shrink-0 cursor-pointer"
    >
      <LocateFixed className={`h-4 w-4 ${isLocating ? 'animate-spin' : ''}`} aria-hidden="true" />
      <span>{isLocating ? 'Ubicando...' : 'Mi ubicación'}</span>
    </button>
  );
};
