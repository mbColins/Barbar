import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, TabParamList } from '../navigation';
import { ExploreScreen } from './ExploreScreen';
import { FavoritesScreen } from './FavoritesScreen';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Explore'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function ExploreTab(props: Props) {
  const { navigation, route } = props;

  if (route.params?.view !== 'favorites') {
    return <ExploreScreen {...props} />;
  }

  return (
    <FavoritesScreen
      onBack={() => {
        navigation.setParams({ view: undefined });
        navigation.navigate('HomeTab');
      }}
      onExplore={() => navigation.setParams({ view: undefined })}
      onBook={cut => navigation.navigate('BookingDate', { haircutId: cut.id })}
      onOpen={cut => navigation.navigate('HaircutDetails', { id: cut.id })}
    />
  );
}
