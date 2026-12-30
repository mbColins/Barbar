import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { FeatureIcon, type FeatureIconName } from '../components/FeatureIcon';
import { Logo } from '../components/Logo';
import type { RootStackParamList } from '../navigation';
import { colors, fonts, radius, spacing } from '../theme';

const FEATURES: {
  icon: FeatureIconName;
  title: string;
  description: string;
}[] = [
  {
    icon: 'scissors',
    title: 'Choose Your Style',
    description: 'Explore haircut models and select the look you want.',
  },
  {
    icon: 'calendar',
    title: 'Book Instantly',
    description:
      'Secure an available appointment without waiting for manual approval.',
  },
  {
    icon: 'clock',
    title: 'Track Your Queue',
    description:
      'See how many customers are ahead of you and get estimated waiting times.',
  },
];

// Pages 2 and 3 use temporary copy until their designs are ready.
const PAGES = ['style', 'booking', 'queue'] as const;

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

export function OnboardingScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  // The sign-in screen doesn't exist yet, so that action still goes Home.
  const goHome = () => navigation.replace('Home');
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setPage(Math.round(event.nativeEvent.contentOffset.x / width));
  };

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top + spacing.md,
          paddingBottom: insets.bottom + spacing.md,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.brand}>
          <Logo size={32} />
          <Text style={styles.brandName}>BarberBook</Text>
        </View>
        <Pressable accessibilityRole="button" onPress={goHome} hitSlop={12}>
          <Text style={styles.skip}>Skip</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        style={styles.pager}
      >
        {PAGES.map(name => (
          // Each page also scrolls vertically, for small screens.
          <ScrollView
            key={name}
            style={{ width }}
            contentContainerStyle={styles.page}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.hero}>
              <Image
                source={require('../assets/onboarding-barber.png')}
                style={styles.heroImage}
                resizeMode="cover"
                accessibilityLabel="A barber cutting a client's hair"
              />
            </View>
            {name === 'style' && <StylePage />}
            {name === 'booking' && (
              <TextPage
                title="Book in Seconds,"
                highlight="Skip the Wait."
                body="Pick your barber and an open time slot. Your appointment is confirmed instantly."
              />
            )}
            {name === 'queue' && (
              <TextPage
                title="Know Your Turn,"
                highlight="Arrive on Time."
                body="Follow your place in the queue and see your estimated waiting time."
              />
            )}
          </ScrollView>
        ))}
      </ScrollView>

      <View style={styles.dots}>
        {PAGES.map((name, index) => (
          <View
            key={name}
            style={[styles.dot, index === page && styles.dotActive]}
          />
        ))}
      </View>

      <View style={styles.actions}>
        <Button
          label="Get Started"
          onPress={() => navigation.navigate('Register')}
        />
        <Button
          label="I Already Have an Account"
          variant="outline"
          onPress={goHome}
        />
      </View>

      <Text style={styles.legal}>
        By continuing, you agree to our{' '}
        <Text style={styles.link}>Terms of Service</Text> and{' '}
        <Text style={styles.link}>Privacy Policy</Text>.
      </Text>
    </View>
  );
}

function StylePage() {
  return (
    <>
      <Text style={styles.headline} accessibilityRole="header">
        Your <Text style={styles.gold}>Perfect Cut</Text>,{'\n'}
        Just a Few Taps Away.
      </Text>
      <Text style={styles.body}>
        Discover your favorite haircut styles,{' '}
        <Text style={styles.gold}>book your appointment</Text> and stay updated
        on your place in the queue — all in one app.
      </Text>

      <View style={styles.features}>
        {FEATURES.map(feature => (
          <View key={feature.title} style={styles.feature}>
            <View style={styles.featureIcon}>
              <FeatureIcon name={feature.icon} />
            </View>
            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureDescription}>
                {feature.description}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </>
  );
}

function TextPage({
  title,
  highlight,
  body,
}: {
  title: string;
  highlight: string;
  body: string;
}) {
  return (
    <>
      <Text style={styles.headline} accessibilityRole="header">
        {title}
        {'\n'}
        <Text style={styles.gold}>{highlight}</Text>
      </Text>
      <Text style={styles.body}>{body}</Text>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  pager: {
    flex: 1,
    marginTop: spacing.lg - spacing.xs,
  },
  page: {
    paddingHorizontal: spacing.pageMargin,
  },
  header: {
    paddingHorizontal: spacing.pageMargin,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  brandName: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 18,
  },
  skip: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.label,
    fontSize: 14,
    paddingHorizontal: spacing.sm,
  },
  hero: {
    width: '100%',
    aspectRatio: 340 / 174,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  headline: {
    marginTop: spacing.md,
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.25,
  },
  body: {
    marginTop: spacing.sm,
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
    letterSpacing: 0.15,
  },
  gold: {
    color: colors.primary,
  },
  features: {
    marginTop: spacing.md + spacing.xs,
    gap: spacing.sm,
  },
  feature: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    backgroundColor: colors.surfaceLow,
    borderColor: colors.outlineSubtle,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  featureIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    color: colors.onSurface,
    fontFamily: fonts.label,
    fontSize: 14,
    lineHeight: 20,
  },
  featureDescription: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.5,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    marginVertical: spacing.md,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.full,
    backgroundColor: colors.outlineSubtle,
  },
  dotActive: {
    width: 24,
    backgroundColor: colors.primary,
  },
  actions: {
    paddingHorizontal: spacing.pageMargin,
    gap: spacing.sm,
  },
  legal: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.pageMargin,
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
  },
  link: {
    color: colors.primary,
    textDecorationLine: 'underline',
  },
});
