import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBooking } from '../booking/BookingContext';
import { useBookingLanguage } from '../booking/LanguageContext';
import { addMinutes, fromDateKey } from '../booking/slots';
import { QueuePositions } from '../components/booking/QueuePositions';
import { Card } from '../components/Card';
import { Icon, type IconName } from '../components/Icon';
import { RoundButton } from '../components/RoundButton';
import { formatXAF } from '../booking/promotions';
import { haircuts } from '../data/haircuts';
import { shop } from '../data/home';
import type { RootStackParamList } from '../navigation';
import { colors, fonts, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'AppointmentDetails'>;

export function AppointmentDetailsScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { text } = useBookingLanguage();
  const { bookings, cancelBooking } = useBooking();
  const booking = bookings.find(
    item =>
      item.reference === route.params.reference && item.status === 'upcoming',
  );

  if (!booking) {
    return null;
  }

  const cut =
    haircuts.find(item => item.id === booking.haircutId) ?? haircuts[0];
  const formatDate = (date: Date) =>
    `${text.weekdaysLong[date.getDay()]}, ${date.getDate()} ${
      text.months[date.getMonth()]
    } ${date.getFullYear()}`;
  const position = booking.ahead + 1;
  const start = addMinutes(booking.time, booking.estimatedMinutes);
  const price =
    booking.promo?.total !== undefined
      ? formatXAF(booking.promo.total)
      : cut.price ?? text.onRequest;
  const share = () => Share.share({ message: booking.reference });

  const cancel = () =>
    Alert.alert(text.cancelTitle, text.cancelBody, [
      { text: text.keep, style: 'cancel' },
      {
        text: text.cancelConfirm,
        style: 'destructive',
        onPress: () => {
          // Returns to whichever tab the user came from.
          navigation.popTo('Home');
          cancelBooking(booking.reference);
        },
      },
    ]);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <RoundButton icon="back" label="Go back" onPress={navigation.goBack} />
        <View style={styles.flex}>
          <Text style={styles.title} accessibilityRole="header">
            {text.appointmentTitle}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={text.shareReference}
            onPress={share}
            style={styles.row}
            hitSlop={8}
          >
            <Text style={styles.goldMono}>{booking.reference}</Text>
            <Icon name="share" size={12} />
          </Pressable>
        </View>
        <RoundButton icon="more" label={text.shareReference} onPress={share} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Card style={[styles.row, styles.statusCard]}>
          <Icon name="checkCircle" size={32} color={colors.success} />
          <View style={styles.flex}>
            <View style={styles.spread}>
              <Text style={styles.status}>{text.confirmed}</Text>
              <Text style={styles.mono}>{booking.time}</Text>
            </View>
            <Text style={styles.body}>{text.confirmedBody}</Text>
          </View>
        </Card>

        <Card style={[styles.stack, styles.goldCard]}>
          <View style={styles.spread}>
            <Heading icon="clock" label={text.tracking} />
            <Text style={styles.goldMono}>{text.live}</Text>
          </View>
          <QueuePositions ahead={booking.ahead} />
          <View style={styles.grid}>
            <Stat
              label={text.queuePosition}
              value={text.inQueue(position)}
              gold
            />
            <Stat
              label={text.customersAhead}
              value={text.customers(booking.ahead)}
            />
            <Stat
              label={text.waitingTime}
              value={`~${booking.estimatedMinutes} ${text.minutes}`}
            />
            <Stat label={text.startLabel} value={text.startValue(start)} gold />
          </View>
          <Text style={styles.caption}>{text.trackingNote}</Text>
        </Card>

        <Card style={styles.cutCard}>
          <Image source={cut.views[0].image} style={styles.photo} />
          <View style={styles.cutBody}>
            <Text style={styles.cutName}>{cut.name}</Text>
            {cut.description !== undefined && (
              <Text style={styles.caption} numberOfLines={2}>
                {cut.description}
              </Text>
            )}
            <View style={[styles.spread, styles.divided]}>
              <Text style={styles.price}>{price}</Text>
              {cut.minutes !== undefined && (
                <Text style={styles.mono}>
                  {cut.minutes} {text.minutes}
                </Text>
              )}
            </View>
          </View>
        </Card>

        {booking.referencePhoto !== undefined && (
          <Card style={styles.row}>
            <Image source={booking.referencePhoto} style={styles.reference} />
            <View style={styles.flex}>
              <Text style={styles.heading}>{text.referencePhoto}</Text>
              <Text style={styles.caption}>{text.gallery.attached}</Text>
            </View>
          </Card>
        )}

        <Card style={styles.stack}>
          <Heading icon="calendar" label={text.schedule} />
          <Line label={text.dateLabel}>
            {formatDate(fromDateKey(booking.dateKey))}
          </Line>
          <Line label={text.reservation}>{booking.time}</Line>
          <Line label={text.startLabel}>{text.startValue(start)}</Line>
          {cut.minutes !== undefined && (
            <Line label={text.duration}>
              {cut.minutes} {text.minutes}
            </Line>
          )}
          <Line label={text.barbershop}>
            {shop.name}
            {'\n'}
            {shop.address}
          </Line>
          {booking.bookedAt !== undefined && (
            <Line label={text.bookedOn}>
              {formatDate(new Date(booking.bookedAt))}
            </Line>
          )}
        </Card>

        <Card style={styles.row}>
          <View style={[styles.flex, styles.qrText]}>
            <Text style={styles.heading}>{text.checkIn}</Text>
            <Text style={styles.caption}>{text.checkInNote}</Text>
            <Text style={styles.goldMono}>{booking.reference}</Text>
          </View>
          <View style={styles.qr}>
            <QRCode
              value={booking.reference}
              size={80}
              color={colors.onLightSurface}
              backgroundColor={colors.lightSurface}
            />
          </View>
        </Card>

        <Card style={styles.stack}>
          <View style={styles.spread}>
            <Text style={styles.heading}>{text.paymentShort}</Text>
            <Text style={styles.unpaid}>{text.unpaid}</Text>
          </View>
          <View style={styles.spread}>
            <Text style={styles.body}>{text.payAtShop}</Text>
            <Text style={styles.price}>{price}</Text>
          </View>
        </Card>
      </ScrollView>

      <View
        style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}
      >
        <Pressable
          accessibilityRole="button"
          onPress={cancel}
          style={[styles.action, styles.cancel]}
        >
          <Text style={styles.actionText}>{text.cancel}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            navigation.navigate('BookingDate', {
              haircutId: cut.id,
              replaces: booking.reference,
            })
          }
          style={[styles.action, styles.reschedule]}
        >
          <Text style={[styles.actionText, styles.onGold]}>
            {text.reschedule}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function Heading({ icon, label }: { icon: IconName; label: string }) {
  return (
    <View style={styles.row}>
      <Icon name={icon} color={colors.primary} />
      <Text style={styles.heading}>{label}</Text>
    </View>
  );
}

