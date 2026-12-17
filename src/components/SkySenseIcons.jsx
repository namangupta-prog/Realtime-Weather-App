import { SvgIcon } from '@mui/material';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import DateRangeOutlinedIcon from '@mui/icons-material/DateRangeOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';

export function SkySenseLogo({ size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0 }}
    >
      <defs>
        <linearGradient id="skysenseBoltGrad" x1="14" y1="1" x2="14" y2="31" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6D7BFF" />
          <stop offset="100%" stopColor="#5260FF" />
        </linearGradient>
      </defs>
      <path
        d="M16.2 1.5L5.4 17.6h7.4L10.9 30.5 22.6 13.8h-7.5L16.2 1.5Z"
        fill="url(#skysenseBoltGrad)"
      />
    </svg>
  );
}

const iconSx = { fontSize: 24, flexShrink: 0 };

export function DashboardNavIcon({ active = false, sx, ...props }) {
  const Icon = active ? DashboardRoundedIcon : DashboardOutlinedIcon;
  return <Icon sx={{ ...iconSx, ...sx }} {...props} />;
}

export function AnalyticsNavIcon({ sx, ...props }) {
  return (
    <SvgIcon viewBox="0 0 24 24" sx={{ ...iconSx, ...sx }} {...props}>
      <path
        d="M4 20h16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <rect
        x="5"
        y="12"
        width="3.2"
        height="5.5"
        rx="0.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <rect
        x="10.4"
        y="8.5"
        width="3.2"
        height="9"
        rx="0.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <rect
        x="15.8"
        y="5"
        width="3.2"
        height="12.5"
        rx="0.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      />
    </SvgIcon>
  );
}

export function InsightsNavIcon({ sx, ...props }) {
  return (
    <SvgIcon viewBox="0 0 24 24" sx={{ ...iconSx, ...sx }} {...props}>
      <path
        d="M4.5 11.4L16.8 5.2l2.1 4.1-12.3 6.2-2.1-4.1Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path
        d="M14.2 6.5l1.9 3.8M11.8 13.1V15M11.8 15L8.2 20M11.8 15l3.6 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </SvgIcon>
  );
}

export function LocationsNavIcon({ sx, ...props }) {
  return <LocationOnOutlinedIcon sx={{ ...iconSx, ...sx }} {...props} />;
}

export function CalendarNavIcon({ sx, ...props }) {
  return <DateRangeOutlinedIcon sx={{ ...iconSx, ...sx }} {...props} />;
}

export function SettingsNavIcon({ sx, ...props }) {
  return <SettingsOutlinedIcon sx={{ ...iconSx, ...sx }} {...props} />;
}
