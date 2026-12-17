import { Box, Chip, Paper, Stack, Typography, useTheme } from '@mui/material';

export default function StagePlaceholderPage({ item }) {
  const theme = useTheme();
  const Icon = item.icon;

  return (
    <Box sx={{ maxWidth: 960, width: '100%' }}>
      <Paper
        sx={{
          p: { xs: 3, sm: 4 },
          borderRadius: '20px',
          border: theme.skysense.surfaceBorder,
          boxShadow: theme.skysense.softShadow,
          backgroundColor: 'background.paper',
        }}
      >
        <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(89, 104, 255, 0.1)',
              color: 'primary.main',
              flexShrink: 0,
            }}
          >
            <Icon sx={{ fontSize: 24 }} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" alignItems="center" spacing={1.25} flexWrap="wrap" useFlexGap>
              <Typography variant="h4" component="h1" sx={{ fontSize: { xs: '1.35rem', sm: '1.65rem' } }}>
                {item.label}
              </Typography>
              <Chip
                label="Stage A Shell"
                size="small"
                sx={{
                  backgroundColor: 'rgba(89, 104, 255, 0.1)',
                  color: 'primary.main',
                  fontWeight: 600,
                  fontSize: '0.72rem',
                  borderRadius: '8px',
                }}
              />
            </Stack>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              Navigation active on <strong>{item.label}</strong>. Section content will be built in subsequent stages.
            </Typography>
          </Box>
        </Stack>
      </Paper>
    </Box>
  );
}