function Line({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.line}>
      <Text style={styles.caption}>{label}</Text>
      <Text style={styles.lineValue}>{children}</Text>
    </View>
  );
}

function Stat({
  label,
  value,
  gold,
}: {
  label: string;
  value: string;
  gold?: boolean;
}) {
  return (
    <View style={styles.stat}>
      <Text style={styles.caption}>{label}</Text>
      <Text style={[styles.value, gold && styles.gold]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  spread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  stack: { gap: spacing.sm },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.md,
  },
  title: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 18,
  },
  content: {
    gap: spacing.md,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.lg,
  },
  statusCard: { borderColor: colors.success, gap: spacing.sm + 4 },
  status: { color: colors.success, fontFamily: fonts.mono, fontSize: 12 },
  goldCard: { borderColor: colors.primary },
  heading: {
    color: colors.onSurface,
    fontFamily: fonts.headline,
    fontSize: 18,
    lineHeight: 26,
  },
  body: {
    color: colors.onSurface,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
  },
  value: { color: colors.onSurface, fontFamily: fonts.label, fontSize: 14 },
  gold: { color: colors.primary },
  onGold: { color: colors.onPrimary },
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
  },
  goldMono: { color: colors.primary, fontFamily: fonts.mono, fontSize: 12 },
  price: { color: colors.primary, fontFamily: fonts.displayBold, fontSize: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  stat: {
    flexBasis: '47%',
    flexGrow: 1,
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  reference: { width: 64, height: 80, borderRadius: radius.default },
  cutCard: { padding: 0, overflow: 'hidden' },
  photo: { width: '100%', height: 176 },
  cutBody: { gap: spacing.xs, padding: spacing.md },
  cutName: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 22,
  },
  divided: {
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.outlineSubtle,
  },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  lineValue: {
    flex: 1,
    color: colors.onSurface,
    fontFamily: fonts.label,
    fontSize: 14,
    textAlign: 'right',
  },
  qrText: { gap: spacing.xs },
  qr: {
    padding: spacing.sm,
    borderRadius: radius.default,
    backgroundColor: colors.lightSurface,
  },
  unpaid: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    color: colors.onSurfaceMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  action: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
  },
  cancel: { borderColor: colors.error },
  reschedule: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  actionText: {
    color: colors.onSurface,
    fontFamily: fonts.label,
    fontSize: 14,
  },
});
