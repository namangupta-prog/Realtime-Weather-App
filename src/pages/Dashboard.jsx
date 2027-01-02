import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import MyLocationRoundedIcon from '@mui/icons-material/MyLocationRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import TopNavigation from '../components/dashboard/TopNavigation';
import CurrentWeather from '../components/dashboard/CurrentWeather';
import WeatherHighlights from '../components/dashboard/WeatherHighlights';
import TemperatureChart from '../components/dashboard/TemperatureChart';
import OtherCities from '../components/dashboard/OtherCities';
import SunriseSunset from '../components/dashboard/SunriseSunset';
import {
  PRESET_OTHER_CITIES,
  computeSunProgress,
  fetchOtherCitiesWeather,
  fetchWeatherForLocation,
  formatLocationDate,
  formatLocationTime,
  reverseGeocodeCoords,
  searchCities,
} from '../services/weatherApi';

const REFRESH_INTERVAL_MS = 10 * 60 * 1000;
const CLOCK_TICK_MS = 30 * 1000;

const FALLBACK_COORDS = {
  latitude: 51.5072,
  longitude: -0.1276,
  city: 'London',
  label: 'London, United Kingdom',
  region: 'United Kingdom',
};

function getGeolocationErrorNotice(error) {
  if (!error) {
    return 'Unable to detect your location automatically. Search for any city above or retry.';
  }
  if (error.code === 1) {
    return 'Location permission was denied. Search for your city above or click Retry Location after enabling permission.';
  }
  if (error.code === 2) {
    return 'Your location is currently unavailable. Search for a city above or retry location detection.';
  }
  if (error.code === 3) {
    return 'Location detection timed out. Search for a city above or retry location detection.';
  }
  return 'Could not detect your location automatically. Search for a city above or retry.';
}

