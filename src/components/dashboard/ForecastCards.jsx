import { Box, Stack, Typography, useTheme } from '@mui/material';
import { ForecastWeatherIcon } from './WeatherIcons';

export default function ForecastCards({ days }) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' },
        gap: 1.5,
      }}
    >
      {days.map((item) => (
        <Box
          key={item.id}
          sx={{
            p: 1.75,
            borderRadius: '18px',
            background: theme.skysense.lavenderCardBg,
            border: theme.skysense.lavenderCardBorder,
            backdropFilter: 'blur(8px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            textAlign: 'center',
            minWidth: 0,
            transition: 'transform 180ms ease, box-shadow 180ms ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 8px 20px rgba(89, 104, 255, 0.12)',
            },
          }}
        >
          <Stack spacing={0.25} alignItems="center">
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 600,
                fontSize: '0.84rem',
                color: 'text.primary',
              }}
            >
              {item.day}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                fontSize: '0.7rem',
                fontWeight: 500,
                color: 'text.secondary',
              }}
            >
              {item.date}
            </Typography>
          </Stack>

          <Box sx={{ my: 1.15 }}>
            <ForecastWeatherIcon type={item.icon} size={34} />
          </Box>

          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              fontSize: '1.05rem',
              color: 'text.primary',
            }}
          >
            {item.temp}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
