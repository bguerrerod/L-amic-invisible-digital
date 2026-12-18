import dotenv from 'dotenv';
import express, {type Request, type Response} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import type {Cafe, CafeTip, CafesApiResponse} from './src/types/cafe';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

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

function truncateText(text: string, maxLen = 120): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

export function formatRelativeDateSpanish(isoDate?: string): string {
  if (!isoDate) return 'reciente';
  const ts = new Date(isoDate).getTime();
  if (Number.isNaN(ts)) return 'reciente';

  const diffMs = Date.now() - ts;
  const diffMin = Math.max(1, Math.floor(diffMs / 60000));
  if (diffMin < 60) return diffMin === 1 ? 'hace 1 minuto' : `hace ${diffMin} minutos`;

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return diffHours === 1 ? 'hace 1 hora' : `hace ${diffHours} horas`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return diffDays === 1 ? 'hace 1 día' : `hace ${diffDays} días`;

  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return diffMonths === 1 ? 'hace 1 mes' : `hace ${diffMonths} meses`;

  const diffYears = Math.floor(diffDays / 365);
  return diffYears === 1 ? 'hace 1 año' : `hace ${diffYears} años`;
}

function detectSpecialty(name: string, categories: string[], description = ''): boolean {
  const catMatches = categories.some((c) => {
    const lower = c.toLowerCase();
    return lower.includes('coffee shop') || lower.includes('cafe') || lower.includes('roastery');
  });
  if (catMatches) return true;

  const haystack = `${name} ${description}`.toLowerCase();
  return (
    haystack.includes('specialty') ||
    haystack.includes('artisan') ||
    haystack.includes('roastery') ||
    haystack.includes('third wave')
  );
}

function getFoursquareApiKeys(): string[] {
  const candidates = [
    process.env.cafe,
    process.env.CAFE,
    process.env.FOURSQUARE_API_KEY,
    process.env.foursquare,
    process.env.FOURSQUARE,
  ];
  for (const [k, v] of Object.entries(process.env)) {
    if (/foursquare|fsq/i.test(k) && v?.trim()) {
      candidates.push(v);
    }
  }
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of candidates) {
    const val = raw?.trim();
    if (
      val &&
      val !== 'YOUR_FOURSQUARE_API_KEY' &&
      val !== 'MY_FOURSQUARE_API_KEY' &&
      !seen.has(val)
    ) {
      seen.add(val);
      result.push(val);
    }
  }
  return result;
}

interface FsqSearchPlace {
  fsq_id?: string;
  fsq_place_id?: string;
  name: string;
  distance?: number;
  latitude?: number;
  longitude?: number;
  geocodes?: {main?: {latitude: number; longitude: number}};
  location?: {formatted_address?: string; address?: string; locality?: string};
  categories?: Array<{name: string}>;
  rating?: number;
  price?: number;
  description?: string;
  photos?: Array<{prefix: string; suffix: string}>;
}

type FsqPlaceDetails = FsqSearchPlace;

interface FsqTip {
  id?: string;
  fsq_tip_id?: string;
  text?: string;
  created_at?: string;
  agree_count?: number;
  user?: {first_name?: string; last_name?: string};
}

interface FsqClientConfig {
  baseUrl: string;
  headers: Record<string, string>;
  isNewApi: boolean;
}

