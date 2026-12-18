const OPEN_METEO_FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const OPEN_METEO_GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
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
      const state = data.principalSubdivision || '';
      if (city || country) {
        const label = [city, country].filter(Boolean).join(', ');
        const region = [state, country].filter(Boolean).join(', ');
        return { city: city || country, country, label, region };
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
      const state = addr.state || '';
      if (city || country) {
        return {
          city: city || country,
          country,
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
    label: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
    region: 'Detected Coordinates',
  };
}

function scoreCityMatch(item, queryLower) {
  const nameLower = (item.name || '').trim().toLowerCase();
  const adminLower = (item.admin1 || '').trim().toLowerCase();

  let matchTier = 0;
  if (nameLower === queryLower) {
    matchTier = 4000;
  } else if (nameLower.startsWith(queryLower)) {
    matchTier = 3000;
  } else if (nameLower.includes(queryLower)) {
    matchTier = 2000;
  } else if (adminLower.includes(queryLower)) {
    matchTier = 1000;
  }

  // Prefer capitals & major populated settlements within the same name-match tier
  const featureBoost =
    item.feature_code === 'PPLC'
      ? 240
      : item.feature_code === 'PPLA'
        ? 180
        : item.feature_code === 'PPLA2'
          ? 120
          : item.feature_code === 'PPL'
            ? 60
            : 0;

  const popScore = item.population > 0 ? Math.log10(item.population + 1) * 45 : 0;
  return matchTier + featureBoost + popScore;
}

export async function searchCities(query, signal) {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = `${OPEN_METEO_GEOCODE_URL}?name=${encodeURIComponent(trimmed)}&count=15&language=en&format=json`;
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`City search failed (${res.status})`);
  }

  const data = await res.json();
  const rawResults = Array.isArray(data.results) ? data.results : [];
  const queryLower = trimmed.toLowerCase();

  const sorted = [...rawResults].sort(
    (a, b) => scoreCityMatch(b, queryLower) - scoreCityMatch(a, queryLower)
  );

  // Deduplicate entries that share the exact same (city, admin1, country)
  const seen = new Set();
  const formatted = [];

  for (const item of sorted) {
    const city = item.name || '';
    const admin1 = item.admin1 || '';
    const country = item.country || '';
    const dedupeKey = `${city.toLowerCase()}|${admin1.toLowerCase()}|${country.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const subtitleParts = [];
    if (admin1 && admin1.toLowerCase() !== city.toLowerCase()) {
      subtitleParts.push(admin1);
    } else if (admin1) {
      subtitleParts.push(admin1);
    }
    if (country) {
      subtitleParts.push(country);
    }

    formatted.push({
      id: `${item.id}-${item.latitude}-${item.longitude}`,
      city,
      admin1,
      country,
      label: [city, country].filter(Boolean).join(', '),
      region: subtitleParts.join(', '),
      latitude: item.latitude,
      longitude: item.longitude,
      timezone: item.timezone,
      population: item.population || 0,
    });
  }

  return formatted;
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
