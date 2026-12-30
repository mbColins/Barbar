import Clipboard from '@react-native-clipboard/clipboard';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBookingLanguage } from '../booking/LanguageContext';
import { fromDateKey } from '../booking/slots';
import { BookingHeader } from '../components/booking/BookingHeader';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Icon, type IconName } from '../components/Icon';
import {
  loadInviteLink,
  loadReferrals,
  REFERRAL_POINTS,
  type InvitationStatus,
  type Referrals,
} from '../data/referrals';
import { colors, fonts, radius, spacing } from '../theme';

const STEPS: IconName[] = ['share', 'userPlus', 'award'];
const GOOD: InvitationStatus[] = ['credited', 'successful'];

export function InviteScreen({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const { text } = useBookingLanguage();
  const words = text.invite;

  const [referrals, setReferrals] = useState<Referrals | null>(null);
  const [failed, setFailed] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [linkFailed, setLinkFailed] = useState(false);
  const [copied, setCopied] = useState<'code' | 'link' | null>(null);

  const loadLink = useCallback(async (code: string) => {
    setLinkFailed(false);
    try {
      setLink(await loadInviteLink(code));
    } catch {
      setLinkFailed(true);
    }
  }, []);
  const load = useCallback(async () => {
    setFailed(false);
    try {
      const loaded = await loadReferrals();
      setReferrals(loaded);
      await loadLink(loaded.code);
    } catch {
      setFailed(true);
    }
  }, [loadLink]);
  useEffect(() => {
    load();
  }, [load]);

  const message = link ? words.message(link) : null;

  const copy = (what: 'code' | 'link', value: string) => {
    Clipboard.setString(value);
    setCopied(what);
  };
  const open = async (url: string, app: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(words.cannotOpen(app), words.useMore);
    }
  };
  const share = () => message && Share.share({ message });

  const quick: {
    label: string;
    icon: IconName;
    color: string;
    onPress: () => void;
  }[] = [
    {
      label: 'WhatsApp',
      icon: 'message',
      color: colors.success,
      onPress: () =>
        open(
          `whatsapp://send?text=${encodeURIComponent(message!)}`,
          'WhatsApp',
        ),
    },
    {
      label: 'SMS',
      icon: 'message',
      color: colors.primary,
      onPress: () => open(`sms:?body=${encodeURIComponent(message!)}`, 'SMS'),
    },
    {
      label: copied === 'link' ? words.copied : words.copyLink,
      icon: 'link',
      color: colors.primary,
      onPress: () => copy('link', link!),
    },
    {
      label: words.more,
      icon: 'share',
      color: colors.onSurface,
      onPress: share,
    },
  ];

  const formatDate = (key: string) => {
    const date = fromDateKey(key);
    return `${date.getDate()} ${
      text.months[date.getMonth()]
    } ${date.getFullYear()}`;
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
          title={words.title}
          subtitle={words.subtitle}
          onBack={onBack}
        />

        {failed && (
          <Card style={styles.stack}>
            <Text style={styles.value}>{words.loadFailed}</Text>
            <Button label={text.gallery.retry} onPress={load} />
          </Card>
        )}

        {referrals && (
          <>
            {referrals.justCredited !== undefined && (
              <Card style={[styles.row, styles.successCard]}>
                <Icon name="checkCircle" size={24} color={colors.success} />
                <Text style={[styles.value, styles.flex]}>
                  {words.justCredited(referrals.justCredited, REFERRAL_POINTS)}
                </Text>
              </Card>
            )}

            <Card style={[styles.media, styles.goldCard]}>
              <View>
                <Image
                  source={require('../assets/explore/hero.png')}
                  style={styles.backdropImage}
                />
                <View style={styles.hero}>
                  <Text style={styles.overline}>{words.heroOverline}</Text>
                  <Text style={styles.heroTitle}>
                    {words.heroTitle(REFERRAL_POINTS)}
                  </Text>
                  <Text style={styles.body}>{words.heroBody}</Text>
                </View>
              </View>
            </Card>

            <Card style={[styles.stack, styles.goldCard]}>
              <Text style={styles.overline}>{words.yourCode}</Text>
              <View style={styles.codeBox}>
                <Text style={styles.code} selectable>
                  {referrals.code}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => copy('code', referrals.code)}
                  style={styles.copy}
                >
                  <Icon name="copy" size={14} color={colors.primary} />
                  <Text style={styles.value}>
                    {copied === 'code' ? words.copied : words.copyCode}
                  </Text>
                </Pressable>
              </View>
              <Button
                label={words.share}
                icon={<Icon name="share" size={18} color={colors.onPrimary} />}
                disabled={!message}
                onPress={share}
              />
            </Card>

            <Text style={styles.heading}>{words.quickShare}</Text>
            {linkFailed && (
              <Card style={[styles.stack, styles.errorCard]}>
                <Text style={styles.value}>{words.linkFailed}</Text>
                <Text style={styles.caption}>{words.linkFailedHint}</Text>
                <Button
                  label={text.gallery.retry}
                  variant="outline"
                  onPress={() => loadLink(referrals.code)}
                />
              </Card>
            )}
            <View style={styles.grid}>
              {quick.map(item => (
                <Pressable
                  key={item.icon + item.color}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: !message }}
                  disabled={!message}
                  onPress={item.onPress}
                  style={[styles.quick, !message && styles.faded]}
                >
                  <Icon name={item.icon} size={18} color={item.color} />
                  <Text style={styles.value}>{item.label}</Text>
                </Pressable>
              ))}
            </View>
            {message && (
              <Card style={styles.stack}>
                <Text style={styles.caption}>{words.preview}</Text>
                <Text style={styles.body}>{message}</Text>
              </Card>
            )}

            <Text style={styles.heading}>{words.how}</Text>
            <Card style={styles.stack}>
              {words.steps.map((step, index) => (
                <View key={step.title} style={styles.step}>
                  <View style={styles.stepIcon}>
                    <Icon
                      name={STEPS[index]}
                      size={16}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.flex}>
                    <Text style={styles.value}>{step.title}</Text>
                    <Text style={styles.caption}>{step.body}</Text>
                  </View>
                </View>
              ))}
              <Text style={[styles.caption, styles.ruled]}>
                {words.conditions}
              </Text>
            </Card>

            <Text style={styles.heading}>{words.summary}</Text>
            <View style={styles.grid}>
              <Stat label={words.invited} value={String(referrals.invited)} />
              <Stat label={words.joined} value={String(referrals.joined)} />
              <Stat
                label={words.successful}
                value={String(referrals.successful)}
              />
              <Stat
                label={words.earned}
                value={`${referrals.pointsEarned} pts`}
                gold
              />
            </View>

            <View style={styles.spread}>
              <Text style={styles.heading}>{words.invitations}</Text>
              {referrals.invitations.length > 0 && (
                <Text style={styles.count}>
                  {words.count(referrals.invitations.length)}
                </Text>
              )}
            </View>
            {referrals.invitations.length === 0 && (
              <Card style={styles.stack}>
                <Text style={styles.value}>{words.none}</Text>
                <Text style={styles.caption}>{words.noneHint}</Text>
              </Card>
            )}
            {referrals.invitations.map(item => (
              <Card key={item.name + item.dateKey} style={styles.spread}>
                <View>
                  <Text style={styles.value}>{item.name}</Text>
                  <Text style={styles.mono}>{formatDate(item.dateKey)}</Text>
                </View>
                <View style={styles.end}>
                  <Text
                    style={[
                      styles.pill,
                      GOOD.includes(item.status) && styles.pillGood,
                      item.status === 'pending' && styles.pillGold,
                      item.status === 'expired' && styles.pillBad,
                    ]}
                  >
                    {words.statuses[item.status]}
                  </Text>
                  <Text style={styles.mono}>{words.outcomes[item.status]}</Text>
                </View>
              </Card>
            ))}
          </>
        )}
      </ScrollView>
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
    <Card style={[styles.stat, gold && styles.goldCard]}>
      <Text style={styles.caption}>{label}</Text>
      <Text style={[styles.statValue, gold && styles.gold]}>{value}</Text>
    </Card>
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
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  spread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  end: { alignItems: 'flex-end', gap: spacing.xs },
  stack: { gap: spacing.sm },
  faded: { opacity: 0.5 },
  media: { padding: 0, overflow: 'hidden' },
  goldCard: { borderColor: colors.primary },
  successCard: { borderColor: colors.success },
  errorCard: { borderColor: colors.error },
  ruled: {
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.outlineSubtle,
  },
  hero: {
    gap: spacing.xs,
    padding: spacing.md,
    paddingTop: spacing.section,
    backgroundColor: 'rgba(17, 17, 17, 0.75)',
  },
  heroTitle: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 22,
    lineHeight: 28,
  },
  overline: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    textTransform: 'uppercase',
  },
  heading: {
    color: colors.onSurface,
    fontFamily: fonts.headline,
    fontSize: 18,
    lineHeight: 26,
  },
  value: { color: colors.onSurface, fontFamily: fonts.label, fontSize: 14 },
  body: {
    color: colors.onSurface,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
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
  gold: { color: colors.primary },
  codeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    padding: spacing.sm,
    paddingLeft: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  code: {
    color: colors.primary,
    fontFamily: fonts.mono,
    fontSize: 20,
    letterSpacing: 1,
  },
  copy: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.sm,
  },
  quick: {
    width: '48.5%',
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceCard,
  },
  step: { flexDirection: 'row', gap: spacing.sm },
  stepIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  stat: { width: '48.5%', gap: spacing.xs, padding: spacing.sm },
  statValue: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 24,
  },
  count: {
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    color: colors.onSurfaceMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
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
  pillGold: { borderColor: colors.primary, color: colors.primary },
  pillBad: { borderColor: colors.error, color: colors.error },
});
