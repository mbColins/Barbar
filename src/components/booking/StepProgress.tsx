import { StyleSheet, Text, View } from 'react-native';
import { useBookingLanguage } from '../../booking/LanguageContext';
import { colors, fonts, radius, spacing } from '../../theme';
import { Card } from '../Card';
import { Icon } from '../Icon';

// `current` counts from 0: Haircut, Date, Time, Confirm.
export function StepProgress({ current }: { current: number }) {
  const { text } = useBookingLanguage();

  return (
    <Card style={styles.card}>
      <View style={styles.spread}>
        <Text style={styles.count}>{text.stepCount(current + 1)}</Text>
        <Text style={styles.label}>{text.stepNames[current]}</Text>
      </View>
      <View style={styles.steps}>
        {text.steps.map((label, index) => (
          <View key={index} style={styles.flex}>
            <View style={[styles.bar, index <= current && styles.barActive]} />
            <View style={styles.labelRow}>
              {index < current && (
                <Icon name="checkCircle" size={12} color={colors.primary} />
              )}
              <Text
                style={[
                  styles.label,
                  index < current && styles.done,
                  index === current && styles.current,
                ]}
              >
                {label}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm, padding: spacing.sm },
  spread: { flexDirection: 'row', justifyContent: 'space-between' },
  flex: { flex: 1 },
  count: { color: colors.primary, fontFamily: fonts.mono, fontSize: 12 },
  steps: { flexDirection: 'row', gap: spacing.xs },
  bar: {
    height: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceCard,
  },
  barActive: { backgroundColor: colors.primary },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  label: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  done: { color: colors.onSurface },
  current: { color: colors.primary, fontFamily: fonts.label },
});
