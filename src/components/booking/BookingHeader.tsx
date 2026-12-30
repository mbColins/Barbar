import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, spacing } from '../../theme';
import { RoundButton } from '../RoundButton';
import { LanguageToggle } from './LanguageToggle';

type Props = {
  title: string;
  subtitle: string;
  onBack: () => void;
};

export function BookingHeader({ title, subtitle, onBack }: Props) {
  return (
    <View style={styles.header}>
      <RoundButton icon="back" label="Go back" onPress={onBack} />
      <View style={styles.flex}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      <LanguageToggle />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
  title: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 18,
    lineHeight: 24,
  },
  subtitle: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
  },
});
