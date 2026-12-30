import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import {
  useFocusEffect,
  type CompositeScreenProps,
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback } from 'react';
import { BackHandler } from 'react-native';
import type { RootStackParamList, TabParamList } from '../navigation';
import { HomeScreen } from './HomeScreen';
import { NotificationsScreen } from './NotificationsScreen';
import { OffersScreen } from './OffersScreen';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'HomeTab'>,
  NativeStackScreenProps<RootStackParamList>
>;

// Notifications and offers stay inside the Home tab, as in the design.
export function HomeTabScreen(props: Props) {
  const { navigation, route } = props;
  const view = route.params?.view;

  const back = useCallback(
    () => navigation.setParams({ view: undefined, open: undefined }),
    [navigation],
  );
  const opened = useCallback(
    () => navigation.setParams({ open: undefined }),
    [navigation],
  );

  // The hardware back button does the same as the one on the screen.
  useFocusEffect(
    useCallback(() => {
      if (!view) {
        return;
      }
      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        () => {
          back();
          return true;
        },
      );
      return () => subscription.remove();
    }, [view, back]),
  );

  if (view === 'offers') {
    return (
      <OffersScreen
        onBack={back}
        onNotifications={() => navigation.setParams({ view: 'notifications' })}
        openPromo={route.params?.open}
        onOpened={opened}
        onBook={(haircutId, promoId) =>
          navigation.navigate('BookingDate', { haircutId, promoId })
        }
      />
    );
  }
  if (view === 'notifications') {
    return (
      <NotificationsScreen
        onBack={back}
        onOpenAppointment={reference =>
          navigation.navigate('AppointmentDetails', { reference })
        }
      />
    );
  }
  return <HomeScreen {...props} />;
}
