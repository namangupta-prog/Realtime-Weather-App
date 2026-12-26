const OPEN_METEO_FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const GEOAPIFY_PROXY_BASE_URL = '/api/geocode';
const BIGDATACLOUD_REVERSE_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client';
const NOMINATIM_REVERSE_URL = 'https://nominatim.openstreetmap.org/reverse';

export const PRESET_OTHER_CITIES = [
  { id: 'london', name: 'London', region: 'United Kingdom', latitude: 51.5072, longitude: -0.1276 },
  { id: 'new-york', name: 'New York', region: 'United States', latitude: 40.7128, longitude: -74.006 },
  { id: 'bangladesh', name: 'Dhaka', displayName: 'Bangladesh', region: 'Bangladesh', latitude: 23.8103, longitude: 90.4125 },
  { id: 'canada', name: 'Toronto', displayName: 'Canada', region: 'Canada', latitude: 43.6532, longitude: -79.3832 },
];

export function mapWmoWeatherCode(code) {
  if (code === 0) return { condition: 'Clear Sky', icon: 'sunny' };
  if (code === 1) return { condition: 'Mainly Clear', icon: 'sunny' };
  if (code === 2) return { condition: 'Partly Cloudy', icon: 'partly-cloudy' };
  if (code === 3) return { condition: 'Overcast', icon: 'cloudy' };
  if (code === 45 || code === 48) return { condition: 'Foggy', icon: 'fog' };
  if ([51, 53, 55, 56, 57].includes(code)) return { condition: 'Drizzle', icon: 'rain' };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return { condition: code >= 65 || code >= 81 ? 'Heavy Rain' : 'Rain Showers', icon: 'rain' };
  }
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { condition: 'Snowfall', icon: 'snow' };
  if ([95, 96, 99].includes(code)) return { condition: 'Thunderclouds', icon: 'storm' };
  return { condition: 'Cloudy', icon: 'cloudy' };
}

export function formatWindDirection(degrees) {
  if (typeof degrees !== 'number' || Number.isNaN(degrees)) return 'Variable';
  const dirs = [
    'North',
    'North-East',
    'East',
    'South-East',
    'South',
    'South-West',
    'West',
    'North-West',
  ];
  const idx = Math.round((((degrees % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

function getUvDescription(uv) {
  if (uv <= 2) return 'Low UV';
  if (uv <= 5) return 'Moderate UV';
  if (uv <= 7) return 'High UV index';
  if (uv <= 10) return 'Very High UV';
  return 'Extreme UV';
}

function getCloudDescription(cloudPct) {
  if (cloudPct <= 15) return 'Clear gaps';
  if (cloudPct <= 45) return 'Scattered clouds';
  if (cloudPct <= 75) return 'Broken clouds';
  return 'Overcast sky';
}

function getHumidityDescription(humidity) {
  if (humidity < 35) return 'Dry air';
  if (humidity <= 60) return 'Comfortable';
  return 'High moisture';
}

function getRainDescription(precipMm) {
  if (precipMm <= 0) return 'Dry conditions';
  if (precipMm < 2.5) return 'Light rain';
  if (precipMm < 7.5) return 'Moderate rain';
  return 'Heavy showers';
}

export function formatLocationDate(timezone, date = new Date()) {
  try {
    const weekday = new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      timeZone: timezone,
    }).format(date);
    const day = new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      timeZone: timezone,
    }).format(date);
    const month = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      timeZone: timezone,
    }).format(date);
    return `${weekday}, ${day} ${month}`;
  } catch {
    return date.toDateString();
  }
}

export function formatLocationTime(timezone, date = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: timezone,
    }).format(date);
  } catch {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}

export function formatIsoClockTime(isoDateTime) {
  if (!isoDateTime || !isoDateTime.includes('T')) return '--:--';
  const timePart = isoDateTime.split('T')[1];
  const [hStr, mStr] = timePart.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return '--:--';
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatForecastDayName(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' }).format(utcDate);
}

export function formatForecastShortDate(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const dd = new Intl.DateTimeFormat('en-GB', { day: '2-digit', timeZone: 'UTC' }).format(utcDate);
  const mmm = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' }).format(utcDate);
  return `${dd} ${mmm}`;
}

function toMinutesOfDay(isoDateTime) {
  if (!isoDateTime || !isoDateTime.includes('T')) return null;
  const [hStr, mStr] = isoDateTime.split('T')[1].split(':');
  return Number(hStr) * 60 + Number(mStr);
}

function getLocalIsoMinutes(timezone, now = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: timezone,
    }).formatToParts(now);
    const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 0) % 24;
    const m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
    return h * 60 + m;
  } catch {
    return now.getHours() * 60 + now.getMinutes();
  }
}

