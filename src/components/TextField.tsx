import { useState, type ComponentProps, type ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, fonts, radius, spacing } from '../theme';
import { Icon } from './Icon';

type Props = ComponentProps<typeof TextInput> & {
  label: string;
  icon: ComponentProps<typeof Icon>['name'];
  prefix?: ReactNode;
  suffix?: ReactNode;
  error?: string;
};

export function TextField({
  label,
  icon,
  prefix,
  suffix,
  error,
  onFocus,
  onBlur,
  ...inputProps
}: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.box,
          focused && styles.focused,
          error !== undefined && styles.invalid,
        ]}
      >
        <Icon name={icon} />
        {prefix}
        <TextInput
          style={styles.input}
          placeholderTextColor={colors.outline}
          selectionColor={colors.primary}
          accessibilityLabel={label}
          onFocus={event => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={event => {
            setFocused(false);
            onBlur?.(event);
          }}
          {...inputProps}
        />
        {suffix}
      </View>
      {error !== undefined && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: spacing.xs,
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    letterSpacing: 0.5,
  },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + spacing.xs,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surfaceLow,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    borderRadius: radius.md,
  },
  focused: {
    borderColor: colors.primary,
  },
  invalid: {
    borderColor: colors.error,
  },
  input: {
    flex: 1,
    paddingVertical: spacing.sm,
    color: colors.onSurface,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  error: {
    marginTop: spacing.xs,
    color: colors.error,
    fontFamily: fonts.body,
    fontSize: 12,
  },
});
