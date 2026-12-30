import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useBookingLanguage } from '../booking/LanguageContext';
import { haircuts } from '../data/haircuts';
import { colors, fonts, radius, spacing } from '../theme';

type Props = {
  visible: boolean;
  hint: string;
  only?: string[]; // limits the choice to these haircuts
  onChoose: (haircutId: string) => void;
  onClose: () => void;
};

export function ServiceChooser({
  visible,
  hint,
  only,
  onChoose,
  onClose,
}: Props) {
  const { text } = useBookingLanguage();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={styles.sheet}>
          <Text style={styles.heading}>{text.gallery.chooseService}</Text>
          <Text style={styles.caption}>{hint}</Text>
          <ScrollView>
            {haircuts
              .filter(cut => cut.available && (only?.includes(cut.id) ?? true))
              .map(cut => (
                <Pressable
                  key={cut.id}
                  accessibilityRole="button"
                  style={styles.option}
                  onPress={() => onChoose(cut.id)}
                >
                  <Text style={styles.value}>{cut.name}</Text>
                  <Text style={styles.price}>
                    {cut.price ?? text.onRequest}
                  </Text>
                </Pressable>
              ))}
          </ScrollView>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.pageMargin,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  sheet: {
    maxHeight: '80%',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceCard,
  },
  heading: {
    color: colors.onSurface,
    fontFamily: fonts.headline,
    fontSize: 18,
    lineHeight: 26,
  },
  caption: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  option: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  value: { color: colors.onSurface, fontFamily: fonts.label, fontSize: 14 },
  price: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
});
