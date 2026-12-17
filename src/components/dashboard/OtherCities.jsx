import { Box, Stack, Typography } from '@mui/material';
import CityWeatherCard from './CityWeatherCard';
import londonImg from '../../assets/cities/london.jpg';
import newYorkImg from '../../assets/cities/new-york.jpg';
import bangladeshImg from '../../assets/cities/bangladesh.jpg';
import canadaImg from '../../assets/cities/canada.jpg';

const CITY_IMAGES = {
  london: londonImg,
  'new-york': newYorkImg,
  bangladesh: bangladeshImg,
  canada: canadaImg,
};

export default function OtherCities({ cities, onSelectCity }) {
  return (
    <Box component="section" aria-label="Other Cities">
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
        <Typography
          variant="h6"
          component="h2"
          sx={{ fontWeight: 700, fontSize: '1.02rem', color: 'text.primary' }}
        >
          Other Cities
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, fontSize: '0.74rem' }}>
          4 locations
        </Typography>
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: '1fr' },
          gap: 1.5,
        }}
      >
        {cities.map((city) => (
          <CityWeatherCard
            key={city.id}
            cityData={city}
            imageSrc={CITY_IMAGES[city.id]}
            onSelect={onSelectCity}
          />
        ))}
      </Box>
    </Box>
  );
}
