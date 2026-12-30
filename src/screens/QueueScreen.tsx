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
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { useBooking } from '../booking/BookingContext';
import { useBookingLanguage } from '../booking/LanguageContext';
import { addMinutes } from '../booking/slots';
import { LanguageToggle } from '../components/booking/LanguageToggle';
import { QrPassModal } from '../components/booking/QrPassModal';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Checkbox } from '../components/Checkbox';
import { Icon } from '../components/Icon';
import { RoundButton } from '../components/RoundButton';
import { formatXAF } from '../booking/promotions';
import { haircuts } from '../data/haircuts';
import { shop } from '../data/home';
import { serving } from '../data/queue';
import type { RootStackParamList, TabParamList } from '../navigation';
import { colors, fonts, radius, spacing } from '../theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Queue'>,
  NativeStackScreenProps<RootStackParamList>
>;

const RING = 136;
const STROKE = 9;
const CIRCUMFERENCE = 2 * Math.PI * ((RING - STROKE) / 2);

const pad = (n: number) => String(n).padStart(2, '0');

export function QueueScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { text } = useBookingLanguage();
  const { booking, cancelBooking } = useBooking();
  const [pass, setPass] = useState<string | null>(null);
  const [arrived, setArrived] = useState<string | null>(null);
  const [alerts, setAlerts] = useState({ oneAhead: true, myTurn: true });

  const header = (
    <View style={styles.row}>
      <RoundButton
        icon="back"
        label="Go back"
        onPress={() => navigation.navigate('HomeTab')}
      />
      <View style={styles.flex}>
        <Text style={styles.title} accessibilityRole="header">
          {text.queueTab}
        </Text>
        {booking && (
          <View style={styles.row}>
            <Text style={styles.goldMono} numberOfLines={1}>
              {booking.reference}
            </Text>
            <Text style={styles.live}>● {text.live}</Text>
          </View>
        )}
      </View>
      <RoundButton
        icon="refresh"
        label={text.refresh}
        onPress={() => Alert.alert(text.refresh, text.demoQueue)}
      />
      <LanguageToggle />
    </View>
  );

  if (!booking) {
    return (
      <View
        style={[
          styles.screen,
          styles.content,
          { paddingTop: insets.top + spacing.md },
        ]}
      >
        {header}
        <View style={styles.empty}>
          <Icon name="clock" size={40} color={colors.primary} />
          <Text style={styles.heading}>{text.notInQueue}</Text>
          <Text style={[styles.caption, styles.center]}>
            {text.notInQueueHint}
          </Text>
          <Button
            label={text.bookAppointment}
            onPress={() => navigation.navigate('Explore')}
          />
        </View>
      </View>
    );
  }

  const cut =
    haircuts.find(item => item.id === booking.haircutId) ?? haircuts[0];
  const position = booking.ahead + 1;
  const turn = addMinutes(booking.time, booking.estimatedMinutes);
  const arrival = addMinutes(turn, -10);
  const price =
    booking.promo?.total !== undefined
      ? formatXAF(booking.promo.total)
      : cut.price ?? text.onRequest;
  const checkedIn = arrived === booking.reference;
  // The ring fills as the user gets closer to the chair.
  const progress = 1.8 / position;
  const status =
    booking.ahead === 0
      ? text.yourTurn
      : booking.ahead === 1
      ? text.nextSoon
      : text.waitingInQueue;

  const timeline = [
    {
      label: text.addedToQueue,
      time: addMinutes(booking.time, -30),
      state: 'done',
    },
    ...Array.from({ length: booking.ahead }, (_, index) => ({
      label:
        index === 0
          ? text.seated(pad(1), serving.style)
          : text.expected(pad(index + 1)),
      time:
        index === 0 ? booking.time : `~${addMinutes(booking.time, index * 25)}`,
      state: index === 0 ? 'done' : 'pending',
    })),
    { label: text.yourEstimate(pad(position)), time: turn, state: 'you' },
  ];

  const leave = () =>
    Alert.alert(text.leaveTitle, text.leaveBody, [
      { text: text.keep, style: 'cancel' },
      {
        text: text.leaveQueue,
        style: 'destructive',
        onPress: () => cancelBooking(booking.reference),
      },
    ]);

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.md },
        ]}
      >
        {header}
        <Text style={styles.demo}>{text.demoQueue}</Text>

        <Card style={[styles.stack, styles.centered]}>
          <Text style={styles.pill}>{status}</Text>
          <View style={styles.ring}>
            <Svg width={RING} height={RING} style={styles.rotated}>
              {[colors.outlineSubtle, colors.primary].map((color, index) => (
                <Circle
                  key={color}
                  cx={RING / 2}
                  cy={RING / 2}
                  r={(RING - STROKE) / 2}
                  stroke={color}
                  strokeWidth={STROKE}
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={
                    index === 1
                      ? `${
                          CIRCUMFERENCE * Math.min(progress, 1)
                        } ${CIRCUMFERENCE}`
                      : undefined
                  }
                />
              ))}
            </Svg>
            <View style={styles.ringText}>
              <Text style={styles.caption}>{text.position.toUpperCase()}</Text>
              <Text style={styles.number}>{pad(position)}</Text>
            </View>
          </View>
          <Text style={[styles.big, styles.center]}>
            {text.aheadOfYou(booking.ahead)}
          </Text>
          <Text style={styles.caption}>{text.unified}</Text>
          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={styles.caption}>{text.estWaitTime}</Text>
              <Text style={[styles.statValue, styles.gold]}>
                ~{booking.estimatedMinutes} min
              </Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.caption}>{text.estTurn}</Text>
              <Text style={styles.statValue}>{turn}</Text>
            </View>
          </View>
          <Text style={[styles.caption, styles.center]}>
            {text.notGuaranteed}
          </Text>
          <View style={styles.cut}>
            <Image source={cut.cover ?? cut.image} style={styles.thumb} />
            <View style={styles.flex}>
              <Text style={styles.value}>{cut.name}</Text>
              <Text style={styles.caption}>
                {cut.minutes !== undefined ? `${cut.minutes} min • ` : ''}
                {shop.name}
              </Text>
            </View>
            <Text style={styles.goldMono}>{price}</Text>
          </View>
        </Card>

        {booking.ahead > 0 && (
          <Card style={styles.stack}>
            <View style={styles.spread}>
              <Text style={styles.working}>● {text.barberWorking}</Text>
              <Text style={styles.mono}>{text.servingNumber(pad(1))}</Text>
            </View>
            <View style={styles.spread}>
              <View>
                <Text style={styles.value}>{serving.style}</Text>
                <Text style={styles.caption}>
                  {text.elapsed(serving.elapsed, serving.remaining)}
                </Text>
              </View>
              <Icon name="scissors" color={colors.primary} />
            </View>
            <View style={styles.track}>
              <View
                style={[
                  styles.fill,
                  {
                    width: `${
                      (100 * serving.elapsed) /
                      (serving.elapsed + serving.remaining)
                    }%`,
                  },
                ]}
              />
            </View>
          </Card>
        )}

        <Card style={[styles.row, styles.spread]}>
          {Array.from({ length: position + 2 }, (_, index) => {
            const n = index + 1;
            const you = n === position;
            const before = n < position;
            const label = you
              ? text.you.toUpperCase()
              : before
              ? n === 1
                ? text.servingLabel
                : text.aheadLabel
              : text.waitingLabel;
            return (
              <View key={n} style={styles.centered}>
                <View
                  style={[
                    styles.dot,
                    before && styles.dotBefore,
                    you && styles.dotYou,
                  ]}
                >
                  <Text
                    style={[
                      styles.mono,
                      before && styles.green,
                      you && styles.onGold,
                    ]}
                  >
                    {pad(n)}
                  </Text>
                </View>
                <Text style={[styles.caption, you && styles.gold]}>
                  {label}
                </Text>
              </View>
            );
          })}
        </Card>

        <Card style={styles.stack}>
          <Text style={styles.heading}>{text.timeline}</Text>
          {timeline.map(item => (
            <View key={item.label} style={styles.event}>
              <View
                style={[
                  styles.marker,
                  item.state === 'done' && styles.markerDone,
                  item.state === 'you' && styles.markerYou,
                ]}
              />
              <Text
                style={[
                  styles.body,
                  styles.flex,
                  item.state === 'you' && styles.gold,
                ]}
              >
                {item.label}
              </Text>
              <Text style={styles.mono}>{item.time}</Text>
            </View>
          ))}
        </Card>

        <Card style={styles.stack}>
          <View style={styles.row}>
            <Icon name="walk" color={colors.primary} />
            <View style={styles.flex}>
              <Text style={styles.heading}>{text.whenArrive}</Text>
              <Text style={styles.caption}>
                {text.arriveEarly(arrival)} • Akwa, Douala
              </Text>
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.flex}>
              <Button
                label={text.checkInQr}
                icon={<Icon name="qr" size={16} color={colors.onPrimary} />}
                onPress={() => setPass(booking.reference)}
              />
            </View>
            <View style={styles.flex}>
              <Button
                label={checkedIn ? text.arrived : text.atShop}
                variant="outline"
                onPress={() => {
                  setArrived(booking.reference);
                  Alert.alert(text.arrived, text.arrivedBody);
                }}
              />
            </View>
          </View>
        </Card>

        <Card style={styles.stack}>
          <View style={styles.spread}>
            <View style={styles.row}>
              <Icon name="bell" color={colors.primary} />
              <Text style={styles.heading}>{text.queueAlerts}</Text>
            </View>
            <Text style={styles.badge}>{text.alertsOff}</Text>
          </View>
          {(['oneAhead', 'myTurn'] as const).map(key => (
            <View key={key} style={[styles.spread, styles.alertRow]}>
              <Text style={[styles.body, styles.flex]}>{text[key]}</Text>
              <Checkbox
                label={text[key]}
                checked={alerts[key]}
                onToggle={() =>
                  setAlerts(current => ({ ...current, [key]: !current[key] }))
                }
              />
            </View>
          ))}
        </Card>

        <View style={styles.row}>
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              navigation.navigate('AppointmentDetails', {
                reference: booking.reference,
              })
            }
            style={styles.action}
          >
            <Text style={styles.value}>{text.viewDetails}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={leave}
            style={[styles.action, styles.danger]}
          >
            <Text style={styles.value}>{text.leaveQueue}</Text>
          </Pressable>
        </View>
      </ScrollView>

      <QrPassModal reference={pass} onClose={() => setPass(null)} />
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
  centered: { alignItems: 'center' },
  center: { textAlign: 'center' },
  content: {
    gap: spacing.md,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.xl,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  title: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 18,
  },
  heading: {
    color: colors.onSurface,
    fontFamily: fonts.headline,
    fontSize: 18,
    lineHeight: 26,
  },
  big: {
    color: colors.onSurface,
    fontFamily: fonts.headline,
    fontSize: 22,
  },
  body: { color: colors.onSurface, fontFamily: fonts.body, fontSize: 14 },
  value: { color: colors.onSurface, fontFamily: fonts.label, fontSize: 14 },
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
  goldMono: {
    flexShrink: 1,
    color: colors.primary,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  gold: { color: colors.primary },
  green: { color: colors.success },
  onGold: { color: colors.onPrimary },
  demo: {
    color: colors.primaryLight,
    fontFamily: fonts.body,
    fontSize: 12,
    textAlign: 'center',
  },
  live: { color: colors.success, fontFamily: fonts.mono, fontSize: 12 },
  working: { color: colors.success, fontFamily: fonts.mono, fontSize: 12 },
  pill: {
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.primary,
    color: colors.primary,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  ring: { width: RING, height: RING },
  rotated: { transform: [{ rotate: '-90deg' }] },
  ringText: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    color: colors.primary,
    fontFamily: fonts.displayBold,
    fontSize: 40,
    lineHeight: 52,
  },
  stats: { flexDirection: 'row', gap: spacing.sm },
  stat: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.sm,
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  statValue: { color: colors.onSurface, fontFamily: fonts.mono, fontSize: 20 },
  cut: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  thumb: { width: 36, height: 36, borderRadius: radius.default },
  track: {
    height: 6,
    overflow: 'hidden',
    borderRadius: radius.full,
    backgroundColor: colors.surfaceCard,
  },
  fill: { height: 6, backgroundColor: colors.primary },
  dot: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  dotBefore: { borderColor: colors.success },
  dotYou: {
    borderColor: colors.primaryLight,
    backgroundColor: colors.primary,
  },
  event: { flexDirection: 'row', gap: spacing.sm + 4 },
  marker: {
    width: 10,
    height: 10,
    marginTop: 5,
    borderRadius: radius.full,
    backgroundColor: colors.outlineSubtle,
  },
  markerDone: { backgroundColor: colors.success },
  markerYou: { backgroundColor: colors.primary },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  alertRow: {
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.outlineSubtle,
  },
  action: {
    flex: 1,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  danger: { borderColor: colors.error },
});