export default function Dashboard({ onNavigate, themeMode, onToggleTheme }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  const [geoStatus, setGeoStatus] = useState('locating'); // locating | granted | denied | unavailable | timeout | unsupported
  const [geoNotice, setGeoNotice] = useState('');
  const [isCustomLocation, setIsCustomLocation] = useState(false);
  const [activeCoords, setActiveCoords] = useState(null);
  const [detectedCoords, setDetectedCoords] = useState(null);

  const [weatherData, setWeatherData] = useState(null);
  const [otherCities, setOtherCities] = useState(() =>
    PRESET_OTHER_CITIES.map((c) => ({
      id: c.id,
      city: c.displayName || c.name,
      searchName: c.name,
      label: `${c.name}, ${c.region}`,
      region: c.region,
      latitude: c.latitude,
      longitude: c.longitude,
      condition: 'Loading...',
      icon: 'partly-cloudy',
      temp: '--°',
      high: '--',
      low: '--',
    }))
  );

  const [isLoadingWeather, setIsLoadingWeather] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [weatherError, setWeatherError] = useState('');
  const [lastUpdatedAt, setLastUpdatedAt] = useState(null);
  const [nowTick, setNowTick] = useState(() => new Date());

  const weatherAbortRef = useRef(null);
  const citiesAbortRef = useRef(null);
  const geoRequestIdRef = useRef(0);
  const hasWeatherRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    hasWeatherRef.current = Boolean(weatherData);
  }, [weatherData]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      weatherAbortRef.current?.abort();
      citiesAbortRef.current?.abort();
    };
  }, []);

  const loadWeatherForCoords = useCallback(async (coords, { silent = false } = {}) => {
    if (!coords) return;

    weatherAbortRef.current?.abort();
    const controller = new AbortController();
    weatherAbortRef.current = controller;

    if (silent) {
      setIsRefreshing(true);
    } else {
      setIsLoadingWeather((prev) => (hasWeatherRef.current ? prev : true));
      setIsRefreshing(hasWeatherRef.current);
    }
    setWeatherError('');

    try {
      const nextWeather = await fetchWeatherForLocation(coords, controller.signal);
      if (!isMountedRef.current || controller.signal.aborted) return;
      setWeatherData(nextWeather);
      setLastUpdatedAt(new Date());
      setNowTick(new Date());
    } catch (err) {
      if (err?.name === 'AbortError' || !isMountedRef.current) return;
      setWeatherError('Could not load live weather data right now. Please try refreshing.');
    } finally {
      if (isMountedRef.current && !controller.signal.aborted) {
        setIsLoadingWeather(false);
        setIsRefreshing(false);
      }
    }
  }, []);

  const loadOtherCities = useCallback(async () => {
    citiesAbortRef.current?.abort();
    const controller = new AbortController();
    citiesAbortRef.current = controller;

    try {
      const list = await fetchOtherCitiesWeather(controller.signal);
      if (!isMountedRef.current || controller.signal.aborted) return;
      setOtherCities(list);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      // Keep non-blocking fallback if secondary cities fail
    }
  }, []);

  const detectCurrentLocation = useCallback(() => {
    const requestId = geoRequestIdRef.current + 1;
    geoRequestIdRef.current = requestId;

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoStatus('unsupported');
      setGeoNotice(
        'Geolocation is not supported in this browser. Search for your city above to load live weather.'
      );
      setIsCustomLocation(false);
      setActiveCoords((prev) => {
        if (prev) return prev;
        loadWeatherForCoords(FALLBACK_COORDS);
        return FALLBACK_COORDS;
      });
      return;
    }

    setGeoStatus('locating');
    setGeoNotice('');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        if (!isMountedRef.current || geoRequestIdRef.current !== requestId) return;

        const { latitude, longitude } = position.coords;
        setGeoStatus('granted');
        setGeoNotice('');
        setIsCustomLocation(false);

        const baseCoords = { latitude, longitude, city: '', label: '', region: '' };
        setDetectedCoords(baseCoords);
        setActiveCoords(baseCoords);

        weatherAbortRef.current?.abort();
        const controller = new AbortController();
        weatherAbortRef.current = controller;
        const weatherPromise = fetchWeatherForLocation(baseCoords, controller.signal);
        const geoPromise = reverseGeocodeCoords(latitude, longitude, controller.signal);

        setIsRefreshing(hasWeatherRef.current);
        setWeatherError('');

        try {
          const [resolvedPlace, forecast] = await Promise.all([
            geoPromise.catch(() => ({ city: '', countryCode: '', label: '', region: '' })),
            weatherPromise,
          ]);
          if (!isMountedRef.current || controller.signal.aborted || geoRequestIdRef.current !== requestId) return;

          const mergedCoords = {
            latitude,
            longitude,
            city: resolvedPlace.city || forecast.location.city,
            countryCode: resolvedPlace.countryCode || '',
            label: resolvedPlace.label || forecast.location.label,
            region: resolvedPlace.region || forecast.location.region,
          };

          setDetectedCoords(mergedCoords);
          setActiveCoords(mergedCoords);
          setWeatherData({
            ...forecast,
            location: {
              ...forecast.location,
              city: mergedCoords.city,
              label: mergedCoords.label,
              region: mergedCoords.region,
            },
          });
          setLastUpdatedAt(new Date());
          setNowTick(new Date());
          setIsLoadingWeather(false);
          setIsRefreshing(false);
        } catch (err) {
          if (err?.name === 'AbortError' || !isMountedRef.current || controller.signal.aborted) return;
          setWeatherError('Could not load live weather for your location. Please try refreshing.');
          setIsLoadingWeather(false);
          setIsRefreshing(false);
        }
      },
      (err) => {
        if (!isMountedRef.current || geoRequestIdRef.current !== requestId) return;

        const status =
          err?.code === 1
            ? 'denied'
            : err?.code === 2
              ? 'unavailable'
              : err?.code === 3
                ? 'timeout'
                : 'unavailable';

        setGeoStatus(status);
        setGeoNotice(getGeolocationErrorNotice(err));
        setActiveCoords((prev) => {
          if (prev) return prev;
          loadWeatherForCoords(FALLBACK_COORDS);
          return FALLBACK_COORDS;
        });
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  }, [loadWeatherForCoords]);

  // Initial location detection + initial Other Cities load
  useEffect(() => {
    detectCurrentLocation();
    loadOtherCities();
  }, []);

  // Periodic automatic weather refresh (every 10 minutes)
  useEffect(() => {
    if (!activeCoords) return undefined;
    const timer = window.setInterval(() => {
      loadWeatherForCoords(activeCoords, { silent: true });
      loadOtherCities();
    }, REFRESH_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [activeCoords, loadWeatherForCoords, loadOtherCities]);

  // Local time tick every 30s so timezone date/clock/sunrise progress stay live
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowTick(new Date());
    }, CLOCK_TICK_MS);
    return () => window.clearInterval(timer);
  }, []);

  // Debounced city autocomplete search
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      setSearchError('');
      return undefined;
    }

    const controller = new AbortController();
    setIsSearching(true);
    setSearchError('');

    const timer = window.setTimeout(async () => {
      try {
        const results = await searchCities(trimmed, {
          countryCode: detectedCoords?.countryCode || '',
          latitude: detectedCoords?.latitude,
          longitude: detectedCoords?.longitude,
          signal: controller.signal,
        });
        if (!isMountedRef.current || controller.signal.aborted) return;
        setSearchResults(results);
        setIsSearching(false);
      } catch (err) {
        if (err?.name === 'AbortError' || !isMountedRef.current) return;
        setSearchError(err?.message || 'Could not fetch city suggestions.');
        setSearchResults([]);
        setIsSearching(false);
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, detectedCoords?.countryCode]);

  const handleSelectCity = (cityObj) => {
    geoRequestIdRef.current += 1;
    const coords = {
      latitude: cityObj.latitude,
      longitude: cityObj.longitude,
      city: cityObj.city,
      label: cityObj.label || cityObj.city,
      region: cityObj.region || cityObj.country || '',
    };
    setSearchQuery('');
    setSearchResults([]);
    setIsCustomLocation(true);
    setGeoNotice('');
    setActiveCoords(coords);
    loadWeatherForCoords(coords);
  };

  const handleUseCurrentLocation = () => {
    if (detectedCoords && detectedCoords.label) {
      setIsCustomLocation(false);
      setGeoNotice('');
      setActiveCoords(detectedCoords);
      loadWeatherForCoords(detectedCoords);
      return;
    }
    detectCurrentLocation();
  };

  const handleManualRefresh = () => {
    if (activeCoords) {
      loadWeatherForCoords(activeCoords, { silent: true });
      loadOtherCities();
    } else {
      detectCurrentLocation();
      loadOtherCities();
    }
  };

  // Derive live timezone-aware clock & date labels
  const activeTimezone = weatherData?.location?.timezone;
  const liveDateLabel = activeTimezone
    ? formatLocationDate(activeTimezone, nowTick)
    : weatherData?.location?.dateLabel || '';
  const liveClockLabel = activeTimezone
    ? formatLocationTime(activeTimezone, nowTick)
    : weatherData?.sunData?.currentTime || '--:--';
  const liveSunData = weatherData
    ? {
        ...weatherData.sunData,
        currentTime: liveClockLabel,
        progress: computeSunProgress(
          weatherData.sunData.sunriseIso,
          weatherData.sunData.sunsetIso,
          activeTimezone,
          nowTick
        ),
      }
    : null;

  const updatedTimeText = lastUpdatedAt
    ? `Updated ${lastUpdatedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    : '';

  const locationLabel =
    geoStatus === 'locating' && !weatherData
      ? 'Detecting location...'
      : weatherData?.location?.label || 'Select a location';

  const locationSubtitle =
    geoStatus === 'locating' && !isCustomLocation
      ? 'Requesting browser location permission...'
      : isCustomLocation
        ? `Selected Location${updatedTimeText ? ` · ${updatedTimeText}` : ''}`
        : geoStatus === 'granted'
          ? `Detected Location${updatedTimeText ? ` · ${updatedTimeText}` : ''}`
          : `Fallback Preview · Location not detected${updatedTimeText ? ` · ${updatedTimeText}` : ''}`;

  return (
    <Box sx={{ width: '100%', maxWidth: 1440, mx: 'auto', minWidth: 0 }}>
      <TopNavigation
        locationLabel={locationLabel}
        locationSubtitle={locationSubtitle}
        isCustomLocation={isCustomLocation}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchResults={searchResults}
        isSearching={isSearching}
        searchError={searchError}
        onSelectCity={handleSelectCity}
        onUseCurrentLocation={handleUseCurrentLocation}
        onRefresh={handleManualRefresh}
        isRefreshing={isRefreshing}
        themeMode={themeMode}
        onToggleTheme={onToggleTheme}
        onNavigate={onNavigate}
      />

      {geoNotice && !isCustomLocation && (
        <Alert
          severity="info"
          sx={{
            mb: 2.25,
            borderRadius: '16px',
            alignItems: 'center',
          }}
          action={
            <Button
              size="small"
              color="primary"
              startIcon={<MyLocationRoundedIcon sx={{ fontSize: 16 }} />}
              onClick={detectCurrentLocation}
              sx={{ fontWeight: 600, textTransform: 'none', whiteSpace: 'nowrap' }}
            >
              Retry Location
            </Button>
          }
        >
          {geoNotice}
        </Alert>
      )}

      {weatherError && (
        <Alert
          severity="warning"
          sx={{
            mb: 2.25,
            borderRadius: '16px',
            alignItems: 'center',
          }}
          action={
            <Button
              size="small"
              color="inherit"
              startIcon={<RefreshRoundedIcon sx={{ fontSize: 16 }} />}
              onClick={handleManualRefresh}
              sx={{ fontWeight: 600, textTransform: 'none', whiteSpace: 'nowrap' }}
            >
              Retry
            </Button>
          }
        >
          {weatherError}
        </Alert>
      )}

      {isLoadingWeather && !weatherData ? (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              lg: 'minmax(0, 1fr) 330px',
              xl: 'minmax(0, 1fr) 356px',
            },
            gap: { xs: 2.5, lg: 3 },
          }}
        >
          <Stack spacing={3}>
            <Skeleton variant="rounded" height={235} sx={{ borderRadius: '26px' }} />
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
                gap: 1.75,
              }}
            >
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <Skeleton key={idx} variant="rounded" height={116} sx={{ borderRadius: '20px' }} />
              ))}
            </Box>
            <Skeleton variant="rounded" height={260} sx={{ borderRadius: '24px' }} />
          </Stack>
          <Stack spacing={3}>
            <Skeleton variant="rounded" height={265} sx={{ borderRadius: '24px' }} />
            <Skeleton variant="rounded" height={450} sx={{ borderRadius: '24px' }} />
          </Stack>
        </Box>
      ) : weatherData ? (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              lg: 'minmax(0, 1fr) 330px',
              xl: 'minmax(0, 1fr) 356px',
            },
            gap: { xs: 2.5, lg: 3 },
            alignItems: 'start',
            minWidth: 0,
          }}
        >
          {/* Center Main Column */}
          <Stack spacing={{ xs: 2.5, md: 3 }} sx={{ minWidth: 0 }}>
            <CurrentWeather
              current={weatherData.current}
              dateLabel={liveDateLabel}
              forecastDays={weatherData.forecastDays}
              onOpenStats={() => onNavigate?.('analytics')}
            />

            <WeatherHighlights highlights={weatherData.highlights} />

            <TemperatureChart data={weatherData.hourlyPredictions} />
          </Stack>

          {/* Right Side Panel */}
          <Stack spacing={{ xs: 2.5, md: 3 }} sx={{ minWidth: 0 }}>
            <SunriseSunset sunData={liveSunData} />

            <OtherCities cities={otherCities} onSelectCity={handleSelectCity} />
          </Stack>
        </Box>
      ) : (
        <Box sx={{ py: 6, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            Search for a city above or retry location detection to view live weather.
          </Typography>
        </Box>
      )}
    </Box>
  );
}
