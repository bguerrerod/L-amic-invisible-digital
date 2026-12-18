import React, {useEffect, useRef} from 'react';
import L from 'leaflet';
import {LocateFixed} from 'lucide-react';
import type {Cafe, UserCoordinates} from '../types/cafe';
import {formatDistance} from '../services/cafeService';

interface CafeMapProps {
  userCoords: UserCoordinates;
  cafes: Cafe[];
  selectedCafeId: string | null;
  radius: number;
  onRadiusChange: (radius: number) => void;
  onSelectCafe: (cafeId: string) => void;
  onRecenter: () => void;
}

const RADIUS_OPTIONS = [
  {label: '500 m', value: 500},
  {label: '1 km', value: 1000},
  {label: '2 km', value: 2000},
];

function createCafeIcon(isSelected: boolean, isSpecialty: boolean): L.DivIcon {
  const size = isSelected ? 40 : 32;
  const stroke = isSelected ? '#ffffff' : '#0a0a0a';
  const strokeWidth = isSelected ? 1.8 : 1.2;
  const beanFill = isSpecialty ? '#ffffff' : '#0a0a0a';

  return L.divIcon({
    className: 'cafemaster-marker-icon',
    iconSize: [size, size],
    iconAnchor: [size / 2, size - 4],
    popupAnchor: [0, -size + 6],
    html: `
      <svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 4px 10px rgba(0,0,0,0.7)); transition: transform 150ms ease;">
        <path d="M47.8 18.2A20 20 0 1 0 36.2 48.5L32 54.8L27.8 48.5A20 20 0 0 0 47.8 39.8L39.8 35.1A10.8 10.8 0 1 1 39.8 22.9L47.8 18.2Z" fill="#6c5ce7" stroke="${stroke}" stroke-width="${strokeWidth}"/>
        <g transform="translate(32 29) rotate(-25)">
          <ellipse cx="0" cy="0" rx="5.2" ry="7.8" fill="${beanFill}"/>
          <path d="M-0.4 -6.4C1.2 -3 -1.2 3 0.4 6.4" stroke="#6c5ce7" stroke-width="1.8" stroke-linecap="round"/>
        </g>
      </svg>
    `,
  });
}

function createUserIcon(): L.DivIcon {
  return L.divIcon({
    className: 'cafemaster-user-icon',
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    html: `
      <div style="width: 22px; height: 22px; border-radius: 9999px; background: rgba(108, 92, 231, 0.25); display: flex; align-items: center; justify-content: center;">
        <div style="width: 11px; height: 11px; border-radius: 9999px; background: #6c5ce7; border: 2px solid #f5f5f5;"></div>
      </div>
    `,
  });
}

export const CafeMap: React.FC<CafeMapProps> = ({
  userCoords,
  cafes,
  selectedCafeId,
  radius,
  onRadiusChange,
  onSelectCafe,
  onRecenter,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markersByIdRef = useRef<Map<string, L.Marker>>(new Map());
  const onSelectRef = useRef(onSelectCafe);

  onSelectRef.current = onSelectCafe;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [userCoords.lat, userCoords.lng],
      zoom: 16,
      zoomControl: false,
      attributionControl: true,
    });

    L.control.zoom({position: 'bottomright'}).addTo(map);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    userLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(el);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      userLayerRef.current = null;
      markersLayerRef.current = null;
      markersByIdRef.current.clear();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const userLayer = userLayerRef.current;
    if (!map || !userLayer) return;

    userLayer.clearLayers();

    L.circle([userCoords.lat, userCoords.lng], {
      radius,
      color: '#6c5ce7',
      weight: 1,
      opacity: 0.4,
      fillColor: '#6c5ce7',
      fillOpacity: 0.06,
    }).addTo(userLayer);

    L.marker([userCoords.lat, userCoords.lng], {
      icon: createUserIcon(),
      zIndexOffset: 500,
    })
      .bindPopup('<div style="font-size:12px;font-weight:500;">Tu ubicación actual</div>', {
        className: 'cafemaster-popup',
      })
      .addTo(userLayer);

    const zoomForRadius = radius <= 500 ? 16 : radius <= 1000 ? 15 : 14;
    map.setView([userCoords.lat, userCoords.lng], zoomForRadius, {animate: true});
  }, [userCoords.lat, userCoords.lng, radius]);

  useEffect(() => {
    const markersLayer = markersLayerRef.current;
    if (!markersLayer) return;

    markersLayer.clearLayers();
    markersByIdRef.current.clear();

    cafes.forEach((cafe) => {
      const isSelected = cafe.id === selectedCafeId;
      const marker = L.marker([cafe.lat, cafe.lng], {
        icon: createCafeIcon(isSelected, cafe.isSpecialty),
        zIndexOffset: isSelected ? 400 : 100,
      });

      const ratingHtml =
        cafe.rating5 !== null
          ? `<span style="color:#6c5ce7;font-weight:600;">★ ${cafe.rating5.toFixed(1)}</span> · `
          : '';

      const escapeHtml = (str: string) =>
        str
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');

      marker.bindPopup(
        `<div style="min-width:160px;padding:2px;">
          <div style="font-size:13px;font-weight:600;color:#f5f5f5;margin-bottom:4px;">${escapeHtml(
            cafe.name,
          )}</div>
          <div style="font-size:12px;color:#a0a0a0;">${ratingHtml}${escapeHtml(
            formatDistance(cafe.distance),
          )}</div>
        </div>`,
        {className: 'cafemaster-popup'},
      );

      marker.on('click', () => {
        onSelectRef.current(cafe.id);
      });

      marker.addTo(markersLayer);
      markersByIdRef.current.set(cafe.id, marker);
    });
  }, [cafes, selectedCafeId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedCafeId) return;
    const cafe = cafes.find((c) => c.id === selectedCafeId);
    if (!cafe) return;
    map.flyTo([cafe.lat, cafe.lng], Math.max(map.getZoom(), 16), {duration: 0.45});
    const marker = markersByIdRef.current.get(cafe.id);
    marker?.openPopup();
  }, [selectedCafeId, cafes]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0a0a0a]">
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label="Mapa interactivo de cafeterías cercanas"
      />

      {/* Radius selector control */}
      <div
        className="absolute top-3 left-3 z-[450] flex items-center gap-1 rounded-[8px] border border-[#333333] bg-[#161616]/95 p-1 backdrop-blur-sm"
        role="group"
        aria-label="Radio de búsqueda"
      >
        {RADIUS_OPTIONS.map((opt) => {
          const active = radius === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onRadiusChange(opt.value)}
              className={`min-h-[36px] rounded-[6px] px-3 py-1 text-xs font-medium tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#6c5ce7] text-white'
                  : 'text-[#a0a0a0] hover:bg-[#2a2a2a] hover:text-[#f5f5f5]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Re-center map button */}
      <button
        type="button"
        onClick={() => {
          const map = mapRef.current;
          if (map) {
            const zoomForRadius = radius <= 500 ? 16 : radius <= 1000 ? 15 : 14;
            map.flyTo([userCoords.lat, userCoords.lng], zoomForRadius, {duration: 0.4});
          }
          onRecenter();
        }}
        aria-label="Centrar mapa en mi ubicación"
        title="Centrar en mi ubicación"
        className="absolute bottom-4 left-3 z-[450] inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] border border-[#333333] bg-[#161616]/95 text-[#f5f5f5] transition-colors duration-150 hover:bg-[#2a2a2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7] cursor-pointer"
      >
        <LocateFixed className="h-5 w-5 text-[#6c5ce7]" aria-hidden="true" />
      </button>
    </div>
  );
};
