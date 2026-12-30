import { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBookingLanguage } from '../booking/LanguageContext';
import { fromDateKey } from '../booking/slots';
import { BookingHeader } from '../components/booking/BookingHeader';
import { QrPassModal } from '../components/booking/QrPassModal';
import { Card } from '../components/Card';
import { Icon, type IconName } from '../components/Icon';
import { rewards, TIERS, type Reward } from '../data/loyalty';
import { canRedeem, useLoyalty } from '../LoyaltyContext';
import { colors, fonts, radius, spacing } from '../theme';

const EARN: { id: 'visit' | 'regular' | 'refer' | 'promo'; icon: IconName }[] =
  [
    { id: 'visit', icon: 'scissors' },
    { id: 'regular', icon: 'calendar' },
    { id: 'refer', icon: 'users' },
    { id: 'promo', icon: 'megaphone' },
  ];

const points = (n: number) => n.toLocaleString('en-US');

type Props = { onBack: () => void; onInvite?: () => void };

export function LoyaltyScreen({ onBack, onInvite }: Props) {
  const insets = useSafeAreaInsets();
  const { text } = useBookingLanguage();
  const { balance, tierPoints, activity, vouchers, redeem } = useLoyalty();
  const [tiersShown, setTiersShown] = useState(false);
  const [allShown, setAllShown] = useState(false);
  const [code, setCode] = useState<string | null>(null);

  const words = text.loyalty;
  const nextIndex = TIERS.findIndex(tier => tier.from > tierPoints);
  const next = nextIndex === -1 ? null : TIERS[nextIndex];
  const tier = TIERS[(nextIndex === -1 ? TIERS.length : nextIndex) - 1];
  const percent = next ? Math.floor((tierPoints / next.from) * 100) : 100;
  const ready = rewards.filter(item => canRedeem(item, balance)).length;

  const formatDate = (key: string) => {
    const date = fromDateKey(key);
    return `${date.getDate()} ${
      text.months[date.getMonth()]
    } ${date.getFullYear()}`;
  };

  const confirmRedeem = (reward: Reward) =>
    Alert.alert(
      words.rewards[reward.id].title,
      words.confirm(points(reward.cost)),
      [
        { text: text.gallery.cancel, style: 'cancel' },
        { text: words.redeem, onPress: () => redeem(reward) },
      ],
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
          title={words.title}
          subtitle={words.subtitle}
          onBack={onBack}
        />

        <Card style={[styles.stack, styles.goldCard]}>
          <View style={styles.spread}>
            <View>
              <Text style={styles.overline}>{words.balance}</Text>
              <Text style={styles.balance}>
                {points(balance)}
                <Text style={styles.heading}> {words.points}</Text>
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => setTiersShown(true)}
              style={styles.badge}
            >
              <Icon name="award" size={16} color={colors.primary} />
              <Text style={styles.value}>{words.member(tier.id)}</Text>
            </Pressable>
          </View>
          <View style={styles.spread}>
            <Text style={styles.value}>
              {next
                ? `${words.nextTier}: ${words.member(next.id)}`
                : words.topTier}
            </Text>
            <Text style={styles.goldMono}>{percent}%</Text>
          </View>
          <View
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: 100, now: percent }}
            style={styles.track}
          >
            <View style={[styles.fill, { width: `${percent}%` }]} />
          </View>
          <View style={styles.spread}>
            <Text style={[styles.mono, styles.flex]}>
              {next ? words.toGo(points(next.from - tierPoints), next.id) : ''}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setTiersShown(true)}
              hitSlop={12}
            >
              <Text style={styles.link}>{words.tierDetails}</Text>
            </Pressable>
          </View>
        </Card>

        {vouchers.length > 0 && (
          <>
            <Text style={styles.heading}>{words.myRewards}</Text>
            {vouchers.map(voucher => (
              <Card key={voucher.code} style={[styles.spread, styles.goldCard]}>
                <View style={styles.flex}>
                  <Text style={styles.value}>
                    {words.rewards[voucher.rewardId].title}
                  </Text>
                  <Text style={styles.goldMono}>{voucher.code}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setCode(voucher.code)}
                  style={styles.outline}
                >
                  <Text style={styles.link}>{words.showCode}</Text>
                </Pressable>
              </Card>
            ))}
            <Text style={styles.caption}>{words.localNote}</Text>
          </>
        )}

        <View style={styles.spread}>
          <Text style={[styles.heading, styles.flex]}>{words.unlock}</Text>
          <Text style={styles.count}>{words.ready(ready)}</Text>
        </View>
        {ready === 0 && <Text style={styles.caption}>{words.noneReady}</Text>}
        {rewards.map(reward => {
          const eligible = canRedeem(reward, balance);
          const info = words.rewards[reward.id];
          return (
            <Card
              key={reward.id}
              style={[styles.stack, eligible && styles.goldCard]}
            >
              <View style={styles.row}>
                <Image source={reward.image} style={styles.thumb} />
                <View style={styles.flex}>
                  <View style={styles.spread}>
                    <Text style={[styles.value, styles.flex]}>
                      {info.title}
                    </Text>
                    <Text style={styles.goldMono}>
                      {points(reward.cost)} pts
                    </Text>
                  </View>
                  <Text style={styles.caption}>{info.body}</Text>
                </View>
              </View>
              <View style={[styles.spread, styles.ruled]}>
                {eligible ? (
                  <Text style={styles.eligible}>{words.eligible}</Text>
                ) : (
                  <Text style={styles.mono}>
                    {reward.unavailable
                      ? `${points(reward.cost)} pts`
                      : words.needed(points(reward.cost - balance))}
                  </Text>
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${words.redeem} ${info.title}`}
                  accessibilityState={{ disabled: !eligible }}
                  disabled={!eligible}
                  onPress={() => confirmRedeem(reward)}
                  style={[styles.outline, eligible && styles.solid]}
                >
                  <Text
                    style={eligible ? styles.solidText : styles.disabledText}
                  >
                    {reward.unavailable
                      ? words.unavailable
                      : eligible
                      ? words.redeem
                      : `${points(reward.cost)} pts`}
                  </Text>
                </Pressable>
              </View>
            </Card>
          );
        })}

        <View>
          <Text style={styles.heading}>{words.earnTitle}</Text>
          <Text style={styles.caption}>{words.earnNote}</Text>
        </View>
        <View style={styles.grid}>
          {EARN.map(item => (
            <Pressable
              key={item.id}
              // Only referring has somewhere to go.
              accessibilityRole={item.id === 'refer' ? 'button' : undefined}
              disabled={item.id !== 'refer'}
              onPress={onInvite}
              style={styles.earnCell}
            >
              <Card style={styles.earn}>
                <View style={styles.spread}>
                  <Icon name={item.icon} size={18} color={colors.primary} />
                  <Text style={styles.goldMono}>
                    {words.earn[item.id].value}
                  </Text>
                </View>
                <Text style={styles.value}>{words.earn[item.id].title}</Text>
                <Text style={styles.caption}>{words.earn[item.id].body}</Text>
              </Card>
            </Pressable>
          ))}
        </View>

        <View style={styles.spread}>
          <Text style={styles.heading}>{words.activity}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setAllShown(!allShown)}
            hitSlop={12}
          >
            <Text style={styles.link}>
              {allShown ? words.showLess : text.viewAll}
            </Text>
          </Pressable>
        </View>
        <Card style={styles.list}>
          {(allShown ? activity : activity.slice(0, 3)).map((item, index) => {
            const earned = item.points > 0;
            return (
              <View
                key={item.id}
                style={[styles.row, styles.entry, index > 0 && styles.ruled]}
              >
                <Icon
                  name={earned ? 'plus' : 'gift'}
                  size={18}
                  color={earned ? colors.success : colors.onSurfaceMuted}
                />
                <View style={styles.flex}>
                  <Text style={styles.value}>{words.kinds[item.kind]}</Text>
                  <Text style={styles.mono}>{formatDate(item.dateKey)}</Text>
                </View>
                <Text style={[styles.mono, earned && styles.success]}>
                  {earned ? '+' : '−'}
                  {points(Math.abs(item.points))} {words.points}
                </Text>
              </View>
            );
          })}
        </Card>
      </ScrollView>

      <Modal
        visible={tiersShown}
        transparent
        animationType="fade"
        onRequestClose={() => setTiersShown(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setTiersShown(false)}>
          <View style={styles.sheet}>
            <Text style={styles.heading}>{words.tierDetails}</Text>
            {TIERS.map(item => (
              <View key={item.id} style={styles.spread}>
                <Text
                  style={[styles.value, item.id === tier.id && styles.gold]}
                >
                  {words.member(item.id)}
                </Text>
                <Text style={styles.mono}>
                  {points(item.from)}+ {words.points}
                </Text>
              </View>
            ))}
          </View>
        </Pressable>
      </Modal>

      <QrPassModal reference={code} onClose={() => setCode(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: {
    gap: spacing.sm + 4,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.xl,
  },
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  spread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  stack: { gap: spacing.sm },
  goldCard: { borderColor: colors.primary },
  ruled: { borderTopWidth: 1, borderTopColor: colors.outlineSubtle },
  overline: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    textTransform: 'uppercase',
  },
  balance: {
    color: colors.primary,
    fontFamily: fonts.displayBold,
    fontSize: 32,
    lineHeight: 44,
  },
  heading: {
    color: colors.onSurface,
    fontFamily: fonts.headline,
    fontSize: 18,
    lineHeight: 26,
  },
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
  goldMono: { color: colors.primary, fontFamily: fonts.mono, fontSize: 12 },
  link: { color: colors.primary, fontFamily: fonts.body, fontSize: 12 },
  gold: { color: colors.primary },
  success: { color: colors.success },
  badge: {
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  track: {
    height: 8,
    overflow: 'hidden',
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  fill: { height: '100%', backgroundColor: colors.primary },
  count: {
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    color: colors.onSurfaceMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  thumb: { width: 64, height: 64, borderRadius: radius.default },
  eligible: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.success,
    color: colors.success,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  outline: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
  },
  solid: {
    marginTop: spacing.sm,
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  solidText: { color: colors.onPrimary, fontFamily: fonts.label, fontSize: 14 },
  disabledText: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.sm,
  },
  earnCell: { width: '48.5%' },
  earn: { flex: 1, gap: spacing.xs, padding: spacing.sm },
  list: { paddingVertical: 0 },
  entry: { paddingVertical: spacing.sm },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.pageMargin,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  sheet: {
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceCard,
  },
});
