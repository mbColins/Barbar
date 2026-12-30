import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, fonts, radius, spacing } from '../../theme';

type Props = { label: string; active: boolean; onPress: () => void };

export function Chip({ label, active, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.chip, active && styles.active]}
    >
      <Text style={[styles.text, active && styles.activeText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 34,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm + 4,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  active: { borderColor: colors.primary, backgroundColor: colors.primary },
  text: { color: colors.onSurfaceMuted, fontFamily: fonts.body, fontSize: 12 },
  activeText: { color: colors.onPrimary, fontFamily: fonts.label },
});
