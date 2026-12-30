// BarberBook design tokens. The app is dark-first.
import { DarkTheme, type Theme } from '@react-navigation/native';

export const colors = {
  primary: '#D4AF37',
  onPrimary: '#111111',
  primaryLight: '#E8C766',
  surface: '#111111',
  onSurface: '#FFFFFF',
  surfaceLow: '#1C1C1C',
  onSurfaceLow: '#FFFFFF',
  surfaceCard: '#242424',
  onSurfaceCard: '#FFFFFF',
  onSurfaceMuted: '#A1A1AA',
  outline: '#71717A',
  outlineSubtle: '#2E2E32',
  lightSurface: '#F5F5F5',
  onLightSurface: '#111111',
  success: '#22C55E',
  onSuccess: '#111111',
  error: '#EF4444',
  onError: '#111111',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  section: 48,
  pageMargin: 24,
} as const;

export const radius = {
  sm: 4,
  default: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    primary: colors.primary,
    background: colors.surface,
    card: colors.surfaceLow,
    text: colors.onSurface,
    border: colors.outlineSubtle,
    notification: colors.error,
  },
};

// Names match the files in android/app/src/main/assets/fonts.
// Each file is a single weight, so don't add fontWeight alongside these.
export const fonts = {
  displayBold: 'PlayfairDisplay-Bold',
  headline: 'PlayfairDisplay-SemiBold',
  body: 'Raleway-Regular',
  label: 'Raleway-SemiBold',
  mono: 'SplineSansMono-Regular',
} as const;
