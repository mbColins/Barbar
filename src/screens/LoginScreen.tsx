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
import { AuthHeader } from '../components/AuthHeader';
import { Button } from '../components/Button';
import { Checkbox } from '../components/Checkbox';
import { Icon } from '../components/Icon';
import { SocialSignIn } from '../components/SocialSignIn';
import { TextField } from '../components/TextField';
import type { RootStackParamList } from '../navigation';
import { colors, fonts, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Email, phone number or username, so there is no format to check here.
  const canSignIn = identifier.trim().length > 0 && password.length > 0;

  // TODO: check the credentials with the authentication service once one is
  // chosen, and keep the session when "Remember Me" is ticked.
  const signIn = () =>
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
          Welcome Back!
        </Text>
        <Text style={styles.subtitle}>
          Sign in to manage your appointments and get your{' '}
          <Text style={styles.gold}>perfect haircut</Text>.
        </Text>

        <View style={styles.form}>
          <TextField
            label="Phone, Email or Username"
            icon="person"
            placeholder="Enter your phone, email or username"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            value={identifier}
            onChangeText={setIdentifier}
          />
          <TextField
            label="Password"
            icon="lock"
            placeholder="Enter your password"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoComplete="current-password"
            value={password}
            onChangeText={setPassword}
            suffix={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword ? 'Hide password' : 'Show password'
                }
                onPress={() => setShowPassword(!showPassword)}
                hitSlop={12}
              >
                <Icon name={showPassword ? 'eyeOff' : 'eye'} />
              </Pressable>
            }
          />

          <View style={styles.options}>
            <View style={styles.remember}>
              <Checkbox
                label="Remember Me"
                checked={rememberMe}
                onToggle={() => setRememberMe(!rememberMe)}
              />
              <Text style={styles.optionText}>Remember Me</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('ForgotPassword')}
              hitSlop={12}
            >
              <Text style={styles.forgot}>Forgot Password?</Text>
            </Pressable>
          </View>

          <Button label="Sign In" onPress={signIn} disabled={!canSignIn} />
        </View>

        <View style={styles.social}>
          <SocialSignIn onGoogle={() => comingSoon('Google sign-in')} />
        </View>

        <View style={styles.signUp}>
          <Text style={styles.signUpText}>Don't have an account?</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.replace('Register')}
            hitSlop={12}
          >
            <Text style={styles.signUpLink}>Create Account</Text>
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
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  options: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: spacing.xs,
  },
  remember: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  optionText: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  forgot: {
    color: colors.primary,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  social: {
    marginTop: spacing.md,
  },
  // Pinned to the bottom of the screen when there is room.
  signUp: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: 'auto',
    paddingTop: spacing.lg,
  },
  signUpText: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  signUpLink: {
    color: colors.primary,
    fontFamily: fonts.label,
    fontSize: 14,
  },
});
