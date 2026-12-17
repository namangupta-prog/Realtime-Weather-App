import { useMemo, useState } from 'react';
import { Box, CssBaseline, ThemeProvider } from '@mui/material';
import SkySenseSidebar, { NAV_ITEMS } from './components/SkySenseSidebar';
import Dashboard from './pages/Dashboard';
import StagePlaceholderPage from './pages/StagePlaceholderPage';
import { createAppTheme } from './theme';

export default function App() {
  const [activeNavId, setActiveNavId] = useState(NAV_ITEMS[0].id);
  const [themeMode, setThemeMode] = useState('light');

  const appTheme = useMemo(() => createAppTheme(themeMode), [themeMode]);

  const activeItem =
    NAV_ITEMS.find((item) => item.id === activeNavId) || NAV_ITEMS[0];

  const handleToggleTheme = () => {
    setThemeMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          width: '100%',
          display: 'flex',
          flexDirection: 'row',
          backgroundColor: 'background.default',
          overflowX: 'hidden',
          transition: 'background-color 220ms ease',
        }}
      >
        <SkySenseSidebar activeId={activeNavId} onSelect={setActiveNavId} />

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            minWidth: 0,
            p: { xs: 1.5, sm: 2.5, md: 3.5 },
          }}
        >
          {activeNavId === 'dashboard' ? (
            <Dashboard
              onNavigate={setActiveNavId}
              themeMode={themeMode}
              onToggleTheme={handleToggleTheme}
            />
          ) : (
            <StagePlaceholderPage item={activeItem} />
          )}
        </Box>
      </Box>
    </ThemeProvider>
  );
}
