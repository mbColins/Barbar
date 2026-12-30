import { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBookingLanguage } from '../booking/LanguageContext';
import { fromDateKey, toDateKey } from '../booking/slots';
import { LanguageToggle } from '../components/booking/LanguageToggle';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Icon } from '../components/Icon';
import { Chip } from '../components/photos/Chip';
import { PhotoForm } from '../components/photos/PhotoForm';
import { PhotoImage } from '../components/photos/PhotoImage';
import { pickPhoto } from '../components/photos/pickPhoto';
import { RoundButton } from '../components/RoundButton';
import { ServiceChooser } from '../components/ServiceChooser';
import {
  COLLECTIONS,
  type Collection,
  type ReferencePhoto,
} from '../data/referencePhotos';
import { useProfile } from '../ProfileContext';
import { colors, fonts, radius, spacing } from '../theme';

const FILTERS = ['all', 'favorites', 'recent'] as const;
const RECENT_DAYS = 30;
type Props = {
  onBack: () => void;
  onBook: (haircutId: string, photoId: string) => void;
  // Open straight on "add a photo", or on "use this photo for a booking".
  startAdding?: boolean;
  startChoosing?: string;
  // Called once one of the two above has been acted on.
  onStarted?: () => void;
};

export function ReferencePhotosScreen({
  onBack,
  onBook,
  startAdding,
  startChoosing,
  onStarted,
}: Props) {
  const insets = useSafeAreaInsets();
  const { text } = useBookingLanguage();
  const { haircut, saveHaircut } = useProfile();
  const photos = haircut.photos;

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all');
  const [collection, setCollection] = useState<Collection | null>(null);
  const [adding, setAdding] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [bookId, setBookId] = useState<string | null>(null);

  // This screen can already be open when it is asked to do one of these.
  useEffect(() => {
    if (startAdding || startChoosing) {
      setAdding(startAdding === true);
      setBookId(startChoosing ?? null);
      onStarted?.();
    }
  }, [startAdding, startChoosing, onStarted]);

  const find = (id: string | null) => photos.find(photo => photo.id === id);
  const open = find(openId);
  const editing = find(editId);

  const since = new Date();
  since.setDate(since.getDate() - RECENT_DAYS);
  const needle = query.trim().toLowerCase();
  const newest = [...photos].sort((a, b) => b.addedAt.localeCompare(a.addedAt));
  const shown = newest.filter(
    photo =>
      (filter !== 'favorites' || photo.favorite) &&
      (filter !== 'recent' || photo.addedAt >= toDateKey(since)) &&
      (collection === null || photo.collection === collection) &&
      `${photo.title} ${photo.style}`.toLowerCase().includes(needle),
  );

  const formatDate = (key: string) => {
    const date = fromDateKey(key);
    return `${date.getDate()} ${
      text.months[date.getMonth()]
    } ${date.getFullYear()}`;
  };
  const latest = newest[0]?.addedAt;
  const nameOf = (photo: ReferencePhoto) => photo.title || photo.style;

  const setPhotos = (change: (current: ReferencePhoto[]) => ReferencePhoto[]) =>
    saveHaircut(current => ({ ...current, photos: change(current.photos) }));
  const update = (id: string, values: Partial<ReferencePhoto>) =>
    setPhotos(current =>
      current.map(photo => (photo.id === id ? { ...photo, ...values } : photo)),
    );

  const remove = (id: string) =>
    Alert.alert(text.deletePhotoTitle, text.gallery.deleteWarning, [
      { text: text.keep, style: 'cancel' },
      {
        text: text.delete,
        style: 'destructive',
        onPress: () => {
          setOpenId(null);
          setPhotos(current => current.filter(photo => photo.id !== id));
        },
      },
    ]);

  const more = (photo: ReferencePhoto) =>
    Alert.alert(
      nameOf(photo),
      undefined,
      [
        { text: text.gallery.editDetails, onPress: () => setEditId(photo.id) },
        { text: text.delete, onPress: () => remove(photo.id) },
        { text: text.gallery.cancel, style: 'cancel' },
      ],
      { cancelable: true },
    );

  const pick = async (from: typeof launchCamera) => {
    setAdding(false);
    const uri = await pickPhoto(from, text);
    if (uri) {
      setPicked(uri);
    }
  };

  const heart = (photo: ReferencePhoto) => (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: photo.favorite }}
      accessibilityLabel={`${text.gallery.favorite}: ${nameOf(photo)}`}
      onPress={() => update(photo.id, { favorite: !photo.favorite })}
      hitSlop={8}
      style={styles.heart}
    >
      <Icon
        name="heart"
        size={16}
        color={photo.favorite ? colors.primary : colors.onSurfaceMuted}
        filled={photo.favorite}
      />
    </Pressable>
  );

  return (
    <View style={styles.screen}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.md },
        ]}
      >
        <View style={styles.row}>
          <RoundButton icon="back" label="Go back" onPress={onBack} />
          <View style={styles.flex}>
            <Text style={styles.title} accessibilityRole="header">
              {text.gallery.title}
            </Text>
            <Text style={styles.caption}>{text.gallery.subtitle}</Text>
          </View>
          <View style={styles.headerEnd}>
            <LanguageToggle />
            <Pressable
              accessibilityRole="button"
              onPress={() => setAdding(true)}
              style={styles.add}
            >
              <Icon name="camera" size={16} color={colors.onPrimary} />
              <Text style={styles.addText}>{text.addPhoto}</Text>
            </Pressable>
          </View>
        </View>
        <Text style={styles.caption}>{text.photosLocal}</Text>

        {photos.length === 0 ? (
          <View style={styles.empty}>
            <View style={styles.illustration}>
              <Icon name="scissors" size={48} color={colors.primary} />
            </View>
            <Text style={[styles.heading, styles.center]}>
              {text.gallery.emptyTitle}
            </Text>
            <Text style={[styles.muted, styles.center]}>
              {text.gallery.emptySubtitle}
            </Text>
            <Button
              label={text.gallery.addFirst}
              onPress={() => setAdding(true)}
            />
          </View>
        ) : (
          <>
            <Card style={styles.summary}>
              <Stat
                value={String(photos.length)}
                label={text.gallery.savedCount}
                gold
              />
              <Stat
                value={String(
                  new Set(photos.map(photo => photo.collection).filter(Boolean))
                    .size,
                )}
                label={text.gallery.collectionCount}
              />
              <Stat
                value={
                  latest === toDateKey(new Date())
                    ? text.gallery.today
                    : formatDate(latest).replace(/ \d{4}$/, '')
                }
                label={text.gallery.latest}
              />
            </Card>

            <View style={styles.search}>
              <Icon name="search" size={18} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={text.gallery.search}
                placeholderTextColor={colors.onSurfaceMuted}
                accessibilityLabel={text.gallery.search}
                selectionColor={colors.primary}
                style={styles.searchInput}
              />
            </View>

            <View style={styles.chips}>
              {FILTERS.map(item => (
                <Chip
                  key={item}
                  label={text.gallery.filters[item]}
                  active={filter === item}
                  onPress={() => setFilter(item)}
                />
              ))}
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.bleed}
              contentContainerStyle={styles.collections}
            >
              {[null, ...COLLECTIONS].map(item => (
                <Chip
                  key={item ?? 'all'}
                  label={
                    item === null
                      ? text.gallery.allCollections
                      : text.gallery.collections[item]
                  }
                  active={collection === item}
                  onPress={() => setCollection(item)}
                />
              ))}
            </ScrollView>

            {shown.length === 0 && (
              <Text style={[styles.muted, styles.center]}>
                {text.gallery.noResults}
              </Text>
            )}
            <View style={styles.grid}>
              {shown.map(photo => (
                <Card key={photo.id} style={styles.cell}>
                  <View>
                    <Pressable
                      accessibilityRole="imagebutton"
                      accessibilityLabel={nameOf(photo)}
                      onPress={() => setOpenId(photo.id)}
                    >
                      <PhotoImage source={photo.source} style={styles.photo} />
                      <Text style={styles.tag}>{photo.style}</Text>
                    </Pressable>
                    {heart(photo)}
                  </View>
                  <View style={styles.cellBody}>
                    <View style={styles.flex}>
                      <Text style={styles.value} numberOfLines={1}>
                        {nameOf(photo)}
                      </Text>
                      <Text style={styles.mono}>
                        {formatDate(photo.addedAt)}
                      </Text>
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${text.gallery.more}: ${nameOf(
                        photo,
                      )}`}
                      onPress={() => more(photo)}
                      hitSlop={12}
                    >
                      <Icon name="more" size={16} />
                    </Pressable>
                  </View>
                </Card>
              ))}
            </View>
          </>
        )}
      </ScrollView>

      {/* Full-screen detail view */}
      <Modal
        visible={open !== undefined && editId === null && bookId === null}
        animationType="fade"
        onRequestClose={() => setOpenId(null)}
      >
        {open && (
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
            <View style={styles.row}>
              <RoundButton
                icon="back"
                label="Close photo"
                onPress={() => setOpenId(null)}
              />
              <View style={styles.flex} />
              {heart(open)}
            </View>
            <PhotoImage source={open.source} style={styles.large} contain />
            <Text style={styles.title}>{nameOf(open)}</Text>
            <Text style={styles.gold}>{open.style}</Text>
            <Text style={styles.mono}>
              {text.gallery.added} {formatDate(open.addedAt)}
              {open.collection
                ? ` · ${text.gallery.collections[open.collection]}`
                : ''}
            </Text>
            {open.notes !== '' && (
              <Text style={styles.muted}>{open.notes}</Text>
            )}
            <Button
              label={text.gallery.useForBooking}
              icon={<Icon name="calendar" size={18} color={colors.onPrimary} />}
              onPress={() => {
                setOpenId(null);
                setBookId(open.id);
              }}
            />
            <Button
              label={text.gallery.editDetails}
              variant="outline"
              onPress={() => setEditId(open.id)}
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => remove(open.id)}
              style={styles.remove}
            >
              <Text style={styles.removeText}>{text.gallery.removeSaved}</Text>
            </Pressable>
          </ScrollView>
        )}
      </Modal>

      {/* Which service the photo goes with */}
      <ServiceChooser
        visible={bookId !== null}
        hint={text.gallery.chooseHint}
        onClose={() => setBookId(null)}
        onChoose={haircutId => {
          const photoId = bookId!;
          setBookId(null);
          onBook(haircutId, photoId);
        }}
      />

      {/* Where a new photo comes from */}
      <Modal
        visible={adding}
        transparent
        animationType="fade"
        onRequestClose={() => setAdding(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setAdding(false)}>
          <View style={styles.sheet}>
            <Button
              label={text.gallery.fromGallery}
              icon={<Icon name="gallery" size={18} color={colors.onPrimary} />}
              onPress={() => pick(launchImageLibrary)}
            />
            <Button
              label={text.gallery.takePhoto}
              variant="outline"
              onPress={() => pick(launchCamera)}
            />
          </View>
        </Pressable>
      </Modal>

      {picked !== null && (
        <PhotoForm
          uri={picked}
          initial={{ source: { uri: picked }, title: '', notes: '' }}
          onClose={() => setPicked(null)}
          onSave={details => {
            setPhotos(current => [
              {
                ...details,
                id: picked,
                favorite: false,
                addedAt: toDateKey(new Date()),
              },
              ...current,
            ]);
            setPicked(null);
            Alert.alert(text.gallery.saved);
          }}
        />
      )}
      {editing && (
        <PhotoForm
          initial={editing}
          onClose={() => setEditId(null)}
          onSave={details => {
            update(editing.id, details);
            setEditId(null);
          }}
        />
      )}
    </View>
  );
}

function Stat({
  value,
  label,
  gold,
}: {
  value: string;
  label: string;
  gold?: boolean;
}) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, gold && styles.gold]}>{value}</Text>
      <Text style={styles.caption}>{label}</Text>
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
  center: { textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  headerEnd: { alignItems: 'flex-end', gap: spacing.sm },
  add: {
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  addText: { color: colors.onPrimary, fontFamily: fonts.label, fontSize: 12 },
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
  gold: { color: colors.primary },
  summary: {
    flexDirection: 'row',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: {
    color: colors.onSurface,
    fontFamily: fonts.headline,
    fontSize: 18,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceCard,
  },
  searchInput: {
    flex: 1,
    minHeight: 44,
    color: colors.onSurface,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  bleed: { marginHorizontal: -spacing.pageMargin },
  collections: { gap: spacing.sm, paddingHorizontal: spacing.pageMargin },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.sm,
  },
  cell: { width: '48.5%', padding: 0, overflow: 'hidden' },
  photo: { width: '100%', aspectRatio: 0.75 },
  tag: {
    position: 'absolute',
    left: spacing.sm,
    bottom: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    overflow: 'hidden',
    borderRadius: radius.default,
    backgroundColor: 'rgba(17, 17, 17, 0.85)',
    color: colors.onSurface,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  heart: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: 'rgba(17, 17, 17, 0.85)',
  },
  cellBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
  },
  large: { width: '100%', height: 420 },
  empty: {
    alignItems: 'stretch',
    gap: spacing.md,
    paddingTop: spacing.section,
  },
  illustration: {
    alignSelf: 'center',
    width: 112,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.surfaceCard,
  },
  remove: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  removeText: { color: colors.error, fontFamily: fonts.label, fontSize: 14 },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.pageMargin,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  sheet: {
    maxHeight: '80%',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceCard,
  },
});
