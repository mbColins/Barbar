import { Alert, type AlertButton } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BookingProvider } from '../src/booking/BookingContext';
import { QueueScreen } from '../src/screens/QueueScreen';

test('leaving the queue moves on to the following appointment', async () => {
  let buttons: AlertButton[] = [];
  jest.spyOn(Alert, 'alert').mockImplementation((_title, _body, options) => {
    buttons = options ?? [];
  });
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <BookingProvider>
          <QueueScreen
            navigation={{ navigate: jest.fn() } as never}
            route={{} as never}
          />
        </BookingProvider>
      </SafeAreaProvider>,
    );
  });
  const output = () => JSON.stringify(renderer.toJSON());
  expect(output()).toContain('2 customers ahead of you');

  await ReactTestRenderer.act(() => {
    renderer.root
      .findAll(node => node.props.accessibilityRole === 'button')
      .find(
        node =>
          node.findAll(c => c.props.children === 'Leave Queue').length > 0,
      )!
      .props.onPress();
  });
  await ReactTestRenderer.act(() => {
    buttons.find(button => button.style === 'destructive')!.onPress!();
  });
  expect(output()).toContain('1 customer ahead of you');
});
