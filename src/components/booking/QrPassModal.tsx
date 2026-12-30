import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { colors, fonts, radius, spacing } from '../../theme';

type Props = {
  reference: string | null; // null keeps the modal closed
  onClose: () => void;
};

export function QrPassModal({ reference, onClose }: Props) {
  return (
    <Modal
      visible={reference !== null}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close QR code"
        style={styles.backdrop}
        onPress={onClose}
      >
        {reference !== null && (
          <View style={styles.card}>
            <QRCode
              value={reference}
              size={220}
              color={colors.onLightSurface}
              backgroundColor={colors.lightSurface}
            />
            <Text style={styles.text}>{reference}</Text>
          </View>
        )}
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
  },
  card: {
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.lightSurface,
  },
  text: { color: colors.onLightSurface, fontFamily: fonts.mono, fontSize: 14 },
});
