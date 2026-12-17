import { Box, ButtonBase, Stack, Typography } from '@mui/material';
import { ForecastWeatherIcon } from './WeatherIcons';

export default function CityWeatherCard({ cityData, imageSrc, onSelect }) {
  return (
    <ButtonBase
      type="button"
      onClick={() => onSelect?.(cityData)}
      aria-label={`${cityData.city} weather: ${cityData.condition}, ${cityData.temp}`}
      sx={{
        position: 'relative',
        width: '100%',
        minHeight: 102,
        borderRadius: '20px',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        p: 2,
        textAlign: 'left',
        color: '#FFFFFF',
        backgroundColor: '#1E2540',
        boxShadow: '0 8px 22px rgba(22, 29, 49, 0.08)',
        transition: 'transform 180ms ease, box-shadow 180ms ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 12px 26px rgba(22, 29, 49, 0.14)',
        },
        '&:hover .city-card-bg': {
          transform: 'scale(1.04)',
        },
      }}
    >
      {/* Background Photograph */}
      <Box
        component="img"
        src={imageSrc}
        alt={`${cityData.city} weather`}
        className="city-card-bg"
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transition: 'transform 280ms ease',
        }}
      />

      {/* Dark Translucent Overlay for Contrast */}
      <Box
        aria-hidden="true"
        sx={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(95deg, rgba(16, 22, 43, 0.78) 0%, rgba(18, 25, 50, 0.56) 60%, rgba(18, 25, 50, 0.72) 100%)',
        }}
      />

      {/* Foreground Info */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1.5}
        sx={{ position: 'relative', zIndex: 1, width: '100%', minWidth: 0 }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="subtitle1"
            noWrap
            sx={{
              fontWeight: 700,
              fontSize: '0.98rem',
              color: '#FFFFFF',
              lineHeight: 1.25,
            }}
          >
            {cityData.city}
          </Typography>
          <Typography
            variant="caption"
            noWrap
            sx={{
              display: 'block',
              color: 'rgba(255, 255, 255, 0.84)',
              fontSize: '0.75rem',
              mt: 0.2,
            }}
          >
            {cityData.condition}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              display: 'inline-block',
              mt: 0.75,
              color: 'rgba(255, 255, 255, 0.78)',
              fontSize: '0.71rem',
              fontWeight: 500,
            }}
          >
            H: {cityData.high} · L: {cityData.low}
          </Typography>
        </Box>

        <Stack alignItems="flex-end" spacing={0.35} sx={{ flexShrink: 0 }}>
          <ForecastWeatherIcon type={cityData.icon} size={28} />
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              fontSize: '1.3rem',
              lineHeight: 1.1,
              color: '#FFFFFF',
            }}
          >
            {cityData.temp}
          </Typography>
        </Stack>
      </Stack>
    </ButtonBase>
  );
}
