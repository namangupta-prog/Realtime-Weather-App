import { useState } from 'react';
import { Box } from '@mui/material';
import SkySenseSidebar, { NAV_ITEMS } from './components/SkySenseSidebar';
import StagePlaceholderPage from './pages/StagePlaceholderPage';

export default function App() {
  const [activeNavId, setActiveNavId] = useState(NAV_ITEMS[0].id);

  const activeItem =
    NAV_ITEMS.find((item) => item.id === activeNavId) || NAV_ITEMS[0];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'row',
        backgroundColor: 'background.default',
        overflowX: 'hidden',
      }}
    >
      <SkySenseSidebar activeId={activeNavId} onSelect={setActiveNavId} />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          p: { xs: 1.5, sm: 3, md: 4 },
        }}
      >
        <StagePlaceholderPage item={activeItem} />
      </Box>
    </Box>
  );
}
