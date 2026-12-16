import {logError, logInfo, logWarn} from '~/lib/log';

export const ORIGIN = {lat: 35.7869, lng: -86.675};
export const DELIVERY_RADIUS_MI = 30;
export const EARTH_RADIUS_MI = 3958.8;
export const METERS_PER_MI = 1609.34;

export const CHECK_STATUS = {
  empty: 'empty',
  notFound: 'not-found',
  failed: 'failed',
  inRange: 'in-range',
  outOfRange: 'out-of-range',
};

export const GEOCODE_PRECISION = {
  street: 'street',
  zip: 'zip',
};

const CENSUS_URL =
  'https://geocoding.geo.census.gov/geocoder/locations/onelineaddress';
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const GEOCODE_UA = 'FizzyLeafDelivery/1.0 (fizzyleaf.com; local-delivery-check)';
const GEOCODE_MS = 8000;

export function haversineMiles(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_MI * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function isVisitorInDeliveryArea(headers) {
  const lat = parseFloat(headers.get('oxygen-buyer-latitude'));
  const lng = parseFloat(headers.get('oxygen-buyer-longitude'));
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  return haversineMiles(ORIGIN.lat, ORIGIN.lng, lat, lng) <= DELIVERY_RADIUS_MI;
}

export async function checkDeliveryAddress(address) {
  const trimmed = address.trim();
  if (!trimmed) return {status: CHECK_STATUS.empty, query: trimmed};

  let hit;
  try {
    hit = await geocodeAddress(trimmed);
  } catch (error) {
    logError('delivery', 'geocode threw', {
      query: trimmed,
      message: error instanceof Error ? error.message : String(error),
    });
    return {status: CHECK_STATUS.failed, query: trimmed};
  }
  if (!hit) {
    logWarn('delivery', 'geocode found nothing', {query: trimmed});
    return {status: CHECK_STATUS.notFound, query: trimmed};
  }

  const miles = haversineMiles(ORIGIN.lat, ORIGIN.lng, hit.lat, hit.lng);
  const status =
    miles <= DELIVERY_RADIUS_MI
      ? CHECK_STATUS.inRange
      : CHECK_STATUS.outOfRange;
  logInfo('delivery', 'geocode ok', {
    query: trimmed,
    status,
    miles: Number(miles.toFixed(1)),
    precision: hit.precision,
    displayName: hit.displayName,
  });
  return {
    status,
    query: trimmed,
    hit,
    miles,
  };
}

export async function geocodeAddress(address) {
  const queries = addressQueries(address);
  for (const query of queries) {
    const hit = await geocodeWithCensus(query);
    if (hit) {
      logInfo('delivery', 'census hit', {query});
      return withPrecision(hit, GEOCODE_PRECISION.street);
    }
  }
  logInfo('delivery', 'census miss — trying Nominatim', {queries});
  for (const query of queries) {
    const hit = await geocodeWithNominatim(query);
    if (hit) {
      logInfo('delivery', 'nominatim hit', {query});
      return withPrecision(hit, GEOCODE_PRECISION.street);
    }
  }
  logInfo('delivery', 'nominatim miss — trying ZIP');
  const zipHit = await geocodeExtractedZip(address);
  if (zipHit) logInfo('delivery', 'zip hit', {zip: zipHit.zip});
  return zipHit;
}

function addressQueries(address) {
  const trimmed = address.trim();
  const expanded = trimmed
    .replace(/\bhwy\b/gi, 'Highway')
    .replace(/\bpkwy\b/gi, 'Parkway')
    .replace(/\brt\b/gi, 'Route');
  return uniqueNonEmpty([trimmed, expanded]);
}

async function geocodeWithCensus(query) {
  const url =
    `${CENSUS_URL}?benchmark=Public_AR_Current&format=json&address=` +
    encodeURIComponent(query);
  const data = await fetchJson(url, {});
  const match = data?.result?.addressMatches?.[0];
  if (!match?.coordinates) return null;
  const lat = Number(match.coordinates.y);
  const lng = Number(match.coordinates.x);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return {
    lat,
    lng,
    displayName: match.matchedAddress || query,
  };
}

async function geocodeExtractedZip(address) {
  const zip = lastUsZip(address);
  if (!zip) return null;
  const hit =
    (await geocodeWithNominatimPostal(zip)) || (await geocodeWithZippopotam(zip));
  if (!hit) return null;
  return withPrecision(
    {
      ...hit,
      displayName: hit.displayName || `ZIP ${zip}`,
      zip,
    },
    GEOCODE_PRECISION.zip,
  );
}

async function geocodeWithNominatim(query) {
  return parseNominatimHit(
    await fetchNominatim({
      q: query,
      format: 'json',
      limit: '1',
      countrycodes: 'us',
    }),
    query,
  );
}

async function geocodeWithNominatimPostal(zip) {
  return parseNominatimHit(
    await fetchNominatim({
      postalcode: zip,
      format: 'json',
      limit: '1',
      countrycodes: 'us',
    }),
    `ZIP ${zip}`,
  );
}

async function geocodeWithZippopotam(zip) {
  const data = await fetchJson(`https://api.zippopotam.us/us/${zip}`, {});
  const place = data?.places?.[0];
  if (!place) return null;
  const lat = Number(place.latitude);
  const lng = Number(place.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const city = place['place name'];
  const state = place['state abbreviation'];
  return {
    lat,
    lng,
    displayName: [city, state, zip].filter(Boolean).join(', '),
  };
}

async function fetchNominatim(params) {
  const search = new URLSearchParams(params);
  return fetchJson(`${NOMINATIM_URL}?${search}`, {
    headers: {
      Accept: 'application/json',
      'Accept-Language': 'en',
      'User-Agent': GEOCODE_UA,
    },
  });
}

function parseNominatimHit(data, fallbackName) {
  const hit = Array.isArray(data) ? data[0] : null;
  if (!hit || hit.lat == null || hit.lon == null) return null;
  const lat = Number(hit.lat);
  const lng = Number(hit.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return {
    lat,
    lng,
    displayName: hit.display_name || fallbackName,
  };
}

function lastUsZip(address) {
  const matches = address.match(/\b\d{5}(?:-\d{4})?\b/g);
  if (!matches) return null;
  return matches.at(-1).slice(0, 5);
}

function withPrecision(hit, precision) {
  return {...hit, precision};
}

async function fetchJson(url, init) {
  try {
    const response = await fetch(url, {
      ...init,
      signal: AbortSignal.timeout(GEOCODE_MS),
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

function uniqueNonEmpty(values) {
  const seen = new Set();
  const out = [];
  for (const value of values) {
    const key = value.trim();
    if (!key || seen.has(key.toLowerCase())) continue;
    seen.add(key.toLowerCase());
    out.push(key);
  }
  return out;
}
