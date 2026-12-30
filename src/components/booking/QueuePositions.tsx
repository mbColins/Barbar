import { StyleSheet, Text, View } from 'react-native';
import { useBookingLanguage } from '../../booking/LanguageContext';
import { colors, fonts, radius, spacing } from '../../theme';

// Numbered dots for the people ahead, ending with the user.
export function QueuePositions({ ahead }: { ahead: number }) {
  const { text } = useBookingLanguage();

  return (
    <View style={styles.row}>
      {Array.from({ length: ahead + 1 }, (_, index) => {
        const you = index === ahead;
        return (
          <View key={index} style={[styles.row, !you && styles.flex]}>
            <View style={[styles.dot, you && styles.you]}>
              <Text style={[styles.number, you && styles.onGold]}>
                #{index + 1}
              </Text>
            </View>
            {you ? (
              <Text style={styles.youLabel}>{text.you}</Text>
            ) : (
              <View style={styles.line} />
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  dot: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surfaceCard,
  },
  you: { backgroundColor: colors.primary },
  number: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  onGold: { color: colors.onPrimary },
  youLabel: { color: colors.primary, fontFamily: fonts.mono, fontSize: 12 },
  line: { flex: 1, height: 1, backgroundColor: colors.outlineSubtle },
});
