import Clipboard from '@react-native-clipboard/clipboard';
import { useCallback, useEffect, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBooking } from '../booking/BookingContext';
import { useBookingLanguage } from '../booking/LanguageContext';
import {
  checkPromotion,
  discountLabel,
  formatXAF,
} from '../booking/promotions';
import { fromDateKey, toDateKey } from '../booking/slots';
import { LanguageToggle } from '../components/booking/LanguageToggle';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Icon } from '../components/Icon';
import { Chip } from '../components/photos/Chip';
import { RoundButton } from '../components/RoundButton';
import { ServiceChooser } from '../components/ServiceChooser';
import { haircuts } from '../data/haircuts';
import {
  claimedOffers,
  loadPromotions,
  PROMO_CATEGORIES,
  promotions as allPromotions,
  type PromoCategory,
  type Promotion,
} from '../data/promotions';
import { TIERS } from '../data/loyalty';
import { useLoyalty } from '../LoyaltyContext';
import { colors, fonts, radius, spacing } from '../theme';

const GOLD_FROM = TIERS.find(tier => tier.id === 'gold')!.from;

type Props = {
  onBack: () => void;
  onNotifications: () => void;
  onBook: (haircutId: string, promoId: string) => void;
  openPromo?: string; // show this offer's details straight away
  onOpened?: () => void;
};

