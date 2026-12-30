import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBookingLanguage } from '../booking/LanguageContext';
import { LanguageToggle } from '../components/booking/LanguageToggle';
import { Icon } from '../components/Icon';
import { RoundButton } from '../components/RoundButton';
import type { Category, Notice } from '../data/notifications';
import { useNotifications } from '../NotificationsContext';
import { colors, fonts, radius, spacing } from '../theme';

const FILTERS = ['all', 'appointments', 'queue', 'account', 'news'] as const;
const DAYS = ['today', 'yesterday', 'earlier'] as const;

type Props = {
  onBack: () => void;
  onOpenAppointment: (reference: string) => void;
};

export function NotificationsScreen({ onBack, onOpenAppointment }: Props) {
  const insets = useSafeAreaInsets();
  const { language, text } = useBookingLanguage();
  const { notices, unread, markRead, clearAll } = useNotifications();
  const [filter, setFilter] = useState<'all' | Category>('all');

  const shown = notices.filter(
    item => filter === 'all' || item.category === filter,
  );

  const open = (item: Notice) => {
    markRead(item.id);
    if (item.reference) {
      onOpenAppointment(item.reference);
    }
  };

  const menu = () =>
    Alert.alert(text.notifications, undefined, [
      { text: text.close, style: 'cancel' },
      { text: text.markAllRead, onPress: () => markRead() },
      { text: text.clearAll, style: 'destructive', onPress: clearAll },
    ]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.md },
      ]}
    >
      <View style={styles.header}>
        <RoundButton icon="back" label="Go back" onPress={onBack} />
        <View style={styles.flex}>
          <Text style={styles.title} accessibilityRole="header">
            {text.notifications}
          </Text>
          {unread > 0 && (
            <Text style={styles.unreadPill}>● {text.unread(unread)}</Text>
          )}
          <Text style={styles.caption}>{text.stayUpdated}</Text>
        </View>
        <LanguageToggle />
        <RoundButton icon="more" label={text.options} onPress={menu} />
      </View>
      <Text style={styles.demo}>{text.demoNotices}</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.bleed}
        contentContainerStyle={styles.chips}
      >
        {FILTERS.map(item => {
          const active = item === filter;
          const count = notices.filter(
            notice =>
              notice.unread && (item === 'all' || notice.category === item),
          ).length;
          return (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setFilter(item)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.onGold]}>
                {text.noticeFilters[item]}
                {count > 0 ? ` ${count}` : ''}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {shown.length === 0 && <Text style={styles.empty}>{text.noNotices}</Text>}

      {DAYS.map(day => {
        const items = shown.filter(item => item.day === day);
        if (items.length === 0) {
          return null;
        }
        return (
          <View key={day} style={styles.group}>
            <Text style={styles.day}>{text[day].toUpperCase()}</Text>
            {items.map(item => {
              const content = item[language];
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${content.title}. ${content.body}`}
                  onPress={() => open(item)}
                  style={[styles.card, item.unread && styles.cardUnread]}
                >
                  <View style={styles.iconCircle}>
                    <Icon
                      name={item.icon}
                      color={
                        item.category === 'queue'
                          ? colors.success
                          : item.category === 'account'
                          ? colors.onSurfaceMuted
                          : colors.primary
                      }
                    />
                  </View>
                  <View style={styles.flex}>
                    <View style={styles.spread}>
                      <Text style={[styles.cardTitle, styles.flex]}>
                        {content.title}
                      </Text>
                      {item.unread && <View style={styles.dot} />}
                    </View>
                    <Text style={styles.body}>{content.body}</Text>
                    <View style={styles.spread}>
                      <Text style={styles.mono}>{content.time}</Text>
                      {item.reference !== undefined && (
                        <Text style={styles.goldMono}>{item.reference}</Text>
                      )}
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        );
      })}

      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <Icon name="tune" color={colors.primary} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.cardTitle}>{text.preferences}</Text>
          <Text style={styles.caption}>{text.preferencesHint}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => Alert.alert(text.preferences, text.preferencesSoon)}
          style={styles.configure}
        >
          <Text style={styles.goldText}>{text.configure}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  flex: { flex: 1 },
  content: {
    gap: spacing.md,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.xl,
  },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  title: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 22,
  },
  unreadPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.primary,
    color: colors.primary,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  caption: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
  },
  demo: { color: colors.primaryLight, fontFamily: fonts.body, fontSize: 12 },
  bleed: { marginHorizontal: -spacing.pageMargin },
  chips: { gap: spacing.sm, paddingHorizontal: spacing.pageMargin },
  chip: {
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  chipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  chipText: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.label,
    fontSize: 12,
  },
  onGold: { color: colors.onPrimary },
  empty: {
    paddingVertical: spacing.xl,
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 14,
    textAlign: 'center',
  },
  group: { gap: spacing.sm },
  day: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    letterSpacing: 0.5,
  },
  card: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  cardUnread: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceCard,
  },
  iconCircle: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  spread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardTitle: {
    color: colors.onSurface,
    fontFamily: fonts.label,
    fontSize: 14,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  body: {
    marginVertical: spacing.xs,
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
  mono: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  goldMono: { color: colors.primary, fontFamily: fonts.mono, fontSize: 12 },
  goldText: { color: colors.primary, fontFamily: fonts.body, fontSize: 12 },
  configure: {
    alignSelf: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
});
