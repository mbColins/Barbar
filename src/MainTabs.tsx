import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Icon, type IconName } from './components/Icon';
import type { TabParamList } from './navigation';
import { BookingsScreen } from './screens/BookingsScreen';
import { ExploreTab } from './screens/ExploreTab';
import { HomeTabScreen } from './screens/HomeTabScreen';
import { ProfileTab } from './screens/ProfileTab';
import { QueueScreen } from './screens/QueueScreen';
import { colors, fonts } from './theme';

const Tab = createBottomTabNavigator<TabParamList>();

const ICONS: Record<keyof TabParamList, IconName> = {
  HomeTab: 'home',
  Explore: 'scissors',
  Bookings: 'calendar',
  Queue: 'clock',
  Profile: 'person',
};

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.onSurfaceMuted,
        tabBarStyle: {
          backgroundColor: colors.surfaceLow,
          borderTopColor: colors.outlineSubtle,
        },
        tabBarLabelStyle: { fontFamily: fonts.body, fontSize: 12 },
        tabBarIcon: ({ color }) => (
          <Icon name={ICONS[route.name]} size={22} color={String(color)} />
        ),
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeTabScreen}
        options={{ title: 'Home' }}
        listeners={({ navigation }) => ({
          // Tapping the tab always shows Home itself.
          tabPress: () => navigation.setParams({ view: undefined }),
        })}
      />
      <Tab.Screen
        name="Explore"
        component={ExploreTab}
        listeners={({ navigation }) => ({
          // Tapping the tab always shows Explore itself.
          tabPress: () => navigation.setParams({ view: undefined }),
        })}
      />
      <Tab.Screen name="Bookings" component={BookingsScreen} />
      <Tab.Screen name="Queue" component={QueueScreen} />
      <Tab.Screen
        name="Profile"
        component={ProfileTab}
        listeners={({ navigation }) => ({
          // Tapping the tab always shows the profile itself.
          tabPress: () => navigation.setParams({ view: undefined }),
        })}
      />
    </Tab.Navigator>
  );
}
