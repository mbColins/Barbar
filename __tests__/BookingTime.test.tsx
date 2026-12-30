import ReactTestRenderer from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { fromDateKey, hasPassed, toDateKey } from '../src/booking/slots';
import { BookingTimeScreen } from '../src/screens/BookingTimeScreen';

test('a date survives the trip between screens', () => {
  expect(toDateKey(fromDateKey('2027-01-12'))).toBe('2027-01-12');
});

test('slots earlier today have passed', () => {
  const now = new Date(2026, 11, 30, 12, 0);
  expect(hasPassed(now, '11:00', now)).toBe(true);
  expect(hasPassed(now, '13:00', now)).toBe(false);
});

test('counts the open slots and records a choice', async () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <BookingTimeScreen
          navigation={{ goBack: jest.fn() } as never}
          route={
            { params: { haircutId: 'low-fade', date: '2099-01-13' } } as never
          }
        />
      </SafeAreaProvider>,
    );
  });
  const output = () => JSON.stringify(renderer.toJSON());
  expect(output()).toContain('12 slots open');

  await ReactTestRenderer.act(() => {
    renderer.root
      .findAll(node => node.props.accessibilityLabel === '14:00')
      .find(node => node.props.onPress)!
      .props.onPress();
  });
  expect(output()).toContain('Tap continue to confirm');
});
