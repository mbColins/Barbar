import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBooking, type Booking } from '../booking/BookingContext';
import { fromDateKey } from '../booking/slots';
import { STRINGS } from '../booking/strings';
import { QrPassModal } from '../components/booking/QrPassModal';
import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { RoundButton } from '../components/RoundButton';
import { formatXAF } from '../booking/promotions';
import { haircuts } from '../data/haircuts';
import { shop } from '../data/home';
import type { RootStackParamList, TabParamList } from '../navigation';
import { colors, fonts, radius, spacing } from '../theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Bookings'>,
  NativeStackScreenProps<RootStackParamList>
>;

const TABS = ['upcoming', 'completed', 'cancelled'] as const;
const LABELS = {
  upcoming: 'Upcoming',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const cutFor = (booking: Booking) =>
  haircuts.find(item => item.id === booking.haircutId) ?? haircuts[0];

function formatDate({ dateKey, time }: Booking) {
  const date = fromDateKey(dateKey);
  const { weekdaysLong, months } = STRINGS.EN;
  return `${weekdaysLong[date.getDay()]}, ${date.getDate()} ${
    months[date.getMonth()]
  } ${date.getFullYear()} · ${time}`;
}

function countdown(dateKey: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round(
    (fromDateKey(dateKey).getTime() - today.getTime()) / 86_400_000,
  );
  if (days === 0) {
    return 'Today';
  }
  if (days < 0) {
    return null;
  }
  return days === 1 ? 'Tomorrow' : `In ${days} days`;
}

const aheadText = (n: number) =>
  `${n} ${n === 1 ? 'customer' : 'customers'} ahead of you`;

export function BookingsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { bookings, cancelBooking } = useBooking();
  const [tab, setTab] = useState<Booking['status']>('upcoming');
  const [latestFirst, setLatestFirst] = useState(false);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const [pass, setPass] = useState<string | null>(null);

  const count = (status: Booking['status']) =>
    bookings.filter(item => item.status === status).length;

  // Upcoming reads soonest first; history reads newest first.
  const ascending = (tab === 'upcoming') !== latestFirst;
  const term = query.trim().toLowerCase();
  const shown = bookings
    .filter(
      item =>
        item.status === tab &&
        `${cutFor(item).name} ${item.reference}`.toLowerCase().includes(term),
    )
    .sort((a, b) => {
      const order = `${a.dateKey} ${a.time}`.localeCompare(
        `${b.dateKey} ${b.time}`,
      );
      return ascending ? order : -order;
    });

  const details = (item: Booking) =>
    navigation.navigate('AppointmentDetails', { reference: item.reference });

  const options = (item: Booking) =>
    Alert.alert(cutFor(item).name, item.reference, [
      { text: 'Close', style: 'cancel' },
      {
        text: 'Reschedule',
        onPress: () =>
          navigation.navigate('BookingDate', {
            haircutId: item.haircutId,
            replaces: item.reference,
          }),
      },
      {
        text: 'Cancel appointment',
        style: 'destructive',
        onPress: () =>
          Alert.alert('Cancel this appointment?', 'This cannot be undone.', [
            { text: 'Keep it', style: 'cancel' },
            {
              text: 'Cancel appointment',
              style: 'destructive',
              onPress: () => cancelBooking(item.reference),
            },
          ]),
      },
    ]);

  return (
    <View style={styles.screen}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.md },
        ]}
      >
        <View style={styles.row}>
          <View style={styles.flex}>
            <Text style={styles.title} accessibilityRole="header">
              My Appointments
            </Text>
            <Text style={styles.caption}>Manage your barber appointments.</Text>
          </View>
          <RoundButton
            icon="search"
            label="Search appointments"
            onPress={() => {
              setSearching(!searching);
              setQuery('');
            }}
          />
          <RoundButton
            icon="tune"
            label="Reverse date order"
            active={latestFirst}
            onPress={() => setLatestFirst(!latestFirst)}
          />
        </View>

        {searching && (
          <TextInput
            autoFocus
            value={query}
            onChangeText={setQuery}
            placeholder="Search by style or reference..."
            placeholderTextColor={colors.outline}
            selectionColor={colors.primary}
            accessibilityLabel="Search by style or reference"
            style={styles.search}
          />
        )}

        <View style={styles.summary}>
          {TABS.map(status => (
            <Text key={status} style={styles.caption}>
              {LABELS[status]}:{' '}
              <Text
                style={[
                  styles.summaryCount,
                  status === 'upcoming' && styles.gold,
                ]}
              >
                {count(status)}
              </Text>
            </Text>
          ))}
        </View>

        <View style={styles.tabs}>
          {TABS.map(status => {
            const active = status === tab;
            return (
              <Pressable
                key={status}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => setTab(status)}
                style={[styles.tab, active && styles.tabActive]}
              >
                <Text style={[styles.tabText, active && styles.gold]}>
                  {LABELS[status]} ({count(status)})
                </Text>
              </Pressable>
            );
          })}
        </View>

        {shown.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.caption}>
              No {LABELS[tab].toLowerCase()} appointments.
            </Text>
            {tab === 'upcoming' && term === '' && (
              <Button
                label="Book Appointment"
                onPress={() => navigation.navigate('Explore')}
              />
            )}
          </View>
        )}

        {shown.map((item, index) => {
          const cut = cutFor(item);
          const price =
            item.promo?.total !== undefined
              ? formatXAF(item.promo.total)
              : cut.price ?? 'On request';

          if (tab === 'upcoming' && index === 0 && !latestFirst && !term) {
            const soon = countdown(item.dateKey);
            return (
              <View key={item.reference} style={styles.next}>
                <View style={styles.spread}>
                  <Text style={styles.eyebrow}>NEXT APPOINTMENT</Text>
                  {soon !== null && <Text style={styles.soon}>{soon}</Text>}
                </View>
                <View style={[styles.card, styles.goldCard]}>
                  <Image source={cut.views[0].image} style={styles.photo} />
                  <Text style={[styles.badge, styles.floatingBadge]}>
                    CONFIRMED
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`QR code for ${item.reference}`}
                    onPress={() => setPass(item.reference)}
                    style={styles.qrButton}
                  >
                    <Icon name="qr" size={18} color={colors.primary} />
                  </Pressable>
                  <View style={styles.body}>
                    <View style={styles.spread}>
                      <Text style={styles.bigName}>{cut.name}</Text>
                      <Text style={styles.bigPrice}>{price}</Text>
                    </View>
                    <Text style={styles.goldMono}>{item.reference}</Text>
                    <View style={styles.inline}>
                      <Icon name="calendar" size={14} color={colors.primary} />
                      <Text style={styles.value}>{formatDate(item)}</Text>
                    </View>
                    <View style={styles.inline}>
                      <Icon name="store" size={14} />
                      <Text style={styles.caption}>{shop.name}</Text>
                    </View>
                    <View style={styles.ahead}>
                      <Icon name="clock" size={14} color={colors.primary} />
                      <Text style={[styles.aheadText, styles.flex]}>
                        {aheadText(item.ahead)}
                      </Text>
                      <Text style={styles.goldMono}>#{item.ahead + 1}</Text>
                    </View>
                    <View style={styles.row}>
                      <View style={styles.flex}>
                        <Button
                          label="View Details"
                          onPress={() => details(item)}
                        />
                      </View>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => setPass(item.reference)}
                        style={styles.outline}
                      >
                        <Icon name="qr" size={16} color={colors.primary} />
                        <Text style={styles.outlineText}>QR Pass</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              </View>
            );
          }

          return (
            <View key={item.reference} style={[styles.card, styles.compact]}>
              <View style={styles.row}>
                <Image source={cut.cover ?? cut.image} style={styles.thumb} />
                <View style={styles.flex}>
                  <Text style={styles.value}>{cut.name}</Text>
                  <Text style={styles.mono}>{item.reference}</Text>
                </View>
                <Text
                  style={[
                    styles.badge,
                    item.status === 'completed' && styles.badgeDone,
                    item.status === 'cancelled' && styles.badgeCancelled,
                  ]}
                >
                  {item.status === 'upcoming'
                    ? 'CONFIRMED'
                    : item.status.toUpperCase()}
                </Text>
              </View>
              <View style={styles.spread}>
                <Text style={[styles.aheadText, styles.flex]}>
                  {formatDate(item)}
                </Text>
                <Text style={styles.price}>{price}</Text>
              </View>
              <Text style={styles.caption}>{shop.name}</Text>
              {item.status === 'upcoming' ? (
                <>
                  <View style={styles.ahead}>
                    <Icon name="clock" size={14} color={colors.primary} />
                    <Text style={styles.aheadText}>
                      {aheadText(item.ahead)}
                    </Text>
                  </View>
                  <View style={styles.row}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => details(item)}
                      style={[styles.outline, styles.flex]}
                    >
                      <Text style={styles.outlineText}>View Details</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`More options for ${item.reference}`}
                      onPress={() => options(item)}
                      style={styles.outline}
                    >
                      <Icon name="more" size={16} color={colors.onSurface} />
                    </Pressable>
                  </View>
                </>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    navigation.navigate('BookingDate', {
                      haircutId: item.haircutId,
                    })
                  }
                  style={styles.outline}
                >
                  <Text style={styles.outlineText}>Book Again</Text>
                </Pressable>
              )}
            </View>
          );
        })}
      </ScrollView>

      <QrPassModal reference={pass} onClose={() => setPass(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  inline: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs + 2 },
  spread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  content: {
    gap: spacing.md,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.xl,
  },
  title: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 22,
  },
  caption: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
  },
  gold: { color: colors.primary },
  search: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
    color: colors.onSurface,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: spacing.sm + 4,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  summaryCount: { color: colors.onSurface, fontFamily: fonts.label },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineSubtle,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: colors.primary },
  tabText: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  empty: { alignItems: 'center', gap: spacing.md, paddingTop: spacing.xl },
  next: { gap: spacing.sm },
  eyebrow: { color: colors.primary, fontFamily: fonts.mono, fontSize: 12 },
  soon: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.primary,
    color: colors.primary,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  card: {
    overflow: 'hidden',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  goldCard: { borderColor: colors.primary },
  compact: { gap: spacing.sm, padding: spacing.md },
  photo: { width: '100%', height: 144 },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.success,
    backgroundColor: colors.surface,
    color: colors.success,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  badgeDone: {
    borderColor: colors.outline,
    color: colors.onSurfaceMuted,
  },
  badgeCancelled: { borderColor: colors.error, color: colors.error },
  floatingBadge: { position: 'absolute', top: spacing.sm, left: spacing.sm },
  qrButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  body: { gap: spacing.sm, padding: spacing.md },
  bigName: {
    flex: 1,
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 22,
  },
  bigPrice: {
    color: colors.primary,
    fontFamily: fonts.displayBold,
    fontSize: 18,
  },
  price: { color: colors.primary, fontFamily: fonts.headline, fontSize: 14 },
  value: { color: colors.onSurface, fontFamily: fonts.label, fontSize: 14 },
  mono: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  goldMono: { color: colors.primary, fontFamily: fonts.mono, fontSize: 12 },
  thumb: { width: 56, height: 56, borderRadius: radius.default },
  ahead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  aheadText: { color: colors.onSurface, fontFamily: fonts.body, fontSize: 12 },
  outline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 40,
    paddingHorizontal: spacing.sm + 4,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  outlineText: {
    color: colors.onSurface,
    fontFamily: fonts.label,
    fontSize: 12,
  },
});
