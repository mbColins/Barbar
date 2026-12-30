import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useBookingLanguage } from '../../booking/LanguageContext';
import type { Haircut } from '../../data/haircuts';
import { colors, fonts, radius, spacing } from '../../theme';
import { Card } from '../Card';
import { Icon } from '../Icon';

type Props = {
  cut: Haircut;
  date?: string;
  actionLabel: string;
  onAction: () => void;
};

// The haircut being booked, with the chosen date once there is one.
export function SelectedCut({ cut, date, actionLabel, onAction }: Props) {
  const { text } = useBookingLanguage();

  return (
    <Card style={styles.card}>
      <Image source={cut.cover ?? cut.image} style={styles.thumb} />
      <View style={styles.flex}>
        <Text style={styles.name}>{cut.name}</Text>
        <Text style={styles.price}>{cut.price ?? text.onRequest}</Text>
        {cut.minutes !== undefined && (
          <Text style={styles.mono}>
            {cut.minutes} {text.minutes}
          </Text>
        )}
        {date !== undefined && (
          <View style={styles.date}>
            <Icon name="calendar" size={12} color={colors.primary} />
            <Text style={styles.dateText}>{date}</Text>
          </View>
        )}
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onAction}
        style={styles.action}
      >
        <Icon name="edit" size={14} color={colors.primary} />
        <Text style={styles.actionText}>{actionLabel}</Text>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
    padding: spacing.sm,
  },
  flex: { flex: 1 },
  thumb: { width: 56, height: 56, borderRadius: radius.default },
  name: { color: colors.onSurface, fontFamily: fonts.label, fontSize: 14 },
  price: { color: colors.primary, fontFamily: fonts.headline, fontSize: 14 },
  mono: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  date: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  dateText: { color: colors.onSurface, fontFamily: fonts.body, fontSize: 12 },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  actionText: { color: colors.primary, fontFamily: fonts.body, fontSize: 12 },
});
