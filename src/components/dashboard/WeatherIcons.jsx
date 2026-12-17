import { Box } from '@mui/material';

export function ThundercloudsArt({ size = 84 }) {
  return (
    <Box
      component="svg"
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      sx={{ display: 'block', flexShrink: 0 }}
    >
      <defs>
        <linearGradient id="thunderCloudMain" x1="20" y1="22" x2="74" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#D7E0FF" />
        </linearGradient>
        <linearGradient id="thunderCloudBack" x1="48" y1="16" x2="82" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#CFD8FF" />
          <stop offset="100%" stopColor="#B6C3FF" />
        </linearGradient>
        <linearGradient id="thunderBoltFill" x1="48" y1="54" x2="40" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD35A" />
          <stop offset="100%" stopColor="#FF9B26" />
        </linearGradient>
      </defs>
      <path
        d="M52 24a13 13 0 0 1 24.4 4.1A9.5 9.5 0 0 1 75 47H44a9 9 0 0 1-1.5-17.87A13.02 13.02 0 0 1 52 24Z"
        fill="url(#thunderCloudBack)"
      />
      <path
        d="M34 28a16 16 0 0 1 30.8 4.4A12 12 0 0 1 64 56H27a12 12 0 0 1-2.2-23.8A16.03 16.03 0 0 1 34 28Z"
        fill="url(#thunderCloudMain)"
      />
      <path
        d="M49 52h9l-7 13h7.5L41 85l3.5-14H38l4.5-19H49Z"
        fill="url(#thunderBoltFill)"
      />
      <path
        d="M27 64l-2.5 7M64 64l-2.5 7"
        stroke="#7584FF"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </Box>
  );
}

export function CurrentWeatherArt({ type = 'storm', size = 88 }) {
  if (type === 'sunny') {
    return (
      <Box
        component="svg"
        width={size}
        height={size}
        viewBox="0 0 96 96"
        fill="none"
        aria-hidden="true"
        sx={{ display: 'block', flexShrink: 0 }}
      >
        <defs>
          <radialGradient id="sunnyCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE17D" />
            <stop offset="100%" stopColor="#FFA928" />
          </radialGradient>
        </defs>
        <circle cx="48" cy="48" r="21" fill="url(#sunnyCore)" />
        <circle cx="48" cy="48" r="28" fill="#FFB830" fillOpacity="0.18" />
        <path
          d="M48 11v8M48 77v8M11 48h8M77 48h8M21.8 21.8l5.7 5.7M68.5 68.5l5.7 5.7M74.2 21.8l-5.7 5.7M27.5 68.5l-5.7 5.7"
          stroke="#FFB22B"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </Box>
    );
  }

  if (type === 'partly-cloudy') {
    return (
      <Box
        component="svg"
        width={size}
        height={size}
        viewBox="0 0 96 96"
        fill="none"
        aria-hidden="true"
        sx={{ display: 'block', flexShrink: 0 }}
      >
        <circle cx="62" cy="34" r="15" fill="#FFB830" />
        <path
          d="M32 36a16 16 0 0 1 30.8 4.4A12 12 0 0 1 62 64H25a12 12 0 0 1-2.2-23.8A16.03 16.03 0 0 1 32 36Z"
          fill="#FFFFFF"
          stroke="#CFD8FF"
          strokeWidth="2"
        />
      </Box>
    );
  }

  if (type === 'rain') {
    return (
      <Box
        component="svg"
        width={size}
        height={size}
        viewBox="0 0 96 96"
        fill="none"
        aria-hidden="true"
        sx={{ display: 'block', flexShrink: 0 }}
      >
        <path
          d="M34 26a16 16 0 0 1 30.8 4.4A12 12 0 0 1 64 54H27a12 12 0 0 1-2.2-23.8A16.03 16.03 0 0 1 34 26Z"
          fill="#FFFFFF"
          stroke="#CFD8FF"
          strokeWidth="2"
        />
        <path
          d="M32 63l-3.5 11M46 63l-3.5 11M60 63l-3.5 11"
          stroke="#5968FF"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
      </Box>
    );
  }

  if (type === 'cloudy' || type === 'fog') {
    return (
      <Box
        component="svg"
        width={size}
        height={size}
        viewBox="0 0 96 96"
        fill="none"
        aria-hidden="true"
        sx={{ display: 'block', flexShrink: 0 }}
      >
        <path
          d="M52 24a13 13 0 0 1 24.4 4.1A9.5 9.5 0 0 1 75 47H44a9 9 0 0 1-1.5-17.87A13.02 13.02 0 0 1 52 24Z"
          fill="#D3DCFF"
        />
        <path
          d="M34 30a16 16 0 0 1 30.8 4.4A12 12 0 0 1 64 58H27a12 12 0 0 1-2.2-23.8A16.03 16.03 0 0 1 34 30Z"
          fill="#FFFFFF"
        />
        {type === 'fog' && (
          <path
            d="M26 67h42M32 75h30"
            stroke="#8FA0FF"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        )}
      </Box>
    );
  }

  if (type === 'snow') {
    return (
      <Box
        component="svg"
        width={size}
        height={size}
        viewBox="0 0 96 96"
        fill="none"
        aria-hidden="true"
        sx={{ display: 'block', flexShrink: 0 }}
      >
        <path
          d="M34 26a16 16 0 0 1 30.8 4.4A12 12 0 0 1 64 54H27a12 12 0 0 1-2.2-23.8A16.03 16.03 0 0 1 34 26Z"
          fill="#FFFFFF"
        />
        <circle cx="33" cy="67" r="3.2" fill="#7C8BFF" />
        <circle cx="47" cy="72" r="3.2" fill="#5968FF" />
        <circle cx="60" cy="67" r="3.2" fill="#7C8BFF" />
      </Box>
    );
  }

  return <ThundercloudsArt size={size} />;
}

