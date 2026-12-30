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
import { Button } from '../components/Button';
import { FilterChips, type Filter } from '../components/FilterChips';
import { Icon } from '../components/Icon';
import { RoundButton } from '../components/RoundButton';
import { haircuts, type Haircut } from '../data/haircuts';
import { useFavorites } from '../FavoritesContext';
import { colors, fonts, radius, spacing } from '../theme';

const SORTS = ['Recently Added', 'Price: Low to High', 'Name'] as const;
type Sort = (typeof SORTS)[number];

const priceValue = (cut: Haircut) =>
  cut.price ? Number(cut.price.replace(/\D/g, '')) : Infinity;

type Props = {
  onBack: () => void;
  onExplore: () => void;
  onOpen: (cut: Haircut) => void;
  onBook: (cut: Haircut) => void;
};

export function FavoritesScreen({ onBack, onExplore, onOpen, onBook }: Props) {
  const insets = useSafeAreaInsets();
  const { favoriteIds, toggleFavorite } = useFavorites();
  const [filter, setFilter] = useState<Filter>('All Styles');
  const [sort, setSort] = useState<Sort>('Recently Added');
  const [sorting, setSorting] = useState(false);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');

  // favoriteIds is ordered with the most recent first.
  const saved = favoriteIds
    .map(id => haircuts.find(cut => cut.id === id))
    .filter((cut): cut is Haircut => cut !== undefined);
  const shown = saved.filter(
    cut =>
      (filter === 'All Styles' || cut.category === filter) &&
      cut.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  if (sort === 'Name') {
    shown.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sort === 'Price: Low to High') {
    shown.sort((a, b) => priceValue(a) - priceValue(b));
  }

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <RoundButton icon="back" label="Go back" onPress={onBack} />
        <View style={styles.flex}>
          <View style={styles.inline}>
            <Text style={styles.headerTitle} accessibilityRole="header">
              My Favorites
            </Text>
            <Icon name="heart" size={18} color={colors.primary} />
          </View>
          <Text style={styles.caption}>Your saved haircut styles.</Text>
        </View>
        <RoundButton
          icon="search"
          label="Search favorites"
          onPress={() => {
            setSearching(!searching);
            setQuery('');
          }}
        />
      </View>

      {saved.length === 0 ? (
        <View style={styles.empty}>
          <Icon name="heart" size={40} color={colors.primary} />
          <Text style={styles.emptyTitle}>No favorites yet</Text>
          <Text style={styles.emptyText}>
            Tap the heart on a haircut to save it here.
          </Text>
          <Button label="Explore Styles" onPress={onExplore} />
        </View>
      ) : (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          {searching && (
            <TextInput
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder="Search your favorites..."
              placeholderTextColor={colors.outline}
              selectionColor={colors.primary}
              accessibilityLabel="Search your favorites"
              style={styles.search}
            />
          )}
          <View style={styles.banner}>
            <Icon name="heart" size={14} color={colors.primary} />
            <Text style={styles.bannerTitle}>Your Favourite Styles</Text>
            <Text style={styles.count}>
              {saved.length} {saved.length === 1 ? 'style' : 'styles'} saved
            </Text>
          </View>

          <FilterChips value={filter} onChange={setFilter} />

          <View style={styles.spread}>
            <Text style={styles.caption}>
              Showing {shown.length} {shown.length === 1 ? 'style' : 'styles'}
            </Text>
            <View style={styles.inline}>
              <Text style={styles.caption}>Sort:</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Sort by, ${sort}`}
                onPress={() => setSorting(true)}
                style={styles.sort}
              >
                <Text style={styles.sortText}>{sort}</Text>
                <Icon name="chevronDown" size={14} />
              </Pressable>
            </View>
          </View>

          <View style={styles.grid}>
            {shown.map(cut => (
              <View key={cut.id} style={styles.card}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${cut.name} details`}
                  onPress={() => onOpen(cut)}
                >
                  <Image source={cut.cover ?? cut.image} style={styles.photo} />
                  <View style={styles.info}>
                    <Text style={styles.caption}>{cut.category}</Text>
                    <Text style={styles.name}>{cut.name}</Text>
                    {!cut.available && (
                      <Text style={styles.unavailable}>
                        Currently Unavailable
                      </Text>
                    )}
                    <View style={styles.spread}>
                      <Text style={styles.price}>
                        {cut.price ?? 'On request'}
                      </Text>
                      {cut.minutes !== undefined && (
                        <Text style={styles.minutes}>{cut.minutes} min</Text>
                      )}
                    </View>
                  </View>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: !cut.available }}
                  disabled={!cut.available}
                  onPress={() => onBook(cut)}
                  style={[styles.book, !cut.available && styles.bookDisabled]}
                >
                  <Text
                    style={[
                      styles.bookText,
                      !cut.available && styles.bookTextDisabled,
                    ]}
                  >
                    Book This Style
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${cut.name} from favorites`}
                  onPress={() => toggleFavorite(cut.id)}
                  style={styles.heart}
                >
                  <Icon name="heart" size={16} color={colors.primary} filled />
                </Pressable>
              </View>
            ))}
          </View>
        </ScrollView>
      )}

      <Modal
        visible={sorting}
        transparent
        animationType="fade"
        onRequestClose={() => setSorting(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setSorting(false)}>
          <View style={styles.menu}>
            {SORTS.map(item => (
              <Pressable
                key={item}
                accessibilityRole="button"
                style={styles.menuRow}
                onPress={() => {
                  setSort(item);
                  setSorting(false);
                }}
              >
                <Text
                  style={[styles.menuText, item === sort && styles.menuActive]}
                >
                  {item}
                </Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  flex: { flex: 1 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  spread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.md,
  },
  headerTitle: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 18,
  },
  content: {
    gap: spacing.md,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.xl,
  },
  caption: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
  },
  search: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
    color: colors.onSurface,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm + 4,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  bannerTitle: {
    flex: 1,
    color: colors.onSurface,
    fontFamily: fonts.label,
    fontSize: 14,
  },
  count: { color: colors.primary, fontFamily: fonts.mono, fontSize: 12 },
  sort: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  sortText: { color: colors.onSurface, fontFamily: fonts.body, fontSize: 12 },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.md,
  },
  card: {
    width: '48%',
    overflow: 'hidden',
    justifyContent: 'space-between',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  photo: { width: '100%', height: undefined, aspectRatio: 161 / 144 },
  info: { padding: spacing.sm, gap: 2 },
  name: { color: colors.onSurface, fontFamily: fonts.label, fontSize: 14 },
  unavailable: {
    padding: spacing.xs,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    color: colors.onSurfaceMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  price: { color: colors.primary, fontFamily: fonts.headline, fontSize: 14 },
  minutes: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  book: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 32,
    marginHorizontal: spacing.sm,
    marginBottom: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  bookDisabled: {
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  bookText: { color: colors.onPrimary, fontFamily: fonts.label, fontSize: 12 },
  bookTextDisabled: { color: colors.outline },
  heart: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },

  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.pageMargin,
  },
  emptyTitle: {
    color: colors.onSurface,
    fontFamily: fonts.headline,
    fontSize: 22,
  },
  emptyText: {
    marginBottom: spacing.md,
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 14,
    textAlign: 'center',
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.pageMargin,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  menu: {
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceCard,
  },
  menuRow: {
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.md,
  },
  menuText: { color: colors.onSurface, fontFamily: fonts.body, fontSize: 14 },
  menuActive: { color: colors.primary },
});
