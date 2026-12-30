import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { version } from '../../package.json';
import { LoadingBar } from '../components/LoadingBar';
import { Logo } from '../components/Logo';
import { SplashBackground } from '../components/SplashBackground';
import type { RootStackParamList } from '../navigation';
import { colors, fonts, spacing } from '../theme';

const SPLASH_DURATION_MS = 2500;

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export function SplashScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    // replace, so that Back doesn't return to the splash screen.
    const timer = setTimeout(
      () => navigation.replace('Onboarding'),
      SPLASH_DURATION_MS,
    );
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <SplashBackground />
      <View style={styles.brand}>
        <Logo />
        <Text style={styles.title}>BarberBook</Text>
        <View style={styles.rule} />
        <Text style={styles.tagline}>Your Style. Your Time. Your Barber.</Text>
      </View>
      <View style={[styles.footer, { bottom: insets.bottom + spacing.xl }]}>
        <LoadingBar />
        <Text style={styles.version}>Version {version}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  brand: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.pageMargin,
  },
  title: {
    marginTop: spacing.lg,
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 32,
    lineHeight: 42,
    letterSpacing: -0.25,
  },
  rule: {
    width: 40,
    height: 2,
    marginTop: spacing.xs,
    backgroundColor: colors.primary,
  },
  tagline: {
    marginTop: spacing.md,
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
    letterSpacing: 0.15,
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: spacing.md,
  },
  version: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.6,
    fontVariant: ['tabular-nums'],
  },
});
