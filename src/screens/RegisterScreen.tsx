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
import {
  getErrors,
  isValid,
  PASSWORD_RULES,
  type RegistrationForm,
} from '../auth/validation';
import { Button } from '../components/Button';
import { COUNTRIES, CountryCodePicker } from '../components/CountryCodePicker';
import { GoogleIcon, Icon } from '../components/Icon';
import { Logo } from '../components/Logo';
import { TextField } from '../components/TextField';
import type { RootStackParamList } from '../navigation';
import { colors, fonts, radius, spacing } from '../theme';

const EMPTY_FORM: RegistrationForm = {
  fullName: '',
  phone: '',
  email: '',
  password: '',
  confirmPassword: '',
  acceptedTerms: false,
};

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [form, setForm] = useState(EMPTY_FORM);
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const errors = getErrors(form);

  // Show an error only once the user has left that field.
  const field = (name: Exclude<keyof RegistrationForm, 'acceptedTerms'>) => ({
    value: form[name],
    onChangeText: (value: string) =>
      setForm(current => ({ ...current, [name]: value })),
    onBlur: () => setTouched(current => ({ ...current, [name]: true })),
    error: touched[name] ? errors[name] : undefined,
  });

  const eyeButton = (visible: boolean, toggle: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={visible ? 'Hide password' : 'Show password'}
      onPress={toggle}
      hitSlop={12}
    >
      <Icon name={visible ? 'eyeOff' : 'eye'} />
    </Pressable>
  );

  // TODO: send the form to the authentication service once one is chosen.
  const createAccount = () =>
    navigation.reset({ index: 0, routes: [{ name: 'Home' }] });

  const comingSoon = (what: string) =>
    Alert.alert('Coming soon', `${what} isn't set up yet.`);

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
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={navigation.goBack}
            style={styles.back}
          >
            <Icon name="back" color={colors.onSurface} />
          </Pressable>
          <View style={styles.brand}>
            <Logo size={28} />
            <Text style={styles.brandName}>BarberBook</Text>
          </View>
          <View style={styles.headerSpacer} />
        </View>

        <Text style={styles.title} accessibilityRole="header">
          Create Your Account
        </Text>
        <Text style={styles.subtitle}>
          Join <Text style={styles.gold}>BarberBook</Text> and make your next
          haircut appointment easier.
        </Text>

        <View style={styles.form}>
          <TextField
            label="Full Name"
            icon="person"
            placeholder="Enter your full name"
            autoComplete="name"
            autoCapitalize="words"
            {...field('fullName')}
          />
          <TextField
            label="Phone Number"
            icon="phone"
            prefix={<CountryCodePicker value={country} onChange={setCountry} />}
            placeholder="Enter your phone number"
            keyboardType="phone-pad"
            autoComplete="tel"
            {...field('phone')}
          />
          <TextField
            label="Email Address"
            icon="mail"
            placeholder="Enter your email address"
            keyboardType="email-address"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect={false}
            {...field('email')}
          />
          <View>
            <TextField
              label="Password"
              icon="lock"
              placeholder="Create a password"
              secureTextEntry={!showPassword}
              autoComplete="new-password"
              autoCapitalize="none"
              suffix={eyeButton(showPassword, () =>
                setShowPassword(!showPassword),
              )}
              {...field('password')}
            />
            <View style={styles.rules}>
              {PASSWORD_RULES.map(rule => {
                const met = rule.test(form.password);
                return (
                  <View key={rule.label} style={styles.rule}>
                    <Icon
                      name={met ? 'checkCircle' : 'circle'}
                      size={14}
                      color={met ? colors.success : colors.onSurfaceMuted}
                    />
                    <Text style={[styles.ruleText, met && styles.ruleMet]}>
                      {rule.label}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
          <TextField
            label="Confirm Password"
            icon="lock"
            placeholder="Confirm your password"
            secureTextEntry={!showConfirm}
            autoComplete="new-password"
            autoCapitalize="none"
            suffix={eyeButton(showConfirm, () => setShowConfirm(!showConfirm))}
            {...field('confirmPassword')}
          />

          <View style={styles.terms}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityLabel="I agree to the Terms of Service and Privacy Policy"
              accessibilityState={{ checked: form.acceptedTerms }}
              onPress={() =>
                setForm(current => ({
                  ...current,
                  acceptedTerms: !current.acceptedTerms,
                }))
              }
              hitSlop={12}
              style={[styles.checkbox, form.acceptedTerms && styles.checked]}
            >
              {form.acceptedTerms && (
                <Icon name="check" size={12} color={colors.onPrimary} />
              )}
            </Pressable>
            <Text style={styles.termsText}>
              I agree to the <Text style={styles.link}>Terms of Service</Text>{' '}
              and <Text style={styles.link}>Privacy Policy</Text>.
            </Text>
          </View>

          <Button
            label="Create Account"
            onPress={createAccount}
            disabled={!isValid(form)}
          />
        </View>

        <View style={styles.signIn}>
          <Text style={styles.signInText}>Already have an account?</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => comingSoon('Sign in')}
            hitSlop={12}
          >
            <Text style={styles.signInLink}>Sign In</Text>
          </Pressable>
        </View>

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.or}>OR</Text>
          <View style={styles.line} />
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => comingSoon('Google sign-in')}
          style={({ pressed }) => [styles.google, pressed && styles.pressed]}
        >
          <GoogleIcon />
          <Text style={styles.googleLabel}>Continue with Google</Text>
        </Pressable>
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
    paddingHorizontal: spacing.pageMargin,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  back: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  headerSpacer: {
    width: 40,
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
  gold: {
    color: colors.primary,
  },
  form: {
    marginTop: spacing.lg,
    gap: spacing.md,
  },
  rules: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.sm,
    rowGap: spacing.xs,
  },
  rule: {
    width: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  ruleText: {
    flexShrink: 1,
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  ruleMet: {
    color: colors.success,
  },
  terms: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  checkbox: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.outline,
    backgroundColor: colors.surfaceLow,
  },
  checked: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  termsText: {
    flex: 1,
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
  },
  link: {
    color: colors.primary,
    textDecorationLine: 'underline',
  },
  signIn: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  signInText: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  signInLink: {
    color: colors.primary,
    fontFamily: fonts.label,
    fontSize: 14,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginVertical: spacing.md,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: colors.outlineSubtle,
  },
  or: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  google: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  pressed: {
    backgroundColor: colors.surfaceCard,
  },
  googleLabel: {
    color: colors.onSurface,
    fontFamily: fonts.label,
    fontSize: 14,
  },
});
