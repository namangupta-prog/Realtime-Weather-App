import {
  Box,
  ButtonBase,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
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

function BrandHeader({ compact = false, onHomeClick }) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        px: 0.75,
        flexShrink: 0,
      }}
    >
      <Tooltip title="SkySense Dashboard" placement="right" arrow>
        <ButtonBase
          type="button"
          onClick={onHomeClick}
          aria-label="SkySense Dashboard"
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '14px',
            p: 0.5,
            transition: 'transform 180ms ease, opacity 180ms ease',
            '&:hover': {
              transform: 'translateY(-1px)',
            },
          }}
        >
          <Box
            sx={{
              width: compact ? 36 : 42,
              height: compact ? 36 : 42,
              borderRadius: compact ? '12px' : '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(89, 104, 255, 0.14)',
              border: '1px solid rgba(110, 123, 255, 0.24)',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.08)',
            }}
          >
            <SkySenseLogo size={compact ? 20 : 23} />
          </Box>
          <Typography
            component="span"
            sx={{
              mt: 0.75,
              fontSize: compact ? '0.62rem' : '0.68rem',
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: '-0.01em',
              color: theme.skysense.sidebarBrandText,
              userSelect: 'none',
            }}
          >
            SkySense
          </Typography>
        </ButtonBase>
      </Tooltip>

      <Box
        aria-hidden="true"
        sx={{
          width: compact ? 26 : 34,
          height: '1px',
          mt: compact ? 1.5 : 2,
          backgroundColor: theme.skysense.sidebarDivider,
        }}
      />
    </Box>
  );
}

export default function SkySenseSidebar({ activeId, onSelect, items = NAV_ITEMS }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));

  const sidebarWidth = isMobile ? 64 : isTablet ? 72 : 80;
  const buttonSize = isMobile ? 42 : isTablet ? 44 : 46;
  const itemGap = isMobile ? 8 : isTablet ? 10 : 12;
  const itemRadius = isMobile ? '12px' : '14px';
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
        flexDirection: 'column',
        alignItems: 'center',
        background: theme.skysense.sidebarBg,
        border: theme.skysense.sidebarBorder,
        boxShadow: theme.skysense.sidebarShadow,
        borderRadius: { xs: '20px', sm: '24px' },
        py: { xs: 1.75, sm: 2.25 },
        overflowY: 'auto',
        overflowX: 'hidden',
        scrollbarWidth: 'none',
        transition: 'width 200ms ease, background 220ms ease, border-color 220ms ease',
        '&::-webkit-scrollbar': {
          display: 'none',
        },
      }}
    >
      <BrandHeader
        compact={isMobile}
        onHomeClick={() => onSelect(items[0]?.id || 'dashboard')}
      />

      <Box
        component="nav"
        aria-label="Primary navigation"
        sx={{
          mt: { xs: 1.75, sm: 2.5 },
          width: '100%',
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Box
          component="ul"
          sx={{
            position: 'relative',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: `${itemGap}px`,
            m: 0,
            p: 0,
            listStyle: 'none',
          }}
        >
          {/* Compact rounded active highlight */}
          <Box
            aria-hidden="true"
            sx={{
              position: 'absolute',
              top: 0,
              left: '50%',
              width: buttonSize,
              height: buttonSize,
              borderRadius: itemRadius,
              background: theme.skysense.statsShortcutBg,
              border: '1px solid rgba(255, 255, 255, 0.16)',
              boxShadow: '0 8px 20px -4px rgba(89, 104, 255, 0.55)',
              transform: `translate(-50%, ${activeIndex * (buttonSize + itemGap)}px)`,
              transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
              pointerEvents: 'none',
              zIndex: 0,
              '@media (prefers-reduced-motion: reduce)': {
                transition: 'none',
              },
            }}
          />

          {items.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeId;

            return (
              <Box
                component="li"
                key={item.id}
                sx={{
                  position: 'relative',
                  zIndex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Tooltip title={item.label} placement="right" arrow enterDelay={120}>
                  <ButtonBase
                    type="button"
                    disableRipple
                    onClick={() => onSelect(item.id)}
                    aria-label={item.label}
                    aria-current={isActive ? 'page' : undefined}
                    sx={{
                      width: buttonSize,
                      height: buttonSize,
                      borderRadius: itemRadius,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: isActive ? '#FFFFFF' : theme.skysense.sidebarIconMuted,
                      backgroundColor: 'transparent',
                      transition:
                        'background-color 180ms ease, color 180ms ease, transform 180ms ease',
                      '& .skysense-nav-icon': {
                        fontSize: isMobile ? 20 : 22,
                        color: isActive ? '#FFFFFF' : theme.skysense.sidebarIconMuted,
                        transition: 'color 180ms ease, transform 180ms ease',
                      },
                      '&:hover': isActive
                        ? {}
                        : {
                            backgroundColor: theme.skysense.sidebarHoverBg,
                            color: '#EEF1FF',
                            '& .skysense-nav-icon': {
                              color: '#EEF1FF',
                              transform: 'scale(1.06)',
                            },
                          },
                      '&:active': {
                        transform: 'scale(0.95)',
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
        </Box>
      </Box>
    </Box>
  );
}
