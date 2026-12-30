import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useBookingLanguage } from '../../booking/LanguageContext';
import { discountLabel, type PromoStatus } from '../../booking/promotions';
import { promotions, type Promotion } from '../../data/promotions';
import { colors, fonts, radius, spacing } from '../../theme';
import { Card } from '../Card';

type Props = {
  applied?: Promotion;
  // The offer the customer picked, when it can't be used.
  rejected?: { promo: Promotion; status: PromoStatus };
  onApply: (promoId: string) => void;
  onRemove: () => void;
};

export function PromoCard({ applied, rejected, onApply, onRemove }: Props) {
  const { text, language } = useBookingLanguage();
  const words = text.offers;
  const [code, setCode] = useState('');
  const [invalid, setInvalid] = useState(false);

  const apply = () => {
    const found = promotions.find(
      item => item.code === code.trim().toUpperCase(),
    );
    setInvalid(!found);
    if (found) {
      setCode('');
      onApply(found.id);
    }
  };

  return (
    <Card style={styles.stack}>
      <Text style={styles.heading}>{words.promoTitle}</Text>
      {applied && (
        <View style={styles.row}>
          <View style={styles.flex}>
            <Text style={styles.value}>{applied.copy[language].title}</Text>
            <Text style={styles.success} accessibilityLiveRegion="polite">
              {words.applied} · {discountLabel(applied)}
            </Text>
          </View>
          {/* Automatic offers can't be taken off. */}
          {applied.code !== undefined && (
            <Pressable
              accessibilityRole="button"
              onPress={onRemove}
              hitSlop={12}
            >
              <Text style={styles.link}>{words.remove}</Text>
            </Pressable>
          )}
        </View>
      )}
      {rejected && (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {rejected.promo.copy[language].title}: {words.states[rejected.status]}
        </Text>
      )}
      <View style={styles.row}>
        <TextInput
          value={code}
          onChangeText={value => {
            setCode(value);
            setInvalid(false);
          }}
          onSubmitEditing={apply}
          autoCapitalize="characters"
          autoCorrect={false}
          placeholder={words.enterCode}
          placeholderTextColor={colors.onSurfaceMuted}
          accessibilityLabel={words.enterCode}
          selectionColor={colors.primary}
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: code.trim() === '' }}
          disabled={code.trim() === ''}
          onPress={apply}
          style={styles.apply}
        >
          <Text style={styles.link}>{words.apply}</Text>
        </Pressable>
      </View>
      {invalid && <Text style={styles.error}>{words.invalidCode}</Text>}
    </Card>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  heading: {
    color: colors.onSurface,
    fontFamily: fonts.headline,
    fontSize: 18,
  },
  value: { color: colors.onSurface, fontFamily: fonts.label, fontSize: 14 },
  success: { color: colors.success, fontFamily: fonts.body, fontSize: 12 },
  error: { color: colors.error, fontFamily: fonts.body, fontSize: 12 },
  link: { color: colors.primary, fontFamily: fonts.label, fontSize: 12 },
  input: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: spacing.sm + 4,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
    color: colors.onSurface,
    fontFamily: fonts.mono,
    fontSize: 14,
  },
  apply: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
  },
});
