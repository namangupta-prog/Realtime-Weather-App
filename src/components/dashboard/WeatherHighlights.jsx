import { Box, Typography } from '@mui/material';
import HighlightCard from './HighlightCard';

export default function WeatherHighlights({ highlights }) {
  return (
    <Box component="section" aria-label="Today's Highlights">
      <Typography
        variant="h6"
        component="h2"
        sx={{
          fontWeight: 700,
          fontSize: '1.05rem',
          color: 'text.primary',
          mb: 1.75,
        }}
      >
        Today&apos;s Highlights
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, minmax(0, 1fr))',
            md: 'repeat(3, minmax(0, 1fr))',
          },
          gap: 1.75,
        }}
      >
        {highlights.map((metric) => (
          <HighlightCard key={metric.id} metric={metric} />
        ))}
      </Box>
    </Box>
  );
}
