import { Pressable, StyleSheet, View } from 'react-native';
import { colors, spacing } from '../theme';
import { Icon } from './Icon';

type Props = {
  value: number;
  size?: number;
  // Given when the customer can choose the rating.
  onChange?: (value: number) => void;
  label: (value: number) => string;
};

export function Stars({ value, size = 14, onChange, label }: Props) {
  const star = (n: number) => (
    <Icon
      name="star"
      size={size}
      color={n <= value ? colors.primary : colors.onSurfaceMuted}
      filled={n <= value}
    />
  );

  return (
    <View
      style={[styles.row, onChange && styles.spaced]}
      accessible={!onChange}
      accessibilityLabel={onChange ? undefined : label(value)}
    >
      {[1, 2, 3, 4, 5].map(n =>
        onChange ? (
          <Pressable
            key={n}
            accessibilityRole="button"
            accessibilityLabel={label(n)}
            accessibilityState={{ selected: n === value }}
            onPress={() => onChange(n)}
            hitSlop={4}
          >
            {star(n)}
          </Pressable>
        ) : (
          <View key={n}>{star(n)}</View>
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 2 },
  spaced: { justifyContent: 'center', gap: spacing.sm },
});
