import ReactTestRenderer from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { addMinutes } from '../src/booking/slots';
import { BookingReviewScreen } from '../src/screens/BookingReviewScreen';

test('adds minutes to a time', () => {
  expect(addMinutes('14:00', 45)).toBe('14:45');
  expect(addMinutes('09:30', 45)).toBe('10:15');
});

test('needs the terms accepted before confirming', async () => {
  const reset = jest.fn();
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <BookingReviewScreen
          navigation={{ reset } as never}
          route={
            {
              params: {
                haircutId: 'low-fade',
                date: '2027-01-12',
                time: '14:00',
              },
            } as never
          }
        />
      </SafeAreaProvider>,
    );
  });
  const find = (label: string) =>
    renderer.root
      .findAll(node => node.props.accessibilityState !== undefined)
      .find(
        node =>
          node.props.accessibilityLabel === label ||
          node.findAll(child => child.props.children === label).length > 0,
      )!;
  expect(find('Confirm My Appointment').props.disabled).toBe(true);

  await ReactTestRenderer.act(() => {
    find(
      'I agree to the booking terms and cancellation policy.',
    ).props.onPress();
  });
  await ReactTestRenderer.act(() => {
    find('Confirm My Appointment').props.onPress();
  });
  expect(reset).toHaveBeenCalled();
});
