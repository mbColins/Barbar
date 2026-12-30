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
import { useBooking, type Booking } from '../booking/BookingContext';
import { useBookingLanguage } from '../booking/LanguageContext';
import { fromDateKey, toDateKey } from '../booking/slots';
import { BookingHeader } from '../components/booking/BookingHeader';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Icon, type IconName } from '../components/Icon';
import { ReviewForm } from '../components/ReviewForm';
import { Stars } from '../components/Stars';
import { haircuts } from '../data/haircuts';
import { shop } from '../data/home';
import { useReviews } from '../ReviewsContext';
import { colors, fonts, radius, spacing } from '../theme';

// How long after a visit it can still be reviewed.
const REVIEW_DAYS = 30;

const cutOf = (booking: Booking) =>
  haircuts.find(item => item.id === booking.haircutId) ?? haircuts[0];

export function ReviewsScreen({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const { text } = useBookingLanguage();
  const { bookings } = useBooking();
  const { reviews, saveReview, deleteReview } = useReviews();
  const [writing, setWriting] = useState<string | null>(null);
  const [replyShown, setReplyShown] = useState<string | null>(null);

  const completed = bookings
    .filter(item => item.status === 'completed')
    .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  const since = new Date();
  since.setDate(since.getDate() - REVIEW_DAYS);
  const reviewOf = (reference: string) =>
    reviews.find(item => item.reference === reference);
  const pending = completed.filter(
    item => item.dateKey >= toDateKey(since) && !reviewOf(item.reference),
  );
  // Newest visit first, keeping each review with its appointment.
  const submitted = completed.flatMap(booking => {
    const review = reviewOf(booking.reference);
    return review ? [{ booking, review }] : [];
  });
  const average =
    submitted.reduce((sum, item) => sum + item.review.rating, 0) /
    (submitted.length || 1);

  const formatDate = (key: string) => {
    const date = fromDateKey(key);
    return `${date.getDate()} ${
      text.months[date.getMonth()]
    } ${date.getFullYear()}`;
  };

  const remove = (reference: string) =>
    Alert.alert(text.reviews.deleteTitle, undefined, [
      { text: text.keep, style: 'cancel' },
      {
        text: text.delete,
        style: 'destructive',
        onPress: () => deleteReview(reference),
      },
    ]);

  const action = (icon: IconName, label: string, onPress: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={styles.action}
    >
      <Icon name={icon} size={14} />
    </Pressable>
  );

  const target = completed.find(item => item.reference === writing);

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.md },
        ]}
      >
        <BookingHeader
          title={text.reviews.title}
          subtitle={text.reviews.subtitle}
          onBack={onBack}
        />

        <View style={styles.spread}>
          <Text style={styles.heading}>{text.reviews.pending}</Text>
          {pending.length > 0 && (
            <Text style={styles.awaiting}>
              {text.reviews.awaiting(pending.length)}
            </Text>
          )}
        </View>
        {pending.length === 0 && (
          <Card style={styles.stack}>
            <Text style={styles.value}>{text.reviews.noPending}</Text>
            <Text style={styles.caption}>{text.reviews.noPendingHint}</Text>
          </Card>
        )}
        {pending.map(booking => {
          const cut = cutOf(booking);
          return (
            <Card key={booking.reference} style={[styles.stack, styles.gold]}>
              <View style={styles.row}>
                <Image source={cut.cover ?? cut.image} style={styles.thumb} />
                <View style={styles.flex}>
                  <Text style={styles.heading}>{cut.name}</Text>
                  <Text style={styles.mono}>
                    {formatDate(booking.dateKey)} • {shop.name}
                  </Text>
                </View>
              </View>
              <Button
                label={text.reviews.rate}
                onPress={() => setWriting(booking.reference)}
              />
            </Card>
          );
        })}

        <View style={styles.spread}>
          <Text style={styles.heading}>{text.reviews.submitted}</Text>
          {submitted.length > 0 && (
            <View style={styles.summary}>
              <Text style={styles.mono}>
                {text.reviews.count(submitted.length)} •
              </Text>
              <Text style={styles.goldMono}>{average.toFixed(1)}</Text>
              <Icon name="star" size={12} color={colors.primary} filled />
            </View>
          )}
        </View>
        {submitted.length === 0 && (
          <Card style={styles.stack}>
            <Text style={styles.value}>{text.reviews.none}</Text>
            <Text style={styles.caption}>{text.reviews.noneHint}</Text>
          </Card>
        )}
        {submitted.map(({ booking, review }) => {
          const cut = cutOf(booking);
          const published = review.status === 'published';
          return (
            <Card key={review.reference} style={styles.stack}>
              <View style={styles.row}>
                <Image source={cut.cover ?? cut.image} style={styles.avatar} />
                <View style={styles.flex}>
                  <Text style={styles.value} numberOfLines={1}>
                    {cut.name}
                  </Text>
                  <Text style={styles.mono}>{formatDate(booking.dateKey)}</Text>
                </View>
                <Text style={[styles.status, published && styles.published]}>
                  {published ? text.reviews.published : text.reviews.saved}
                </Text>
                {action('edit', `${text.reviews.editTitle}: ${cut.name}`, () =>
                  setWriting(review.reference),
                )}
                {action('trash', `${text.delete}: ${cut.name}`, () =>
                  remove(review.reference),
                )}
              </View>
              <View style={styles.spread}>
                <Stars value={review.rating} label={text.reviews.stars} />
                <Text style={styles.mono}>{formatDate(review.dateKey)}</Text>
              </View>
              {review.comment !== '' && (
                <Text style={styles.body}>{review.comment}</Text>
              )}
              {review.photo !== undefined && (
                <Image source={review.photo} style={styles.photo} />
              )}
              {review.reply !== undefined && (
                <>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{
                      expanded: replyShown === review.reference,
                    }}
                    onPress={() =>
                      setReplyShown(
                        replyShown === review.reference
                          ? null
                          : review.reference,
                      )
                    }
                    hitSlop={8}
                  >
                    <Text style={styles.link}>↩ {text.reviews.replied}</Text>
                  </Pressable>
                  {replyShown === review.reference && (
                    <Text style={styles.reply}>{review.reply}</Text>
                  )}
                </>
              )}
            </Card>
          );
        })}
      </ScrollView>

      {target && (
        <ReviewForm
          title={cutOf(target).name}
          subtitle={`${formatDate(target.dateKey)} • ${shop.name}`}
          initial={reviewOf(target.reference)}
          onClose={() => setWriting(null)}
          onSave={draft => {
            saveReview({
              ...reviewOf(target.reference),
              ...draft,
              reference: target.reference,
              dateKey: toDateKey(new Date()),
              status: 'saved',
            });
            setWriting(null);
          }}
        />
      )}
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
  gold: { borderColor: colors.primary },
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
  goldMono: { color: colors.primary, fontFamily: fonts.mono, fontSize: 12 },
  awaiting: {
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.primary,
    color: colors.primary,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceCard,
  },
  thumb: { width: 56, height: 56, borderRadius: radius.default },
  avatar: { width: 44, height: 44, borderRadius: radius.default },
  status: {
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outline,
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  published: { borderColor: colors.success, color: colors.success },
  action: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  photo: { width: 80, height: 80, borderRadius: radius.default },
  link: { color: colors.primary, fontFamily: fonts.body, fontSize: 12 },
  reply: {
    padding: spacing.sm,
    borderLeftWidth: 2,
    borderLeftColor: colors.primary,
    backgroundColor: colors.surface,
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
  },
});
