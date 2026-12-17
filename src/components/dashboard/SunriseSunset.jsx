import { Box, Chip, Divider, Stack, Typography, useTheme } from '@mui/material';
import WbTwilightRoundedIcon from '@mui/icons-material/WbTwilightRounded';
import NightsStayOutlinedIcon from '@mui/icons-material/NightsStayOutlined';

export default function SunriseSunset({ sunData }) {
  const theme = useTheme();
  const progress = Math.max(0.08, Math.min(0.92, sunData.progress ?? 0.64));

  // Quadratic Bezier arc from (24, 106) -> control (150, 8) -> (276, 106)
  const p0 = { x: 24, y: 106 };
  const p1 = { x: 150, y: 8 };
  const p2 = { x: 276, y: 106 };

  const t = progress;
  const sunX = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x;
  const sunY = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y;

  // Subdivide quadratic Bezier at `t` for crisp solid progress arc
  const q0x = p0.x + (p1.x - p0.x) * t;
  const q0y = p0.y + (p1.y - p0.y) * t;
  const progressArc = `M ${p0.x} ${p0.y} Q ${q0x.toFixed(1)} ${q0y.toFixed(1)} ${sunX.toFixed(1)} ${sunY.toFixed(1)}`;
  const fullArc = `M ${p0.x} ${p0.y} Q ${p1.x} ${p1.y} ${p2.x} ${p2.y}`;

  return (
    <Box
      component="section"
      aria-label="Sunrise and Sunset"
      sx={{
        p: 2.5,
        borderRadius: '24px',
        background: theme.skysense.lavenderPanelBg,
        border: theme.skysense.lavenderCardBorder,
        boxShadow: theme.skysense.softShadow,
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
        <Typography
          variant="subtitle1"
          sx={{ fontWeight: 700, fontSize: '0.98rem', color: 'text.primary' }}
        >
          Sunrise &amp; Sunset
        </Typography>
        <Chip
          label={sunData.currentTime}
          size="small"
          sx={{
            backgroundColor: 'rgba(89, 104, 255, 0.14)',
            color: 'primary.main',
            fontWeight: 700,
            fontSize: '0.73rem',
            borderRadius: '9px',
            height: 24,
          }}
        />
      </Stack>

      {/* Curved Sunrise-to-Sunset SVG Visualization */}
      <Box sx={{ width: '100%', my: 0.5 }}>
        <Box
          component="svg"
          viewBox="0 0 300 124"
          sx={{ width: '100%', height: 118, display: 'block' }}
        >
          <defs>
            <linearGradient id="sunArcFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFB830" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#5968FF" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizon line */}
          <line
            x1="16"
            y1="106"
            x2="284"
            y2="106"
            stroke="#5968FF"
            strokeOpacity="0.2"
            strokeWidth="1.4"
          />

          {/* Subtle under-arc glow */}
          <path d={`${fullArc} Z`} fill="url(#sunArcFill)" />

          {/* Dashed remaining daylight curve */}
          <path
            d={fullArc}
            fill="none"
            stroke="#5968FF"
            strokeOpacity="0.28"
            strokeWidth="2.5"
            strokeDasharray="5 5"
            strokeLinecap="round"
          />

          {/* Elapsed sun path */}
          <path
            d={progressArc}
            fill="none"
            stroke="#FFB02E"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Horizon anchor dots */}
          <circle cx={p0.x} cy={p0.y} r="4" fill="#FFB02E" />
          <circle cx={p2.x} cy={p2.y} r="4" fill="#5968FF" fillOpacity="0.5" />

          {/* Glowing Sun Indicator */}
          <circle cx={sunX} cy={sunY} r="13" fill="#FFB830" fillOpacity="0.24" />
          <circle cx={sunX} cy={sunY} r="7.5" fill="#FFB830" stroke="#FFFFFF" strokeWidth="2.5" />
        </Box>
      </Box>

      {/* Sunrise & Sunset Times */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1.5}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: '10px',
              backgroundColor: 'rgba(255, 184, 48, 0.16)',
              color: '#E59400',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <WbTwilightRoundedIcon sx={{ fontSize: 18 }} />
          </Box>
          <Box>
            <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', fontSize: '0.7rem' }}>
              Sunrise
            </Typography>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.84rem', color: 'text.primary' }}>
              {sunData.sunrise}
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" alignItems="center" spacing={1}>
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', fontSize: '0.7rem' }}>
              Sunset
            </Typography>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.84rem', color: 'text.primary' }}>
              {sunData.sunset}
            </Typography>
          </Box>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: '10px',
              backgroundColor: 'rgba(89, 104, 255, 0.14)',
              color: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <NightsStayOutlinedIcon sx={{ fontSize: 17 }} />
          </Box>
        </Stack>
      </Stack>

      <Divider sx={{ my: 1.5, borderColor: 'rgba(89, 104, 255, 0.14)' }} />

      {/* Tomorrow's Sunrise & Sunset */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
        <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.73rem' }}>
          Tomorrow
        </Typography>
        <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.73rem' }}>
          {sunData.tomorrowSunrise} · {sunData.tomorrowSunset}
        </Typography>
      </Stack>
    </Box>
  );
}
