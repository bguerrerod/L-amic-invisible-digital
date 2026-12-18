import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {MapPinOff, RefreshCw, WifiOff} from 'lucide-react';
import {ApiGuideModal} from './components/ApiGuideModal';
import {CafeCard} from './components/CafeCard';
import {CafeMap} from './components/CafeMap';
import {CafeMasterMark} from './components/CafeMasterMark';
import {PWAInstallButton} from './components/PWAInstallButton';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {
  addLocalReview,
  fetchNearbyCafes,
  loadAllLocalReviews,
  loadCachedCafes,
  loadFavorites,
  loadLastLocation,
  mergeCafeWithLocalReviews,
  saveFavorites,
  type LocalReviewRecord,
} from './services/cafeService';
import type {Cafe, UserCoordinates} from './types/cafe';

type ActiveTab = 'all' | 'favorites' | 'specialty';

const PRESET_CITIES: Array<{label: string; coords: UserCoordinates}> = [
  {label: 'Barcelona', coords: {lat: 41.387, lng: 2.17}},
  {label: 'Madrid', coords: {lat: 40.4168, lng: -3.7038}},
  {label: 'Ciudad de México', coords: {lat: 19.4326, lng: -99.1332}},
];

export default function App() {
  const isOnline = useOnlineStatus();

  const [userCoords, setUserCoords] = useState<UserCoordinates | null>(() => loadLastLocation());
  const [geoStatus, setGeoStatus] = useState<'idle' | 'locating' | 'ready' | 'error'>('idle');
  const [geoError, setGeoError] = useState<string | null>(null);

  const [radius, setRadius] = useState<number>(500);
  const [rawCafes, setRawCafes] = useState<Cafe[]>(() => loadCachedCafes()?.cafes ?? []);
  const [dataSource, setDataSource] = useState<'foursquare' | 'overpass'>(
    () => loadCachedCafes()?.source ?? 'overpass',
  );
  const [fromOfflineCache, setFromOfflineCache] = useState<boolean>(false);
  const [isLoadingCafes, setIsLoadingCafes] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('all');
  const [selectedCafeId, setSelectedCafeId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Cafe[]>(() => loadFavorites());
  const [localReviewsMap, setLocalReviewsMap] = useState<Record<string, LocalReviewRecord[]>>(() =>
    loadAllLocalReviews(),
  );
  const [showApiGuide, setShowApiGuide] = useState<boolean>(false);

  const requestUserLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setGeoStatus('error');
      setGeoError('Tu navegador no admite geolocalización.');
      setUserCoords((prev) => prev ?? PRESET_CITIES[0].coords);
      return;
    }

    setGeoStatus('locating');
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextCoords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setUserCoords(nextCoords);
        setGeoStatus('ready');
        setGeoError(null);
      },
      (err) => {
        setGeoStatus('error');
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError('Permiso de ubicación denegado. Puedes reintentar o elegir una ciudad.');
        } else {
          setGeoError('No pudimos obtener tu ubicación precisa. Mostrando zona de referencia.');
        }
        setUserCoords((prev) => prev ?? PRESET_CITIES[0].coords);
      },
      {
        enableHighAccuracy: true,
        timeout: 7000,
        maximumAge: 60000,
      },
    );
  }, []);

  useEffect(() => {
    requestUserLocation();
  }, [requestUserLocation]);

  useEffect(() => {
    if (!userCoords) return;

    let cancelled = false;
    setIsLoadingCafes(true);
    setFetchError(null);

    fetchNearbyCafes(userCoords, radius, isOnline)
      .then((result) => {
        if (cancelled) return;
        setRawCafes(result.cafes);
        setDataSource(result.source);
        setFromOfflineCache(result.fromOfflineCache);
        if (result.cafes.length > 0 && !selectedCafeId) {
          setSelectedCafeId(result.cafes[0].id);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setFetchError('No se pudieron cargar las cafeterías cercanas.');
      })
      .finally(() => {
        if (!cancelled) setIsLoadingCafes(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userCoords, radius, isOnline]);

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);

  const enrichedCafes = useMemo(() => {
    const baseList = activeTab === 'favorites' ? favorites : rawCafes;
    const merged = baseList.map((cafe) => mergeCafeWithLocalReviews(cafe, localReviewsMap));
    if (activeTab === 'specialty') {
      return merged.filter((cafe) => cafe.isSpecialty);
    }
    return merged;
  }, [activeTab, favorites, rawCafes, localReviewsMap]);

  const handleToggleFavorite = useCallback((cafe: Cafe) => {
    setFavorites((prev) => {
      const exists = prev.some((item) => item.id === cafe.id);
      const updated = exists ? prev.filter((item) => item.id !== cafe.id) : [cafe, ...prev];
      saveFavorites(updated);
      return updated;
    });
  }, []);

  const handleAddReview = useCallback(
    (cafeId: string, text: string, author: string, rating: number) => {
      const updated = addLocalReview(cafeId, text, author, rating);
      setLocalReviewsMap(updated);
    },
    [],
  );

  const handleSelectCafe = useCallback((cafeId: string) => {
    setSelectedCafeId(cafeId);
    const el = document.getElementById(`cafe-card-${cafeId}`);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'nearest'});
    }
  }, []);

  const showOfflineNotice = !isOnline || fromOfflineCache;

  return (
    <div className="flex min-h-dvh flex-col bg-[#0a0a0a] text-[#f5f5f5] lg:h-dvh lg:overflow-hidden">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-[500] shrink-0 border-b border-[#333333] bg-[#0a0a0a]/95 backdrop-blur-md pt-[env(safe-area-inset-top)]">
        <div className="flex h-14 items-center justify-between gap-4 px-4 lg:gap-8 lg:px-6">
          {/* Zone 1: Brand Wordmark + Isotype */}
          <a
            href="/app"
            className="inline-flex items-center gap-2 text-lg font-semibold tracking-tight text-[#f5f5f5] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] rounded-[4px]"
          >
            <CafeMasterMark className="h-7 w-7 shrink-0" />
            <span>CafeMaster</span>
          </a>

          {/* Zone 2: Clean Text Navigation */}
          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium"
            aria-label="Navegación principal"
          >
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`min-h-[40px] border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] ${
                activeTab === 'all'
                  ? 'border-[#6c5ce7] text-[#f5f5f5]'
                  : 'border-transparent text-[#a0a0a0] hover:text-[#f5f5f5]'
              }`}
            >
              Explorar
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('specialty')}
              className={`min-h-[40px] border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] ${
                activeTab === 'specialty'
                  ? 'border-[#6c5ce7] text-[#f5f5f5]'
                  : 'border-transparent text-[#a0a0a0] hover:text-[#f5f5f5]'
              }`}
            >
              Especialidad
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('favorites')}
              className={`min-h-[40px] border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] ${
                activeTab === 'favorites'
                  ? 'border-[#6c5ce7] text-[#f5f5f5]'
                  : 'border-transparent text-[#a0a0a0] hover:text-[#f5f5f5]'
              }`}
            >
              Favoritos ({favorites.length})
            </button>
            <button
              type="button"
              onClick={() => setShowApiGuide(true)}
              className="min-h-[40px] border-b-2 border-transparent text-[#a0a0a0] transition-colors hover:text-[#f5f5f5] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7]"
            >
              Guía API
            </button>
          </nav>

          {/* Zone 3: Primary Action */}
          <div className="flex items-center shrink-0">
            <PWAInstallButton
              variant="header"
              locale="es"
              appHref="/app"
              onLocate={requestUserLocation}
              isLocating={geoStatus === 'locating'}
            />
          </div>
        </div>
      </header>

      {/* Main Split Workspace: Mobile (map 70% top + full-width list) / Desktop (map 60% left + list max-w 600px right) */}
      <main className="flex flex-1 flex-col lg:min-h-0 lg:flex-row">
        {/* Map Column */}
        <section
          className="relative h-[70dvh] w-full shrink-0 border-b border-[#333333] lg:h-full lg:w-[60%] lg:flex-1 lg:border-b-0 lg:border-r"
          aria-label="Mapa de cafeterías"
        >
          {userCoords ? (
            <CafeMap
              userCoords={userCoords}
              cafes={enrichedCafes}
              selectedCafeId={selectedCafeId}
              radius={radius}
              onRadiusChange={setRadius}
              onSelectCafe={handleSelectCafe}
              onRecenter={requestUserLocation}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#0a0a0a] p-6 text-center">
              <CafeMasterMark className="h-12 w-12" />
              <p className="text-sm font-medium text-[#f5f5f5]">
                Obteniendo tu ubicación actual...
              </p>
              <p className="max-w-xs text-xs text-[#a0a0a0]">
                Concede permiso de ubicación para centrar el mapa y descubrir cafeterías cercanas.
              </p>
            </div>
          )}
        </section>

        {/* Coffee Shops List Column */}
        <section
          className="w-full bg-[#0a0a0a] lg:h-full lg:w-[40%] lg:max-w-[600px] lg:overflow-y-auto"
          aria-label="Lista de cafeterías recomendadas"
        >
          <div className="space-y-4 p-4 lg:p-6">
            {/* Offline Banner */}
            {showOfflineNotice && (
              <div
                role="status"
                className="flex items-center gap-2.5 rounded-[8px] border border-[#6c5ce7] bg-[#161616] px-3.5 py-2.5 text-xs font-medium text-[#f5f5f5]"
              >
                <WifiOff className="h-4 w-4 shrink-0 text-[#6c5ce7]" aria-hidden="true" />
                <span>Sin conexión. Mostrando datos guardados</span>
              </div>
            )}

            {/* Geolocation Error / City Fallback Notice */}
            {geoStatus === 'error' && geoError && (
              <div className="rounded-[8px] border border-[#333333] bg-[#161616] p-3.5 text-xs text-[#a0a0a0]">
                <div className="flex items-start gap-2.5">
                  <MapPinOff className="mt-0.5 h-4 w-4 shrink-0 text-[#6c5ce7]" aria-hidden="true" />
                  <div className="flex-1">
                    <p className="text-[#f5f5f5]">{geoError}</p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={requestUserLocation}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] bg-[#6c5ce7] px-3 py-1 text-xs font-medium text-white hover:bg-[#7b6df0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] cursor-pointer"
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reintentar</span>
                      </button>
                      {PRESET_CITIES.map((city) => (
                        <button
                          key={city.label}
                          type="button"
                          onClick={() => {
                            setUserCoords(city.coords);
                            setGeoError(null);
                          }}
                          className="min-h-[36px] rounded-[6px] border border-[#333333] bg-[#0a0a0a] px-2.5 py-1 text-xs text-[#f5f5f5] hover:bg-[#2a2a2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] cursor-pointer"
                        >
                          {city.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Mobile Segmented Filter Bar */}
            <div
              className="flex items-center gap-1 rounded-[8px] border border-[#333333] bg-[#161616] p-1 md:hidden"
              role="tablist"
              aria-label="Filtrar cafeterías"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'all'}
                onClick={() => setActiveTab('all')}
                className={`min-h-[40px] flex-1 rounded-[6px] px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'all' ? 'bg-[#6c5ce7] text-white' : 'text-[#a0a0a0]'
                }`}
              >
                Explorar
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'specialty'}
                onClick={() => setActiveTab('specialty')}
                className={`min-h-[40px] flex-1 rounded-[6px] px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'specialty' ? 'bg-[#6c5ce7] text-white' : 'text-[#a0a0a0]'
                }`}
              >
                Especialidad
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'favorites'}
                onClick={() => setActiveTab('favorites')}
                className={`min-h-[40px] flex-1 rounded-[6px] px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'favorites' ? 'bg-[#6c5ce7] text-white' : 'text-[#a0a0a0]'
                }`}
              >
                Favoritos ({favorites.length})
              </button>
            </div>

            {/* Section Header */}
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-[#f5f5f5]">
                  {activeTab === 'favorites'
                    ? 'Tus cafeterías favoritas'
                    : activeTab === 'specialty'
                      ? 'Specialty Coffee cercanas'
                      : 'Cafeterías cercanas'}
                </h1>
                <p className="mt-0.5 text-xs text-[#a0a0a0] tabular-nums">
                  {enrichedCafes.length}{' '}
                  {enrichedCafes.length === 1 ? 'resultado' : 'resultados'} · Radio {radius} m ·{' '}
                  {dataSource === 'foursquare' ? 'Foursquare' : 'OpenStreetMap'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowApiGuide(true)}
                className="text-xs font-medium text-[#a0a0a0] underline underline-offset-4 hover:text-[#f5f5f5] md:hidden cursor-pointer"
              >
                Guía API
              </button>
            </div>

            {/* Loading Skeletons */}
            {isLoadingCafes && enrichedCafes.length === 0 && (
              <div className="space-y-3" aria-busy="true" aria-label="Cargando cafeterías">
                {[0, 1, 2].map((skeleton) => (
                  <div
                    key={skeleton}
                    className="h-36 rounded-[8px] border border-[#333333] bg-[#161616] p-4 animate-pulse"
                  />
                ))}
              </div>
            )}

            {/* Fetch Error */}
            {fetchError && (
              <div className="rounded-[8px] border border-[#333333] bg-[#161616] p-4 text-sm text-[#a0a0a0]">
                {fetchError}
              </div>
            )}

            {/* Empty State */}
            {!isLoadingCafes && enrichedCafes.length === 0 && (
              <div className="rounded-[8px] border border-[#333333] bg-[#161616] p-6 text-center">
                <CafeMasterMark className="mx-auto h-10 w-10" />
                <p className="mt-3 text-sm font-medium text-[#f5f5f5]">
                  {activeTab === 'favorites'
                    ? 'Aún no has guardado ninguna cafetería favorita'
                    : 'No encontramos cafeterías en este radio'}
                </p>
                <p className="mt-1 text-xs text-[#a0a0a0]">
                  {activeTab === 'favorites'
                    ? 'Pulsa el corazón en cualquier cafetería para guardarla sin conexión.'
                    : 'Prueba ampliando el radio de búsqueda a 1 km o 2 km en el mapa.'}
                </p>
                {activeTab !== 'favorites' && radius < 2000 && (
                  <button
                    type="button"
                    onClick={() => setRadius(1000)}
                    className="mt-4 min-h-[40px] rounded-[8px] bg-[#6c5ce7] px-4 py-2 text-xs font-medium text-white hover:bg-[#7b6df0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] cursor-pointer"
                  >
                    Ampliar a 1 km
                  </button>
                )}
              </div>
            )}

            {/* Coffee Shop Cards */}
            <div className="space-y-3">
              {enrichedCafes.map((cafe, index) => (
                <CafeCard
                  key={cafe.id}
                  cafe={cafe}
                  index={index}
                  isSelected={cafe.id === selectedCafeId}
                  isFavorite={favoriteIds.has(cafe.id)}
                  onSelect={handleSelectCafe}
                  onToggleFavorite={handleToggleFavorite}
                  onAddReview={handleAddReview}
                />
              ))}
            </div>
          </div>
        </section>
      </main>

      <ApiGuideModal
        isOpen={showApiGuide}
        onClose={() => setShowApiGuide(false)}
        activeSource={dataSource}
      />
    </div>
  );
}
