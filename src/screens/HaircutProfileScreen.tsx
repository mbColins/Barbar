import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBooking } from '../booking/BookingContext';
import { useBookingLanguage } from '../booking/LanguageContext';
import { fromDateKey } from '../booking/slots';
import { LanguageToggle } from '../components/booking/LanguageToggle';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Icon } from '../components/Icon';
import { RoundButton } from '../components/RoundButton';
import { haircuts } from '../data/haircuts';
import { useFavorites } from '../FavoritesContext';
import type { RootStackParamList } from '../navigation';
import {
  BEARDS,
  FADES,
  LENGTHS,
  useProfile,
  type Preferences,
} from '../ProfileContext';
import { colors, fonts, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'HaircutProfile'>;

const findCut = (id: string) =>
  haircuts.find(item => item.id === id) ?? haircuts[0];

export function HaircutProfileScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { text } = useBookingLanguage();
  const { bookings } = useBooking();
  const { favoriteIds, toggleFavorite } = useFavorites();
  const { haircut, saveHaircut } = useProfile();
  // Holds the preferences while they are being edited.
  const [draft, setDraft] = useState<Preferences | null>(null);
  const [choosing, setChoosing] = useState(false);

  const preferred = findCut(haircut.preferredId);
  const favorites = favoriteIds.map(findCut);
  const history = bookings
    .filter(item => item.status === 'completed')
    .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  const last = history.find(item => item.haircutId === preferred.id);
  const preferences = draft ?? haircut.preferences;

  const formatDate = (key: string) => {
    const date = fromDateKey(key);
    return `${date.getDate()} ${
      text.months[date.getMonth()]
    } ${date.getFullYear()}`;
  };

  const book = (id: string) =>
    navigation.navigate('BookingDate', { haircutId: id });

  const toggleEdit = () => {
    if (draft) {
      saveHaircut({ ...haircut, preferences: draft });
      setDraft(null);
    } else {
      setDraft(haircut.preferences);
    }
  };

  const openPhotos = (add?: boolean) =>
    navigation.popTo('Home', {
      screen: 'Profile',
      params: { view: 'photos', from: 'haircut', add },
    });

  const options = <K extends 'fade' | 'length' | 'beard'>(
    title: string,
    key: K,
    values: readonly Preferences[K][],
    labels: Record<string, string>,
  ) => (
    <>
      <Text style={styles.caption}>{title}</Text>
      <View style={styles.chips}>
        {values.map(value => {
          const active = preferences[key] === value;
          return (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityState={{ selected: active, disabled: !draft }}
              disabled={!draft}
              onPress={() => setDraft({ ...preferences, [key]: value })}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.onGold]}>
                {labels[value]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </>
  );

  return (
    <ScrollView
      style={styles.screen}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + spacing.md,
          paddingBottom: insets.bottom + spacing.xl,
        },
      ]}
    >
      <View style={styles.row}>
        <RoundButton icon="back" label="Go back" onPress={navigation.goBack} />
        <View style={styles.flex}>
          <Text style={styles.title} accessibilityRole="header">
            {text.haircutProfile}
          </Text>
          <Text style={styles.caption}>{text.haircutHint}</Text>
        </View>
        <LanguageToggle />
        <RoundButton
          icon="edit"
          label={draft ? text.saveChanges : text.editPreferences}
          active={draft !== null}
          onPress={toggleEdit}
        />
      </View>

      <View style={styles.spread}>
        <Text style={styles.heading}>{text.preferredCut}</Text>
        <Text style={styles.signature}>{text.signature}</Text>
      </View>
      <Card style={[styles.media, styles.goldCard]}>
        <Image source={preferred.views[0].image} style={styles.hero} />
        <View style={styles.heroBody}>
          <View style={styles.spread}>
            <View style={styles.flex}>
              <Text style={styles.name}>{preferred.name}</Text>
              {last && (
                <Text style={styles.mono}>
                  {text.lastSelected}: {formatDate(last.dateKey)}
                </Text>
              )}
            </View>
            <View style={styles.end}>
              <Text style={styles.price}>
                {preferred.price ?? text.onRequest}
              </Text>
              {preferred.minutes !== undefined && (
                <Text style={styles.mono}>{preferred.minutes} min</Text>
              )}
            </View>
          </View>
          {preferred.description !== undefined && (
            <Text style={styles.muted}>{preferred.description}</Text>
          )}
          <View style={styles.row}>
            <View style={styles.flex}>
              <Button
                label={text.changeStyle}
                variant="outline"
                onPress={() => setChoosing(true)}
              />
            </View>
            <View style={styles.flex}>
              <Button
                label={text.bookThis}
                disabled={!preferred.available}
                onPress={() => book(preferred.id)}
              />
            </View>
          </View>
        </View>
      </Card>

      <View style={styles.spread}>
        <Text style={styles.heading}>{text.favouriteStyles}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            navigation.popTo('Home', {
              screen: 'Explore',
              params: { view: 'favorites' },
            })
          }
          hitSlop={12}
        >
          <Text style={styles.link}>{text.viewAll}</Text>
        </Pressable>
      </View>
      {favorites.length === 0 ? (
        <Text style={styles.muted}>{text.noFavorites}</Text>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.bleed}
          contentContainerStyle={styles.carousel}
        >
          {favorites.map(cut => (
            <Card key={cut.id} style={[styles.media, styles.favorite]}>
              <Image source={cut.cover ?? cut.image} style={styles.favImage} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove ${cut.name} from favorites`}
                onPress={() => toggleFavorite(cut.id)}
                style={styles.heart}
              >
                <Icon name="heart" size={14} color={colors.primary} filled />
              </Pressable>
              <View style={styles.favBody}>
                <Text style={styles.value} numberOfLines={1}>
                  {cut.name}
                </Text>
                <Text style={styles.goldMono}>
                  {cut.price ?? text.onRequest}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: !cut.available }}
                  disabled={!cut.available}
                  onPress={() => book(cut.id)}
                  style={[styles.small, !cut.available && styles.faded]}
                >
                  <Text style={styles.link}>{text.book}</Text>
                </Pressable>
              </View>
            </Card>
          ))}
        </ScrollView>
      )}

      <View style={styles.spread}>
        <View style={styles.flex}>
          <Text style={styles.heading}>{text.referencePhotos}</Text>
          {/* Nothing is shared with the barber yet, so don't say it is. */}
          <Text style={styles.caption}>{text.photosLocal}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => openPhotos()}
          style={styles.small}
        >
          <Text style={styles.link}>{text.viewAll}</Text>
        </Pressable>
      </View>
      <View style={styles.grid}>
        {haircut.photos.slice(0, 3).map(photo => (
          <Card key={photo.id} style={[styles.media, styles.cell]}>
            <Image source={photo.source} style={styles.reference} />
            <Text style={[styles.caption, styles.favBody]} numberOfLines={1}>
              {photo.title || photo.style}
            </Text>
          </Card>
        ))}
        <Pressable
          accessibilityRole="button"
          onPress={() => openPhotos(true)}
          style={[styles.cell, styles.add]}
        >
          <Icon name="plus" size={24} />
          <Text style={styles.caption}>{text.addPhoto}</Text>
        </Pressable>
      </View>

      <Card style={styles.stack}>
        <View style={styles.spread}>
          <View style={styles.flex}>
            <Text style={styles.heading}>{text.barberPreferences}</Text>
            <Text style={styles.caption}>{text.preferencesOptional}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={toggleEdit}
            style={styles.small}
          >
            <Text style={styles.link}>
              {draft ? text.saveChanges : text.editPreferences}
            </Text>
          </Pressable>
        </View>
        {options(text.fadeStyle, 'fade', FADES, text.fades)}
        {options(text.preferredLength, 'length', LENGTHS, text.lengths)}
        {options(text.beard, 'beard', BEARDS, text.beards)}
        <Text style={styles.caption}>{text.instructions}</Text>
        <TextInput
          value={preferences.instructions}
          onChangeText={instructions =>
            setDraft({ ...preferences, instructions })
          }
          editable={draft !== null}
          multiline
          maxLength={300}
          accessibilityLabel={text.instructions}
          selectionColor={colors.primary}
          style={styles.input}
        />
      </Card>

      <View style={styles.spread}>
        <Text style={styles.heading}>{text.haircutHistory}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.popTo('Home', { screen: 'Bookings' })}
          hitSlop={12}
        >
          <Text style={styles.link}>{text.fullHistory}</Text>
        </Pressable>
      </View>
      {history.slice(0, 3).map(item => {
        const cut = findCut(item.haircutId);
        return (
          <Card key={item.reference} style={[styles.row, styles.tight]}>
            <Image source={cut.cover ?? cut.image} style={styles.thumb} />
            <View style={styles.flex}>
              <Text style={styles.value}>{cut.name}</Text>
              <Text style={styles.mono}>{formatDate(item.dateKey)}</Text>
              <Text style={styles.mono}>{cut.price ?? text.onRequest}</Text>
            </View>
            <View style={styles.end}>
              <Text style={styles.completed}>{text.statCompleted}</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => book(cut.id)}
                hitSlop={8}
              >
                <Text style={styles.link}>{text.bookAgain}</Text>
              </Pressable>
            </View>
          </Card>
        );
      })}

      <Button
        label={text.bookPreferred}
        icon={<Icon name="calendar" size={18} color={colors.onPrimary} />}
        disabled={!preferred.available}
        onPress={() => book(preferred.id)}
      />
      <Button
        label={text.exploreStyles}
        variant="outline"
        onPress={() => navigation.popTo('Home', { screen: 'Explore' })}
      />

      <Modal
        visible={choosing}
        transparent
        animationType="fade"
        onRequestClose={() => setChoosing(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setChoosing(false)}>
          <ScrollView style={styles.menu}>
            {haircuts.map(cut => (
              <Pressable
                key={cut.id}
                accessibilityRole="button"
                style={styles.menuRow}
                onPress={() => {
                  saveHaircut({ ...haircut, preferredId: cut.id });
                  setChoosing(false);
                }}
              >
                <Text
                  style={[styles.value, cut.id === preferred.id && styles.gold]}
                >
                  {cut.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </Pressable>
      </Modal>
    </ScrollView>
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
    gap: spacing.sm,
  },
  stack: { gap: spacing.sm },
  end: { alignItems: 'flex-end', gap: spacing.xs },
  title: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 22,
  },
  heading: {
    color: colors.onSurface,
    fontFamily: fonts.headline,
    fontSize: 18,
    lineHeight: 26,
  },
  name: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 22,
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
  goldMono: { color: colors.primary, fontFamily: fonts.mono, fontSize: 12 },
  price: { color: colors.primary, fontFamily: fonts.mono, fontSize: 18 },
  link: { color: colors.primary, fontFamily: fonts.label, fontSize: 12 },
  gold: { color: colors.primary },
  onGold: { color: colors.onPrimary },
  signature: {
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.primary,
    color: colors.primary,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  goldCard: { borderColor: colors.primary },
  media: { padding: 0, overflow: 'hidden' },
  hero: { width: '100%', height: 192 },
  heroBody: { gap: spacing.sm, padding: spacing.md },
  bleed: { marginHorizontal: -spacing.pageMargin },
  carousel: { gap: spacing.sm, paddingHorizontal: spacing.pageMargin },
  favorite: { width: 158 },
  favImage: { width: '100%', height: 112 },
  favBody: { gap: spacing.xs, padding: spacing.sm },
  heart: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  small: {
    minHeight: 34,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  faded: { opacity: 0.5 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.sm,
  },
  cell: { width: '48.5%' },
  reference: { width: '100%', height: 112 },
  add: {
    minHeight: 150,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.outline,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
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
  input: {
    minHeight: 84,
    padding: spacing.sm,
    textAlignVertical: 'top',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
    color: colors.onSurface,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  tight: { padding: spacing.sm },
  thumb: { width: 48, height: 48, borderRadius: radius.default },
  completed: {
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.success,
    color: colors.success,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.pageMargin,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  menu: {
    flexGrow: 0,
    maxHeight: '75%',
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceCard,
  },
  menuRow: {
    justifyContent: 'center',
    minHeight: 46,
    paddingHorizontal: spacing.md,
  },
});
