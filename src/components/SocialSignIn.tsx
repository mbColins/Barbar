import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing } from '../theme';
import { GoogleIcon } from './Icon';

// "OR" divider followed by the Google button.
export function SocialSignIn({ onGoogle }: { onGoogle: () => void }) {
  return (
    <>
      <View style={styles.divider}>
        <View style={styles.line} />
        <Text style={styles.or}>OR</Text>
        <View style={styles.line} />
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onGoogle}
        style={({ pressed }) => [styles.google, pressed && styles.pressed]}
      >
        <GoogleIcon />
        <Text style={styles.googleLabel}>Continue with Google</Text>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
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
