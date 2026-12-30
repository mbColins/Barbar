import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { isEmailOrPhone } from '../auth/validation';
import { AuthHeader } from '../components/AuthHeader';
import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { TextField } from '../components/TextField';
import type { RootStackParamList } from '../navigation';
import { colors, fonts, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'ForgotPassword'>;

export function ForgotPasswordScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [identifier, setIdentifier] = useState('');
  const [touched, setTouched] = useState(false);
  const valid = isEmailOrPhone(identifier);

  // TODO: request the reset from the authentication service once one is chosen.
  const requestReset = () =>
    Alert.alert('Coming soon', "Password reset isn't set up yet.");

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + spacing.md,
            paddingBottom: insets.bottom + spacing.lg,
          },
        ]}
      >
        <AuthHeader onBack={navigation.goBack} />

        <View style={styles.hero}>
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
            <Defs>
              <RadialGradient id="glow" cx="50%" cy="50%" rx="40%" ry="65%">
                <Stop
                  offset="0"
                  stopColor={colors.primary}
                  stopOpacity={0.12}
                />
                <Stop offset="1" stopColor={colors.primary} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#glow)" />
          </Svg>
          <View style={styles.tile}>
            <Icon name="shieldLock" size={46} color={colors.primary} />
          </View>
        </View>

        <Text style={styles.title} accessibilityRole="header">
          Forgot Your Password?
        </Text>
        <Text style={styles.subtitle}>
          Don't worry. It happens. Enter the email address or phone number
          linked to your account and we'll help you reset your password.
        </Text>

        <View style={styles.form}>
          <TextField
            label="Email Address or Phone Number"
            icon="at"
            placeholder="Enter your email or phone number"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={identifier}
            onChangeText={setIdentifier}
            onBlur={() => setTouched(true)}
            error={
              touched && !valid
                ? 'Enter a valid email or phone number'
                : undefined
            }
          />
          <Button label="Continue" onPress={requestReset} disabled={!valid} />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Remember your password?</Text>
          <Pressable
            accessibilityRole="button"
            onPress={navigation.goBack}
            hitSlop={12}
          >
            <Text style={styles.footerLink}>Sign In</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.pageMargin,
  },
  hero: {
    height: 128,
    marginTop: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tile: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  title: {
    marginTop: spacing.lg,
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 28,
    lineHeight: 36,
  },
  subtitle: {
    marginTop: spacing.xs,
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
  form: {
    marginTop: spacing.lg,
    gap: spacing.lg - spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: 'auto',
    paddingTop: spacing.lg,
  },
  footerText: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  footerLink: {
    color: colors.primary,
    fontFamily: fonts.label,
    fontSize: 14,
  },
});
