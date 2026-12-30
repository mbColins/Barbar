import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import {
  useFocusEffect,
  type CompositeScreenProps,
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback } from 'react';
import { BackHandler } from 'react-native';
import type { RootStackParamList, TabParamList } from '../navigation';
import { InviteScreen } from './InviteScreen';
import { LoyaltyScreen } from './LoyaltyScreen';
import { ProfileScreen } from './ProfileScreen';
import { ReferencePhotosScreen } from './ReferencePhotosScreen';
import { ReviewsScreen } from './ReviewsScreen';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Profile'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function ProfileTab(props: Props) {
  const { navigation, route } = props;
  const params = route.params;
  const view = params?.view;

  const back = useCallback(() => {
    navigation.setParams({
      view: undefined,
      from: undefined,
      add: undefined,
      choose: undefined,
    });
    if (params?.from === 'haircut') {
      navigation.navigate('HaircutProfile');
    }
  }, [navigation, params?.from]);

  const started = useCallback(
    () => navigation.setParams({ add: undefined, choose: undefined }),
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

  if (!view) {
    return <ProfileScreen {...props} />;
  }
  if (view === 'loyalty') {
    return (
      <LoyaltyScreen
        onBack={back}
        onInvite={() => navigation.setParams({ view: 'invite' })}
      />
    );
  }
  if (view === 'invite') {
    return <InviteScreen onBack={back} />;
  }
  if (view === 'reviews') {
    return <ReviewsScreen onBack={back} />;
  }

  return (
    <ReferencePhotosScreen
      onBack={back}
      startAdding={params?.add}
      startChoosing={params?.choose}
      onStarted={started}
      onBook={(haircutId, photoId) =>
        navigation.navigate('BookingDate', { haircutId, photoId })
      }
    />
  );
}