function getLocalHourStamp(timezone, now = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat('sv-SE', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      hour12: false,
      timeZone: timezone,
    }).formatToParts(now);
    const y = parts.find((p) => p.type === 'year')?.value;
    const mo = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    const h = parts.find((p) => p.type === 'hour')?.value;
    return `${y}-${mo}-${d}T${h === '24' ? '00' : h}:00`;
  } catch {
    return '';
  }
}

export function computeSunProgress(sunriseIso, sunsetIso, timezone, now = new Date()) {
  const srMin = toMinutesOfDay(sunriseIso);
  const ssMin = toMinutesOfDay(sunsetIso);
  if (srMin === null || ssMin === null || ssMin <= srMin) return 0.5;
  const nowMin = getLocalIsoMinutes(timezone, now);
  if (nowMin <= srMin) return 0.04;
  if (nowMin >= ssMin) return 0.96;
  return Number(((nowMin - srMin) / (ssMin - srMin)).toFixed(3));
}

function formatTempTwoDigits(val) {
  const rounded = Math.round(val);
  if (rounded >= 0 && rounded < 10) return `0${rounded}°C`;
  return `${rounded}°C`;
}

export async function reverseGeocodeCoords(latitude, longitude, signal) {
  try {
    const url = `${BIGDATACLOUD_REVERSE_URL}?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}&localityLanguage=en`;
    const res = await fetch(url, { signal });
    if (res.ok) {
      const data = await res.json();
      const city = data.city || data.locality || data.principalSubdivision || '';
      const country = data.countryName || '';
      const countryCode = (data.countryCode || '').trim().toUpperCase();
      const state = data.principalSubdivision || '';
      if (city || country) {
        const label = [city, country].filter(Boolean).join(', ');
        const region = [state, country].filter(Boolean).join(', ');
        return { city: city || country, country, countryCode, label, region };
      }
    }
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
  }

  try {
    const nomUrl = `${NOMINATIM_REVERSE_URL}?format=jsonv2&lat=${encodeURIComponent(latitude)}&lon=${encodeURIComponent(longitude)}&accept-language=en`;
    const res = await fetch(nomUrl, { signal });
    if (res.ok) {
      const data = await res.json();
      const addr = data.address || {};
      const city =
        addr.city || addr.town || addr.village || addr.state_district || addr.state || '';
      const country = addr.country || '';
      const countryCode = (addr.country_code || '').trim().toUpperCase();
      const state = addr.state || '';
      if (city || country) {
        return {
          city: city || country,
          country,
          countryCode,
          label: [city, country].filter(Boolean).join(', '),
          region: [state, country].filter(Boolean).join(', '),
        };
      }
    }
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
  }

  return {
    city: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
    country: '',
    countryCode: '',
    label: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
    region: 'Detected Coordinates',
  };
}

const GEOAPIFY_PLACE_RESULT_TYPES = new Set([
  'country',
  'state',
  'county',
  'city',
  'town',
  'village',
  'hamlet',
  'suburb',
  'district',
  'locality',
  'borough',
  'quarter',
  'neighbourhood',
  'postcode',
]);

const GEOAPIFY_RESULT_TYPE_SCORES = {
  state: 420,
  city: 340,
  town: 270,
  county: 230,
  district: 220,
  locality: 200,
  suburb: 185,
  borough: 185,
  village: 170,
  quarter: 150,
  neighbourhood: 140,
  hamlet: 130,
  country: 120,
  postcode: 60,
};

const GEOCODE_CACHE = new Map();
const GEOCODE_CACHE_TTL_MS = 5 * 60 * 1000;

const COUNTRY_QUALIFIER_ALIASES = {
  uk: ['united kingdom', 'gb', 'england'],
  usa: ['united states', 'us'],
  us: ['united states'],
  uae: ['united arab emirates', 'ae'],
  russia: ['ru', 'russian federation'],
  india: ['in'],
};

function formatGeoapifyClassification(resultType, category = '') {
  switch ((resultType || '').toLowerCase()) {
    case 'country':
      return 'Country';
    case 'state':
      return 'State';
    case 'county':
      return 'District';
    case 'district':
      return 'District';
    case 'city':
      return 'City';
    case 'town':
      return 'Town';
    case 'village':
      return 'Village';
    case 'hamlet':
      return 'Hamlet';
    case 'suburb':
    case 'borough':
    case 'quarter':
    case 'neighbourhood':
    case 'locality':
      return 'Locality';
    case 'postcode':
      return 'Postal Area';
    default:
      if (category && category.includes('populated_place')) return 'Settlement';
      return '';
  }
}

