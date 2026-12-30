import type { NativeStackScreenProps } from '@react-navigation/native-stack';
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
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Icon, type IconName } from '../components/Icon';
import { RoundButton } from '../components/RoundButton';
import { haircuts } from '../data/haircuts';
import { useFavorites } from '../FavoritesContext';
import type { RootStackParamList } from '../navigation';
import { colors, fonts, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'HaircutDetails'>;

const comingSoon = (what: string) =>
  Alert.alert('Coming soon', `${what} isn't set up yet.`);

export function HaircutDetailsScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [viewIndex, setViewIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState<number[]>([]);

  const cut = haircuts.find(item => item.id === route.params.id) ?? haircuts[0];
  const view = cut.views[viewIndex];
  const favorite = isFavorite(cut.id);
  const hasSeveralViews = cut.views.length > 1;

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <RoundButton icon="back" label="Go back" onPress={navigation.goBack} />
        <Text style={styles.headerTitle} accessibilityRole="header">
          Haircut Details
        </Text>
        <RoundButton
          icon="heart"
          label={favorite ? 'Remove from favorites' : 'Add to favorites'}
          active={favorite}
          onPress={() => toggleFavorite(cut.id)}
        />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          {failed.includes(viewIndex) ? (
            <View style={styles.imageError}>
              <Icon name="gallery" size={32} />
              <Text style={styles.muted}>Image unavailable</Text>
            </View>
          ) : (
            <Image
              source={view.image}
              style={styles.fill}
              accessibilityLabel={`${cut.name}, ${view.label}`}
              onError={() => setFailed(current => [...current, viewIndex])}
            />
          )}
          <View style={styles.viewLabel}>
            <Text style={styles.viewLabelText}>{view.label}</Text>
          </View>
          {hasSeveralViews && (
            <View style={styles.dots}>
              {cut.views.map((item, index) => (
                <View
                  key={item.label}
                  style={[styles.dot, index === viewIndex && styles.dotActive]}
                />
              ))}
            </View>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View photo full screen"
            onPress={() => setExpanded(true)}
            style={styles.expand}
          >
            <Icon name="expand" color={colors.onSurface} />
          </Pressable>
        </View>

        {hasSeveralViews && (
          <View style={styles.thumbs}>
            {cut.views.map((item, index) => (
              <Pressable
                key={item.label}
                accessibilityRole="button"
                accessibilityLabel={item.label}
                accessibilityState={{ selected: index === viewIndex }}
                onPress={() => setViewIndex(index)}
                style={[styles.thumb, index === viewIndex && styles.selected]}
              >
                <Image source={item.image} style={styles.fill} />
              </Pressable>
            ))}
          </View>
        )}

        <View style={styles.spread}>
          <Text style={styles.collection}>{cut.category.toUpperCase()}</Text>
          {cut.popular && (
            <View style={styles.popular}>
              <Icon name="star" size={12} color={colors.primary} />
              <Text style={styles.popularText}>POPULAR</Text>
            </View>
          )}
        </View>
        <Text style={styles.name}>{cut.name}</Text>
        {cut.description !== undefined && (
          <Text style={styles.description}>{cut.description}</Text>
        )}

        <Card style={styles.summary}>
          <View style={styles.flex}>
            <Text style={styles.caption}>Price</Text>
            <Text style={styles.price}>{cut.price ?? 'On request'}</Text>
          </View>
          <View style={styles.separator} />
          <View style={styles.flex}>
            <Text style={styles.caption}>Estimated Duration</Text>
            <View style={styles.inline}>
              <Icon name="clock" size={18} color={colors.primary} />
              <Text style={styles.duration}>
                {cut.minutes === undefined ? '—' : `${cut.minutes} minutes`}
              </Text>
            </View>
          </View>
        </Card>

        <View style={styles.grid}>
          {cut.details.map(detail => (
            <View key={detail.label} style={styles.detail}>
              <Text style={styles.caption}>{detail.label}</Text>
              <Text style={styles.detailValue}>{detail.value}</Text>
            </View>
          ))}
        </View>

        <Card style={styles.reference}>
          <Text style={styles.referenceTitle}>Have a reference photo?</Text>
          <Text style={styles.caption}>
            Share an image of the haircut you want to help communicate your
            preferred look.
          </Text>
          <View style={styles.referenceActions}>
            <ReferenceButton icon="camera" label="Take Photo" />
            <ReferenceButton icon="gallery" label="Upload Image" />
          </View>
        </Card>
      </ScrollView>

      <View
        style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}
      >
        <View style={styles.spread}>
          <Text style={styles.footerSummary}>
            {[cut.name, cut.price, cut.minutes && `${cut.minutes} min`]
              .filter(Boolean)
              .join(' · ')}
          </Text>
          <Text
            style={[styles.available, !cut.available && styles.unavailable]}
          >
            {cut.available ? 'AVAILABLE' : 'UNAVAILABLE'}
          </Text>
        </View>
        <Button
          label="Book This Haircut"
          disabled={!cut.available}
          onPress={() =>
            navigation.navigate('BookingDate', { haircutId: cut.id })
          }
        />
      </View>

      <Modal
        visible={expanded}
        transparent
        animationType="fade"
        onRequestClose={() => setExpanded(false)}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close full screen photo"
          style={styles.fullScreen}
          onPress={() => setExpanded(false)}
        >
          <Image source={view.image} style={styles.fill} resizeMode="contain" />
        </Pressable>
      </Modal>
    </View>
  );
}

function ReferenceButton({ icon, label }: { icon: IconName; label: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => comingSoon(label)}
      style={styles.referenceButton}
    >
      <Icon name={icon} color={colors.primary} />
      <Text style={styles.referenceLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  flex: { flex: 1 },
  fill: { width: '100%', height: '100%' },
  spread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inline: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.md,
  },
  headerTitle: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 18,
  },
  content: {
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.lg,
  },

  hero: {
    width: '100%',
    aspectRatio: 340 / 286,
    overflow: 'hidden',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  imageError: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  // The label, dots and expand button also cover the ones in the mockup photo.
  viewLabel: {
    position: 'absolute',
    top: spacing.sm + 4,
    left: spacing.sm + 4,
    minWidth: 108,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  viewLabelText: {
    color: colors.onSurface,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  dots: {
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    width: 68,
    height: 22,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.full,
    backgroundColor: colors.outline,
  },
  dotActive: { width: 16, backgroundColor: colors.primary },
  expand: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  thumbs: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  thumb: {
    width: 64,
    height: 64,
    overflow: 'hidden',
    borderRadius: radius.default,
    borderWidth: 2,
    borderColor: colors.outlineSubtle,
  },
  selected: { borderColor: colors.primary },

  collection: {
    marginTop: spacing.lg,
    color: colors.primary,
    fontFamily: fonts.body,
    fontSize: 12,
    letterSpacing: 0.5,
  },
  popular: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  popularText: { color: colors.primary, fontFamily: fonts.mono, fontSize: 11 },
  name: {
    marginTop: spacing.xs,
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 28,
    lineHeight: 36,
  },
  description: {
    marginTop: spacing.xs,
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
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
  summary: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  separator: { width: 1, backgroundColor: colors.outlineSubtle },
  price: {
    marginTop: spacing.xs,
    color: colors.primary,
    fontFamily: fonts.displayBold,
    fontSize: 22,
  },
  duration: {
    marginTop: spacing.xs,
    color: colors.onSurface,
    fontFamily: fonts.label,
    fontSize: 18,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  detail: {
    flexBasis: '47%',
    flexGrow: 1,
    padding: spacing.sm,
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  detailValue: {
    marginTop: spacing.xs,
    color: colors.onSurface,
    fontFamily: fonts.label,
    fontSize: 14,
  },
  reference: { gap: spacing.sm, marginTop: spacing.lg },
  referenceTitle: {
    color: colors.onSurface,
    fontFamily: fonts.label,
    fontSize: 18,
  },
  referenceActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  referenceButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 50,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  referenceLabel: {
    color: colors.onSurface,
    fontFamily: fonts.label,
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
  footerSummary: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  available: { color: colors.success, fontFamily: fonts.mono, fontSize: 12 },
  unavailable: { color: colors.error },
  fullScreen: {
    flex: 1,
    padding: spacing.md,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
  },
});
