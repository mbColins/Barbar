import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing } from '../theme';
import { Icon } from './Icon';

export const COUNTRIES = [
  { code: 'CM', name: 'Cameroon', dial: '+237' },
  { code: 'NG', name: 'Nigeria', dial: '+234' },
  { code: 'GA', name: 'Gabon', dial: '+241' },
  { code: 'TD', name: 'Chad', dial: '+235' },
  { code: 'CI', name: "Côte d'Ivoire", dial: '+225' },
  { code: 'SN', name: 'Senegal', dial: '+221' },
  { code: 'FR', name: 'France', dial: '+33' },
];

type Country = (typeof COUNTRIES)[number];

type Props = {
  value: Country;
  onChange: (country: Country) => void;
};

export function CountryCodePicker({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Country code, ${value.name} ${value.dial}`}
        onPress={() => setOpen(true)}
        style={styles.trigger}
        hitSlop={8}
      >
        <Text style={styles.code}>
          {value.code} {value.dial}
        </Text>
        <Icon name="chevronDown" size={14} />
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={close}
      >
        <Pressable style={styles.backdrop} onPress={close}>
          <View style={styles.sheet}>
            {COUNTRIES.map(country => (
              <Pressable
                key={country.code}
                accessibilityRole="button"
                style={styles.row}
                onPress={() => {
                  onChange(country);
                  close();
                }}
              >
                <Text
                  style={[
                    styles.name,
                    country.code === value.code && styles.selected,
                  ]}
                >
                  {country.name}
                </Text>
                <Text style={styles.code}>{country.dial}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingRight: spacing.sm,
    borderRightWidth: 1,
    borderRightColor: colors.outlineSubtle,
  },
  code: {
    color: colors.onSurface,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.pageMargin,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  sheet: {
    padding: spacing.sm,
    backgroundColor: colors.surfaceCard,
    borderRadius: radius.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.md,
  },
  name: {
    color: colors.onSurface,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  selected: {
    color: colors.primary,
  },
});