export function OffersScreen({
  onBack,
  onNotifications,
  onBook,
  openPromo,
  onOpened,
}: Props) {
  const insets = useSafeAreaInsets();
  const { text, language } = useBookingLanguage();
  const { bookings } = useBooking();
  const { tierPoints } = useLoyalty();
  const words = text.offers;

  // null while loading
  const [offers, setOffers] = useState<Promotion[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<'offers' | 'mine'>('offers');
  const [category, setCategory] = useState<PromoCategory | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [booking, setBooking] = useState<Promotion | null>(null);

  const load = useCallback(async () => {
    setFailed(false);
    setOffers(null);
    try {
      setOffers(await loadPromotions());
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (openPromo) {
      setOpenId(openPromo);
      onOpened?.();
    }
  }, [openPromo, onOpened]);

  const today = toDateKey(new Date());
  const context = { bookings, gold: tierPoints >= GOLD_FROM };
  const active = (offers ?? []).filter(
    item => item.start <= today && today <= item.end,
  );
  const featured = active.find(item => item.featured);
  const shown = active.filter(
    item => category === null || item.categories.includes(category),
  );
  const open = allPromotions.find(item => item.id === openId);
  const openStatus = open && checkPromotion(open, context);

  const formatDate = (key: string) => {
    const date = fromDateKey(key);
    return `${date.getDate()} ${
      text.months[date.getMonth()]
    } ${date.getFullYear()}`;
  };
  const services = (promo: Promotion) =>
    promo.haircutIds
      ? haircuts
          .filter(cut => promo.haircutIds!.includes(cut.id))
          .map(cut => cut.name)
          .join(', ')
      : words.allHaircuts;
  const show = (id: string) => {
    setCopied(false);
    setOpenId(id);
  };

  const redemptions = [
    ...bookings
      .filter(item => item.promo && item.status !== 'cancelled')
      .map(item => ({
        reference: item.reference,
        promoId: item.promo!.id,
        dateKey: item.bookedAt
          ? toDateKey(new Date(item.bookedAt))
          : item.dateKey,
        used: item.status === 'completed',
      })),
    ...claimedOffers.map(item => ({ ...item, used: false })),
  ].sort((a, b) => b.dateKey.localeCompare(a.dateKey));

  const detail = (label: string, value: string) => (
    <View>
      <Text style={styles.caption}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.md },
        ]}
      >
        <View style={styles.row}>
          <RoundButton icon="back" label="Go back" onPress={onBack} />
          <View style={styles.flex}>
            <Text style={styles.title} accessibilityRole="header">
              {words.title}
            </Text>
            <Text style={styles.caption}>{words.subtitle}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              active.some(item => item.isNew) ? words.newOffers : words.alerts
            }
            onPress={onNotifications}
            style={styles.bell}
          >
            <Icon name="bell" color={colors.onSurface} />
            {active.some(item => item.isNew) && <View style={styles.dot} />}
          </Pressable>
          <LanguageToggle />
        </View>

        <View style={styles.chips}>
          {(['offers', 'mine'] as const).map(item => (
            <Chip
              key={item}
              label={words.tabs[item]}
              active={tab === item}
              onPress={() => setTab(item)}
            />
          ))}
        </View>

        {tab === 'mine' ? (
          <>
            {redemptions.length === 0 && (
              <Text style={styles.empty}>{words.noRedemptions}</Text>
            )}
            {redemptions.map(item => {
              const promo = allPromotions.find(p => p.id === item.promoId);
              if (!promo) {
                return null;
              }
              const status = item.used
                ? 'used'
                : today > promo.end
                ? 'expired'
                : 'available';
              return (
                <Pressable
                  key={item.reference}
                  accessibilityRole="button"
                  onPress={() => show(promo.id)}
                >
                  <Card
                    style={[
                      styles.stack,
                      status !== 'available' && styles.faded,
                    ]}
                  >
                    <View style={styles.spread}>
                      <Text style={[styles.value, styles.flex]}>
                        {promo.copy[language].title}
                      </Text>
                      <Text
                        style={[
                          styles.pill,
                          status === 'available' && styles.pillGood,
                          status === 'expired' && styles.pillBad,
                        ]}
                      >
                        {words.statuses[status]}
                      </Text>
                    </View>
                    <Text style={styles.mono}>{item.reference}</Text>
                    <Text style={styles.caption}>
                      {words.redeemedOn} {formatDate(item.dateKey)} ·{' '}
                      {words.expires} {formatDate(promo.end)}
                    </Text>
                  </Card>
                </Pressable>
              );
            })}
          </>
        ) : failed ? (
          <Card style={styles.stack}>
            <Text style={styles.value}>{words.loadFailed}</Text>
            <Button label={text.gallery.retry} onPress={load} />
          </Card>
        ) : offers === null ? (
          <View accessibilityLabel={words.loading} style={styles.stack}>
            {[0, 1, 2].map(n => (
              <Card key={n} style={styles.skeleton}>
                <View />
              </Card>
            ))}
          </View>
        ) : active.length === 0 ? (
          <View style={styles.stack}>
            <Text style={styles.empty}>{words.none}</Text>
            <Text style={[styles.caption, styles.center]}>
              {words.noneHint}
            </Text>
          </View>
        ) : (
          <>
            {featured && (
              <Card style={[styles.media, styles.goldCard]}>
                <View style={styles.banner}>
                  <Image source={featured.image} style={styles.backdropImage} />
                  <View style={styles.overlay}>
                    <Text style={styles.big}>{discountLabel(featured)}</Text>
                    <Text style={styles.bannerTitle}>
                      {featured.copy[language].title}
                    </Text>
                    <Text style={styles.value}>
                      {featured.copy[language].short}
                    </Text>
                    <Text style={styles.mono}>
                      {words.expires} {formatDate(featured.end)}
                    </Text>
                    <Button
                      label={words.explore}
                      onPress={() => show(featured.id)}
                    />
                  </View>
                </View>
              </Card>
            )}

            <Text style={styles.heading}>{words.available}</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.bleed}
              contentContainerStyle={styles.categories}
            >
              {[null, ...PROMO_CATEGORIES].map(item => (
                <Chip
                  key={item ?? 'all'}
                  label={words.categories[item ?? 'all']}
                  active={category === item}
                  onPress={() => setCategory(item)}
                />
              ))}
            </ScrollView>
            {shown.length === 0 && (
              <Text style={styles.empty}>{words.noMatch}</Text>
            )}
            {shown.map(promo => {
              const status = checkPromotion(promo, context);
              return (
                <Card key={promo.id} style={styles.media}>
                  <Image source={promo.image} style={styles.cardImage} />
                  <View style={styles.body}>
                    <View style={styles.spread}>
                      <Text style={[styles.heading, styles.flex]}>
                        {promo.copy[language].title}
                      </Text>
                      <Text style={styles.price}>{discountLabel(promo)}</Text>
                    </View>
                    <View style={styles.spread}>
                      <Text style={styles.kind}>{words.kinds[promo.kind]}</Text>
                      <Text
                        style={[
                          styles.pill,
                          status === 'ok' ? styles.pillGood : styles.pillBad,
                        ]}
                      >
                        {words.states[status]}
                      </Text>
                    </View>
                    <Text style={styles.muted}>
                      {promo.copy[language].short}
                    </Text>
                    <Text style={styles.caption}>{services(promo)}</Text>
                    <Text style={styles.mono}>
                      {formatDate(promo.start)} – {formatDate(promo.end)}
                    </Text>
                    <Text style={styles.caption}>
                      {words.audiences[promo.audience]}
                    </Text>
                    <Button
                      label={words.details}
                      variant="outline"
                      onPress={() => show(promo.id)}
                    />
                  </View>
                </Card>
              );
            })}
          </>
        )}
      </ScrollView>

      <Modal
        visible={open !== undefined && booking === null}
        animationType="slide"
        onRequestClose={() => setOpenId(null)}
      >
        {open && openStatus && (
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
            <RoundButton
              icon="back"
              label="Close offer"
              onPress={() => setOpenId(null)}
            />
            <Image source={open.image} style={styles.detailImage} />
            <Text style={styles.big}>{discountLabel(open)}</Text>
            <Text style={styles.title}>{open.copy[language].title}</Text>
            {openStatus !== 'ok' && (
              <Text style={[styles.pill, styles.pillBad, styles.start]}>
                {words.states[openStatus]}
              </Text>
            )}
            <Text style={styles.muted}>{open.copy[language].description}</Text>

            {open.code && openStatus !== 'expired' ? (
              <Card style={[styles.stack, styles.goldCard]}>
                <Text style={styles.caption}>{words.couponCode}</Text>
                <View style={styles.spread}>
                  <Text style={styles.code} selectable>
                    {open.code}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      Clipboard.setString(open.code!);
                      setCopied(true);
                    }}
                    style={styles.copy}
                  >
                    <Text style={styles.link}>
                      {copied ? words.copied : words.copyCode}
                    </Text>
                  </Pressable>
                </View>
                <Text style={styles.caption}>{words.codeHint}</Text>
              </Card>
            ) : (
              !open.code && (
                <Text style={styles.caption}>{words.automatic}</Text>
              )
            )}

            <Card style={styles.stack}>
              {detail(words.eligibleServices, services(open))}
              {open.minSpend !== undefined &&
                detail(words.minSpend, formatXAF(open.minSpend))}
              {detail(words.starts, formatDate(open.start))}
              {detail(words.ends, formatDate(open.end))}
              {detail(
                words.usage,
                open.oncePerCustomer ? words.once : words.unlimited,
              )}
              {detail(words.eligibility, words.audiences[open.audience])}
            </Card>
            <Card style={styles.stack}>
              <Text style={styles.value}>{words.terms}</Text>
              {open.copy[language].terms.map(term => (
                <Text key={term} style={styles.caption}>
                  • {term}
                </Text>
              ))}
            </Card>
            <Button
              label={words.bookNow}
              disabled={openStatus !== 'ok'}
              onPress={() => setBooking(open)}
            />
          </ScrollView>
        )}
      </Modal>

      <ServiceChooser
        visible={booking !== null}
        hint={words.chooseHint}
        only={booking?.haircutIds}
        onClose={() => setBooking(null)}
        onChoose={haircutId => {
          const promoId = booking!.id;
          setBooking(null);
          setOpenId(null);
          onBook(haircutId, promoId);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  backdropImage: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  screen: { flex: 1, backgroundColor: colors.surface },
  content: {
    gap: spacing.sm + 4,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.xl,
  },
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  start: { alignSelf: 'flex-start' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  spread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  stack: { gap: spacing.sm },
  faded: { opacity: 0.6 },
  chips: { flexDirection: 'row', gap: spacing.sm },
  bleed: { marginHorizontal: -spacing.pageMargin },
  categories: { gap: spacing.sm, paddingHorizontal: spacing.pageMargin },
  bell: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceCard,
  },
  dot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  title: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 22,
    lineHeight: 28,
  },
  heading: {
    color: colors.onSurface,
    fontFamily: fonts.headline,
    fontSize: 18,
    lineHeight: 26,
  },
  value: { color: colors.onSurface, fontFamily: fonts.label, fontSize: 14 },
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
  },
  empty: {
    paddingTop: spacing.lg,
    color: colors.onSurface,
    fontFamily: fonts.headline,
    fontSize: 16,
    textAlign: 'center',
  },
  big: { color: colors.primary, fontFamily: fonts.displayBold, fontSize: 32 },
  price: { color: colors.primary, fontFamily: fonts.displayBold, fontSize: 18 },
  link: { color: colors.primary, fontFamily: fonts.label, fontSize: 12 },
  code: {
    color: colors.onSurface,
    fontFamily: fonts.mono,
    fontSize: 22,
    letterSpacing: 2,
  },
  copy: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  kind: {
    color: colors.primary,
    fontFamily: fonts.body,
    fontSize: 12,
    textTransform: 'uppercase',
  },
  pill: {
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outline,
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  pillGood: { borderColor: colors.success, color: colors.success },
  pillBad: { borderColor: colors.error, color: colors.error },
  media: { padding: 0, overflow: 'hidden' },
  goldCard: { borderColor: colors.primary },
  banner: { minHeight: 280, justifyContent: 'flex-end' },
  overlay: {
    gap: spacing.xs,
    padding: spacing.md,
    paddingTop: spacing.lg,
    backgroundColor: 'rgba(17, 17, 17, 0.72)',
  },
  bannerTitle: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 22,
    textTransform: 'uppercase',
  },
  cardImage: { width: '100%', height: 140 },
  detailImage: { width: '100%', height: 220, borderRadius: radius.md },
  body: { gap: spacing.sm, padding: spacing.md },
  skeleton: { height: 160, opacity: 0.5 },
});
