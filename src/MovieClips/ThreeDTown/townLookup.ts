import type { TownLocation, TownSuggestion } from './types';

interface MetaEnv {
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?: string;
  VITE_GOOGLE_MAPS_API_KEY?: string;
  NEXT_PUBLIC_CESIUM_ION_TOKEN?: string;
  VITE_CESIUM_ION_TOKEN?: string;
}

function getEnv(): MetaEnv {
  try {
    return ((import.meta as unknown as { env?: MetaEnv }).env) || {};
  } catch {
    return {};
  }
}

export function resolveGoogleApiKey(explicitKey?: string): string | undefined {
  if (explicitKey?.trim()) return explicitKey.trim();
  const env = getEnv();
  return env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || env.VITE_GOOGLE_MAPS_API_KEY;
}

export function resolveCesiumIonToken(explicitToken?: string): string | undefined {
  if (explicitToken?.trim()) return explicitToken.trim();
  const env = getEnv();
  return env.NEXT_PUBLIC_CESIUM_ION_TOKEN || env.VITE_CESIUM_ION_TOKEN;
}

export const PRESET_TOWNS: TownLocation[] = [
  {
    name: 'Whitby',
    label: 'Whitby, North Yorkshire, UK',
    lat: 54.4858,
    lng: -0.6206,
    altitude: 650,
  },
  {
    name: 'Portmeirion',
    label: 'Portmeirion, Gwynedd, Wales',
    lat: 52.9136,
    lng: -4.0989,
    altitude: 420,
  },
  {
    name: 'Hallstatt',
    label: 'Hallstatt, Upper Austria',
    lat: 47.5622,
    lng: 13.6493,
    altitude: 680,
  },
  {
    name: 'Dubrovnik',
    label: 'Dubrovnik, Croatia',
    lat: 42.6507,
    lng: 18.0944,
    altitude: 780,
  },
  {
    name: 'Reykjavik',
    label: 'Reykjavik, Iceland',
    lat: 64.1466,
    lng: -21.9426,
    altitude: 1100,
  },
];

/**
 * Fast autocomplete suggestions via Google Places API (New).
 * Falls back cleanly to an empty list if Places (New) isn't enabled, allowing
 * direct Geocoding lookup on submit.
 */
export async function fetchTownSuggestions(
  query: string,
  apiKey?: string,
  signal?: AbortSignal,
): Promise<TownSuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2 || !apiKey) return [];

  try {
    const response = await fetch('https://places.googleapis.com/v1/places:autocomplete', {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
      },
      body: JSON.stringify({
        input: trimmed,
        includedPrimaryTypes: ['(regions)'],
      }),
    });

    if (!response.ok) {
      return await fetchPhotonSuggestions(trimmed, signal);
    }

    const data = (await response.json()) as {
      suggestions?: Array<{
        placePrediction?: {
          placeId?: string;
          text?: { text?: string };
          structuredFormat?: {
            mainText?: { text?: string };
            secondaryText?: { text?: string };
          };
        };
      }>;
    };

    const results: TownSuggestion[] = [];
    for (const item of data.suggestions || []) {
      const pred = item.placePrediction;
      if (!pred?.placeId) continue;
      const primaryText = pred.structuredFormat?.mainText?.text || pred.text?.text || '';
      const secondaryText = pred.structuredFormat?.secondaryText?.text || '';
      const fullText = pred.text?.text || [primaryText, secondaryText].filter(Boolean).join(', ');
      if (primaryText) {
        results.push({
          placeId: pred.placeId,
          primaryText,
          secondaryText,
          fullText,
        });
      }
    }
    if (results.length > 0) return results.slice(0, 6);
    return await fetchPhotonSuggestions(trimmed, signal);
  } catch {
    return await fetchPhotonSuggestions(trimmed, signal);
  }
}

async function fetchPhotonSuggestions(
  query: string,
  signal?: AbortSignal,
): Promise<TownSuggestion[]> {
  try {
    const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=6`;
    const res = await fetch(url, { signal });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      features?: Array<{
        geometry?: { coordinates?: [number, number] };
        properties?: {
          osm_id?: number;
          name?: string;
          city?: string;
          town?: string;
          village?: string;
          state?: string;
          country?: string;
        };
      }>;
    };

    const results: TownSuggestion[] = [];
    for (const f of data.features || []) {
      const coords = f.geometry?.coordinates;
      const props = f.properties;
      if (!coords || !props) continue;
      const primaryText = props.name || props.town || props.village || props.city || '';
      if (!primaryText) continue;
      const secondaryText = [props.state, props.country].filter(Boolean).join(', ');
      const fullText = [primaryText, secondaryText].filter(Boolean).join(', ');
      results.push({
        placeId: `photon:${props.osm_id ?? `${coords[1]},${coords[0]}`}`,
        primaryText,
        secondaryText,
        fullText,
        lat: coords[1],
        lng: coords[0],
      });
    }
    return results;
  } catch {
    return [];
  }
}

/**
 * Resolve a selected Google Place ID to coordinates and viewport via Places API (New).
 */
export async function lookupTownByPlaceId(
  placeId: string,
  fallbackLabel: string,
  apiKey: string,
  signal?: AbortSignal,
): Promise<TownLocation | null> {
  try {
    const response = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`, {
      method: 'GET',
      signal,
      headers: {
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'displayName,formattedAddress,location,viewport',
      },
    });

    if (!response.ok) return null;

    const data = (await response.json()) as {
      displayName?: { text?: string };
      formattedAddress?: string;
      location?: { latitude?: number; longitude?: number };
      viewport?: {
        low?: { latitude?: number; longitude?: number };
        high?: { latitude?: number; longitude?: number };
      };
    };

    if (typeof data.location?.latitude !== 'number' || typeof data.location?.longitude !== 'number') {
      return null;
    }

    const viewport =
      data.viewport?.high &&
      data.viewport?.low &&
      typeof data.viewport.high.latitude === 'number' &&
      typeof data.viewport.low.latitude === 'number' &&
      typeof data.viewport.high.longitude === 'number' &&
      typeof data.viewport.low.longitude === 'number'
        ? {
            north: data.viewport.high.latitude,
            south: data.viewport.low.latitude,
            east: data.viewport.high.longitude,
            west: data.viewport.low.longitude,
          }
        : undefined;

    return {
      name: data.displayName?.text || fallbackLabel.split(',')[0].trim(),
      label: data.formattedAddress || fallbackLabel,
      lat: data.location.latitude,
      lng: data.location.longitude,
      viewport,
      altitude: 850,
    };
  } catch {
    return null;
  }
}

