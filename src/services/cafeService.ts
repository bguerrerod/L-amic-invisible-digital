import type {Cafe, CafeTip, CafesApiResponse, UserCoordinates} from '../types/cafe';

const CACHE_KEY = 'cafemaster_cached_cafes_v1';
const FAVORITES_KEY = 'cafemaster_favorites_v1';
const LOCAL_REVIEWS_KEY = 'cafemaster_local_reviews_v1';
const LAST_LOCATION_KEY = 'cafemaster_last_location_v1';

interface CachedCafesPayload {
  updatedAt: number;
  lat: number;
  lng: number;
  radius: number;
  source: 'foursquare' | 'overpass';
  cafes: Cafe[];
}

export interface LocalReviewRecord {
  id: string;
  cafeId: string;
  text: string;
  author: string;
  rating: number;
  createdAt: string;
}

export function formatDistance(meters: number): string {
  if (!Number.isFinite(meters) || meters < 0) return '—';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export function formatPriceTier(price: number | null): string {
  if (!price || price < 1) return '';
  return '$'.repeat(Math.min(4, Math.round(price)));
}

export function formatRelativeDate(isoDate: string): string {
  const ts = new Date(isoDate).getTime();
  if (Number.isNaN(ts)) return 'reciente';
  const diffMin = Math.max(1, Math.floor((Date.now() - ts) / 60000));
  if (diffMin < 60) return diffMin === 1 ? 'hace 1 min' : `hace ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return diffHours === 1 ? 'hace 1 h' : `hace ${diffHours} h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return diffDays === 1 ? 'hace 1 día' : `hace ${diffDays} días`;
  const diffMonths = Math.floor(diffDays / 30);
  return diffMonths === 1 ? 'hace 1 mes' : `hace ${diffMonths} meses`;
}

export function saveCachedCafes(
  coords: UserCoordinates,
  radius: number,
  response: CafesApiResponse,
): void {
  try {
    const payload: CachedCafesPayload = {
      updatedAt: Date.now(),
      lat: coords.lat,
      lng: coords.lng,
      radius,
      source: response.source,
      cafes: response.cafes,
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
    localStorage.setItem(LAST_LOCATION_KEY, JSON.stringify(coords));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCachedCafes(): CachedCafesPayload | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedCafesPayload;
    if (!Array.isArray(parsed.cafes)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function loadLastLocation(): UserCoordinates | null {
  try {
    const raw = localStorage.getItem(LAST_LOCATION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserCoordinates;
    if (typeof parsed.lat === 'number' && typeof parsed.lng === 'number') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function loadFavorites(): Cafe[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Cafe[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavorites(favorites: Cafe[]): void {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadAllLocalReviews(): Record<string, LocalReviewRecord[]> {
  try {
    const raw = localStorage.getItem(LOCAL_REVIEWS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, LocalReviewRecord[]>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function addLocalReview(
  cafeId: string,
  text: string,
  author: string,
  rating: number,
): Record<string, LocalReviewRecord[]> {
  const cleanText = text.replace(/\s+/g, ' ').trim().slice(0, 120);
  const cleanAuthor = author.trim().slice(0, 40) || 'Tú';
  const clampedRating = Math.min(5, Math.max(1, Math.round(rating)));

  const all = loadAllLocalReviews();
  const current = all[cafeId] ?? [];
  const nextRecord: LocalReviewRecord = {
    id: `local-${Date.now()}`,
    cafeId,
    text: cleanText,
    author: cleanAuthor,
    rating: clampedRating,
    createdAt: new Date().toISOString(),
  };

  const updated = {
    ...all,
    [cafeId]: [nextRecord, ...current].slice(0, 10),
  };

  try {
    localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

export function mergeCafeWithLocalReviews(
  cafe: Cafe,
  localReviewsMap: Record<string, LocalReviewRecord[]>,
): Cafe {
  const localRecords = localReviewsMap[cafe.id] ?? [];
  if (localRecords.length === 0) return cafe;

  const localTips: CafeTip[] = localRecords.map((r) => ({
    id: r.id,
    text: r.text,
    author: r.author,
    agreeCount: 999,
    createdAt: r.createdAt,
    relativeDate: formatRelativeDate(r.createdAt),
    isLocal: true,
    localRating: r.rating,
  }));

  const combinedTips = [...localTips, ...cafe.tips].slice(0, 3);

  let rating5 = cafe.rating5;
  if (rating5 === null) {
    const avg = localRecords.reduce((acc, r) => acc + r.rating, 0) / localRecords.length;
    rating5 = Math.round(avg * 10) / 10;
  }

  return {
    ...cafe,
    rating5,
    tips: combinedTips,
  };
}

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

interface OverpassJsonResponse {
  elements?: Array<{
    type: string;
    id: number;
    lat?: number;
    lon?: number;
    center?: {lat: number; lon: number};
    tags?: Record<string, string>;
  }>;
}

async function fetchDirectOverpass(
  lat: number,
  lng: number,
  radius: number,
): Promise<CafesApiResponse> {
  const query = `[out:json][timeout:15];(node(around:${radius},${lat},${lng})["amenity"="cafe"];way(around:${radius},${lat},${lng})["amenity"="cafe"];);out center;`;
  const endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  ];

  let data: OverpassJsonResponse | null = null;

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          Accept: 'application/json',
        },
        body: `data=${encodeURIComponent(query)}`,
      });
      if (!res.ok) continue;
      data = (await res.json()) as OverpassJsonResponse;
      break;
    } catch {
      // Try next mirror
    }
  }

  if (!data) {
    throw new Error('Overpass mirrors unavailable');
  }

  const cafes: Cafe[] = [];
  for (const el of data.elements ?? []) {
    const elLat = el.lat ?? el.center?.lat;
    const elLng = el.lon ?? el.center?.lon;
    if (typeof elLat !== 'number' || typeof elLng !== 'number') continue;
    const tags = el.tags ?? {};
    const name = tags.name?.trim() || tags['name:es']?.trim() || 'Cafetería local';
    const street = [tags['addr:street'], tags['addr:housenumber']].filter(Boolean).join(' ');
    const city = tags['addr:city'] || tags['addr:suburb'] || '';
    const address = [street, city].filter(Boolean).join(', ') || `${elLat.toFixed(4)}, ${elLng.toFixed(4)}`;
    const haystack = `${name} ${tags.description ?? ''} ${tags.cuisine ?? ''}`.toLowerCase();
    const isSpecialty =
      haystack.includes('specialty') ||
      haystack.includes('artisan') ||
      haystack.includes('roastery') ||
      haystack.includes('third wave') ||
      tags.roastery === 'yes';

    cafes.push({
      id: `osm-${el.type}-${el.id}`,
      name,
      lat: elLat,
      lng: elLng,
      distance: haversineMeters(lat, lng, elLat, elLng),
      address,
      rating5: null,
      price: null,
      isHighPrice: false,
      isSpecialty,
      categories: ['Cafe'],
      tips: [],
      source: 'overpass',
    });
  }

  return {
    source: 'overpass',
    cafes: cafes.sort((a, b) => a.distance - b.distance).slice(0, 8),
  };
}

interface NominatimResponseItem {
  place_id: number;
  osm_type?: string;
  osm_id?: number;
  lat: string;
  lon: string;
  name?: string;
  display_name?: string;
  type?: string;
}

async function fetchDirectNominatim(
  lat: number,
  lng: number,
  radius: number,
): Promise<CafesApiResponse> {
  const dLat = radius / 111320;
  const dLng = radius / (111320 * Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
  const viewbox = `${(lng - dLng).toFixed(5)},${(lat + dLat).toFixed(5)},${(lng + dLng).toFixed(
    5,
  )},${(lat - dLat).toFixed(5)}`;

  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=cafe&limit=15&bounded=1&viewbox=${viewbox}`;
  const res = await fetch(url, {
    headers: {Accept: 'application/json'},
  });
  if (!res.ok) {
    throw new Error(`Nominatim HTTP ${res.status}`);
  }
  const items = (await res.json()) as NominatimResponseItem[];
  const cafes: Cafe[] = [];
  const seen = new Set<string>();

  for (const item of items) {
    const elLat = Number(item.lat);
    const elLng = Number(item.lon);
    if (!Number.isFinite(elLat) || !Number.isFinite(elLng)) continue;
    const name =
      item.name?.trim() || item.display_name?.split(',')[0]?.trim() || 'Cafetería local';
    const key = `${name.toLowerCase()}-${elLat.toFixed(4)}-${elLng.toFixed(4)}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const parts = (item.display_name ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const addressParts =
      parts[0]?.toLowerCase() === name.toLowerCase() ? parts.slice(1, 4) : parts.slice(0, 3);
    const address = addressParts.join(', ') || `${elLat.toFixed(4)}, ${elLng.toFixed(4)}`;

    const haystack = `${name} ${item.display_name ?? ''}`.toLowerCase();
    const isSpecialty =
      haystack.includes('specialty') ||
      haystack.includes('artisan') ||
      haystack.includes('roastery') ||
      haystack.includes('third wave');

    cafes.push({
      id: `osm-${item.osm_type ?? 'node'}-${item.osm_id ?? item.place_id}`,
      name,
      lat: elLat,
      lng: elLng,
      distance: haversineMeters(lat, lng, elLat, elLng),
      address,
      rating5: null,
      price: null,
      isHighPrice: false,
      isSpecialty,
      categories: ['Cafe'],
      tips: [],
      source: 'overpass',
    });
  }

  return {
    source: 'overpass',
    cafes: cafes.sort((a, b) => a.distance - b.distance).slice(0, 8),
  };
}

export interface FetchCafesResult {
  cafes: Cafe[];
  source: 'foursquare' | 'overpass';
  fromOfflineCache: boolean;
  fallbackReason?: string;
}

export async function fetchNearbyCafes(
  coords: UserCoordinates,
  radius: number,
  isOnline: boolean,
): Promise<FetchCafesResult> {
  if (!isOnline) {
    const cached = loadCachedCafes();
    return {
      cafes: cached?.cafes ?? [],
      source: cached?.source ?? 'overpass',
      fromOfflineCache: true,
    };
  }

  // In static production builds (e.g. Vercel dist/), avoid calling /api/cafes which has no serverless route
  if (import.meta.env.DEV) {
    try {
      const url = `/api/cafes?lat=${encodeURIComponent(coords.lat)}&lng=${encodeURIComponent(
        coords.lng,
      )}&radius=${encodeURIComponent(radius)}`;
      const res = await fetch(url, {headers: {Accept: 'application/json'}});
      if (res.ok) {
        const data = (await res.json()) as CafesApiResponse;
        saveCachedCafes(coords, radius, data);
        return {
          cafes: data.cafes,
          source: data.source,
          fromOfflineCache: false,
          fallbackReason: data.fallbackReason,
        };
      }
    } catch {
      // Fall through to direct Overpass client fetch
    }
  }

  try {
    const direct = await fetchDirectOverpass(coords.lat, coords.lng, radius);
    saveCachedCafes(coords, radius, direct);
    return {
      cafes: direct.cafes,
      source: 'overpass',
      fromOfflineCache: false,
    };
  } catch {
    try {
      const nominatim = await fetchDirectNominatim(coords.lat, coords.lng, radius);
      saveCachedCafes(coords, radius, nominatim);
      return {
        cafes: nominatim.cafes,
        source: 'overpass',
        fromOfflineCache: false,
      };
    } catch {
      const cached = loadCachedCafes();
      return {
        cafes: cached?.cafes ?? [],
        source: cached?.source ?? 'overpass',
        fromOfflineCache: true,
      };
    }
  }
}
