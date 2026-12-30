import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, fonts, radius, spacing } from '../theme';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'outline';
  disabled?: boolean;
  icon?: ReactNode;
  trailingIcon?: ReactNode;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  icon,
  trailingIcon,
}: Props) {
  const isPrimary = variant === 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.base,
        isPrimary ? styles.primary : styles.outline,
        disabled && styles.disabled,
        pressed && (isPrimary ? styles.primaryPressed : styles.outlinePressed),
      ]}
    >
      {icon}
      <Text style={[styles.label, !isPrimary && styles.outlineLabel]}>
        {label}
      </Text>
      {trailingIcon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    flexDirection: 'row',
    gap: spacing.sm,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    backgroundColor: colors.primary,
  },
  disabled: {
    opacity: 0.5,
  },
  primaryPressed: {
    backgroundColor: colors.primaryLight,
  },
  outline: {
    borderWidth: 1,
    borderColor: colors.primary,
  },
  outlinePressed: {
    backgroundColor: colors.surfaceCard,
  },
  label: {
    color: colors.onPrimary,
    fontFamily: fonts.label,
    fontSize: 14,
    letterSpacing: 0.4,
  },
  outlineLabel: {
    color: colors.primary,
  },
});