/**
 * Direct town/village lookup via Google Geocoding API (with Places text search fallback).
 */
export async function lookupTownByQuery(
  query: string,
  apiKey?: string,
  signal?: AbortSignal,
): Promise<TownLocation> {
  const trimmed = query.trim();
  if (!trimmed) {
    throw new Error('Enter a town or village name to explore.');
  }

  // Check presets first for zero-latency match
  const presetMatch = PRESET_TOWNS.find(
    (t) => t.name.toLowerCase() === trimmed.toLowerCase() || t.label.toLowerCase() === trimmed.toLowerCase(),
  );
  if (presetMatch) return presetMatch;

  if (!apiKey) {
    throw new Error('Google Maps API key is missing. Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to .env.local.');
  }

  // Try Google Geocoding API first
  const geocodeUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
    trimmed,
  )}&key=${encodeURIComponent(apiKey)}`;

  const geoRes = await fetch(geocodeUrl, { signal });
  if (geoRes.ok) {
    const geoData = (await geoRes.json()) as {
      status?: string;
      error_message?: string;
      results?: Array<{
        formatted_address?: string;
        address_components?: Array<{ long_name?: string; types?: string[] }>;
        geometry?: {
          location?: { lat?: number; lng?: number };
          viewport?: {
            northeast?: { lat?: number; lng?: number };
            southwest?: { lat?: number; lng?: number };
          };
        };
      }>;
    };

    if (geoData.status === 'OK' && geoData.results && geoData.results.length > 0) {
      const top = geoData.results[0];
      const lat = top.geometry?.location?.lat;
      const lng = top.geometry?.location?.lng;

      if (typeof lat === 'number' && typeof lng === 'number') {
        const locality =
          top.address_components?.find((c) => c.types?.includes('locality'))?.long_name ||
          top.address_components?.[0]?.long_name ||
          trimmed;
        const vp = top.geometry?.viewport;
        const viewport =
          vp?.northeast &&
          vp?.southwest &&
          typeof vp.northeast.lat === 'number' &&
          typeof vp.southwest.lat === 'number' &&
          typeof vp.northeast.lng === 'number' &&
          typeof vp.southwest.lng === 'number'
            ? {
                north: vp.northeast.lat,
                south: vp.southwest.lat,
                east: vp.northeast.lng,
                west: vp.southwest.lng,
              }
            : undefined;

        return {
          name: locality,
          label: top.formatted_address || trimmed,
          lat,
          lng,
          viewport,
          altitude: 850,
        };
      }
    }

    if (geoData.status === 'ZERO_RESULTS') {
      throw new Error(`No town or place found for "${trimmed}".`);
    }
  }

  // Fallback to Places API (New) text search
  const placesRes = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.location,places.viewport',
    },
    body: JSON.stringify({ textQuery: trimmed }),
  });

  if (placesRes.ok) {
    const placesData = (await placesRes.json()) as {
      places?: Array<{
        displayName?: { text?: string };
        formattedAddress?: string;
        location?: { latitude?: number; longitude?: number };
        viewport?: {
          low?: { latitude?: number; longitude?: number };
          high?: { latitude?: number; longitude?: number };
        };
      }>;
    };
    const first = placesData.places?.[0];
    if (first && typeof first.location?.latitude === 'number' && typeof first.location?.longitude === 'number') {
      return {
        name: first.displayName?.text || trimmed,
        label: first.formattedAddress || trimmed,
        lat: first.location.latitude,
        lng: first.location.longitude,
        altitude: 850,
      };
    }
  }

  // Fallback to Photon (OpenStreetMap) if Google APIs are not yet enabled on the key
  const photonMatches = await fetchPhotonSuggestions(trimmed, signal);
  const topPhoton = photonMatches[0];
  if (topPhoton && typeof topPhoton.lat === 'number' && typeof topPhoton.lng === 'number') {
    return {
      name: topPhoton.primaryText,
      label: topPhoton.fullText,
      lat: topPhoton.lat,
      lng: topPhoton.lng,
      altitude: 850,
    };
  }

  throw new Error(`Could not resolve "${trimmed}" via Google or OpenStreetMap lookup.`);
}