export function ForecastWeatherIcon({ type = 'storm', size = 34 }) {
  if (type === 'sunny') {
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <circle cx="20" cy="20" r="8" fill="#FFB830" />
        <path
          d="M20 4v4M20 32v4M4 20h4M32 20h4M8.7 8.7l2.8 2.8M28.5 28.5l2.8 2.8M31.3 8.7l-2.8 2.8M11.5 28.5l-2.8 2.8"
          stroke="#FFB830"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (type === 'partly-cloudy') {
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <circle cx="26" cy="14" r="6" fill="#FFB830" />
        <path
          d="M13.5 31h14a5.5 5.5 0 0 0 .9-10.92 7.5 7.5 0 0 0-14.5-1.38A6 6 0 0 0 13.5 31Z"
          fill="#6E7BFF"
        />
      </svg>
    );
  }

  if (type === 'cloudy' || type === 'fog') {
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <path
          d="M12.5 27h15a5.5 5.5 0 0 0 .9-10.92 7.5 7.5 0 0 0-14.5-1.38A6 6 0 0 0 12.5 27Z"
          fill="#8E9BFF"
        />
        {type === 'fog' && (
          <path d="M11 32h18" stroke="#8E9BFF" strokeWidth="2.2" strokeLinecap="round" />
        )}
      </svg>
    );
  }

  if (type === 'rain') {
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <path
          d="M12.5 26h15a5.5 5.5 0 0 0 .9-10.92 7.5 7.5 0 0 0-14.5-1.38A6 6 0 0 0 12.5 26Z"
          fill="#6E7BFF"
        />
        <path
          d="M14 30l-1.5 4M20 30l-1.5 4M26 30l-1.5 4"
          stroke="#5968FF"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (type === 'snow') {
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <path
          d="M12.5 25h15a5.5 5.5 0 0 0 .9-10.92 7.5 7.5 0 0 0-14.5-1.38A6 6 0 0 0 12.5 25Z"
          fill="#7C8BFF"
        />
        <circle cx="14.5" cy="31" r="1.8" fill="#5968FF" />
        <circle cx="20" cy="33" r="1.8" fill="#5968FF" />
        <circle cx="25.5" cy="31" r="1.8" fill="#5968FF" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path
        d="M12.5 25h15a5.5 5.5 0 0 0 .9-10.92 7.5 7.5 0 0 0-14.5-1.38A6 6 0 0 0 12.5 25Z"
        fill="#6E7BFF"
      />
      <path d="M21 24h4l-3 5h3l-6 7 1.5-5H18l3-7Z" fill="#FFB830" />
    </svg>
  );
}