function normalizeGeoText(value) {
  return (value || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function parseSearchQuery(rawQuery) {
  const trimmed = rawQuery.trim();
  const commaParts = trimmed
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  const cityTerm = commaParts[0] || trimmed;
  const qualifierTerm = commaParts.length > 1 ? commaParts.slice(1).join(' ') : '';
  return {
    trimmed,
    cityTerm,
    qualifierTerm,
  };
}

function isGeographicPlace(item) {
  const rt = (item.result_type || '').toLowerCase();
  if (GEOAPIFY_PLACE_RESULT_TYPES.has(rt)) return true;
  const cat = (item.category || '').toLowerCase();
  return (
    cat.startsWith('populated_place') ||
    cat.startsWith('administrative') ||
    cat.startsWith('boundary')
  );
}

function matchesQualifier(item, qualifierNorm) {
  if (!qualifierNorm) return false;

  const countryNorm = normalizeGeoText(item.country);
  const countryCodeNorm = normalizeGeoText(item.country_code);
  const stateNorm = normalizeGeoText(item.state || item.admin1);
  const countyNorm = normalizeGeoText(item.county || item.admin2);
  const cityNorm = normalizeGeoText(item.city);
  const formattedNorm = normalizeGeoText(item.formatted);

  const tokens = qualifierNorm.split(/[\s,]+/).filter(Boolean);
  if (tokens.length === 0) return false;

  return tokens.every((token) => {
    const candidates = [token, ...(COUNTRY_QUALIFIER_ALIASES[token] || [])];
    return candidates.some(
      (candidate) =>
        countryCodeNorm === candidate ||
        countryNorm === candidate ||
        countryNorm.includes(candidate) ||
        stateNorm === candidate ||
        stateNorm.includes(candidate) ||
        countyNorm.includes(candidate) ||
        cityNorm.includes(candidate) ||
        formattedNorm.includes(candidate)
    );
  });
}

export function scoreCityMatch(item, queryInput, userCountryCode = '') {
  const { cityTerm, qualifierTerm } =
    typeof queryInput === 'string' ? parseSearchQuery(queryInput) : queryInput;

  const cityRawLower = cityTerm.trim().toLowerCase();
  const cityNorm = normalizeGeoText(cityTerm);
  const qualifierNorm = normalizeGeoText(qualifierTerm);

  const nameRawLower = (item.name || '').trim().toLowerCase();
  const nameNorm = normalizeGeoText(item.name);
  const cityFieldNorm = normalizeGeoText(item.city);
  const formattedFirstNorm = normalizeGeoText((item.formatted || '').split(',')[0]);
  const stateNorm = normalizeGeoText(item.state || item.admin1);
  const countyNorm = normalizeGeoText(item.county || item.admin2);
  const suburbNorm = normalizeGeoText(item.suburb);
  const formattedNorm = normalizeGeoText(item.formatted);

  const itemCountryCode = (item.country_code || '').trim().toUpperCase();
  const normalizedUserCC = (userCountryCode || '').trim().toUpperCase();
  const inUserCountry = Boolean(normalizedUserCC && itemCountryCode === normalizedUserCC);
  const geoPlace = isGeographicPlace(item);
  const qualifierMatched = Boolean(qualifierNorm && matchesQualifier(item, qualifierNorm));

  const qualifierBoost = qualifierMatched ? 200000 : 0;

  let matchTier = 0;
  let exactSpellingBonus = 0;

  if (nameNorm === cityNorm) {
    // 1. Exact primary-name match (explicit qualifier > live GPS country > global)
    matchTier = inUserCountry ? 100000 : 80000;
    if (nameRawLower === cityRawLower) {
      exactSpellingBonus = 100;
    }
  } else if (
    formattedFirstNorm === cityNorm ||
    (cityFieldNorm === cityNorm && (item.result_type === 'city' || item.result_type === 'town'))
  ) {
    // Primary formatted city label matches exactly (e.g. Geoapify "Greater London" -> formatted "London, ENG, United Kingdom")
    matchTier = inUserCountry ? 100000 : 80000;
  } else if (nameNorm.startsWith(cityNorm)) {
    // 2. Prefix match on primary name
    matchTier = inUserCountry ? 60000 : 40000;
  } else if (
    suburbNorm === cityNorm ||
    stateNorm === cityNorm ||
    countyNorm === cityNorm
  ) {
    // 3. Exact administrative field match when primary field is more specific
    matchTier = inUserCountry ? 32000 : 28000;
  } else if (formattedNorm.includes(cityNorm) || nameNorm.includes(cityNorm)) {
    // 4. Alternative-name or partial match — always ranked strictly below exact/prefix primary names
    const isAltMatch = !nameNorm.includes(cityNorm);
    matchTier = isAltMatch
      ? inUserCountry
        ? 18000
        : 15000
      : inUserCountry
        ? 12000
        : 8000;
  }

  // Ensure non-settlement POIs (amenities/streets) never outrank populated places/admin settlements
  const placeQualityAdjustment = geoPlace ? 5000 : -40000;
  const typeBoost = GEOAPIFY_RESULT_TYPE_SCORES[(item.result_type || '').toLowerCase()] || 0;

  const rankObj = item.rank || {};
  const confidenceScore =
    typeof rankObj.confidence === 'number' ? Math.round(rankObj.confidence * 80) : 0;
  const importanceScore =
    typeof rankObj.importance === 'number' ? Math.round(rankObj.importance * 600) : 0;
  const popularityScore =
    typeof rankObj.popularity === 'number'
      ? Math.min(200, Math.round(rankObj.popularity * 40))
      : 0;

  return (
    qualifierBoost +
    matchTier +
    exactSpellingBonus +
    placeQualityAdjustment +
    typeBoost +
    confidenceScore +
    importanceScore +
    popularityScore
  );
}

function normalizeGeoapifyResult(raw) {
  const resultType = (raw.result_type || '').toLowerCase();
  const primaryName =
    raw.name ||
    (resultType ? raw[resultType] : '') ||
    raw.village ||
    raw.hamlet ||
    raw.suburb ||
    raw.locality ||
    raw.town ||
    raw.city ||
    raw.county ||
    raw.state ||
    raw.address_line1 ||
    '';

  const lat = Number(raw.lat);
  const lon = Number(raw.lon);
  if (!primaryName || !Number.isFinite(lat) || !Number.isFinite(lon)) return null;

  const state = raw.state || '';
  const county = raw.county || '';
  const cityField = raw.city || raw.town || raw.village || '';
  const suburb = raw.suburb || raw.quarter || raw.neighbourhood || '';
  const country = raw.country || '';
  const countryCode = (raw.country_code || '').trim().toUpperCase();
  const timezone =
    typeof raw.timezone === 'object' && raw.timezone !== null
      ? raw.timezone.name || ''
      : raw.timezone || '';

  return {
    place_id: raw.place_id || `${lat.toFixed(5)}-${lon.toFixed(5)}-${primaryName}`,
    name: primaryName,
    country,
    country_code: countryCode,
    state,
    county,
    city: cityField || primaryName,
    suburb,
    postcode: raw.postcode || '',
    lat,
    lon,
    result_type: resultType,
    category: raw.category || '',
    rank: raw.rank || null,
    timezone,
    formatted: raw.formatted || '',
    address_line1: raw.address_line1 || '',
    address_line2: raw.address_line2 || '',
  };
}

async function fetchGeoapifyProxy({ endpoint, text, limit = 40, bias, type, signal }) {
  const params = new URLSearchParams({
    text,
    limit: String(Math.min(100, Math.max(1, limit))),
    lang: 'en',
    format: 'json',
  });
  if (bias) params.set('bias', bias);
  if (type) params.set('type', type);

  const res = await fetch(`${GEOAPIFY_PROXY_BASE_URL}/${endpoint}?${params.toString()}`, {
    signal,
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(payload?.error || `Location search failed (${res.status})`);
  }

  const rawList = Array.isArray(payload?.results) ? payload.results : [];
  return rawList.map(normalizeGeoapifyResult).filter(Boolean);
}

function mergeDeduplicatedGeoapifyResults(resultLists) {
  const byPlaceId = new Map();
  const accepted = [];

  for (const list of resultLists) {
    for (const item of list) {
      if (byPlaceId.has(item.place_id)) continue;

      const normName = normalizeGeoText(item.name);
      const normState = normalizeGeoText(item.state);
      const normCounty = normalizeGeoText(item.county);
      const cc = item.country_code;
      const itemIsGeo = isGeographicPlace(item);

      const equivalentIndex = accepted.findIndex((existing) => {
        if (isGeographicPlace(existing) !== itemIsGeo) return false;
        if (normalizeGeoText(existing.name) !== normName) return false;
        if (existing.country_code !== cc) return false;

        const sameState =
          !normState ||
          !normalizeGeoText(existing.state) ||
          normalizeGeoText(existing.state) === normState;
        const sameCounty =
          !normCounty ||
          !normalizeGeoText(existing.county) ||
          normalizeGeoText(existing.county) === normCounty;

        if (!sameState && !sameCounty) return false;
        return (
          Math.abs(existing.lat - item.lat) < 0.04 && Math.abs(existing.lon - item.lon) < 0.04
        );
      });

      if (equivalentIndex === -1) {
        byPlaceId.set(item.place_id, item);
        accepted.push(item);
      } else {
        const existing = accepted[equivalentIndex];
        const existingImp = existing.rank?.importance || 0;
        const itemImp = item.rank?.importance || 0;
        if (itemImp > existingImp) {
          byPlaceId.set(item.place_id, item);
          accepted[equivalentIndex] = item;
        }
      }
    }
  }

  return accepted;
}

export async function searchCities(query, optionsOrSignal) {
  const parsed = parseSearchQuery(query);
  if (parsed.cityTerm.length < 2) return [];

  let countryCode = '';
  let userLat;
  let userLon;
  let signal;
  if (optionsOrSignal && typeof optionsOrSignal === 'object') {
    if ('aborted' in optionsOrSignal) {
      signal = optionsOrSignal;
    } else {
      countryCode = (optionsOrSignal.countryCode || '').trim().toUpperCase();
      userLat = optionsOrSignal.latitude;
      userLon = optionsOrSignal.longitude;
      signal = optionsOrSignal.signal;
    }
  }

  const hasCoords = Number.isFinite(userLat) && Number.isFinite(userLon);
  const coordKey = hasCoords ? `${userLat.toFixed(1)},${userLon.toFixed(1)}` : 'NOCOORDS';
  const cacheKey = `${parsed.trimmed.toLowerCase()}|${countryCode || 'GLOBAL'}|${coordKey}`;
  const cached = GEOCODE_CACHE.get(cacheKey);
  if (cached && Date.now() - cached.ts < GEOCODE_CACHE_TTL_MS) {
    return cached.results;
  }

  const hasQualifier = Boolean(parsed.qualifierTerm);
  const softBias = !hasQualifier
    ? [
        hasCoords ? `proximity:${userLon.toFixed(4)},${userLat.toFixed(4)}` : '',
        countryCode ? `countrycode:${countryCode.toLowerCase()}` : '',
      ]
        .filter(Boolean)
        .join('|')
    : '';

  const primaryRequests = [];

  if (softBias) {
    // Query A: Geoapify Autocomplete with soft live-GPS country/proximity bias
    primaryRequests.push(
      fetchGeoapifyProxy({
        endpoint: 'autocomplete',
        text: parsed.trimmed,
        limit: 40,
        bias: softBias,
        signal,
      })
    );
  }

  // Query B: Global unbiased Geoapify Autocomplete (so global cities are never crowded out)
  primaryRequests.push(
    fetchGeoapifyProxy({
      endpoint: 'autocomplete',
      text: parsed.trimmed,
      limit: 40,
      signal,
    }).catch((err) => {
      if (err?.name === 'AbortError' || !softBias) throw err;
      return [];
    })
  );

  const settledPrimary = await Promise.all(primaryRequests);
  let merged = mergeDeduplicatedGeoapifyResults(settledPrimary);

  const cityNorm = normalizeGeoText(parsed.cityTerm);
  const qualifierNorm = normalizeGeoText(parsed.qualifierTerm);

  const hasExactGeoPlaceInCountry = Boolean(
    countryCode &&
      merged.some(
        (r) =>
          isGeographicPlace(r) &&
          normalizeGeoText(r.name) === cityNorm &&
          r.country_code === countryCode
      )
  );

  const hasExactQualifiedPlace = Boolean(
    hasQualifier &&
      merged.some(
        (r) =>
          isGeographicPlace(r) &&
          normalizeGeoText(r.name) === cityNorm &&
          matchesQualifier(r, qualifierNorm)
      )
  );

  const hasExactGlobalPlace = merged.some(
    (r) => isGeographicPlace(r) && normalizeGeoText(r.name) === cityNorm
  );

  // Geoapify internal fallback: Forward Geocoding (/search) and targeted type=locality search
  const needsGeoapifyFallback =
    merged.length < 5 ||
    (hasQualifier && !hasExactQualifiedPlace) ||
    Boolean(countryCode && !hasQualifier && !hasExactGeoPlaceInCountry) ||
    (!hasQualifier && !hasExactGlobalPlace);

  if (needsGeoapifyFallback) {
    const fallbackRequests = [
      fetchGeoapifyProxy({
        endpoint: 'search',
        text: parsed.trimmed,
        limit: 50,
        bias: softBias || undefined,
        signal,
      }).catch((err) => {
        if (err?.name === 'AbortError') throw err;
        return [];
      }),
      fetchGeoapifyProxy({
        endpoint: 'autocomplete',
        text: parsed.trimmed,
        limit: 50,
        type: 'locality',
        bias: softBias || undefined,
        signal,
      }).catch((err) => {
        if (err?.name === 'AbortError') throw err;
        return [];
      }),
    ];

    if (hasQualifier && parsed.cityTerm !== parsed.trimmed) {
      fallbackRequests.push(
        fetchGeoapifyProxy({
          endpoint: 'search',
          text: parsed.cityTerm,
          limit: 50,
          type: 'locality',
          signal,
        }).catch((err) => {
          if (err?.name === 'AbortError') throw err;
          return [];
        })
      );
    }

    const fallbackResults = await Promise.all(fallbackRequests);
    merged = mergeDeduplicatedGeoapifyResults([merged, ...fallbackResults]);
  }

  // Filter out non-geographic POI noise (shops, fuel stations, streets) whenever geographic places exist
  const geographicOnly = merged.filter(isGeographicPlace);
  const candidatePool = geographicOnly.length > 0 ? geographicOnly : merged;

  const scored = candidatePool.map((item) => ({
    item,
    score: scoreCityMatch(item, parsed, countryCode),
  }));

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const impDiff = (b.item.rank?.importance || 0) - (a.item.rank?.importance || 0);
    if (impDiff !== 0) return impDiff;
    return String(a.item.place_id || '').localeCompare(String(b.item.place_id || ''));
  });

  const formattedResults = scored.map(({ item, score }) => {
    const subtitleParts = [];
    if (
      item.result_type !== 'city' &&
      item.city &&
      normalizeGeoText(item.city) !== normalizeGeoText(item.name)
    ) {
      subtitleParts.push(item.city);
    }
    if (
      item.county &&
      normalizeGeoText(item.county) !== normalizeGeoText(item.name) &&
      normalizeGeoText(item.county) !== normalizeGeoText(item.city) &&
      normalizeGeoText(item.county) !== normalizeGeoText(item.state)
    ) {
      subtitleParts.push(item.county);
    }
    if (
      item.state &&
      normalizeGeoText(item.state) !== normalizeGeoText(item.name)
    ) {
      subtitleParts.push(item.state);
    }
    if (item.country) {
      subtitleParts.push(item.country);
    }

    const labelParts = [item.name];
    if (
      item.state &&
      normalizeGeoText(item.state) !== normalizeGeoText(item.name)
    ) {
      labelParts.push(item.state);
    }
    if (item.country) {
      labelParts.push(item.country);
    }

    return {
      id: item.place_id,
      place_id: item.place_id,
      name: item.name,
      city: item.name,
      admin1: item.state,
      admin2: item.county,
      state: item.state,
      county: item.county,
      suburb: item.suburb,
      postcode: item.postcode,
      country: item.country,
      country_code: item.country_code,
      label: [item.name, item.country].filter(Boolean).join(', ') || item.formatted,
      fullLabel: labelParts.join(', '),
      region: subtitleParts.join(', '),
      latitude: item.lat,
      longitude: item.lon,
      lat: item.lat,
      lon: item.lon,
      result_type: item.result_type,
      category: item.category,
      rank: item.rank,
      classification: formatGeoapifyClassification(item.result_type, item.category),
      timezone: item.timezone,
      score,
    };
  });

  if (GEOCODE_CACHE.size >= 100) {
    const oldestKey = GEOCODE_CACHE.keys().next().value;
    GEOCODE_CACHE.delete(oldestKey);
  }
  GEOCODE_CACHE.set(cacheKey, { ts: Date.now(), results: formattedResults });

  return formattedResults;
}

export function transformForecastResponse(data, locationMeta, now = new Date()) {
  const timezone = data.timezone || 'UTC';
  const cur = data.current || {};
  const hourly = data.hourly || {};
  const daily = data.daily || {};

  const currentWmo = mapWmoWeatherCode(cur.weather_code);
  const currentTemp = Math.round(cur.temperature_2m ?? 0);
  const feelsLike = cur.apparent_temperature ?? currentTemp;
  const windSpeed = Math.round(cur.wind_speed_10m ?? 0);
  const windDir = formatWindDirection(cur.wind_direction_10m);
  const precipitation = Number((cur.precipitation ?? 0).toFixed(1));
  const humidity = Math.round(cur.relative_humidity_2m ?? 0);
  const cloudCover = Math.round(cur.cloud_cover ?? 0);

  // Determine current hour index in hourly arrays
  const hourlyTimes = Array.isArray(hourly.time) ? hourly.time : [];
  const hourlyTemps = Array.isArray(hourly.temperature_2m) ? hourly.temperature_2m : [];
  const hourlyCodes = Array.isArray(hourly.weather_code) ? hourly.weather_code : [];
  const hourlyUv = Array.isArray(hourly.uv_index) ? hourly.uv_index : [];

  const targetStamp = getLocalHourStamp(timezone, now);
  let curHourIdx = hourlyTimes.indexOf(targetStamp);
  if (curHourIdx < 0 && cur.time) {
    const hourPrefix = cur.time.slice(0, 13);
    curHourIdx = hourlyTimes.findIndex((t) => t.startsWith(hourPrefix));
  }
  if (curHourIdx < 0) curHourIdx = 0;

  const rawUv =
    hourlyUv[curHourIdx] ??
    (Array.isArray(daily.uv_index_max) ? daily.uv_index_max[0] : 0) ??
    0;
  const uvRounded = Math.round(rawUv);

  // 6 hourly slots anchored around the current hour (step 2h or 3h for clear thermal progression)
  const startOffset = Math.max(0, curHourIdx - 2);
  const hourlyPredictions = [];
  for (let i = 0; i < 6; i += 1) {
    const idx = Math.min(hourlyTimes.length - 1, startOffset + i * 2);
    const timeIso = hourlyTimes[idx];
    const hourLabel = timeIso ? timeIso.slice(11, 16) : '--:--';
    const wmo = mapWmoWeatherCode(hourlyCodes[idx]);
    const isCurrentSlot =
      idx === curHourIdx ||
      (i === 1 && curHourIdx >= startOffset + 1 && curHourIdx < startOffset + 3);
    hourlyPredictions.push({
      time: hourLabel,
      temp: Math.round(hourlyTemps[idx] ?? currentTemp),
      condition: wmo.condition,
      isCurrent: isCurrentSlot,
    });
  }
  if (!hourlyPredictions.some((p) => p.isCurrent) && hourlyPredictions.length > 0) {
    hourlyPredictions[0].isCurrent = true;
  }

  // Next 3 days forecast
  const dailyTimes = Array.isArray(daily.time) ? daily.time : [];
  const dailyCodes = Array.isArray(daily.weather_code) ? daily.weather_code : [];
  const dailyMax = Array.isArray(daily.temperature_2m_max) ? daily.temperature_2m_max : [];
  const forecastDays = [1, 2, 3]
    .filter((i) => i < dailyTimes.length)
    .map((i) => {
      const wmo = mapWmoWeatherCode(dailyCodes[i]);
      return {
        id: dailyTimes[i],
        day: formatForecastDayName(dailyTimes[i]),
        date: formatForecastShortDate(dailyTimes[i]),
        temp: `${Math.round(dailyMax[i] ?? currentTemp)}°C`,
        condition: wmo.condition,
        icon: wmo.icon,
      };
    });

  const sunriseTodayIso = Array.isArray(daily.sunrise) ? daily.sunrise[0] : null;
  const sunsetTodayIso = Array.isArray(daily.sunset) ? daily.sunset[0] : null;
  const sunriseTomorrowIso = Array.isArray(daily.sunrise) ? daily.sunrise[1] : null;
  const sunsetTomorrowIso = Array.isArray(daily.sunset) ? daily.sunset[1] : null;

  const fallbackCityName = timezone.includes('/')
    ? timezone.split('/').pop().replace(/_/g, ' ')
    : 'Current Location';

  const resolvedLabel = locationMeta?.label || fallbackCityName;
  const resolvedRegion = locationMeta?.region || timezone.replace(/_/g, ' ');

  return {
    location: {
      city: locationMeta?.city || fallbackCityName,
      label: resolvedLabel,
      region: resolvedRegion,
      timezone,
      dateLabel: formatLocationDate(timezone, now),
      latitude: data.latitude,
      longitude: data.longitude,
    },
    current: {
      temperature: currentTemp,
      unit: '°C',
      condition: currentWmo.condition,
      icon: currentWmo.icon,
      dayLabel: 'Today',
      subtitle: `${windDir} winds · ${windSpeed} km/h · Local time ${formatLocationTime(timezone, now)}`,
    },
    forecastDays,
    highlights: [
      {
        id: 'feels-like',
        title: 'Feels Like',
        condition:
          feelsLike > currentTemp + 1
            ? 'Warmer than actual'
            : feelsLike < currentTemp - 1
              ? 'Cooler breeze'
              : 'Matches actual',
        value: formatTempTwoDigits(feelsLike),
        accent: '#5968FF',
      },
      {
        id: 'wind',
        title: 'Wind',
        condition: windDir,
        value: `${windSpeed} km/h`,
        accent: '#4B83FF',
      },
      {
        id: 'rain',
        title: 'Rain Amount',
        condition: getRainDescription(precipitation),
        value: `${precipitation.toFixed(1)} mm`,
        accent: '#5968FF',
      },
      {
        id: 'humidity',
        title: 'Humidity',
        condition: getHumidityDescription(humidity),
        value: `${humidity}%`,
        accent: '#4B83FF',
      },
      {
        id: 'uv',
        title: 'Ultraviolet',
        condition: getUvDescription(uvRounded),
        value: `${uvRounded}`,
        accent: '#F59E0B',
      },
      {
        id: 'cloud-cover',
        title: 'Cloud Cover',
        condition: getCloudDescription(cloudCover),
        value: `${cloudCover}%`,
        accent: '#6E7BFF',
      },
    ],
    hourlyPredictions,
    sunData: {
      currentTime: formatLocationTime(timezone, now),
      progress: computeSunProgress(sunriseTodayIso, sunsetTodayIso, timezone, now),
      sunrise: formatIsoClockTime(sunriseTodayIso),
      sunset: formatIsoClockTime(sunsetTodayIso),
      tomorrowSunrise: formatIsoClockTime(sunriseTomorrowIso),
      tomorrowSunset: formatIsoClockTime(sunsetTomorrowIso),
      sunriseIso: sunriseTodayIso,
      sunsetIso: sunsetTodayIso,
    },
  };
}

export async function fetchWeatherForLocation({ latitude, longitude, label, region, city }, signal) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m',
    hourly: 'temperature_2m,weather_code,uv_index',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max',
    timezone: 'auto',
    forecast_days: '4',
  });

  const res = await fetch(`${OPEN_METEO_FORECAST_URL}?${params.toString()}`, { signal });
  if (!res.ok) {
    throw new Error(`Weather API error (${res.status})`);
  }
  const data = await res.json();
  return transformForecastResponse(data, { city, label, region });
}

