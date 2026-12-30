import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useRef, useState, type ComponentRef } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FilterChips, type Filter } from '../components/FilterChips';
import { Icon } from '../components/Icon';
import { RoundButton } from '../components/RoundButton';
import { haircuts, type Haircut } from '../data/haircuts';
import { useFavorites } from '../FavoritesContext';
import type { RootStackParamList, TabParamList } from '../navigation';
import { colors, fonts, radius, spacing } from '../theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Explore'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function ExploreScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const search = useRef<ComponentRef<typeof TextInput>>(null);
  const resultsTop = useRef(0);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('All Styles');

  const term = query.trim().toLowerCase();
  const browsingAll = filter === 'All Styles' && term === '';
  const trending = haircuts.filter(cut => cut.trending);
  // The trending cuts have their own row until the user filters or searches.
  const results = haircuts.filter(
    cut =>
      (browsingAll ? !cut.trending : true) &&
      (filter === 'All Styles' || cut.category === filter) &&
      `${cut.name} ${cut.category}`.toLowerCase().includes(term),
  );
  const columns = [0, 1].map(column =>
    results.filter((_, index) => index % 2 === column),
  );

  const open = (cut: Haircut) =>
    navigation.navigate('HaircutDetails', { id: cut.id });

  const scrollToResults = () =>
    scroll.current?.scrollTo({ y: resultsTop.current, animated: true });

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <RoundButton
          icon="back"
          label="Back to Home"
          onPress={() => navigation.navigate('HomeTab')}
        />
        <View style={styles.flex}>
          <Text style={styles.headerTitle} accessibilityRole="header">
            Style Inspiration
          </Text>
          <Text style={styles.caption}>Discover your next look.</Text>
        </View>
        <RoundButton
          icon="search"
          label="Search styles"
          onPress={() => {
            scroll.current?.scrollTo({ y: 0, animated: true });
            search.current?.focus();
          }}
        />
      </View>

      <ScrollView
        ref={scroll}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <View style={styles.hero}>
          <Image
            source={require('../assets/explore/hero.png')}
            style={styles.heroImage}
          />
          <View style={styles.heroText}>
            <Text style={styles.eyebrow}>EDITOR'S PICK</Text>
            <Text style={styles.heroTitle}>Find Your Signature Style</Text>
            <Text style={styles.heroBody}>
              Explore fresh looks and discover the haircut that matches your
              personality.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={scrollToResults}
              style={styles.heroButton}
            >
              <Text style={styles.chipTextActive}>Explore Style</Text>
              <Icon name="arrowRight" size={14} color={colors.onPrimary} />
            </Pressable>
          </View>
        </View>

        <View style={styles.search}>
          <Icon name="search" />
          <TextInput
            ref={search}
            value={query}
            onChangeText={setQuery}
            placeholder="Search styles, fades, tapers..."
            placeholderTextColor={colors.outline}
            selectionColor={colors.primary}
            accessibilityLabel="Search styles"
            returnKeyType="search"
            autoCorrect={false}
            style={styles.searchInput}
          />
        </View>

        <View style={styles.filters}>
          <FilterChips value={filter} onChange={setFilter} />
        </View>

        {browsingAll && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.heading}>Trending Now</Text>
              <Pressable
                accessibilityRole="button"
                onPress={scrollToResults}
                hitSlop={12}
              >
                <Text style={styles.seeAll}>See All</Text>
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.bleed}
              contentContainerStyle={styles.trending}
            >
              {trending.map(cut => (
                <TrendingCard
                  key={cut.id}
                  cut={cut}
                  onPress={() => open(cut)}
                />
              ))}
            </ScrollView>
          </>
        )}

        <View
          onLayout={event => {
            resultsTop.current = event.nativeEvent.layout.y;
          }}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.heading}>
              {browsingAll ? 'Browse Styles' : 'Results'}
            </Text>
          </View>
          {results.length === 0 ? (
            <Text style={styles.empty}>No styles match your search.</Text>
          ) : (
            <View style={styles.columns}>
              {columns.map((column, index) => (
                <View key={index} style={styles.column}>
                  {column.map(cut => (
                    <GridCard
                      key={cut.id}
                      cut={cut}
                      onPress={() => open(cut)}
                    />
                  ))}
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function TrendingCard({ cut, onPress }: { cut: Haircut; onPress: () => void }) {
  return (
    <View style={styles.trendingCard}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${cut.name} details`}
        onPress={onPress}
      >
        <Image source={cut.cover ?? cut.image} style={styles.trendingImage} />
        {/* Also covers the badge that is part of the mockup photo. */}
        <View style={styles.badge}>
          <Text style={styles.badgeText}>TRENDING</Text>
        </View>
        <View style={styles.trendingInfo}>
          <Text style={styles.category}>{cut.category}</Text>
          <Text style={styles.trendingName}>{cut.name}</Text>
          <Text style={styles.caption} numberOfLines={2}>
            {cut.tagline}
          </Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{cut.price}</Text>
            {cut.minutes !== undefined && (
              <Text style={styles.minutes}>{cut.minutes} min</Text>
            )}
          </View>
        </View>
      </Pressable>
      <FavoriteButton cut={cut} />
    </View>
  );
}

function GridCard({ cut, onPress }: { cut: Haircut; onPress: () => void }) {
  return (
    <View style={styles.gridCard}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${cut.name} details`}
        onPress={onPress}
      >
        <Image
          source={cut.cover ?? cut.image}
          style={[styles.gridImage, { aspectRatio: cut.coverRatio }]}
        />
        <View style={styles.gridText}>
          <Text style={styles.category}>{cut.category}</Text>
          <Text style={styles.gridName}>{cut.name}</Text>
        </View>
      </Pressable>
      <FavoriteButton cut={cut} />
    </View>
  );
}

function FavoriteButton({ cut }: { cut: Haircut }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorite = isFavorite(cut.id);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${favorite ? 'Remove' : 'Add'} ${cut.name} ${
        favorite ? 'from' : 'to'
      } favorites`}
      onPress={() => toggleFavorite(cut.id)}
      style={styles.favorite}
    >
      <Icon
        name="heart"
        size={16}
        color={favorite ? colors.primary : colors.onSurface}
        filled={favorite}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  flex: { flex: 1 },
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
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.xl,
  },
  // Lets horizontal rows run to the screen edges.
  bleed: { marginHorizontal: -spacing.pageMargin },

  hero: {
    overflow: 'hidden',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  heroImage: { width: '100%', height: undefined, aspectRatio: 340 / 222 },
  heroText: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
  },
  eyebrow: { color: colors.primary, fontFamily: fonts.mono, fontSize: 12 },
  heroTitle: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 22,
    lineHeight: 30,
  },
  heroBody: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
  },
  heroButton: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },

  filters: { marginTop: spacing.lg },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
    minHeight: 44,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.sm,
    color: colors.onSurface,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  chipTextActive: {
    color: colors.onPrimary,
    fontFamily: fonts.label,
    fontSize: 12,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  heading: {
    color: colors.onSurface,
    fontFamily: fonts.headline,
    fontSize: 22,
  },
  seeAll: { color: colors.primary, fontFamily: fonts.label, fontSize: 14 },
  trending: { gap: spacing.md, paddingHorizontal: spacing.pageMargin },
  trendingCard: {
    width: 200,
    overflow: 'hidden',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  trendingImage: { width: '100%', height: 185 },
  badge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  badgeText: { color: colors.primary, fontFamily: fonts.mono, fontSize: 12 },
  trendingInfo: { padding: spacing.sm, gap: 2 },
  trendingName: {
    color: colors.onSurface,
    fontFamily: fonts.label,
    fontSize: 18,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  price: { color: colors.primary, fontFamily: fonts.mono, fontSize: 12 },
  minutes: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.mono,
    fontSize: 12,
  },
  category: { color: colors.primary, fontFamily: fonts.body, fontSize: 12 },
  caption: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
  },

  columns: { flexDirection: 'row', gap: spacing.sm },
  column: { flex: 1, gap: spacing.sm },
  gridCard: {
    overflow: 'hidden',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  gridImage: { width: '100%', height: undefined },
  gridText: {
    position: 'absolute',
    left: spacing.sm,
    right: spacing.sm,
    bottom: spacing.sm,
  },
  gridName: { color: colors.onSurface, fontFamily: fonts.label, fontSize: 14 },
  empty: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  favorite: {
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
});
