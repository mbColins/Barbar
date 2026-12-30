import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { colors, fonts, radius, spacing } from '../theme';

// Placeholder screen that shows the theme in use.
export function HomeScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>BarberBook</Text>
        <Text style={styles.subtitle}>Your next cut, without the wait.</Text>
        <Button label="Book Appointment" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.pageMargin,
  },
  card: {
    backgroundColor: colors.surfaceCard,
    borderColor: colors.outlineSubtle,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    color: colors.onSurfaceCard,
    fontFamily: fonts.headline,
    fontSize: 28,
  },
  subtitle: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
});
