import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBookingLanguage } from '../booking/LanguageContext';
import { fromDateKey, hasPassed, SLOTS } from '../booking/slots';
import { BookingHeader } from '../components/booking/BookingHeader';
import { SelectedCut } from '../components/booking/SelectedCut';
import { StepProgress } from '../components/booking/StepProgress';
import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { haircuts } from '../data/haircuts';
import type { RootStackParamList } from '../navigation';
import { colors, fonts, radius, spacing } from '../theme';

const PERIODS = ['morning', 'afternoon', 'evening'] as const;

type Props = NativeStackScreenProps<RootStackParamList, 'BookingTime'>;

export function BookingTimeScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { text } = useBookingLanguage();
  const [selected, setSelected] = useState<string | null>(null);

  const cut =
    haircuts.find(item => item.id === route.params.haircutId) ?? haircuts[0];
  const date = fromDateKey(route.params.date);
  const now = new Date();
  const slots = SLOTS.map(slot => ({
    ...slot,
    passed: hasPassed(date, slot.time, now),
  }));
  const open = slots.filter(slot => !slot.booked && !slot.passed).length;

  const month = date.getMonth();
  const longDate = `${text.weekdaysLong[date.getDay()]}, ${date.getDate()} ${
    text.months[month]
  }`;
  const shortDate = `${text.weekdaysShort[date.getDay()]}, ${date.getDate()} ${
    text.monthsShort[month]
  }`;

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.md },
        ]}
      >
        <BookingHeader
          title={text.timeTitle}
          subtitle={text.timeSubtitle}
          onBack={navigation.goBack}
        />
        <StepProgress current={2} />
        <SelectedCut
          cut={cut}
          date={longDate}
          actionLabel={text.edit}
          onAction={navigation.goBack}
        />

        <View style={styles.spread}>
          <Text style={styles.heading}>{text.availableTimes}</Text>
          <Text style={styles.mono}>{text.slotsOpen(open)}</Text>
        </View>

        {open === 0 && <Text style={styles.caption}>{text.noSlots}</Text>}

        {PERIODS.map(period => (
          <View key={period} style={styles.period}>
            <Text style={styles.periodName}>{text[period]}</Text>
            <View style={styles.grid}>
              {slots
                .filter(slot => slot.period === period)
                .map(slot => {
                  const disabled = slot.booked || slot.passed;
                  const active = slot.time === selected;
                  return (
                    <Pressable
                      key={slot.time}
                      accessibilityRole="button"
                      accessibilityLabel={slot.time}
                      accessibilityState={{ disabled, selected: active }}
                      disabled={disabled}
                      onPress={() => setSelected(slot.time)}
                      style={[
                        styles.slot,
                        disabled && styles.slotDisabled,
                        active && styles.slotSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.time,
                          disabled && styles.disabledText,
                          active && styles.onGold,
                        ]}
                      >
                        {slot.time}
                      </Text>
                      {disabled && (
                        <Text style={styles.status}>
                          {slot.booked ? text.booked : text.passed}
                        </Text>
                      )}
                    </Pressable>
                  );
                })}
            </View>
          </View>
        ))}
      </ScrollView>

      <View
        style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}
      >
        <View style={styles.spread}>
          <View style={styles.flex}>
            <Text style={styles.footerTitle}>
              {cut.name} · {shortDate}
              {selected ? ` · ${selected}` : ''}
            </Text>
            <Text style={styles.caption}>
              {selected ? text.slotChosen : text.chooseSlot}
            </Text>
          </View>
          <View style={styles.right}>
            <Text style={styles.price}>{cut.price ?? text.onRequest}</Text>
            {cut.minutes !== undefined && (
              <Text style={styles.mono}>{cut.minutes} min</Text>
            )}
          </View>
        </View>
        <Button
          label={text.continueToConfirm}
          disabled={!selected}
          trailingIcon={
            <Icon name="arrowRight" size={16} color={colors.onPrimary} />
          }
          onPress={() =>
            selected &&
            navigation.navigate('BookingReview', {
              ...route.params,
              time: selected,
            })
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  flex: { flex: 1 },
  spread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  right: { alignItems: 'flex-end' },
  content: {
    gap: spacing.md,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.lg,
  },
  heading: {
    color: colors.onSurface,
    fontFamily: fonts.headline,
    fontSize: 22,
  },
  mono: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  caption: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
  },
  period: { gap: spacing.sm },
  periodName: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.label,
    fontSize: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: '2%',
    rowGap: spacing.sm,
  },
  slot: {
    width: '32%',
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceCard,
  },
  slotDisabled: { backgroundColor: colors.surface },
  slotSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  time: { color: colors.onSurface, fontFamily: fonts.mono, fontSize: 16 },
  disabledText: { color: colors.outline },
  status: { color: colors.outline, fontFamily: fonts.body, fontSize: 12 },
  onGold: { color: colors.onPrimary },
  footer: {
    gap: spacing.sm,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  footerTitle: {
    color: colors.onSurface,
    fontFamily: fonts.label,
    fontSize: 14,
  },
  price: { color: colors.primary, fontFamily: fonts.headline, fontSize: 14 },
});
