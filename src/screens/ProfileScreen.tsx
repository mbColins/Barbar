import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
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
import { useBooking } from '../booking/BookingContext';
import { useBookingLanguage } from '../booking/LanguageContext';
import { LanguageToggle } from '../components/booking/LanguageToggle';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { COUNTRIES } from '../components/CountryCodePicker';
import { Icon, type IconName } from '../components/Icon';
import { haircuts } from '../data/haircuts';
import { useFavorites } from '../FavoritesContext';
import type { RootStackParamList, TabParamList } from '../navigation';
import { useProfile } from '../ProfileContext';
import { colors, fonts, radius, spacing } from '../theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Profile'>,
  NativeStackScreenProps<RootStackParamList>
>;

type Row = {
  icon: IconName;
  title: string;
  hint?: string;
  onPress?: () => void; // rows without one aren't built yet
};

export function ProfileScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { text } = useBookingLanguage();
  const { bookings } = useBooking();
  const { favoriteIds } = useFavorites();
  const { profile, haircut } = useProfile();
  const preferred =
    haircuts.find(item => item.id === haircut.preferredId) ?? haircuts[0];
  const previous = [...bookings]
    .filter(
      item => item.status === 'completed' && item.haircutId !== preferred.id,
    )
    .sort((a, b) => b.dateKey.localeCompare(a.dateKey))
    .map(item => haircuts.find(cut => cut.id === item.haircutId)?.name);
  const dial = COUNTRIES.find(item => item.code === profile.countryCode)?.dial;

  const soon = (title: string) => Alert.alert(title, text.notBuilt);

  const stats: { icon: IconName; value: number; label: string }[] = [
    {
      icon: 'calendar',
      value: bookings.filter(item => item.status !== 'cancelled').length,
      label: text.statBookings,
    },
    {
      icon: 'scissors',
      value: bookings.filter(item => item.status === 'completed').length,
      label: text.statCompleted,
    },
    { icon: 'heart', value: favoriteIds.length, label: text.statFavourites },
  ];

  const openAppointments = () => navigation.navigate('Bookings');

  const account: Row[] = [
    {
      icon: 'person',
      title: text.personal,
      hint: text.personalHint,
      onPress: () => navigation.navigate('EditProfile'),
    },
    {
      icon: 'calendar',
      title: text.myAppointments,
      hint: text.myAppointmentsHint,
      onPress: openAppointments,
    },
    {
      icon: 'heart',
      title: text.favourites,
      hint: text.favouritesHint,
      onPress: () => navigation.navigate('Explore', { view: 'favorites' }),
    },
    {
      icon: 'history',
      title: text.history,
      hint: text.historyHint,
      onPress: openAppointments,
    },
    {
      icon: 'bell',
      title: text.notifications,
      hint: text.notificationsHint,
      onPress: () => navigation.navigate('HomeTab', { view: 'notifications' }),
    },
    {
      icon: 'gallery',
      title: text.photos,
      hint: text.photosHint,
      onPress: () => navigation.navigate('Profile', { view: 'photos' }),
    },
    {
      icon: 'star',
      title: text.reviews.title,
      hint: text.reviews.menuHint,
      onPress: () => navigation.navigate('Profile', { view: 'reviews' }),
    },
    {
      icon: 'gift',
      title: text.loyalty.title,
      hint: text.loyalty.menuHint,
      onPress: () => navigation.navigate('Profile', { view: 'loyalty' }),
    },
    {
      icon: 'userPlus',
      title: text.invite.title,
      hint: text.invite.menuHint,
      onPress: () => navigation.navigate('Profile', { view: 'invite' }),
    },
  ];

  const security: Row[] = [
    { icon: 'lock', title: text.password, hint: text.passwordHint },
    { icon: 'devices', title: text.sessions, hint: text.sessionsHint },
    { icon: 'shieldLock', title: text.privacySettings },
    { icon: 'calendarNote', title: text.termsAndConditions },
    { icon: 'shieldLock', title: text.privacyPolicy },
  ];

  const renderRows = (rows: Row[]) => (
    <Card style={styles.list}>
      {rows.map((row, index) => (
        <Pressable
          key={row.title}
          accessibilityRole="button"
          onPress={row.onPress ?? (() => soon(row.title))}
          style={[styles.listRow, index > 0 && styles.ruled]}
        >
          <Icon name={row.icon} color={colors.primary} />
          <View style={styles.flex}>
            <Text style={styles.value}>{row.title}</Text>
            {row.hint !== undefined && (
              <Text style={styles.caption}>{row.hint}</Text>
            )}
          </View>
          <Icon name="chevronRight" size={16} />
        </Pressable>
      ))}
    </Card>
  );

  const logOut = () =>
    Alert.alert(text.logOutTitle, undefined, [
      { text: text.keepSession, style: 'cancel' },
      {
        text: text.logOut,
        // Login belongs to the outer navigator, not the tabs.
        onPress: () =>
          navigation
            .getParent<NativeStackNavigationProp<RootStackParamList>>()
            ?.reset({ index: 0, routes: [{ name: 'Login' }] }),
      },
    ]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.md },
      ]}
    >
      <View style={styles.row}>
        <View style={styles.flex}>
          <Text style={styles.title} accessibilityRole="header">
            {text.myProfile}
          </Text>
          <Text style={styles.caption}>{text.profileHint}</Text>
        </View>
        <LanguageToggle />
      </View>

      <Card style={[styles.stack, styles.goldCard]}>
        <View style={styles.row}>
          <Avatar uri={profile.photoUri} size={64} />
          <View style={styles.flex}>
            <Text style={styles.name}>{profile.fullName}</Text>
            <Text style={styles.verified}>{text.verified}</Text>
            <Text style={styles.mono}>
              {dial} {profile.phone}
            </Text>
            <Text style={styles.caption}>{profile.email}</Text>
          </View>
        </View>
        <Button
          label={text.editProfile}
          icon={<Icon name="edit" size={16} color={colors.onPrimary} />}
          onPress={() => navigation.navigate('EditProfile')}
        />
      </Card>

      <View style={styles.row}>
        {stats.map(stat => (
          <Card key={stat.label} style={styles.stat}>
            <Icon name={stat.icon} size={18} color={colors.primary} />
            <Text style={styles.number}>{stat.value}</Text>
            <Text style={styles.caption}>{stat.label}</Text>
          </Card>
        ))}
      </View>

      <Card style={styles.stack}>
        <View style={styles.spread}>
          <Text style={styles.heading}>{text.haircutProfile}</Text>
          <Text style={styles.goldMono}>
            {preferred.price ?? text.onRequest}
          </Text>
        </View>
        <View style={[styles.row, styles.box]}>
          <View style={styles.flex}>
            <Text style={styles.caption}>{text.favouriteStyle}</Text>
            <Text style={[styles.value, styles.gold]}>{preferred.name}</Text>
          </View>
          <View style={styles.flex}>
            <Text style={styles.caption}>{text.preferredLength}</Text>
            <Text style={styles.value}>
              {text.lengths[haircut.preferences.length]}
            </Text>
          </View>
        </View>
        <Text style={styles.caption}>
          {text.previousStyles}: {[...new Set(previous)].slice(0, 2).join(', ')}
        </Text>
        <Text style={styles.body}>
          {text.notes}: {haircut.preferences.instructions}
        </Text>
        <View style={styles.row}>
          {haircut.photos.slice(0, 3).map(photo => (
            <Image key={photo.id} source={photo.source} style={styles.photo} />
          ))}
          <Text style={styles.mono}>
            {text.refPhotos(haircut.photos.length)}
          </Text>
        </View>
        <Button
          label={text.manageHaircut}
          variant="outline"
          onPress={() => navigation.navigate('HaircutProfile')}
        />
      </Card>

      <Text style={styles.section}>{text.accountSection}</Text>
      {renderRows(account)}

      <Text style={styles.section}>{text.securitySection}</Text>
      {renderRows(security)}
      <Card style={styles.spread}>
        <View style={styles.flex}>
          <Text style={styles.value}>{text.languagePref}</Text>
          <Text style={styles.caption}>{text.languageHint}</Text>
        </View>
        <LanguageToggle />
      </Card>

      <Pressable
        accessibilityRole="button"
        onPress={logOut}
        style={styles.action}
      >
        <Text style={styles.value}>{text.logOut}</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => Alert.alert(text.deleteAccount, text.deleteSoon)}
        style={[styles.action, styles.danger]}
      >
        <Text style={styles.value}>{text.deleteAccount}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  spread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  stack: { gap: spacing.sm },
  content: {
    gap: spacing.md,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.xl,
  },
  title: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 22,
  },
  name: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 22,
  },
  heading: {
    color: colors.onSurface,
    fontFamily: fonts.headline,
    fontSize: 18,
  },
  value: { color: colors.onSurface, fontFamily: fonts.label, fontSize: 14 },
  body: {
    color: colors.onSurface,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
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
  gold: { color: colors.primary },
  goldCard: { borderColor: colors.primary },
  verified: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.success,
    color: colors.success,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  stat: { flex: 1, alignItems: 'center', gap: spacing.xs },
  number: {
    color: colors.onSurface,
    fontFamily: fonts.displayBold,
    fontSize: 22,
  },
  box: {
    alignItems: 'flex-start',
    padding: spacing.sm,
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surface,
  },
  photo: { width: 40, height: 40, borderRadius: radius.default },
  section: {
    color: colors.onSurfaceMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    letterSpacing: 0.5,
  },
  list: { padding: 0 },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
    minHeight: 54,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  ruled: { borderTopWidth: 1, borderTopColor: colors.outlineSubtle },
  action: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineSubtle,
    backgroundColor: colors.surfaceLow,
  },
  danger: { borderColor: colors.error },
});
