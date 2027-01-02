import { useEffect, useId, useRef, useState } from 'react';
import {
  Avatar,
  Badge,
  Box,
  ButtonBase,
  Chip,
  CircularProgress,
  ClickAwayListener,
  Divider,
  IconButton,
  InputBase,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  Stack,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import MyLocationRoundedIcon from '@mui/icons-material/MyLocationRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

export default function TopNavigation({
  locationLabel,
  locationSubtitle,
  isCustomLocation = false,
  searchQuery,
  onSearchChange,
  searchResults = [],
  isSearching = false,
  searchError = '',
  onSelectCity,
  onUseCurrentLocation,
  onRefresh,
  isRefreshing = false,
  themeMode = 'light',
  onToggleTheme,
  onNavigate,
}) {
  const theme = useTheme();
  const isDark = themeMode === 'dark';
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showAllResults, setShowAllResults] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [profileAnchorEl, setProfileAnchorEl] = useState(null);
  const [profileInfoExpanded, setProfileInfoExpanded] = useState(false);
  const searchContainerRef = useRef(null);
  const optionRefs = useRef([]);
  const listboxId = useId();
  const profileMenuId = useId();
  const profileMenuOpen = Boolean(profileAnchorEl);

  const initialLimit = 5;
  const maxExpandedResults = initialLimit + 50;
  const visibleResults = showAllResults
    ? searchResults.slice(0, maxExpandedResults)
    : searchResults.slice(0, initialLimit);
  const hasMoreResults = !showAllResults && searchResults.length > initialLimit;
  const remainingCount = Math.min(50, Math.max(0, searchResults.length - initialLimit));

  useEffect(() => {
    setShowAllResults(false);
    setHighlightedIndex(-1);
  }, [searchQuery, searchResults]);

  useEffect(() => {
    if (highlightedIndex >= 0 && optionRefs.current[highlightedIndex]) {
      optionRefs.current[highlightedIndex].scrollIntoView({ block: 'nearest' });
    }
  }, [highlightedIndex]);

  const iconBtnSx = {
    width: 42,
    height: 42,
    backgroundColor: 'background.paper',
    border: theme.skysense.surfaceBorder,
    boxShadow: theme.skysense.softShadow,
    color: 'text.primary',
    borderRadius: '14px',
    flexShrink: 0,
    transition: 'transform 160ms ease, border-color 160ms ease, color 160ms ease',
    '&:hover': {
      backgroundColor: 'background.paper',
      borderColor: 'primary.main',
      color: 'primary.main',
    },
  };

  const selectResult = (city) => {
    if (!city) return;
    onSelectCity?.(city);
    setDropdownOpen(false);
    setHighlightedIndex(-1);
    setShowAllResults(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (highlightedIndex >= 0 && visibleResults[highlightedIndex]) {
      selectResult(visibleResults[highlightedIndex]);
    } else if (visibleResults.length > 0) {
      selectResult(visibleResults[0]);
    } else if (searchQuery.trim().length >= 2) {
      setDropdownOpen(true);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setDropdownOpen(false);
      setHighlightedIndex(-1);
      return;
    }

    if (!showSuggestions || visibleResults.length === 0) {
      if (e.key === 'ArrowDown' && searchQuery.trim().length >= 2) {
        setDropdownOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev < visibleResults.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : visibleResults.length - 1
      );
    } else if (e.key === 'Enter' && highlightedIndex >= 0 && visibleResults[highlightedIndex]) {
      e.preventDefault();
      selectResult(visibleResults[highlightedIndex]);
    }
  };

  const handleOpenProfileMenu = (event) => {
    setDropdownOpen(false);
    setHighlightedIndex(-1);
    setProfileAnchorEl(event.currentTarget);
  };

  const handleCloseProfileMenu = () => {
    setProfileAnchorEl(null);
    setProfileInfoExpanded(false);
  };

  const handleProfileClick = () => {
    setProfileInfoExpanded((prev) => !prev);
  };

  const handleSettingsClick = () => {
    handleCloseProfileMenu();
    onNavigate?.('settings');
  };

  const showSuggestions =
    dropdownOpen && (searchQuery.trim().length >= 2 || isSearching || Boolean(searchError));

  return (
    <Box
      component="header"
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: { xs: 1.5, md: 2.5 },
        mb: { xs: 2.5, md: 3 },
      }}
    >
      {/* Current Location */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        sx={{
          minWidth: 0,
          order: 1,
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(89, 104, 255, 0.12)',
            color: 'primary.main',
            flexShrink: 0,
          }}
        >
          <LocationOnOutlinedIcon sx={{ fontSize: 20 }} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="subtitle1"
            noWrap
            sx={{
              fontSize: { xs: '0.95rem', sm: '1.02rem' },
              fontWeight: 700,
              lineHeight: 1.2,
              color: 'text.primary',
            }}
          >
            {locationLabel}
          </Typography>
          <Typography
            variant="caption"
            noWrap
            sx={{
              display: 'block',
              color: 'text.secondary',
              fontSize: '0.73rem',
            }}
          >
            {locationSubtitle}
          </Typography>
        </Box>
      </Stack>

      {/* Wide Rounded Weather Search Bar + Suggestions Dropdown */}
      <ClickAwayListener
        onClickAway={() => {
          setDropdownOpen(false);
          setHighlightedIndex(-1);
        }}
      >
        <Box
          ref={searchContainerRef}
          sx={{
            position: 'relative',
            order: { xs: 3, md: 2 },
            flex: { xs: '1 1 100%', md: '1 1 320px' },
            maxWidth: { md: 520 },
            minWidth: 0,
          }}
        >
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              px: 2,
              height: 46,
              backgroundColor: 'background.paper',
              border: theme.skysense.surfaceBorder,
              boxShadow: theme.skysense.softShadow,
              borderRadius: '999px',
              transition: 'border-color 180ms ease, box-shadow 180ms ease',
              '&:focus-within': {
                borderColor: 'primary.main',
                boxShadow: '0 0 0 3px rgba(89, 104, 255, 0.14)',
              },
            }}
          >
            <SearchRoundedIcon sx={{ fontSize: 20, color: 'text.secondary', flexShrink: 0 }} />
            <InputBase
              value={searchQuery}
              onFocus={() => setDropdownOpen(true)}
              onKeyDown={handleKeyDown}
              onChange={(e) => {
                onSearchChange?.(e.target.value);
                setDropdownOpen(true);
              }}
              placeholder="Search city or location..."
              inputProps={{
                'aria-label': 'Search weather location',
                role: 'combobox',
                'aria-expanded': showSuggestions,
                'aria-controls': showSuggestions ? listboxId : undefined,
                'aria-activedescendant':
                  highlightedIndex >= 0 ? `${listboxId}-option-${highlightedIndex}` : undefined,
                'aria-autocomplete': 'list',
              }}
              sx={{
                flexGrow: 1,
                fontSize: '0.9rem',
                color: 'text.primary',
                '& input::placeholder': {
                  color: 'text.secondary',
                  opacity: 0.9,
                },
              }}
            />
            {isSearching && <CircularProgress size={16} thickness={5} />}
          </Box>

          {showSuggestions && (
            <Paper
              sx={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                left: 0,
                right: 0,
                width: '100%',
                maxHeight: 320,
                overflowY: 'auto',
                zIndex: theme.zIndex.modal,
                borderRadius: '18px',
                border: theme.skysense.surfaceBorder,
                boxShadow: '0 14px 32px rgba(22, 29, 49, 0.12)',
                backgroundColor: 'background.paper',
                scrollbarWidth: 'thin',
              }}
            >
              {isSearching ? (
                <Box sx={{ px: 2, py: 1.5, display: 'flex', alignItems: 'center', gap: 1.25 }}>
                  <CircularProgress size={15} thickness={5} />
                  <Typography variant="body2" sx={{ fontSize: '0.84rem' }}>
                    Searching matching cities...
                  </Typography>
                </Box>
              ) : searchError ? (
                <Box sx={{ px: 2, py: 1.5 }}>
                  <Typography variant="body2" color="error" sx={{ fontSize: '0.84rem' }}>
                    {searchError}
                  </Typography>
                </Box>
              ) : visibleResults.length === 0 ? (
                <Box sx={{ px: 2, py: 1.5 }}>
                  <Typography variant="body2" sx={{ fontSize: '0.84rem' }}>
                    No matching cities found. Try another city name.
                  </Typography>
                </Box>
              ) : (
                <>
                  <List id={listboxId} role="listbox" dense disablePadding sx={{ py: 0.5 }}>
                    {visibleResults.map((city, index) => {
                      const isHighlighted = index === highlightedIndex;
                      return (
                        <ListItemButton
                          key={city.id}
                          id={`${listboxId}-option-${index}`}
                          ref={(el) => {
                            optionRefs.current[index] = el;
                          }}
                          role="option"
                          aria-selected={isHighlighted}
                          selected={isHighlighted}
                          onMouseEnter={() => setHighlightedIndex(index)}
                          onClick={() => selectResult(city)}
                          sx={{
                            px: 1.75,
                            py: 0.8,
                            mx: 0.5,
                            borderRadius: '12px',
                            '&.Mui-selected': {
                              backgroundColor: 'rgba(89, 104, 255, 0.1)',
                            },
                            '&.Mui-selected:hover, &:hover': {
                              backgroundColor: 'rgba(89, 104, 255, 0.12)',
                            },
                          }}
                        >
                          <LocationOnOutlinedIcon
                            sx={{ fontSize: 17, color: 'primary.main', mr: 1.25, flexShrink: 0 }}
                          />
                          <ListItemText
                            primary={city.city}
                            secondary={city.region || city.country}
                            primaryTypographyProps={{
                              fontSize: '0.875rem',
                              fontWeight: 600,
                              color: 'text.primary',
                              noWrap: true,
                              lineHeight: 1.25,
                            }}
                            secondaryTypographyProps={{
                              fontSize: '0.74rem',
                              color: 'text.secondary',
                              noWrap: true,
                              lineHeight: 1.25,
                            }}
                          />
                          {city.classification && (
                            <Typography
                              component="span"
                              sx={{
                                ml: 1,
                                px: 0.9,
                                py: 0.2,
                                borderRadius: '999px',
                                backgroundColor: 'rgba(89, 104, 255, 0.09)',
                                color: 'primary.main',
                                fontSize: '0.68rem',
                                fontWeight: 600,
                                lineHeight: 1.3,
                                flexShrink: 0,
                              }}
                            >
                              {city.classification}
                            </Typography>
                          )}
                        </ListItemButton>
                      );
                    })}
                  </List>

                  {hasMoreResults && (
                    <Box
                      sx={{
                        borderTop: theme.skysense.surfaceBorder,
                        px: 1,
                        py: 0.5,
                      }}
                    >
                      <ButtonBase
                        type="button"
                        onClick={() => setShowAllResults(true)}
                        sx={{
                          width: '100%',
                          py: 0.75,
                          borderRadius: '10px',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          color: 'primary.main',
                          '&:hover': {
                            backgroundColor: 'rgba(89, 104, 255, 0.08)',
                          },
                        }}
                      >
                        Show {remainingCount} more result{remainingCount === 1 ? '' : 's'}
                      </ButtonBase>
                    </Box>
                  )}
                </>
              )}
            </Paper>
          )}
        </Box>
      </ClickAwayListener>

      {/* Action Controls: Detect Location, Refresh, Notifications, Theme Toggle, Profile */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        sx={{
          order: { xs: 2, md: 3 },
          flexShrink: 0,
        }}
      >
        <Tooltip title={isCustomLocation ? 'Switch back to my current location' : 'Detect my current location'}>
          <IconButton
            aria-label="Detect my current location"
            onClick={onUseCurrentLocation}
            sx={{
              ...iconBtnSx,
              color: isCustomLocation ? 'primary.main' : 'text.primary',
            }}
          >
            <MyLocationRoundedIcon sx={{ fontSize: 19 }} />
          </IconButton>
        </Tooltip>

        <Tooltip title="Refresh weather">
          <IconButton
            aria-label="Refresh weather"
            onClick={onRefresh}
            disabled={isRefreshing}
            sx={iconBtnSx}
          >
            {isRefreshing ? (
              <CircularProgress size={18} thickness={5} />
            ) : (
              <RefreshRoundedIcon sx={{ fontSize: 20 }} />
            )}
          </IconButton>
        </Tooltip>

        <Tooltip title="Notifications">
          <IconButton aria-label="Notifications" sx={iconBtnSx}>
            <Badge
              variant="dot"
              color="primary"
              overlap="circular"
              sx={{
                '& .MuiBadge-dot': {
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  border: `1.5px solid ${theme.palette.background.paper}`,
                },
              }}
            >
              <NotificationsNoneRoundedIcon sx={{ fontSize: 20 }} />
            </Badge>
          </IconButton>
        </Tooltip>

        <Tooltip title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
          <IconButton
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={onToggleTheme}
            sx={iconBtnSx}
          >
            {isDark ? (
              <LightModeOutlinedIcon sx={{ fontSize: 20 }} />
            ) : (
              <DarkModeOutlinedIcon sx={{ fontSize: 20 }} />
            )}
          </IconButton>
        </Tooltip>

        <Tooltip title="User profile">
          <IconButton
            aria-label="User profile"
            aria-haspopup="menu"
            aria-expanded={profileMenuOpen ? 'true' : undefined}
            aria-controls={profileMenuOpen ? profileMenuId : undefined}
            onClick={handleOpenProfileMenu}
            sx={{
              p: 0.35,
              borderRadius: '14px',
              border: profileMenuOpen
                ? `1px solid ${theme.palette.primary.main}`
                : theme.skysense.surfaceBorder,
              backgroundColor: 'background.paper',
              boxShadow: profileMenuOpen
                ? '0 0 0 3px rgba(89, 104, 255, 0.14)'
                : theme.skysense.softShadow,
              transition: 'transform 160ms ease, border-color 160ms ease, box-shadow 160ms ease',
              '&:hover': {
                borderColor: 'primary.main',
                transform: 'translateY(-1px)',
              },
            }}
          >
            <Avatar
              sx={{
                width: 34,
                height: 34,
                borderRadius: '11px',
                backgroundColor: 'rgba(89, 104, 255, 0.14)',
                color: 'primary.main',
              }}
            >
              <PersonOutlineRoundedIcon sx={{ fontSize: 20 }} />
            </Avatar>
          </IconButton>
        </Tooltip>

        <Menu
          id={profileMenuId}
          anchorEl={profileAnchorEl}
          open={profileMenuOpen}
          onClose={handleCloseProfileMenu}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          slotProps={{
            paper: {
              sx: {
                mt: 1,
                width: 268,
                maxWidth: 'calc(100vw - 24px)',
                borderRadius: '18px',
                border: theme.skysense.surfaceBorder,
                boxShadow: '0 14px 32px rgba(22, 29, 49, 0.12)',
                backgroundColor: 'background.paper',
                overflow: 'hidden',
              },
            },
            list: {
              'aria-label': 'Account menu',
              sx: { py: 0.75 },
            },
          }}
        >
          <Box sx={{ px: 2, py: 1.25 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
              <Typography
                variant="caption"
                sx={{
                  fontSize: '0.73rem',
                  fontWeight: 600,
                  color: 'text.secondary',
                  letterSpacing: '0.01em',
                }}
              >
                Account status
              </Typography>
              <Chip
                label="Guest"
                size="small"
                sx={{
                  height: 22,
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  borderRadius: '8px',
                  backgroundColor: 'rgba(89, 104, 255, 0.12)',
                  color: 'primary.main',
                }}
              />
            </Stack>
            <Stack direction="row" alignItems="flex-start" spacing={0.75} sx={{ mt: 0.9 }}>
              <InfoOutlinedIcon
                sx={{ fontSize: 15, color: 'text.secondary', mt: '1px', flexShrink: 0 }}
              />
              <Typography
                variant="caption"
                sx={{
                  fontSize: '0.72rem',
                  lineHeight: 1.35,
                  color: 'text.secondary',
                }}
              >
                Authentication is not currently available.
              </Typography>
            </Stack>
          </Box>

          <Divider sx={{ my: 0.5 }} />

          <MenuItem
            onClick={handleProfileClick}
            sx={{
              mx: 0.75,
              px: 1.25,
              py: 0.9,
              borderRadius: '12px',
              transition: 'background-color 160ms ease, transform 160ms ease',
              '&:hover': {
                backgroundColor: 'rgba(89, 104, 255, 0.08)',
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 32, color: 'primary.main' }}>
              <PersonOutlineRoundedIcon sx={{ fontSize: 19 }} />
            </ListItemIcon>
            <ListItemText
              primary="Profile"
              secondary="Guest session"
              primaryTypographyProps={{
                fontSize: '0.86rem',
                fontWeight: 600,
                color: 'text.primary',
              }}
              secondaryTypographyProps={{
                fontSize: '0.72rem',
                color: 'text.secondary',
              }}
            />
          </MenuItem>

          {profileInfoExpanded && (
            <Box
              sx={{
                mx: 1.5,
                mt: 0.4,
                mb: 0.6,
                px: 1.25,
                py: 0.9,
                borderRadius: '12px',
                backgroundColor: 'rgba(89, 104, 255, 0.07)',
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  fontSize: '0.72rem',
                  lineHeight: 1.4,
                  color: 'text.secondary',
                }}
              >
                Browsing as Guest. Account sign-in and personal profiles are not enabled yet.
              </Typography>
            </Box>
          )}

          <MenuItem
            onClick={handleSettingsClick}
            sx={{
              mx: 0.75,
              px: 1.25,
              py: 0.9,
              borderRadius: '12px',
              transition: 'background-color 160ms ease, transform 160ms ease',
              '&:hover': {
                backgroundColor: 'rgba(89, 104, 255, 0.08)',
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 32, color: 'text.secondary' }}>
              <SettingsOutlinedIcon sx={{ fontSize: 19 }} />
            </ListItemIcon>
            <ListItemText
              primary="Settings"
              primaryTypographyProps={{
                fontSize: '0.86rem',
                fontWeight: 600,
                color: 'text.primary',
              }}
            />
          </MenuItem>
        </Menu>
      </Stack>
    </Box>
  );
}
