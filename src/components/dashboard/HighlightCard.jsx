import { Box, Paper, Stack, Typography, useTheme } from '@mui/material';
import DeviceThermostatRoundedIcon from '@mui/icons-material/DeviceThermostatRounded';
import AirRoundedIcon from '@mui/icons-material/AirRounded';
import WaterDropOutlinedIcon from '@mui/icons-material/WaterDropOutlined';
import OpacityRoundedIcon from '@mui/icons-material/OpacityRounded';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';
import CloudOutlinedIcon from '@mui/icons-material/CloudOutlined';

const METRIC_ICONS = {
  'feels-like': DeviceThermostatRoundedIcon,
  wind: AirRoundedIcon,
  rain: OpacityRoundedIcon,
  humidity: WaterDropOutlinedIcon,
  uv: WbSunnyOutlinedIcon,
  'cloud-cover': CloudOutlinedIcon,
};

export default function HighlightCard({ metric }) {
  const theme = useTheme();
  const Icon = METRIC_ICONS[metric.id] || WbSunnyOutlinedIcon;

  return (
    <Paper
      sx={{
        p: 2.25,
        borderRadius: '20px',
        backgroundColor: 'background.paper',
        border: theme.skysense.surfaceBorder,
        boxShadow: theme.skysense.softShadow,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 1.5,
        minWidth: 0,
        transition: 'transform 180ms ease, box-shadow 180ms ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 12px 26px rgba(22, 29, 49, 0.07)',
        },
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="subtitle2"
            noWrap
            sx={{
              fontWeight: 600,
              fontSize: '0.88rem',
              color: 'text.primary',
              lineHeight: 1.25,
            }}
          >
            {metric.title}
          </Typography>
          <Typography
            variant="caption"
            noWrap
            sx={{
              display: 'block',
              color: 'text.secondary',
              fontSize: '0.73rem',
              mt: 0.2,
            }}
          >
            {metric.condition}
          </Typography>
        </Box>

        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(89, 104, 255, 0.1)',
            color: metric.accent || 'primary.main',
            flexShrink: 0,
          }}
        >
          <Icon sx={{ fontSize: 20 }} />
        </Box>
      </Stack>

      <Typography
        variant="h5"
        sx={{
          fontWeight: 700,
          fontSize: { xs: '1.45rem', sm: '1.6rem' },
          letterSpacing: '-0.02em',
          color: 'text.primary',
          lineHeight: 1.15,
        }}
      >
        {metric.value}
      </Typography>
    </Paper>
  );
}