export async function fetchOtherCitiesWeather(signal) {
  const lats = PRESET_OTHER_CITIES.map((c) => c.latitude).join(',');
  const lons = PRESET_OTHER_CITIES.map((c) => c.longitude).join(',');

  const params = new URLSearchParams({
    latitude: lats,
    longitude: lons,
    current: 'temperature_2m,weather_code',
    daily: 'temperature_2m_max,temperature_2m_min',
    timezone: 'auto',
    forecast_days: '1',
  });

  const res = await fetch(`${OPEN_METEO_FORECAST_URL}?${params.toString()}`, { signal });
  if (!res.ok) {
    throw new Error(`Cities weather fetch failed (${res.status})`);
  }

  const raw = await res.json();
  const list = Array.isArray(raw) ? raw : [raw];

  return PRESET_OTHER_CITIES.map((preset, idx) => {
    const item = list[idx] || {};
    const cur = item.current || {};
    const daily = item.daily || {};
    const wmo = mapWmoWeatherCode(cur.weather_code);
    const tempVal = Math.round(cur.temperature_2m ?? 0);
    const highVal = Math.round((daily.temperature_2m_max && daily.temperature_2m_max[0]) ?? tempVal);
    const lowVal = Math.round((daily.temperature_2m_min && daily.temperature_2m_min[0]) ?? tempVal);

    return {
      id: preset.id,
      city: preset.displayName || preset.name,
      searchName: preset.name,
      label: `${preset.name}, ${preset.region}`,
      region: preset.region,
      latitude: preset.latitude,
      longitude: preset.longitude,
      condition: wmo.condition,
      icon: wmo.icon,
      temp: formatTempTwoDigits(tempVal),
      high: `${highVal}°`,
      low: `${lowVal}°`,
    };
  });
}