async function fetchFromFoursquare(
  lat: number,
  lng: number,
  radius: number,
  apiKeys: string[],
): Promise<Cafe[]> {
  const configs: FsqClientConfig[] = [];
  for (const apiKey of apiKeys) {
    const bearerKey = apiKey.startsWith('Bearer ') ? apiKey : `Bearer ${apiKey}`;
    const rawKey = apiKey.replace(/^Bearer\s+/i, '');
    configs.push(
      {
        baseUrl: 'https://places-api.foursquare.com/places',
        headers: {
          Authorization: bearerKey,
          'X-Places-Api-Version': '2025-06-17',
          Accept: 'application/json',
        },
        isNewApi: true,
      },
      {
        baseUrl: 'https://api.foursquare.com/v3/places',
        headers: {
          Authorization: rawKey,
          Accept: 'application/json',
        },
        isNewApi: false,
      },
      {
        baseUrl: 'https://api.foursquare.com/v3/places',
        headers: {
          Authorization: bearerKey,
          Accept: 'application/json',
        },
        isNewApi: false,
      },
    );
  }

  let activeConfig: FsqClientConfig | null = null;
  let searchResults: FsqSearchPlace[] = [];
  const attemptErrors: string[] = [];

  for (const cfg of configs) {
    const searchUrl = new URL(`${cfg.baseUrl}/search`);
    searchUrl.searchParams.set('ll', `${lat},${lng}`);
    searchUrl.searchParams.set('radius', String(radius));
    if (cfg.isNewApi) {
      searchUrl.searchParams.set('query', 'cafe');
      searchUrl.searchParams.set('fsq_category_ids', '4bf58dd8d48988d1e0931735,4bf58dd8d48988d16d941735');
    } else {
      searchUrl.searchParams.set('categories', '13032,13033');
    }
    searchUrl.searchParams.set('limit', '10');
    searchUrl.searchParams.set('sort', 'DISTANCE');

    const res = await fetch(searchUrl, {
      headers: cfg.headers,
      signal: AbortSignal.timeout(8000),
    });

    if (res.ok) {
      const data = (await res.json()) as {results?: FsqSearchPlace[]};
      activeConfig = cfg;
      searchResults = data.results ?? [];
      break;
    }
    const errText = await res.text().catch(() => '');
    attemptErrors.push(`${cfg.isNewApi ? 'new' : 'v3'}:${res.status}:${errText.slice(0, 120)}`);
  }

  if (!activeConfig) {
    throw new Error(`Foursquare search failed (${attemptErrors.join(' | ')})`);
  }

  const places = searchResults.slice(0, 8);
  const cfg = activeConfig;

  const enriched = await Promise.all(
    places.map(async (place): Promise<Cafe | null> => {
      const fsqId = place.fsq_place_id ?? place.fsq_id;
      if (!fsqId) return null;

      const detailsFields = cfg.isNewApi
        ? 'fsq_place_id,name,rating,price,location,categories,latitude,longitude,distance,photos,description'
        : 'fsq_id,name,rating,price,location,categories,geocodes,distance,photos,description';

      const [detailsResult, tipsResult] = await Promise.allSettled([
        cfg.isNewApi && typeof place.rating === 'number'
          ? Promise.resolve(null)
          : fetch(
              `${cfg.baseUrl}/${encodeURIComponent(fsqId)}?fields=${detailsFields}`,
              {headers: cfg.headers, signal: AbortSignal.timeout(6000)},
            ),
        fetch(
          `${cfg.baseUrl}/${encodeURIComponent(fsqId)}/tips?limit=10&sort=popular`,
          {headers: cfg.headers, signal: AbortSignal.timeout(6000)},
        ),
      ]);

      let details: FsqPlaceDetails = place;
      if (
        detailsResult.status === 'fulfilled' &&
        detailsResult.value &&
        detailsResult.value.ok
      ) {
        details = (await detailsResult.value.json()) as FsqPlaceDetails;
      }

      let rawTips: FsqTip[] = [];
      if (tipsResult.status === 'fulfilled' && tipsResult.value.ok) {
        const parsed = (await tipsResult.value.json()) as FsqTip[] | {results?: FsqTip[]};
        if (Array.isArray(parsed)) rawTips = parsed;
        else if (parsed && Array.isArray(parsed.results)) rawTips = parsed.results;
      }

      const placeLat =
        details.latitude ??
        details.geocodes?.main?.latitude ??
        place.latitude ??
        place.geocodes?.main?.latitude;
      const placeLng =
        details.longitude ??
        details.geocodes?.main?.longitude ??
        place.longitude ??
        place.geocodes?.main?.longitude;
      if (typeof placeLat !== 'number' || typeof placeLng !== 'number') {
        return null;
      }

      const categories = (details.categories ?? place.categories ?? []).map((c) => c.name);
      const distance =
        typeof details.distance === 'number'
          ? details.distance
          : typeof place.distance === 'number'
            ? place.distance
            : haversineMeters(lat, lng, placeLat, placeLng);

      const rating5 =
        typeof details.rating === 'number' ? Math.round((details.rating / 2) * 10) / 10 : null;
      const price = typeof details.price === 'number' ? details.price : null;

      const sortedTips: CafeTip[] = rawTips
        .filter((t) => Boolean(t.text && t.text.trim()))
        .sort((a, b) => (b.agree_count ?? 0) - (a.agree_count ?? 0))
        .slice(0, 3)
        .map((t, idx) => {
          const first = t.user?.first_name?.trim() ?? '';
          const last = t.user?.last_name?.trim() ?? '';
          const author = [first, last].filter(Boolean).join(' ') || 'Visitante';
          return {
            id: t.fsq_tip_id ?? t.id ?? `${fsqId}-tip-${idx}`,
            text: truncateText(t.text ?? '', 120),
            author,
            agreeCount: t.agree_count ?? 0,
            createdAt: t.created_at ?? '',
            relativeDate: formatRelativeDateSpanish(t.created_at),
          };
        });

      const firstPhoto = details.photos?.[0];
      const photoUrl = firstPhoto ? `${firstPhoto.prefix}400x300${firstPhoto.suffix}` : undefined;

      return {
        id: fsqId,
        name: details.name || place.name,
        lat: placeLat,
        lng: placeLng,
        distance,
        address:
          details.location?.formatted_address ||
          place.location?.formatted_address ||
          [details.location?.address, details.location?.locality].filter(Boolean).join(', ') ||
          'Dirección no disponible',
        rating5,
        price,
        isHighPrice: price !== null && price >= 3,
        isSpecialty: detectSpecialty(
          details.name || place.name,
          categories,
          details.description ?? '',
        ),
        categories,
        photoUrl,
        tips: sortedTips,
        source: 'foursquare',
      };
    }),
  );

  return enriched
    .filter((c): c is Cafe => c !== null)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 8);
}

