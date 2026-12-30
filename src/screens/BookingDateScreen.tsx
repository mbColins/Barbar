import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  isBookable,
  isShopClosed,
  monthCells,
  startOfDay,
} from '../booking/calendar';
import { useBookingLanguage } from '../booking/LanguageContext';
import { toDateKey } from '../booking/slots';
import { BookingHeader } from '../components/booking/BookingHeader';
import { SelectedCut } from '../components/booking/SelectedCut';
import { StepProgress } from '../components/booking/StepProgress';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Icon } from '../components/Icon';
import { RoundButton } from '../components/RoundButton';
import { haircuts } from '../data/haircuts';
import { shop } from '../data/home';
import type { RootStackParamList } from '../navigation';
import { colors, fonts, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'BookingDate'>;

export function BookingDateScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const today = startOfDay(new Date());
  const { text } = useBookingLanguage();
  // Number of months after the current one.
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<Date | null>(null);

  const cut =
    haircuts.find(item => item.id === route.params.haircutId) ?? haircuts[0];
  const month = new Date(today.getFullYear(), today.getMonth() + offset, 1);
  const cells = monthCells(month.getFullYear(), month.getMonth());
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) =>
    cells.slice(i * 7, i * 7 + 7),
  );

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.md },
        ]}
      >
        <BookingHeader
          title={text.title}
          subtitle={text.subtitle}
          onBack={navigation.goBack}
        />
        <StepProgress current={1} />
        <SelectedCut
          cut={cut}
          actionLabel={text.change}
          onAction={() =>
            route.params.photoId
              ? // Pick another haircut without losing the photo.
                navigation.popTo('Home', {
                  screen: 'Profile',
                  params: { view: 'photos', choose: route.params.photoId },
                })
              : route.params.promoId
              ? navigation.popTo('Home', {
                  screen: 'HomeTab',
                  params: { view: 'offers', open: route.params.promoId },
                })
              : navigation.popTo('Home', { screen: 'Explore' })
          }
        />

        <Card style={styles.calendar}>
          <View style={styles.spread}>
            <RoundButton
              icon="chevronLeft"
              label="Previous month"
              onPress={() => setOffset(value => Math.max(0, value - 1))}
            />
            <Text style={styles.month}>
              {text.months[month.getMonth()]} {month.getFullYear()}
            </Text>
            <RoundButton
              icon="chevronRight"
              label="Next month"
              onPress={() => setOffset(value => value + 1)}
            />
          </View>
          <View style={styles.week}>
            {text.weekdays.map(day => (
              <Text key={day} style={[styles.weekday, styles.flex]}>
                {day}
              </Text>
            ))}
          </View>
          {weeks.map((week, weekIndex) => (
            <View key={weekIndex} style={styles.week}>
              {week.map((date, index) => {
                if (!date) {
                  return <View key={index} style={styles.flex} />;
                }
                const bookable = isBookable(date, today);
                const isSelected = date.getTime() === selected?.getTime();
                const isToday = date.getTime() === today.getTime();
                return (
                  <View key={index} style={[styles.flex, styles.cell]}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${date.getDate()} ${
                        text.months[date.getMonth()]
                      }${isShopClosed(date) ? `, ${text.closed}` : ''}`}
                      accessibilityState={{
                        disabled: !bookable,
                        selected: isSelected,
                      }}
                      disabled={!bookable}
                      onPress={() => setSelected(date)}
                      style={[
                        styles.day,
                        isToday && styles.dayToday,
                        isSelected && styles.daySelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          !bookable && styles.dayDisabled,
                          isSelected && styles.onGold,
                        ]}
                      >
                        {date.getDate()}
                      </Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          ))}
          <View style={[styles.spread, styles.legend]}>
            <Legend label={text.today} style={styles.dayToday} />
            <Legend label={text.selected} style={styles.daySelected} />
            <Legend label={text.closed} style={styles.legendClosed} />
          </View>
        </Card>

        <Card style={styles.compact}>
          <View style={styles.spread}>
            <View style={styles.inline}>
              <Icon name="store" size={14} color={colors.primary} />
              <Text style={styles.openDays}>{text.openDays}</Text>
            </View>
            <Text style={styles.hours}>{shop.bookingHours}</Text>
          </View>
          <Text style={styles.caption}>{text.closedNote}</Text>
        </Card>
      </ScrollView>

      <View
        style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}
      >
        <Button
          label={text.continue}
          disabled={!selected}
          trailingIcon={
            <Icon name="arrowRight" size={16} color={colors.onPrimary} />
          }
          onPress={() =>
            selected &&
            navigation.navigate('BookingTime', {
              haircutId: cut.id,
              replaces: route.params.replaces,
              photoId: route.params.photoId,
              promoId: route.params.promoId,
              date: toDateKey(selected),
            })
          }
        />
      </View>
    </View>
  );
}

function Legend({ label, style }: { label: string; style: object }) {
  return (
    <View style={styles.inline}>
      <View style={[styles.legendDot, style]} />
      <Text style={styles.caption}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  flex: { flex: 1 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs + 2 },
  spread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  content: {
    gap: spacing.md,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.lg,
  },
  caption: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
  },
  onGold: { color: colors.onPrimary },

  compact: { gap: spacing.sm, padding: spacing.sm },

  calendar: { gap: spacing.xs },
  month: {
    color: colors.onSurface,
    fontFamily: fonts.headline,
    fontSize: 22,
  },
  week: { flexDirection: 'row' },
  weekday: {
    marginVertical: spacing.sm,
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    textAlign: 'center',
  },
  cell: { alignItems: 'center' },
  day: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  dayToday: { borderColor: colors.primary },
  daySelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  dayText: { color: colors.onSurface, fontFamily: fonts.body, fontSize: 14 },
  dayDisabled: { color: colors.outline, opacity: 0.6 },
  legend: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.outlineSubtle,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  legendClosed: {
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceCard,
  },
  openDays: { color: colors.onSurface, fontFamily: fonts.label, fontSize: 12 },
  hours: { color: colors.primary, fontFamily: fonts.mono, fontSize: 12 },
  footer: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
});
