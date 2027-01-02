import { createTheme } from '@mui/material/styles';

export function createAppTheme(mode = 'light') {
  const isDark = mode === 'dark';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: '#5968FF',
        light: '#7E8AFF',
        dark: '#4251E6',
        contrastText: '#FFFFFF',
      },
      background: {
        default: isDark ? '#0F1322' : '#F4F5FB',
        paper: isDark ? '#171C30' : '#FFFFFF',
      },
      text: {
        primary: isDark ? '#EEF1FF' : '#161D31',
        secondary: isDark ? '#9DA6C3' : '#6B768C',
      },
      divider: isDark ? 'rgba(255, 255, 255, 0.08)' : '#EAEEF6',
    },
    typography: {
      fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      h4: {
        fontWeight: 700,
        letterSpacing: '-0.02em',
      },
      h6: {
        fontWeight: 600,
        letterSpacing: '-0.01em',
      },
      subtitle1: {
        fontWeight: 600,
      },
      body1: {
        color: isDark ? '#CBD2E8' : '#47536B',
      },
      body2: {
        color: isDark ? '#9DA6C3' : '#6B768C',
      },
    },
    shape: {
      borderRadius: 14,
    },
    skysense: {
      sidebarBg: isDark
        ? 'linear-gradient(180deg, #181E34 0%, #12172A 100%)'
        : 'linear-gradient(180deg, #19213A 0%, #12182C 100%)',
      sidebarBorder: isDark
        ? '1px solid rgba(255, 255, 255, 0.08)'
        : '1px solid rgba(22, 29, 49, 0.14)',
      sidebarShadow: isDark
        ? '0 16px 38px rgba(0, 0, 0, 0.42)'
        : '0 16px 36px rgba(22, 29, 49, 0.16)',
      sidebarBrandText: isDark ? '#EEF1FF' : '#F4F6FF',
      sidebarIconMuted: isDark ? '#8892B3' : '#94A0C6',
      sidebarHoverBg: isDark
        ? 'rgba(89, 104, 255, 0.14)'
        : 'rgba(255, 255, 255, 0.08)',
      sidebarDivider: isDark
        ? 'rgba(255, 255, 255, 0.08)'
        : 'rgba(255, 255, 255, 0.1)',
      surfaceBorder: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #EAEEF6',
      softShadow: isDark
        ? '0 10px 30px rgba(0, 0, 0, 0.35)'
        : '0 8px 28px rgba(22, 29, 49, 0.045)',
      lavenderPanelBg: isDark
        ? 'linear-gradient(135deg, #212848 0%, #1B213C 100%)'
        : 'linear-gradient(135deg, #EEF1FF 0%, #E4E8FF 100%)',
      lavenderSubtleBg: isDark ? '#1D233D' : '#ECEFFF',
      lavenderCardBg: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.72)',
      lavenderCardBorder: isDark
        ? '1px solid rgba(255, 255, 255, 0.08)'
        : '1px solid rgba(255, 255, 255, 0.85)',
      statsShortcutBg: 'linear-gradient(135deg, #5968FF 0%, #6D79FF 100%)',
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
            backgroundColor: isDark ? '#212845' : '#161D31',
            color: '#FFFFFF',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : 'none',
            fontSize: '0.75rem',
            fontWeight: 500,
            borderRadius: 8,
            padding: '6px 10px',
          },
          arrow: {
            color: isDark ? '#212845' : '#161D31',
          },
        },
      },
    },
  });
}

const theme = createAppTheme('light');

export default theme;
