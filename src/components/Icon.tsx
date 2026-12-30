import Svg, { Path } from 'react-native-svg';
import { colors } from '../theme';

const PATHS = {
  copy: 'M9 9h11v11H9ZM5 15H4V4h11v1',
  message: 'M4 4h16v12H8l-4 4ZM8 10h.01M12 10h.01M16 10h.01',
  link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  userPlus:
    'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21c0-4 3-6 7-6s7 2 7 6ZM19 8v6M16 11h6',
  gift: 'M4 11h16v10H4ZM3 7h18v4H3ZM12 7v14M12 7C9 7 7 6 7 4.5S9.5 2 12 7c2.5-5 5-4 5-2.5S15 7 12 7Z',
  award: 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM9 14l-2 7 5-3 5 3-2-7',
  megaphone: 'M3 10v4h4l9 5V5l-9 5ZM19 9a4 4 0 0 1 0 6M8 14l1 6',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  plus: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 8v8M8 12h8',
  devices: 'M3 5h13v10H3ZM2 19h11M17 9h5v12h-5Z',
  refresh: 'M20 12a8 8 0 1 1-2.3-5.7L20 8M20 3v5h-5',
  walk: 'M13 5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM12 7l-2 7 4 3 1 5M10 14l-3 8M12 8l4 4h3M11 8l-4 2-1 4',
  tune: 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4',
  more: 'M12 5h.01M12 12h.01M12 19h.01',
  share: 'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8',
  chevronLeft: 'M15 6l-6 6 6 6',
  chevronRight: 'M9 6l6 6-6 6',
  edit: 'M4 20h4L19 9l-4-4L4 16ZM13 7l4 4',
  store: 'M4 10V21h16V10M3 10l2-6h14l2 6ZM10 21v-6h4v6',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM16 16l4 4',
  arrowRight: 'M5 12h14M12 5l7 7-7 7',
  expand: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3ZM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z',
  home: 'M3 11 12 3l9 8M5 9.5V21h5v-6h4v6h5V9.5',
  scissors:
    'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8.5 8 20 18M8.5 16 20 6',
  calendar: 'M4 5h16v16H4ZM8 3v4M16 3v4M4 10h16',
  calendarNote: 'M4 5h16v16H4ZM8 3v4M16 3v4M4 10h16M8 14h8M8 17h5',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.5 2',
  bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4ZM10 21h4',
  pin: 'M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11ZM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  users:
    'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3 19c0-3 2.7-5 6-5s6 2 6 5ZM17 11a2.5 2.5 0 1 0 0-5M18 14c2 .5 3 2 3 4',
  qr: 'M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h2v2h-2ZM18 18h2v2h-2ZM14 20v-1M20 14h-1',
  heart:
    'M12 20s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.2 12 20 12 20Z',
  gallery: 'M8 3h13v13H8ZM3 8v13h13M8 13l4-4 3 3 2-2 4 4',
  history: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 8v4l3 2',
  at: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8',
  shieldLock:
    'M12 2 4 5v6c0 5.5 3.4 9.3 8 11 4.6-1.7 8-5.5 8-11V5ZM9 11h6v5H9ZM10 11V9.5a2 2 0 0 1 4 0V11',
  back: 'M19 12H5M12 19l-7-7 7-7',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 20c0-3.5 3.6-6 8-6s8 2.5 8 6Z',
  phone:
    'M6.5 3.5 9 3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2-.5 2.500c-.3 2-2 3.5-4 3.3C9 20 4 15 3.2 7.5 3 5.500 4.500 3.800 6.500 3.500Z',
  mail: 'M3 5h18v14H3ZM3 7l9 6 9-6',
  lock: 'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  eyeOff:
    'M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM4 4l16 16',
  chevronDown: 'M6 9l6 6 6-6',
  check: 'M5 12l5 5L19 7',
  circle: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z',
  checkCircle:
    'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM8.500 12l2.500 2.500 4.500-5',
};

export type IconName = keyof typeof PATHS;

type Props = {
  name: IconName;
  filled?: boolean;
  size?: number;
  color?: string;
};

export function Icon({
  name,
  size = 20,
  color = colors.onSurfaceMuted,
  filled = false,
}: Props) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? color : 'none'}
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d={PATHS[name]} />
    </Svg>
  );
}

export function GoogleIcon({ size = 18 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <Path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <Path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <Path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </Svg>
  );
}
