import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBooking } from '../booking/BookingContext';
import { useBookingLanguage } from '../booking/LanguageContext';
import { addMinutes, fromDateKey } from '../booking/slots';
import { BookingHeader } from '../components/booking/BookingHeader';
import { PromoCard } from '../components/booking/PromoCard';
import { QueuePositions } from '../components/booking/QueuePositions';
import { StepProgress } from '../components/booking/StepProgress';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Checkbox } from '../components/Checkbox';
import { Icon, type IconName } from '../components/Icon';
import { haircuts } from '../data/haircuts';
import { TIERS } from '../data/loyalty';
import { promotions } from '../data/promotions';
import { useLoyalty } from '../LoyaltyContext';
import { checkPromotion, formatXAF, totalWith } from '../booking/promotions';
import { useProfile } from '../ProfileContext';
import { shop } from '../data/home';
import type { RootStackParamList } from '../navigation';
import { colors, fonts, radius, spacing } from '../theme';

const GOLD_FROM = TIERS.find(tier => tier.id === 'gold')!.from;

// Sample queue estimate from the design.
const AHEAD = 2;
const WAIT_MINUTES = 45;

type Props = NativeStackScreenProps<RootStackParamList, 'BookingReview'>;

export function BookingReviewScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { text } = useBookingLanguage();
  const { bookings, addBooking } = useBooking();
  const { haircut } = useProfile();
  const [agreed, setAgreed] = useState(false);

  const { haircutId, date: dateKey, time, photoId } = route.params;
  const cut = haircuts.find(item => item.id === haircutId) ?? haircuts[0];
  // A rescheduled appointment keeps the photo it already had.
  const referencePhoto =
    haircut.photos.find(photo => photo.id === photoId)?.source ??
    bookings.find(item => item.reference === route.params.replaces)
      ?.referencePhoto;

  const { tierPoints } = useLoyalty();
  // The offer the customer picked: on the way here, or with a code.
  const [promoId, setPromoId] = useState(
    route.params.promoId ??
      bookings.find(item => item.reference === route.params.replaces)?.promo
        ?.id ??
      null,
  );
  const context = {
    bookings,
    gold: tierPoints >= GOLD_FROM,
    haircutId: cut.id,
    dateKey,
    replaces: route.params.replaces,
  };
  const chosen = promotions.find(item => item.id === promoId);
  const status = chosen && checkPromotion(chosen, context);
  const applied =
    status === 'ok'
      ? chosen
      : promotions.find(
          item => !item.code && checkPromotion(item, context) === 'ok',
        );
  const total = applied && totalWith(applied, cut.id);
  const totalLabel =
    total !== undefined ? formatXAF(total) : cut.price ?? text.onRequest;
  const date = fromDateKey(dateKey);
  const longDate = `${text.weekdaysLong[date.getDay()]}, ${date.getDate()} ${
    text.months[date.getMonth()]
  } ${date.getFullYear()}`;
  const position = AHEAD + 1;

  const confirm = () => {
    const reference = `BB-${dateKey.replace(/-/g, '')}-${time.replace(
      ':',
      '',
    )}`;
    addBooking(
      {
        haircutId: cut.id,
        reference,
        dateKey,
        time,
        ahead: AHEAD,
        estimatedMinutes: WAIT_MINUTES,
        status: 'upcoming',
        bookedAt: Date.now(),
        referencePhoto,
        promo: applied && { id: applied.id, total },
      },
      route.params.replaces,
    );
    // Back from the success screen goes Home, not into the form again.
    navigation.reset({
      index: 1,
      routes: [
        { name: 'Home' },
        { name: 'BookingSuccess', params: { reference } },
      ],
    });
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.md },
        ]}
      >
        <BookingHeader
          title={text.reviewTitle}
          subtitle={text.reviewSubtitle}
          onBack={navigation.goBack}
        />
        <StepProgress current={3} />

        <Card style={styles.cutCard}>
          <Image source={cut.views[0].image} style={styles.photo} />
          <View style={styles.cutBody}>
            <View style={styles.row}>
              <View style={styles.flex}>
                <Text style={styles.heading}>{cut.name}</Text>
                {cut.description !== undefined && (
                  <Text style={styles.caption} numberOfLines={3}>
                    {cut.description}
                  </Text>
                )}
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${text.edit} ${cut.name}`}
                onPress={() =>
                  photoId
                    ? // Pick another haircut without losing the photo.
                      navigation.popTo('Home', {
                        screen: 'Profile',
                        params: { view: 'photos', choose: photoId },
                      })
                    : route.params.promoId
                    ? navigation.popTo('Home', {
                        screen: 'HomeTab',
                        params: {
                          view: 'offers',
                          open: route.params.promoId,
                        },
                      })
                    : navigation.popTo('Home', { screen: 'Explore' })
                }
                style={styles.editButton}
              >
                <Icon name="edit" size={14} color={colors.primary} />
                <Text style={styles.editText}>{text.edit}</Text>
              </Pressable>
            </View>
            <View style={[styles.spread, styles.divided]}>
              <Text style={styles.price}>{cut.price ?? text.onRequest}</Text>
              {cut.minutes !== undefined && (
                <Text style={styles.mono}>
                  {cut.minutes} {text.minutes}
                </Text>
              )}
            </View>
          </View>
        </Card>

        {referencePhoto !== undefined && (
          <Card style={styles.row}>
            <Image source={referencePhoto} style={styles.reference} />
            <View style={styles.flex}>
              <Text style={styles.value}>{text.referencePhoto}</Text>
              <Text style={styles.caption}>{text.gallery.attached}</Text>
            </View>
          </Card>
        )}

        <Card style={styles.stack}>
          <Text style={styles.heading}>{text.details}</Text>
          <DetailRow
            icon="calendar"
            label={text.dateLabel}
            value={longDate}
            action={text.edit}
            onAction={() =>
              navigation.popTo('BookingDate', {
                haircutId,
                replaces: route.params.replaces,
                photoId,
                promoId: promoId ?? undefined,
              })
            }
          />
          <DetailRow
            icon="clock"
            label={text.timeLabel}
            value={time}
            action={text.edit}
            onAction={navigation.goBack}
          />
          <DetailRow
            icon="store"
            value={shop.name}
            label={`${shop.address} · ${shop.bookingHours}`}
          />
          <View style={[styles.spread, styles.divided]}>
            <Text style={styles.caption}>{text.reference}</Text>
            <Text style={styles.mono}>{text.referencePending}</Text>
          </View>
        </Card>

        <Card style={[styles.stack, styles.queueCard]}>
          <Text style={styles.heading}>{text.queueTitle}</Text>
          <QueuePositions ahead={AHEAD} />
          <View style={styles.grid}>
            <Stat
              label={text.queuePosition}
              value={text.positionValue(position)}
              gold
            />
            <Stat label={text.peopleAhead} value={text.aheadValue(AHEAD)} />
            <Stat label={text.waitLabel} value={text.waitValue(WAIT_MINUTES)} />
            <Stat
              label={text.startLabel}
              value={text.startValue(addMinutes(time, WAIT_MINUTES))}
              gold
            />
          </View>
          <Text style={styles.caption}>{text.estimateNote}</Text>
        </Card>

        <PromoCard
          applied={applied}
          rejected={
            chosen && status && status !== 'ok'
              ? { promo: chosen, status }
              : undefined
          }
          onApply={setPromoId}
          onRemove={() => setPromoId(null)}
        />

        <Card style={styles.stack}>
          <View style={styles.spread}>
            <Text style={styles.heading}>{text.payment}</Text>
            <Text style={styles.unpaid}>{text.unpaid}</Text>
          </View>
          <View style={styles.spread}>
            <Text style={styles.muted}>{text.total}</Text>
            <View style={styles.row}>
              {total !== undefined && cut.price !== undefined && (
                <Text style={styles.was}>{cut.price}</Text>
              )}
              <Text style={styles.price}>{totalLabel}</Text>
            </View>
          </View>
          <View style={styles.spread}>
            <Text style={styles.muted}>{text.method}</Text>
            <Text style={styles.value}>{text.payAtShop}</Text>
          </View>
          <Text style={[styles.caption, styles.divided]}>
            {text.paymentNote}
          </Text>
        </Card>

        <Card style={styles.stack}>
          <Text style={styles.value}>{text.termsTitle}</Text>
          {text.terms.map(term => (
            <Text key={term} style={styles.caption}>
              • {term}
            </Text>
          ))}
          <View style={styles.row}>
            <Checkbox
              label={text.agree}
              checked={agreed}
              onToggle={() => setAgreed(!agreed)}
            />
            <Text style={[styles.value, styles.flex]}>{text.agree}</Text>
          </View>
        </Card>
      </ScrollView>

      <View
        style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}
      >
        <Button label={text.confirm} disabled={!agreed} onPress={confirm} />
        <Text style={styles.footerNote}>{text.confirmNote}</Text>
      </View>
    </View>
  );
}

function DetailRow({
  icon,
  label,
  value,
  action,
  onAction,
}: {
  icon: IconName;
  label: string;
  value: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={[styles.row, styles.divided]}>
      <Icon name={icon} color={colors.primary} />
      <View style={styles.flex}>
        <Text style={styles.caption}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
      {action !== undefined && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${action} ${label}`}
          onPress={onAction}
          hitSlop={12}
        >
          <Text style={styles.editText}>{action}</Text>
        </Pressable>
      )}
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
  divided: {
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.outlineSubtle,
  },
  stack: { gap: spacing.sm },
  content: {
    gap: spacing.md,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.lg,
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
  muted: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 14,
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
  price: { color: colors.primary, fontFamily: fonts.displayBold, fontSize: 18 },
  gold: { color: colors.primary },
  onGold: { color: colors.onPrimary },

  reference: { width: 64, height: 80, borderRadius: radius.default },
  cutCard: { padding: 0, overflow: 'hidden' },
  photo: { width: '100%', height: 144 },
  cutBody: { padding: spacing.md, gap: spacing.sm },
  editButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  editText: { color: colors.primary, fontFamily: fonts.body, fontSize: 12 },

  was: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
    textDecorationLine: 'line-through',
  },
  queueCard: { borderColor: colors.primary },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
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
    gap: spacing.sm,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  footerNote: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    textAlign: 'center',
  },
});
