import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { CATEGORIES, type Category } from '../data/haircuts';
import { colors, fonts, radius, spacing } from '../theme';

export type Filter = 'All Styles' | Category;

const FILTERS: Filter[] = ['All Styles', ...CATEGORIES];

type Props = {
  value: Filter;
  onChange: (filter: Filter) => void;
};

// A horizontal row that runs to the edges of a page with the standard margin.
export function FilterChips({ value, onChange }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.bleed}
      contentContainerStyle={styles.row}
    >
      {FILTERS.map(item => {
        const active = item === value;
        return (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(item)}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={[styles.text, active && styles.textActive]}>
              {item}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bleed: { marginHorizontal: -spacing.pageMargin },
  row: { gap: spacing.sm, paddingHorizontal: spacing.pageMargin },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  chipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  text: { color: colors.onSurfaceMuted, fontFamily: fonts.body, fontSize: 12 },
  textActive: { color: colors.onPrimary, fontFamily: fonts.label },
});
