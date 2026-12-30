import { Pressable, StyleSheet } from 'react-native';
import { colors, radius } from '../theme';
import { Icon, type IconName } from './Icon';

type Props = {
  icon: IconName;
  label: string;
  active?: boolean;
  onPress: () => void;
};

export function RoundButton({ icon, label, active, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={styles.button}
    >
      <Icon
        name={icon}
        color={active ? colors.primary : colors.onSurface}
        filled={active}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
});
