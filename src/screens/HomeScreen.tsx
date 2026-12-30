import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Icon, type IconName } from '../components/Icon';
import { haircuts } from '../data/haircuts';
import { useBooking } from '../booking/BookingContext';
import { fromDateKey } from '../booking/slots';
import { STRINGS } from '../booking/strings';
import { queue, shop } from '../data/home';
import { useFavorites } from '../FavoritesContext';
import { useNotifications } from '../NotificationsContext';
import type { RootStackParamList, TabParamList } from '../navigation';
import { useProfile } from '../ProfileContext';
import { colors, fonts, radius, spacing } from '../theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'HomeTab'>,
  NativeStackScreenProps<RootStackParamList>
>;

const comingSoon = (what: string) =>
  Alert.alert('Coming soon', `${what} isn't set up yet.`);

function formatShort(dateKey: string) {
  const date = fromDateKey(dateKey);
  const { weekdaysShort, months } = STRINGS.EN;
  return `${weekdaysShort[date.getDay()]}, ${date.getDate()} ${
    months[date.getMonth()]
  }`;
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  return hour < 18 ? 'Good afternoon' : 'Good evening';
}

export function HomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { booking } = useBooking();
  const { unread } = useNotifications();
  const { profile } = useProfile();
  const bookedCut = haircuts.find(cut => cut.id === booking?.haircutId);

  const quickLinks: { label: string; icon: IconName; onPress: () => void }[] = [
    {
      label: 'My Appointments',
      icon: 'calendarNote',
      onPress: () => navigation.navigate('Bookings'),
    },
    {
      label: 'Haircut Gallery',
      icon: 'gallery',
      onPress: () => navigation.navigate('Explore'),
    },
    {
      label: 'My Favorites',
      icon: 'heart',
      onPress: () => navigation.navigate('Explore', { view: 'favorites' }),
    },
    {
      label: 'Appointment History',
      icon: 'history',
      onPress: () => comingSoon('Appointment history'),
    },
  ];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.md },
      ]}
    >
      <View style={styles.row}>
        <View style={styles.flex}>
          <Text style={styles.muted}>
            {greeting()},{' '}
            <Text style={styles.userName}>
              {profile.fullName.split(' ')[0]}
            </Text>
          </Text>
          <Text style={styles.tagline}>Ready for a fresh look?</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          onPress={() => navigation.setParams({ view: 'notifications' })}
          style={styles.circleButton}
        >
          <Icon name="bell" color={colors.onSurface} />
          {unread > 0 && <View style={styles.badgeDot} />}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Profile"
          onPress={() => navigation.navigate('Profile')}
        >
          <Avatar uri={profile.photoUri} size={40} />
        </Pressable>
      </View>

      <Card style={styles.row}>
        <Image
          source={require('../assets/home/shop.png')}
          style={styles.thumb}
        />
        <View style={styles.flex}>
          <View style={styles.shopTitleRow}>
            <Text style={styles.shopName}>{shop.name}</Text>
            <View style={styles.status}>
              <View style={[styles.statusDot, !shop.isOpen && styles.closed]} />
              <Text
                style={[styles.statusText, !shop.isOpen && styles.closedText]}
              >
                {shop.isOpen ? 'OPEN NOW' : 'CLOSED'}
              </Text>
            </View>
          </View>
          <View style={styles.inline}>
            <Icon name="pin" size={12} color={colors.primary} />
            <Text style={styles.caption}>{shop.location}</Text>
          </View>
          <Text style={styles.mono}>Today: {shop.hours}</Text>
        </View>
      </Card>

      <Card style={styles.queueCard}>
        <View style={styles.row}>
          <Icon name="users" size={24} color={colors.primary} />
          <Text style={[styles.heading, styles.flex]}>Live Queue Status</Text>
          <Text style={styles.live}>LIVE</Text>
        </View>

        <View style={styles.stats}>
          <Stat value={String(queue.waiting)} label="Waiting" />
          <Stat value={String(queue.inChair)} label="In Chair" highlight />
          <Stat value={`~${queue.estimatedMinutes}m`} label="Est. Wait" />
        </View>

        <View style={styles.tickets}>
          {queue.tickets.map(ticket => {
            const active = ticket === queue.activeTicket;
            return (
              <View
                key={ticket}
                style={[styles.ticket, active && styles.ticketActive]}
              >
                <Text
                  style={[styles.ticketText, active && styles.ticketTextActive]}
                >
                  {ticket}
                </Text>
              </View>
            );
          })}
          <Text style={[styles.caption, styles.activeChair]}>Active Chair</Text>
        </View>

        <View style={styles.track}>
          <View style={[styles.fill, { width: `${queue.progress * 100}%` }]} />
        </View>
        <Text style={styles.caption}>
          Stay updated and plan your visit better. Wait times are estimates and
          may change.
        </Text>
        <SecondaryButton
          label="View Live Queue"
          onPress={() => navigation.navigate('Queue')}
        />
      </Card>

      <Card style={styles.stack}>
        <Text style={styles.heading}>Book Your Next Haircut</Text>
        <Text style={styles.muted}>
          Choose your favorite style and reserve your preferred time.
        </Text>
        <Button
          label="Book Appointment"
          icon={<Icon name="scissors" color={colors.onPrimary} />}
          onPress={() => navigation.navigate('Explore')}
        />
      </Card>

      {booking && bookedCut && (
        <Card style={styles.stack}>
          <View style={styles.row}>
            <Image
              source={bookedCut.cover ?? bookedCut.image}
              style={styles.thumb}
            />
            <View style={styles.flex}>
              <Text style={styles.bookingStyle}>{bookedCut.name}</Text>
              <Text style={styles.mono}>Ref: {booking.reference}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Show booking QR code"
              onPress={() =>
                navigation.navigate('BookingSuccess', {
                  reference: booking.reference,
                })
              }
              hitSlop={12}
            >
              <Icon name="qr" color={colors.primary} />
            </Pressable>
          </View>
          <View style={[styles.strip, styles.row]}>
            <View style={[styles.inline, styles.flex]}>
              <Icon name="calendar" size={12} color={colors.primary} />
              <Text style={styles.stripText}>
                {formatShort(booking.dateKey)}
              </Text>
            </View>
            <View style={[styles.inline, styles.flex]}>
              <Icon name="clock" size={12} color={colors.primary} />
              <Text style={styles.monoStrong}>{booking.time}</Text>
            </View>
          </View>
          <View style={[styles.strip, styles.spread]}>
            <Text style={styles.caption}>
              Queue: {booking.ahead} customers ahead
            </Text>
            <Text style={styles.estimate}>
              Est. ~{booking.estimatedMinutes} min
            </Text>
          </View>
          <View style={styles.row}>
            <SecondaryButton
              label="View Details"
              style={styles.flex}
              onPress={() =>
                navigation.navigate('AppointmentDetails', {
                  reference: booking.reference,
                })
              }
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('Queue')}
              style={[styles.smallButton, styles.smallGold, styles.flex]}
            >
              <Text style={styles.smallGoldLabel}>Track Queue</Text>
            </Pressable>
          </View>
        </Card>
      )}

      <Card style={styles.stack}>
        <View style={styles.row}>
          <Icon name="megaphone" size={24} color={colors.primary} />
          <View style={styles.flex}>
            <Text style={styles.heading}>Special Offers</Text>
            <Text style={styles.muted}>Enjoy 20% OFF your next haircut.</Text>
          </View>
        </View>
        <SecondaryButton
          label="View Offers"
          onPress={() => navigation.setParams({ view: 'offers' })}
        />
      </Card>

      <View style={styles.spread}>
        <Text style={styles.heading}>Popular Haircuts</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('Explore')}
          hitSlop={12}
        >
          <Text style={styles.viewAll}>View All</Text>
        </Pressable>
      </View>
      <View style={styles.row}>
        {haircuts
          .filter(cut => cut.featured)
          .map(cut => {
            const favorite = isFavorite(cut.id);
            return (
              <View key={cut.id} style={styles.haircut}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${cut.name} details`}
                  onPress={() =>
                    navigation.navigate('HaircutDetails', { id: cut.id })
                  }
                >
                  <Image source={cut.image} style={styles.haircutImage} />
                  <View style={styles.haircutInfo}>
                    <Text style={styles.haircutName}>{cut.name}</Text>
                    <View style={styles.spread}>
                      <Text style={styles.price}>{cut.price}</Text>
                      <Text style={styles.mono}>{cut.minutes} min</Text>
                    </View>
                  </View>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${favorite ? 'Remove' : 'Add'} ${
                    cut.name
                  } ${favorite ? 'from' : 'to'} favorites`}
                  onPress={() => toggleFavorite(cut.id)}
                  style={styles.favorite}
                >
                  <Icon
                    name="heart"
                    size={16}
                    color={favorite ? colors.primary : colors.onSurface}
                    filled={favorite}
                  />
                </Pressable>
              </View>
            );
          })}
      </View>

      <Text style={styles.heading}>Quick Access</Text>
      <View style={styles.grid}>
        {quickLinks.map(link => (
          <Pressable
            key={link.label}
            accessibilityRole="button"
            onPress={link.onPress}
            style={styles.quickLink}
          >
            <Icon name={link.icon} color={colors.primary} />
            <Text style={styles.quickLabel}>{link.label}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

function Stat({
  value,
  label,
  highlight,
}: {
  value: string;
  label: string;
  highlight?: boolean;
}) {
  return (
    <View style={[styles.strip, styles.flex]}>
      <Text style={[styles.statValue, highlight && styles.gold]}>{value}</Text>
      <Text style={styles.caption}>{label}</Text>
    </View>
  );
}

function SecondaryButton({
  label,
  onPress,
  style,
}: {
  label: string;
  onPress: () => void;
  style?: object;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.smallButton, style]}
    >
      <Text style={styles.smallLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: {
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + 4 },
  spread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inline: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  stack: { gap: spacing.sm + 4 },
  gold: { color: colors.primary },

  muted: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
  caption: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
  },
  mono: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 18,
  },
  monoStrong: { color: colors.onSurface, fontFamily: fonts.mono, fontSize: 12 },
  heading: {
    color: colors.onSurface,
    fontFamily: fonts.headline,
    fontSize: 22,
    lineHeight: 30,
  },

  userName: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 18,
  },
  tagline: { color: colors.primary, fontFamily: fonts.body, fontSize: 12 },
  circleButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  badgeDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },

  thumb: { width: 64, height: 64, borderRadius: radius.default },
  shopTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  shopName: {
    flex: 1,
    color: colors.onSurface,
    fontFamily: fonts.label,
    fontSize: 18,
    lineHeight: 24,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: radius.full,
    backgroundColor: colors.success,
  },
  closed: { backgroundColor: colors.error },
  statusText: { color: colors.success, fontFamily: fonts.mono, fontSize: 11 },
  closedText: { color: colors.error },

  queueCard: { gap: spacing.sm + 4, borderColor: colors.primary },
  live: { color: colors.primary, fontFamily: fonts.mono, fontSize: 12 },
  stats: { flexDirection: 'row', gap: spacing.sm },
  statValue: { color: colors.onSurface, fontFamily: fonts.mono, fontSize: 20 },
  tickets: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  ticket: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceCard,
  },
  ticketActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  ticketText: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  ticketTextActive: { color: colors.onPrimary },
  activeChair: { flex: 1, textAlign: 'right' },
  track: {
    height: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceCard,
    overflow: 'hidden',
  },
  fill: { height: 6, backgroundColor: colors.primary },

  strip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  stripText: { color: colors.onSurface, fontFamily: fonts.body, fontSize: 12 },
  estimate: { color: colors.primary, fontFamily: fonts.mono, fontSize: 12 },
  bookingStyle: {
    color: colors.onSurface,
    fontFamily: fonts.label,
    fontSize: 18,
  },
  smallButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  smallLabel: {
    color: colors.onSurface,
    fontFamily: fonts.label,
    fontSize: 14,
  },
  smallGold: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  smallGoldLabel: {
    color: colors.onPrimary,
    fontFamily: fonts.label,
    fontSize: 14,
  },

  viewAll: { color: colors.primary, fontFamily: fonts.label, fontSize: 14 },
  haircut: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  haircutImage: { width: '100%', height: undefined, aspectRatio: 156 / 142 },
  // Also covers the heart that is part of the cropped mockup photo.
  favorite: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  haircutInfo: { padding: spacing.sm, gap: spacing.xs },
  haircutName: {
    color: colors.onSurface,
    fontFamily: fonts.label,
    fontSize: 14,
  },
  price: { color: colors.primary, fontFamily: fonts.mono, fontSize: 12 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  quickLink: {
    flexBasis: '47%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 48,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  quickLabel: {
    flex: 1,
    color: colors.onSurface,
    fontFamily: fonts.label,
    fontSize: 12,
  },
});
