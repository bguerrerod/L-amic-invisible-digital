import React, {useEffect} from 'react';
import {X} from 'lucide-react';
import {CafeMasterMark} from './CafeMasterMark';

interface ApiGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeSource: 'foursquare' | 'overpass';
}

export const ApiGuideModal: React.FC<ApiGuideModalProps> = ({
  isOpen,
  onClose,
  activeSource,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-guide-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-[8px] border border-[#333333] bg-[#161616] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <CafeMasterMark className="h-8 w-8 shrink-0" />
            <div>
              <h2 id="api-guide-title" className="text-lg font-semibold text-[#f5f5f5]">
                Fuente de datos y API de Foursquare
              </h2>
              <p className="mt-0.5 text-xs text-[#a0a0a0]">
                Fuente activa:{' '}
                <span className="font-medium text-[#f5f5f5]">
                  {activeSource === 'foursquare'
                    ? 'Foursquare Places API'
                    : 'OpenStreetMap Overpass API (modo alternativo)'}
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar guía"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] text-[#a0a0a0] transition-colors hover:bg-[#2a2a2a] hover:text-[#f5f5f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#a0a0a0]">
          <p>
            CafeMaster utiliza <strong className="font-medium text-[#f5f5f5]">Foursquare Places API v3</strong>{' '}
            para mostrar calificaciones, rango de precios y las 3 reseñas más votadas, y cambia
            automáticamente a <strong className="font-medium text-[#f5f5f5]">Overpass API (OpenStreetMap)</strong>{' '}
            si no hay clave configurada.
          </p>
          <ol className="space-y-2 rounded-[8px] border border-[#333333] bg-[#0a0a0a] p-4 text-xs">
            <li>
              1. Regístrate gratis (sin tarjeta de crédito) en{' '}
              <span className="font-medium text-[#f5f5f5]">foursquare.com/developers</span>.
            </li>
            <li>2. Crea un nuevo proyecto y genera tu API Key v3.</li>
            <li>
              3. Añade <code className="text-[#6c5ce7]">FOURSQUARE_API_KEY</code> en la
              configuración de entorno del servidor para activar los datos completos de Foursquare.
            </li>
          </ol>
          <p className="text-xs">
            En modo Overpass puedes guardar favoritos y escribir reseñas locales en{' '}
            <code className="text-[#f5f5f5]">localStorage</code>, disponibles incluso sin conexión.
          </p>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-[8px] bg-[#6c5ce7] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#7b6df0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
