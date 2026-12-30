import { Alert, TextInput } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ReactTestRenderer from 'react-test-renderer';
import { ReviewsProvider, useReviews } from '../src/ReviewsContext';
import { ReviewsScreen } from '../src/screens/ReviewsScreen';
import type { Review } from '../src/data/reviews';

let reviews: Review[] = [];

async function render() {
  const Spy = () => {
    reviews = useReviews().reviews;
    return null;
  };
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <ReviewsProvider>
          <Spy />
          <ReviewsScreen onBack={jest.fn()} />
        </ReviewsProvider>
      </SafeAreaProvider>,
    );
  });
  const buttons = () =>
    renderer.root.findAll(
      node =>
        node.props.accessibilityRole === 'button' &&
        node.props.onPress !== undefined,
    );
  const press = async (label: string) => {
    const target = buttons().find(
      node =>
        node.props.accessibilityLabel === label ||
        node.findAll(c => c.props.children === label).length > 0,
    )!;
    await ReactTestRenderer.act(() => target.props.onPress());
  };
  return { renderer, press };
}

beforeAll(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 30) });
});
afterAll(() => {
  jest.useRealTimers();
});

test('a recent visit can be rated, once a star is chosen', async () => {
  const { renderer, press } = await render();
  await press('Rate Your Experience');
  await press('4 stars');
  await ReactTestRenderer.act(() => {
    renderer.root.findByType(TextInput).props.onChangeText(' Sharp. ');
  });
  await press('Submit Review');
  expect(reviews).toHaveLength(4);
  expect(reviews[3]).toMatchObject({
    reference: 'BB-20261226-0001',
    rating: 4,
    comment: 'Sharp.',
    status: 'saved',
  });
});

test('deleting a review asks first', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const { press } = await render();
  await press('Delete: Mid Fade');
  expect(reviews).toHaveLength(3);
  const remove = alert.mock.calls[0][2]!.find(b => b.style === 'destructive')!;
  await ReactTestRenderer.act(() => remove.onPress!());
  expect(reviews).toHaveLength(2);
  alert.mockRestore();
});
