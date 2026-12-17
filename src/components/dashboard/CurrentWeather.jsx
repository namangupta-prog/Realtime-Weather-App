import { Box, ButtonBase, Chip, Stack, Typography, useTheme } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded';
import ForecastCards from './ForecastCards';
import { CurrentWeatherArt } from './WeatherIcons';

export default function CurrentWeather({
  current,
  dateLabel,
  forecastDays,
  onOpenStats,
}) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        p: { xs: 2.25, sm: 3 },
        borderRadius: '26px',
        background: theme.skysense.lavenderPanelBg,
        border: theme.skysense.lavenderCardBorder,
        boxShadow: theme.skysense.softShadow,
      }}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(220px, 1fr) minmax(0, 1.55fr)' },
          gap: { xs: 2.5, lg: 3 },
          alignItems: 'stretch',
        }}
      >
        {/* Left: Today's Overview */}
        <Stack justifyContent="space-between" spacing={2}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
            <Chip
              label={current.dayLabel}
              size="small"
              sx={{
                backgroundColor: 'rgba(89, 104, 255, 0.14)',
                color: 'primary.main',
                fontWeight: 700,
                fontSize: '0.76rem',
                borderRadius: '10px',
                height: 26,
              }}
            />
            <Typography
              variant="caption"
              sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.78rem' }}
            >
              {dateLabel}
            </Typography>
          </Stack>

          <Stack
            direction="row"
            alignItems="center"
            spacing={{ xs: 2, sm: 2.5 }}
            sx={{ py: 0.5 }}
          >
            <CurrentWeatherArt type={current.icon} size={88} />
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="h3"
                component="div"
                sx={{
                  fontWeight: 700,
                  fontSize: { xs: '2.65rem', sm: '3.15rem' },
                  lineHeight: 1.02,
                  letterSpacing: '-0.03em',
                  color: 'text.primary',
                }}
              >
                {current.temperature}
                <Box
                  component="span"
                  sx={{ fontSize: '1.6rem', fontWeight: 600, verticalAlign: 'top', ml: 0.25 }}
                >
                  {current.unit}
                </Box>
              </Typography>
              <Typography
                variant="subtitle1"
                sx={{
                  mt: 0.5,
                  fontWeight: 600,
                  fontSize: '1rem',
                  color: 'text.primary',
                }}
              >
                {current.condition}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  mt: 0.25,
                  color: 'text.secondary',
                  fontSize: '0.76rem',
                }}
              >
                {current.subtitle}
              </Typography>
            </Box>
          </Stack>
        </Stack>

        {/* Right: 3-Day Forecast + Check Full Stats Shortcut */}
        <Stack justifyContent="space-between" spacing={1.75} sx={{ minWidth: 0 }}>
          <ForecastCards days={forecastDays} />

          <ButtonBase
            type="button"
            onClick={onOpenStats}
            sx={{
              width: '100%',
              px: 2.25,
              py: 1.5,
              borderRadius: '18px',
              background: theme.skysense.statsShortcutBg,
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1.5,
              textAlign: 'left',
              boxShadow: '0 12px 24px -8px rgba(89, 104, 255, 0.52)',
              transition: 'transform 180ms ease, box-shadow 180ms ease',
              '&:hover': {
                transform: 'translateY(-1px)',
                boxShadow: '0 14px 28px -8px rgba(89, 104, 255, 0.62)',
              },
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '11px',
                  backgroundColor: 'rgba(255, 255, 255, 0.18)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <BarChartRoundedIcon sx={{ fontSize: 20, color: '#FFFFFF' }} />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 700, fontSize: '0.92rem', color: '#FFFFFF', lineHeight: 1.25 }}
                >
                  Check Full Stats
                </Typography>
                <Typography
                  variant="caption"
                  noWrap
                  sx={{ display: 'block', color: 'rgba(255, 255, 255, 0.84)', fontSize: '0.73rem' }}
                >
                  View atmospheric trends & precipitation charts
                </Typography>
              </Box>
            </Stack>

            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: '10px',
                backgroundColor: 'rgba(255, 255, 255, 0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <ArrowForwardRoundedIcon sx={{ fontSize: 18, color: '#FFFFFF' }} />
            </Box>
          </ButtonBase>
        </Stack>
      </Box>
    </Box>
  );
}
