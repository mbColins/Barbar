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
import { fromDateKey } from '../booking/slots';
import { LanguageToggle } from '../components/booking/LanguageToggle';
import { QueuePositions } from '../components/booking/QueuePositions';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Icon } from '../components/Icon';
import { formatXAF } from '../booking/promotions';
import { haircuts } from '../data/haircuts';
import { shop } from '../data/home';
import type { RootStackParamList } from '../navigation';
import { colors, fonts, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'BookingSuccess'>;

export function BookingSuccessScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { text } = useBookingLanguage();
  const { bookings } = useBooking();
  const booking = bookings.find(
    item =>
      item.reference === route.params.reference && item.status === 'upcoming',
  );

  if (!booking) {
    return null;
  }

  const cut =
    haircuts.find(item => item.id === booking.haircutId) ?? haircuts[0];
  const date = fromDateKey(booking.dateKey);
  const longDate = `${text.weekdaysLong[date.getDay()]}, ${date.getDate()} ${
    text.months[date.getMonth()]
  } ${date.getFullYear()}`;
  const position = booking.ahead + 1;

  const amount =
    booking.promo?.total !== undefined
      ? formatXAF(booking.promo.total)
      : cut.price ?? text.onRequest;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + spacing.md,
          paddingBottom: insets.bottom + spacing.lg,
        },
      ]}
    >
      <View style={styles.spread}>
        <View style={styles.row}>
          <View style={styles.brandIcon}>
            <Icon name="scissors" size={18} color={colors.primary} />
          </View>
          <Text style={styles.brand}>BarberBook</Text>
        </View>
        <LanguageToggle />
      </View>

      <View style={styles.centered}>
        <View style={styles.check}>
          <Icon name="checkCircle" size={36} color={colors.success} />
        </View>
        <Text style={styles.title} accessibilityRole="header">
          {text.successTitle}
        </Text>
        <Text style={styles.subtitle}>{text.successSubtitle}</Text>
        <Text style={styles.demo}>{text.demoNotice}</Text>
      </View>

      <Card style={[styles.row, styles.goldCard]}>
        <View style={styles.flex}>
          <Text style={styles.caption}>{text.reference}</Text>
          <Text style={styles.reference} selectable>
            {booking.reference}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={text.shareReference}
          onPress={() => Share.share({ message: booking.reference })}
          style={styles.share}
        >
          <Icon name="share" size={16} color={colors.primary} />
        </Pressable>
        <Text style={styles.confirmed}>{text.confirmed}</Text>
      </Card>

      <Card style={[styles.stack, styles.centered]}>
        <Text style={styles.heading}>{text.qrTitle}</Text>
        <Text style={styles.caption}>{text.qrShow}</Text>
        <View style={styles.qr}>
          <QRCode
            value={booking.reference}
            size={160}
            color={colors.onLightSurface}
            backgroundColor={colors.lightSurface}
          />
        </View>
        <Text style={styles.goldMono}>{booking.reference}</Text>
        <Text style={styles.caption}>{text.qrKeep}</Text>
      </Card>

      <Card style={styles.stack}>
        <Text style={styles.heading}>{text.summary}</Text>
        <View style={[styles.row, styles.ruled]}>
          <Image source={cut.cover ?? cut.image} style={styles.thumb} />
          <View style={styles.flex}>
            <Text style={styles.value}>{cut.name}</Text>
            <Text style={styles.price}>{amount}</Text>
            {cut.minutes !== undefined && (
              <Text style={styles.mono}>
                {cut.minutes} {text.minutes}
              </Text>
            )}
          </View>
        </View>
        <Line label={text.date} value={longDate} />
        <Line label={text.scheduledTime} value={booking.time} />
        <Line label={text.barbershop} value={shop.name} note={shop.address} />
        <Line label={text.amount} value={amount} />
        <Line label={text.method} value={text.payAtShop} />
        <Line label={text.paymentStatus} value={text.unpaid} />
        <Text style={styles.caption}>{text.paymentNote}</Text>
      </Card>

      <Card style={styles.stack}>
        <Text style={styles.heading}>{text.liveQueue}</Text>
        <QueuePositions ahead={booking.ahead} />
        <View style={styles.row}>
          <Stat label={text.position} value={`#${position}`} />
          <Stat label={text.ahead} value={text.customers(booking.ahead)} />
          <Stat
            label={text.estWait}
            value={`~${booking.estimatedMinutes} min`}
          />
        </View>
        <Text style={styles.caption}>{text.estimateNote}</Text>
      </Card>

      <Card style={styles.stack}>
        <View style={styles.row}>
          <Icon name="bell" color={colors.primary} />
          <Text style={[styles.value, styles.flex]}>{text.notifyTitle}</Text>
        </View>
        <Text style={styles.caption}>{text.notifyBody}</Text>
      </Card>

      <Button
        label={text.viewAppointment}
        onPress={() =>
          navigation.navigate('AppointmentDetails', {
            reference: booking.reference,
          })
        }
      />
      <Button
        label={text.backHome}
        variant="outline"
        onPress={() => navigation.popTo('Home', { screen: 'HomeTab' })}
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => Alert.alert(text.addCalendar, text.calendarSoon)}
        style={styles.calendar}
        hitSlop={8}
      >
        <Icon name="calendar" size={14} color={colors.primary} />
        <Text style={styles.goldMono}>{text.addCalendar}</Text>
      </Pressable>
    </ScrollView>
  );
}

function Line({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note?: string;
}) {
  return (
    <View style={styles.line}>
      <Text style={styles.caption}>{label}</Text>
      <View style={styles.lineValue}>
        <Text style={[styles.value, styles.right]}>{value}</Text>
        {note !== undefined && (
          <Text style={[styles.caption, styles.right]}>{note}</Text>
        )}
      </View>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.caption}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { gap: spacing.md, paddingHorizontal: spacing.pageMargin },
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  spread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stack: { gap: spacing.sm },
  centered: { alignItems: 'center', gap: spacing.sm },
  brandIcon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  brand: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 18,
  },
  check: {
    width: 82,
    height: 82,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.success,
    backgroundColor: colors.surfaceLow,
  },
  title: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 28,
    lineHeight: 36,
    textAlign: 'center',
  },
  subtitle: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 14,
    textAlign: 'center',
  },
  demo: {
    color: colors.primaryLight,
    fontFamily: fonts.body,
    fontSize: 12,
    textAlign: 'center',
  },
  goldCard: { borderColor: colors.primary },
  reference: { color: colors.primary, fontFamily: fonts.mono, fontSize: 18 },
  share: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  confirmed: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.success,
    color: colors.success,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  qr: {
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.lightSurface,
  },
  heading: {
    color: colors.onSurface,
    fontFamily: fonts.headline,
    fontSize: 18,
    lineHeight: 26,
  },
  value: {
    color: colors.onSurface,
    fontFamily: fonts.label,
    fontSize: 14,
    lineHeight: 20,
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
  },
  goldMono: { color: colors.primary, fontFamily: fonts.mono, fontSize: 12 },
  price: { color: colors.primary, fontFamily: fonts.headline, fontSize: 14 },
  ruled: {
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineSubtle,
  },
  thumb: { width: 64, height: 64, borderRadius: radius.default },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  lineValue: { flex: 1 },
  right: { textAlign: 'right' },
  onGold: { color: colors.onPrimary },
  stat: {
    flex: 1,
    alignSelf: 'stretch',
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  calendar: {
    flexDirection: 'row',
    alignSelf: 'center',
    alignItems: 'center',
    gap: spacing.xs,
  },
});
