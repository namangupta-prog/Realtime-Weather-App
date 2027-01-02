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

function getSidebarPalette(theme) {
  const isDark = theme.palette.mode === 'dark';

  if (isDark) {
    return {
      bgColor: '#151A2E',
      border: theme.skysense.surfaceBorder,
      shadow: '0 16px 38px rgba(0, 0, 0, 0.42)',
      brandText: theme.palette.text.primary,
      logoBoxBg: 'rgba(89, 104, 255, 0.14)',
      logoBoxBorder: '1px solid rgba(110, 123, 255, 0.24)',
      logoBoxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.08)',
      iconMuted: '#8892B3',
      hoverColor: '#EEF1FF',
      hoverBg: 'rgba(89, 104, 255, 0.16)',
      arrivingColor: theme.palette.primary.light,
      divider: theme.palette.divider,
    };
  }

  return {
    bgColor: theme.palette.background.paper,
    border: theme.skysense.surfaceBorder,
    shadow: theme.skysense.softShadow,
    brandText: theme.palette.text.primary,
    logoBoxBg: 'rgba(89, 104, 255, 0.1)',
    logoBoxBorder: '1px solid rgba(89, 104, 255, 0.18)',
    logoBoxShadow: 'none',
    iconMuted: theme.skysense.iconMuted,
    hoverColor: theme.palette.primary.main,
    hoverBg: theme.skysense.navHoverBg,
    arrivingColor: theme.palette.primary.main,
    divider: theme.palette.divider,
  };
}

function getTooltipSlotProps(isDark) {
  if (!isDark) return undefined;
  return {
    tooltip: {
      sx: {
        backgroundColor: '#212845',
        border: '1px solid rgba(255, 255, 255, 0.1)',
      },
    },
    arrow: {
      sx: {
        color: '#212845',
      },
    },
  };
}

function BrandHeader({ compact = false, palette, tooltipSlotProps, onHomeClick }) {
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
      <Tooltip
        title="SkySense Dashboard"
        placement="right"
        arrow
        slotProps={tooltipSlotProps}
      >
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
              backgroundColor: palette.logoBoxBg,
              border: palette.logoBoxBorder,
              boxShadow: palette.logoBoxShadow,
              transition: 'background-color 220ms ease, border-color 220ms ease',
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
              color: palette.brandText,
              transition: 'color 220ms ease',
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
          mt: compact ? 1.5 : 1.75,
          backgroundColor: palette.divider,
          transition: 'background-color 220ms ease',
        }}
      />
    </Box>
  );
}

export default function SkySenseSidebar({ activeId, onSelect, items = NAV_ITEMS }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  const pillRefs = useRef({});
  const palette = getSidebarPalette(theme);
  const tooltipSlotProps = getTooltipSlotProps(isDark);

  const registerPillRef = (id) => (el) => {
    if (el) {
      pillRefs.current[id] = el;
    } else {
      delete pillRefs.current[id];
    }
  };

  const sidebarWidth = isMobile ? 64 : isTablet ? 72 : 80;
  const buttonHeight = isMobile ? 44 : isTablet ? 48 : 52;
  const rightMargin = isMobile ? 10 : isTablet ? 12 : 14;
  const hoverPillSize = isMobile ? 40 : isTablet ? 42 : 44;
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
        alignItems: 'stretch',
        backgroundColor: palette.bgColor,
        border: palette.border,
        boxShadow: palette.shadow,
        borderRadius: { xs: '20px', sm: '24px' },
        pt: { xs: 1.75, sm: 2.25 },
        overflowY: 'auto',
        overflowX: 'hidden',
        scrollbarWidth: 'none',
        transition:
          'width 200ms ease, background-color 220ms ease, border-color 220ms ease, box-shadow 220ms ease',
        '&::-webkit-scrollbar': {
          display: 'none',
        },
      }}
    >
      <BrandHeader
        compact={isMobile}
        palette={palette}
        tooltipSlotProps={tooltipSlotProps}
        onHomeClick={() => onSelect(items[0]?.id || 'dashboard')}
      />

      <Box
        component="nav"
        aria-label="Primary navigation"
        sx={{
          mt: { xs: '20px', sm: 'clamp(22px, 3vh, 30px)' },
          pb: { xs: '22px', sm: 'clamp(24px, 3.5vh, 36px)' },
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box
          component="ul"
          sx={{
            position: 'relative',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: { xs: '8px', sm: '12px', md: '14px' },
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
                <Tooltip
                  title={item.label}
                  placement="right"
                  arrow
                  enterDelay={120}
                  slotProps={tooltipSlotProps}
                >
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
                      borderRadius: '14px',
                      backgroundColor: 'transparent',
                      color: isActive ? '#FFFFFF' : palette.iconMuted,
                      transition: 'color 180ms ease, transform 180ms ease',
                      '&::before': isActive
                        ? undefined
                        : {
                            content: '""',
                            position: 'absolute',
                            width: hoverPillSize,
                            height: hoverPillSize,
                            borderRadius: isMobile ? '12px' : '14px',
                            backgroundColor: 'transparent',
                            transition: 'background-color 180ms ease',
                            pointerEvents: 'none',
                          },
                      '& .skysense-nav-icon': {
                        position: 'relative',
                        zIndex: 1,
                        fontSize: isMobile ? 20 : 22,
                        color: isActive ? '#FFFFFF' : palette.iconMuted,
                        transition: 'color 180ms ease, transform 180ms ease',
                      },
                      '&[data-liquid-arrived="false"]': {
                        color: palette.arrivingColor,
                        '& .skysense-nav-icon': {
                          color: palette.arrivingColor,
                        },
                      },
                      '&:hover': isActive
                        ? {}
                        : {
                            color: palette.hoverColor,
                            '&::before': {
                              backgroundColor: palette.hoverBg,
                            },
                            '& .skysense-nav-icon': {
                              color: palette.hoverColor,
                              transform: 'scale(1.06)',
                            },
                          },
                      '&:active .skysense-nav-icon': {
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

          {/* Original organic tentacle liquid indicator anchored to the sidebar left edge */}
          <LiquidNavIndicator
            activeId={activeId}
            activeIndex={activeIndex}
            pillRefs={pillRefs}
            whiteWidth={sidebarWidth}
            buttonHeight={buttonHeight}
            rightMargin={rightMargin}
            color={theme.skysense.navActiveBg}
          />
        </Box>
      </Box>
    </Box>
  );
}
