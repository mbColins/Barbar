import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useBookingLanguage } from '../../booking/LanguageContext';
import { colors, fonts, radius, spacing } from '../../theme';

export function LanguageToggle() {
  const { language, setLanguage } = useBookingLanguage();

  return (
    <View style={styles.languages}>
      {(['EN', 'FR'] as const).map(item => {
        const active = item === language;
        return (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => setLanguage(item)}
            style={[styles.language, active && styles.active]}
          >
            <Text style={[styles.text, active && styles.activeText]}>
              {item}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  languages: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    padding: 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  language: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  active: { backgroundColor: colors.primary },
  text: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.label,
    fontSize: 12,
  },
  activeText: { color: colors.onPrimary },
});
