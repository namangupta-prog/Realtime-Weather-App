import { useRef } from 'react';
import {
  Box,
  ButtonBase,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import LiquidNavIndicator from './LiquidNavIndicator';
import {
  AnalyticsNavIcon,
  CalendarNavIcon,
  DashboardNavIcon,
  InsightsNavIcon,
  LocationsNavIcon,
  SettingsNavIcon,
  SkySenseLogo,
} from './SkySenseIcons';

export const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: DashboardNavIcon,
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: AnalyticsNavIcon,
  },
  {
    id: 'insights',
    label: 'Weather Insights',
    icon: InsightsNavIcon,
  },
  {
    id: 'locations',
    label: 'Locations',
    icon: LocationsNavIcon,
  },
  {
    id: 'calendar',
    label: 'Calendar',
    icon: CalendarNavIcon,
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: SettingsNavIcon,
  },
];

function BrandHeader({ compact = false }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        pt: compact ? 2.25 : 3.25,
        px: 0.5,
        flexShrink: 0,
      }}
    >
      <SkySenseLogo size={compact ? 22 : 28} />
      <Typography
        component="span"
        sx={{
          mt: 0.5,
          fontSize: compact ? '0.72rem' : '0.95rem',
          fontWeight: 700,
          lineHeight: 1.2,
          letterSpacing: '-0.02em',
          color: '#222638',
          userSelect: 'none',
        }}
      >
        SkySense
      </Typography>
    </Box>
  );
}

export default function SkySenseSidebar({ activeId, onSelect, items = NAV_ITEMS }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  const pillRefs = useRef({});

  const registerPillRef = (id) => (el) => {
    if (el) {
      pillRefs.current[id] = el;
    } else {
      delete pillRefs.current[id];
    }
  };

  const sidebarWidth = isMobile ? 88 : isTablet ? 124 : 138;
  const stripWidth = isMobile ? 13 : isTablet ? 18 : 20;
  const whiteWidth = sidebarWidth - stripWidth;
  const buttonHeight = isMobile ? 44 : isTablet ? 52 : 56;
  const rightMargin = isMobile ? 10 : isTablet ? 18 : 22;
  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeId)
  );

  return (
    <Box
      component="aside"
      sx={{
        width: sidebarWidth,
        flexShrink: 0,
        position: 'sticky',
        top: { xs: 10, sm: 16 },
        height: { xs: 'calc(100vh - 20px)', sm: 'calc(100vh - 32px)' },
        my: { xs: '10px', sm: '16px' },
        ml: { xs: '10px', sm: '16px' },
        display: 'flex',
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        borderRadius: { xs: '22px', sm: '28px', md: '30px' },
        overflow: 'hidden',
      }}
    >
      {/* Left vertical light-grey strip running the full height of the sidebar */}
      <Box
        aria-hidden="true"
        sx={{
          width: stripWidth,
          flexShrink: 0,
          height: '100%',
          backgroundColor: '#EFF1F6',
        }}
      />

      {/* Main white sidebar column */}
      <Box
        sx={{
          flexGrow: 1,
          minWidth: 0,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          overflowY: 'auto',
          overflowX: 'hidden',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': {
            display: 'none',
          },
        }}
      >
        <BrandHeader compact={isMobile} />

        <Box
          component="nav"
          aria-label="Primary navigation"
          sx={{
            mt: { xs: '24px', sm: 'clamp(28px, 5.5vh, 54px)' },
            pb: { xs: '24px', sm: 'clamp(32px, 8vh, 84px)' },
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            component="ul"
            sx={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              gap: { xs: '10px', sm: 'clamp(12px, 2.2vh, 22px)' },
              m: 0,
              p: 0,
              listStyle: 'none',
            }}
          >
            {items.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === activeId;

              return (
                <Box
                  component="li"
                  key={item.id}
                  sx={{ width: '100%', position: 'relative', zIndex: 1 }}
                >
                  <Tooltip title={item.label} placement="right" arrow>
                    <ButtonBase
                      ref={registerPillRef(item.id)}
                      type="button"
                      disableRipple
                      onClick={() => onSelect(item.id)}
                      aria-label={item.label}
                      aria-current={isActive ? 'page' : undefined}
                      sx={{
                        position: 'relative',
                        zIndex: 1,
                        width: '100%',
                        height: buttonHeight,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '28px',
                        backgroundColor: 'transparent',
                        color: isActive ? '#FFFFFF' : '#8D93A3',
                        transition: 'color 180ms ease, transform 180ms ease',
                        '& .skysense-nav-icon': {
                          fontSize: isMobile ? 20 : 24,
                          color: isActive ? '#FFFFFF' : '#8D93A3',
                          transition: 'color 180ms ease, transform 180ms ease',
                        },
                        '&[data-liquid-arrived="false"]': {
                          color: theme.palette.primary.main,
                          '& .skysense-nav-icon': {
                            color: theme.palette.primary.main,
                          },
                        },
                        '&:hover': isActive
                          ? {}
                          : {
                              color: theme.palette.primary.main,
                              '& .skysense-nav-icon': {
                                color: theme.palette.primary.main,
                                transform: 'scale(1.08)',
                              },
                            },
                      }}
                    >
                      <Icon
                        className="skysense-nav-icon"
                        {...(item.id === 'dashboard' ? { active: isActive } : {})}
                      />
                    </ButtonBase>
                  </Tooltip>
                </Box>
              );
            })}

            {/* Rendered after <li> items so all pillRefs and parent <ul> are attached before layout effects */}
            <LiquidNavIndicator
              activeId={activeId}
              activeIndex={activeIndex}
              pillRefs={pillRefs}
              whiteWidth={whiteWidth}
              buttonHeight={buttonHeight}
              rightMargin={rightMargin}
              color={theme.skysense.navActiveBg}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