interface OverpassElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: {lat: number; lon: number};
  tags?: Record<string, string>;
}

interface NominatimPlace {
  place_id: number;
  osm_type?: string;
  osm_id?: number;
  lat: string;
  lon: string;
  name?: string;
  display_name?: string;
  category?: string;
  type?: string;
}

async function fetchFromNominatim(lat: number, lng: number, radius: number): Promise<Cafe[]> {
  const dLat = radius / 111320;
  const dLng = radius / (111320 * Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
  const viewbox = `${(lng - dLng).toFixed(5)},${(lat + dLat).toFixed(5)},${(lng + dLng).toFixed(
    5,
  )},${(lat - dLat).toFixed(5)}`;

  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=cafe&limit=15&bounded=1&viewbox=${viewbox}`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'Accept-Language': 'es,en',
      'User-Agent': 'CafeMasterPWA/1.0 (https://github.com/cafemaster-pwa)',
    },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`Nominatim HTTP ${res.status}`);
  }

  const items = (await res.json()) as NominatimPlace[];
  const cafes: Cafe[] = [];
  const seen = new Set<string>();

  for (const item of items) {
    const elLat = Number(item.lat);
    const elLng = Number(item.lon);
    if (!Number.isFinite(elLat) || !Number.isFinite(elLng)) continue;

    const name =
      item.name?.trim() || item.display_name?.split(',')[0]?.trim() || 'Cafetería local';
    const dedupKey = `${name.toLowerCase()}-${elLat.toFixed(4)}-${elLng.toFixed(4)}`;
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);

    const parts = (item.display_name ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const addressParts =
      parts[0]?.toLowerCase() === name.toLowerCase() ? parts.slice(1, 4) : parts.slice(0, 3);
    const address = addressParts.join(', ') || `${elLat.toFixed(4)}, ${elLng.toFixed(4)}`;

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
      isSpecialty: detectSpecialty(name, [item.type ?? 'Cafe'], item.display_name ?? ''),
      categories: ['Cafe'],
      tips: [],
      source: 'overpass',
    });
  }

  return cafes.sort((a, b) => a.distance - b.distance).slice(0, 8);
}

const overpassMemoryCache = new Map<string, {ts: number; cafes: Cafe[]}>();

async function fetchFromOverpass(lat: number, lng: number, radius: number): Promise<Cafe[]> {
  const cacheKey = `${lat.toFixed(3)}:${lng.toFixed(3)}:${radius}`;
  const cached = overpassMemoryCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < 5 * 60 * 1000) {
    return cached.cafes;
  }

  const query = `[out:json][timeout:15];(node(around:${radius},${lat},${lng})["amenity"="cafe"];way(around:${radius},${lat},${lng})["amenity"="cafe"];);out center;`;
  const endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
  ];

  let elements: OverpassElement[] = [];
  let lastError: unknown = null;

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          Accept: 'application/json',
          'User-Agent': 'CafeMasterPWA/1.0 (https://github.com/cafemaster-pwa)',
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) {
        throw new Error(`Overpass HTTP ${res.status}`);
      }
      const json = (await res.json()) as {elements?: OverpassElement[]};
      elements = json.elements ?? [];
      lastError = null;
      break;
    } catch (err) {
      lastError = err;
    }
  }

  if (lastError) {
    const nominatimCafes = await fetchFromNominatim(lat, lng, radius);
    overpassMemoryCache.set(cacheKey, {ts: Date.now(), cafes: nominatimCafes});
    return nominatimCafes;
  }

  const cafes: Cafe[] = [];
  const seen = new Set<string>();

  for (const el of elements) {
    const elLat = el.lat ?? el.center?.lat;
    const elLng = el.lon ?? el.center?.lon;
    if (typeof elLat !== 'number' || typeof elLng !== 'number') continue;

    const tags = el.tags ?? {};
    const name = tags.name?.trim() || tags['name:es']?.trim() || 'Cafetería local';
    const dedupKey = `${name.toLowerCase()}-${elLat.toFixed(4)}-${elLng.toFixed(4)}`;
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);

    const streetLine = [tags['addr:street'], tags['addr:housenumber']].filter(Boolean).join(' ');
    const cityLine = tags['addr:city'] || tags['addr:suburb'] || tags['addr:neighbourhood'] || '';
    const address =
      [streetLine, cityLine].filter(Boolean).join(', ') ||
      tags['addr:full'] ||
      `${elLat.toFixed(4)}, ${elLng.toFixed(4)}`;

    const categories: string[] = [];
    if (tags.cuisine) categories.push(...tags.cuisine.split(';').map((s) => s.trim()));
    if (tags.coffee || tags.roastery === 'yes') categories.push('Coffee Shop');

    const extraText = [
      tags.description,
      tags.cuisine,
      tags.coffee,
      tags.roastery === 'yes' ? 'roastery' : '',
    ]
      .filter(Boolean)
      .join(' ');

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
      isSpecialty: detectSpecialty(name, categories, extraText),
      categories: categories.length > 0 ? categories : ['Cafe'],
      tips: [],
      source: 'overpass',
    });
  }

  const sorted = cafes.sort((a, b) => a.distance - b.distance).slice(0, 8);
  overpassMemoryCache.set(cacheKey, {ts: Date.now(), cafes: sorted});
  return sorted;
}

async function createServer() {
  const app = express();

  app.get('/api/health', (_req: Request, res: Response) => {
    const keys = getFoursquareApiKeys();
    res.json({ok: true, hasFoursquareKey: keys.length > 0});
  });

  app.get('/api/cafes', async (req: Request, res: Response) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const radiusRaw = Number(req.query.radius ?? 500);
    const radius = Number.isFinite(radiusRaw)
      ? Math.min(5000, Math.max(100, Math.round(radiusRaw)))
      : 500;

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      res.status(400).json({error: 'Coordenadas inválidas'});
      return;
    }

    const apiKeys = getFoursquareApiKeys();
    let fallbackReason: string | undefined;

    if (apiKeys.length > 0) {
      try {
        const cafes = await fetchFromFoursquare(lat, lng, radius, apiKeys);
        const payload: CafesApiResponse = {source: 'foursquare', cafes};
        res.setHeader('Cache-Control', 'public, max-age=120');
        res.json(payload);
        return;
      } catch (err) {
        fallbackReason =
          err instanceof Error ? err.message : 'Error al consultar Foursquare Places API';
      }
    } else {
      fallbackReason = 'FOURSQUARE_API_KEY no configurada';
    }

    try {
      const cafes = await fetchFromOverpass(lat, lng, radius);
      const payload: CafesApiResponse = {
        source: 'overpass',
        cafes,
        fallbackReason,
      };
      res.setHeader('Cache-Control', 'public, max-age=120');
      res.json(payload);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al consultar Overpass API';
      res.status(502).json({error: message, fallbackReason});
    }
  });

  if (IS_PROD) {
    const distPath = path.resolve(__dirname, 'dist');
    const staticRoot = fs.existsSync(path.join(distPath, 'index.html')) ? distPath : __dirname;
    app.use(express.static(staticRoot));
    app.get(['/app', '/app/', '/app/*', '/app.html'], (_req, res) => {
      res.sendFile(path.join(staticRoot, 'app.html'));
    });
    app.get('*', (_req, res) => {
      res.sendFile(path.join(staticRoot, 'index.html'));
    });
  } else {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'custom',
    });

    app.use(vite.middlewares);

    app.get(['/app', '/app/', '/app/*', '/app.html'], async (req, res, next) => {
      try {
        const templatePath = path.resolve(__dirname, 'app.html');
        const rawHtml = fs.readFileSync(templatePath, 'utf-8');
        const html = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        res.status(200).set({'Content-Type': 'text/html'}).end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });

    app.get('*', async (req, res, next) => {
      try {
        const templatePath = path.resolve(__dirname, 'index.html');
        const rawHtml = fs.readFileSync(templatePath, 'utf-8');
        const html = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        res.status(200).set({'Content-Type': 'text/html'}).end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CafeMaster server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer();
