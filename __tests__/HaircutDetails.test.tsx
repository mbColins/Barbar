import ReactTestRenderer from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FavoritesProvider } from '../src/FavoritesContext';
import { HaircutDetailsScreen } from '../src/screens/HaircutDetailsScreen';

test('switches between the haircut views', async () => {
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
          <HaircutDetailsScreen
            navigation={{ goBack: jest.fn() } as never}
            route={{ params: { id: 'low-fade' } } as never}
          />
        </FavoritesProvider>
      </SafeAreaProvider>,
    );
  });
  const output = () => JSON.stringify(renderer.toJSON());
  expect(output()).toContain('Front View');

  await ReactTestRenderer.act(() => {
    renderer.root
      .findAll(node => node.props.accessibilityLabel === 'Side View')[0]
      .props.onPress();
  });
  expect(output()).toContain('Low Fade, Side View');
});
