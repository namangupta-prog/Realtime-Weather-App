import { useEffect, useState } from 'react';
import { Box, Paper, Stack, Typography, useTheme } from '@mui/material';

function buildSmoothCurve(points) {
  if (points.length < 2) return '';
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export default function TemperatureChart({ data }) {
  const theme = useTheme();
  const defaultIdx = Math.max(0, data.findIndex((item) => item.isCurrent));
  const [selectedIdx, setSelectedIdx] = useState(defaultIdx);

  useEffect(() => {
    setSelectedIdx(Math.max(0, data.findIndex((item) => item.isCurrent)));
  }, [data]);

  const width = 620;
  const height = 190;
  const padX = 44;
  const padTop = 36;
  const padBottom = 26;
  const usableW = width - padX * 2;
  const usableH = height - padTop - padBottom;

  const temps = data.map((d) => d.temp);
  const minT = Math.min(...temps) - 2;
  const maxT = Math.max(...temps) + 2;
  const range = Math.max(1, maxT - minT);

  const points = data.map((item, idx) => {
    const x = padX + (idx / Math.max(1, data.length - 1)) * usableW;
    const y = padTop + (1 - (item.temp - minT) / range) * usableH;
    return { ...item, x, y, idx };
  });

  const linePath = buildSmoothCurve(points);
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(height - padBottom + 12).toFixed(1)} L ${points[0].x.toFixed(1)} ${(height - padBottom + 12).toFixed(1)} Z`;

  const activePoint = points[selectedIdx] || points[defaultIdx];

  return (
    <Paper
      component="section"
      aria-label="Today Temperature Predictions"
      sx={{
        p: { xs: 2.25, sm: 2.75 },
        borderRadius: '24px',
        backgroundColor: 'background.paper',
        border: theme.skysense.surfaceBorder,
        boxShadow: theme.skysense.softShadow,
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={1}
        sx={{ mb: 1.5 }}
      >
        <Box>
          <Typography
            variant="h6"
            component="h2"
            sx={{ fontWeight: 700, fontSize: '1.05rem', color: 'text.primary' }}
          >
            Today Temperature Predictions
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
            Hourly thermal curve across the next 15 hours
          </Typography>
        </Box>

        <Box
          sx={{
            px: 1.5,
            py: 0.6,
            borderRadius: '12px',
            backgroundColor: 'rgba(89, 104, 255, 0.1)',
            color: 'primary.main',
            fontWeight: 700,
            fontSize: '0.8rem',
          }}
        >
          {activePoint.time} · {activePoint.temp}°C ({activePoint.condition})
        </Box>
      </Stack>

      {/* Smooth SVG Area Curve */}
      <Box sx={{ width: '100%', overflow: 'hidden' }}>
        <Box
          component="svg"
          viewBox={`0 0 ${width} ${height}`}
          sx={{
            width: '100%',
            height: { xs: 155, sm: 185 },
            display: 'block',
            overflow: 'visible',
          }}
        >
          <defs>
            <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5968FF" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#5968FF" stopOpacity="0.01" />
            </linearGradient>
            <linearGradient id="tempStrokeGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7C88FF" />
              <stop offset="50%" stopColor="#5968FF" />
              <stop offset="100%" stopColor="#7C88FF" />
            </linearGradient>
          </defs>

          {/* Subtle horizontal guide lines */}
          {[0.25, 0.5, 0.75].map((ratio) => {
            const gy = padTop + usableH * ratio;
            return (
              <line
                key={ratio}
                x1={padX - 10}
                y1={gy}
                x2={width - padX + 10}
                y2={gy}
                stroke={theme.palette.divider}
                strokeDasharray="4 4"
                strokeWidth="1"
              />
            );
          })}

          {/* Area Fill */}
          <path d={areaPath} fill="url(#tempAreaGrad)" />

          {/* Smooth Line */}
          <path
            d={linePath}
            fill="none"
            stroke="url(#tempStrokeGrad)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Highlighted Current/Selected Hour Vertical Marker */}
          <line
            x1={activePoint.x}
            y1={activePoint.y + 8}
            x2={activePoint.x}
            y2={height - padBottom + 10}
            stroke="#5968FF"
            strokeOpacity="0.38"
            strokeDasharray="4 4"
            strokeWidth="1.6"
          />

          {/* Data Points */}
          {points.map((pt) => {
            const isSelected = pt.idx === selectedIdx;
            return (
              <g
                key={pt.time}
                style={{ cursor: 'pointer' }}
                onClick={() => setSelectedIdx(pt.idx)}
              >
                <text
                  x={pt.x}
                  y={pt.y - (isSelected ? 16 : 12)}
                  textAnchor="middle"
                  fill={isSelected ? '#5968FF' : theme.palette.text.secondary}
                  fontSize={isSelected ? '13' : '11.5'}
                  fontWeight={isSelected ? '700' : '600'}
                  fontFamily="Inter, sans-serif"
                >
                  {pt.temp}°
                </text>

                {isSelected && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="11"
                    fill="#5968FF"
                    fillOpacity="0.18"
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? 6 : 4}
                  fill={isSelected ? '#5968FF' : theme.palette.background.paper}
                  stroke="#5968FF"
                  strokeWidth={isSelected ? 2.5 : 2}
                />
              </g>
            );
          })}
        </Box>
      </Box>

      {/* Six Hourly Time Labels */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`,
          gap: 0.5,
          mt: 0.5,
          px: { xs: 0.5, sm: 2 },
        }}
      >
        {points.map((pt) => {
          const isSelected = pt.idx === selectedIdx;
          return (
            <Box
              key={pt.time}
              component="button"
              type="button"
              onClick={() => setSelectedIdx(pt.idx)}
              sx={{
                border: 'none',
                background: isSelected ? 'rgba(89, 104, 255, 0.1)' : 'transparent',
                borderRadius: '10px',
                py: 0.6,
                px: 0.5,
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'background-color 160ms ease',
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  fontSize: { xs: '0.68rem', sm: '0.76rem' },
                  fontWeight: isSelected ? 700 : 500,
                  color: isSelected ? 'primary.main' : 'text.secondary',
                }}
              >
                {pt.time}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Paper>
  );
}
