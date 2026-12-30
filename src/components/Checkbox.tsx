import { Pressable, StyleSheet } from 'react-native';
import { colors, radius } from '../theme';
import { Icon } from './Icon';

type Props = {
  label: string;
  checked: boolean;
  onToggle: () => void;
};

export function Checkbox({ label, checked, onToggle }: Props) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked }}
      onPress={onToggle}
      hitSlop={12}
      style={[styles.box, checked && styles.checked]}
    >
      {checked && <Icon name="check" size={12} color={colors.onPrimary} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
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
});
