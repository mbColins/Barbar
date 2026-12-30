import { NavigationContainer } from '@react-navigation/native';
import ReactTestRenderer from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FavoritesProvider } from '../src/FavoritesContext';
import { MainTabs } from '../src/MainTabs';
import { ProfileScreen } from '../src/screens/ProfileScreen';
import { ExploreScreen } from '../src/screens/ExploreScreen';
import { FavoritesScreen } from '../src/screens/FavoritesScreen';

jest.useFakeTimers();

test('shows the home screen with its sample data', async () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <FavoritesProvider>
          <NavigationContainer>
            <MainTabs />
          </NavigationContainer>
        </FavoritesProvider>
      </SafeAreaProvider>,
    );
  });

  const output = JSON.stringify(renderer.toJSON());
  expect(output).toContain('Live Queue Status');
  expect(output).toContain('BB-20270112-0048');
});

test('filters haircuts on Explore', async () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <FavoritesProvider>
          <ExploreScreen
            navigation={{ navigate: jest.fn() } as never}
            route={{} as never}
          />
        </FavoritesProvider>
      </SafeAreaProvider>,
    );
  });

  await ReactTestRenderer.act(() => {
    renderer.root
      .findAll(node => node.props.accessibilityLabel === 'Search styles')
      .find(node => node.props.onChangeText)!
      .props.onChangeText('taper');
  });

  const output = JSON.stringify(renderer.toJSON());
  expect(output).toContain('Afro Taper details');
  expect(output).not.toContain('Buzz Cut details');
});

test('removes a haircut from Favorites', async () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <FavoritesProvider>
          <FavoritesScreen
            onBack={jest.fn()}
            onExplore={jest.fn()}
            onOpen={jest.fn()}
            onBook={jest.fn()}
          />
        </FavoritesProvider>
      </SafeAreaProvider>,
    );
  });
  const output = () => JSON.stringify(renderer.toJSON());
  expect(output()).toContain('Skin Fade details');

  await ReactTestRenderer.act(() => {
    renderer.root
      .findAll(
        node =>
          node.props.accessibilityLabel === 'Remove Skin Fade from favorites',
      )[0]
      .props.onPress();
  });
  expect(output()).not.toContain('Skin Fade details');
});

test('shows the profile with live counts', async () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <FavoritesProvider>
          <ProfileScreen
            navigation={{ navigate: jest.fn() } as never}
            route={{} as never}
          />
        </FavoritesProvider>
      </SafeAreaProvider>,
    );
  });
  const output = JSON.stringify(renderer.toJSON());
  expect(output).toContain('James Anderson');
  expect(output).toContain('My Haircut Profile');
});
