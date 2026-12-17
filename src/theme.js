import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#5968FF',
      light: '#7E8AFF',
      dark: '#4251E6',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#F5F7FB',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#161D31',
      secondary: '#6B768C',
    },
    divider: '#EAEEF6',
  },
  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h4: {
      fontWeight: 700,
      letterSpacing: '-0.02em',
      color: '#161D31',
    },
    h6: {
      fontWeight: 600,
      letterSpacing: '-0.01em',
      color: '#161D31',
    },
    subtitle1: {
      fontWeight: 600,
    },
    body1: {
      color: '#47536B',
    },
    body2: {
      color: '#6B768C',
    },
  },
  shape: {
    borderRadius: 14,
  },
  skysense: {
    sidebarBg: '#FFFFFF',
    surfaceBorder: '1px solid #EAEEF6',
    softShadow: '0 8px 30px rgba(22, 29, 49, 0.04)',
    navActiveBg: '#5968FF',
    navActiveShadow: '0 10px 22px -6px rgba(89, 104, 255, 0.48)',
    navHoverBg: 'rgba(89, 104, 255, 0.08)',
    iconMuted: '#8B95A9',
    labelMuted: '#5A657C',
  },
  components: {
    MuiButtonBase: {
      styleOverrides: {
        root: {
          '&:focus-visible': {
            outline: '2px solid #5968FF',
            outlineOffset: '2px',
          },
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: '#161D31',
          color: '#FFFFFF',
          fontSize: '0.75rem',
          fontWeight: 500,
          borderRadius: 8,
          padding: '6px 10px',
        },
      },
    },
  },
});

export default theme;
