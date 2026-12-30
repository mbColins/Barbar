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
import { AuthHeader } from '../components/AuthHeader';
import { Button } from '../components/Button';
import { Checkbox } from '../components/Checkbox';
import { COUNTRIES, CountryCodePicker } from '../components/CountryCodePicker';
import { Icon } from '../components/Icon';
import { SocialSignIn } from '../components/SocialSignIn';
import { TextField } from '../components/TextField';
import type { RootStackParamList } from '../navigation';
import { colors, fonts, spacing } from '../theme';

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
        <AuthHeader onBack={navigation.goBack} />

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
            <Checkbox
              label="I agree to the Terms of Service and Privacy Policy"
              checked={form.acceptedTerms}
              onToggle={() =>
                setForm(current => ({
                  ...current,
                  acceptedTerms: !current.acceptedTerms,
                }))
              }
            />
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
            onPress={() => navigation.replace('Login')}
            hitSlop={12}
          >
            <Text style={styles.signInLink}>Sign In</Text>
          </Pressable>
        </View>

        <SocialSignIn onGoogle={() => comingSoon('Google sign-in')} />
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
});
