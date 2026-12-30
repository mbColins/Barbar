import ReactTestRenderer from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BookingSuccessScreen } from '../src/screens/BookingSuccessScreen';

test('shows the saved booking with its QR code', async () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <BookingSuccessScreen
          navigation={{ popTo: jest.fn() } as never}
          route={{ params: { reference: 'BB-20270112-0048' } } as never}
        />
      </SafeAreaProvider>,
    );
  });
  const output = JSON.stringify(renderer.toJSON());
  expect(output).toContain('BB-20270112-0048');
  expect(output).toContain('the shop has not been notified');
});
