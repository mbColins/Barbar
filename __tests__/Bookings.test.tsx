import { Alert, type AlertButton } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BookingProvider } from '../src/booking/BookingContext';
import { BookingsScreen } from '../src/screens/BookingsScreen';

test('moves a cancelled appointment to the Cancelled tab', async () => {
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
          <BookingsScreen
            navigation={{ navigate: jest.fn() } as never}
            route={{} as never}
          />
        </BookingProvider>
      </SafeAreaProvider>,
    );
  });
  await ReactTestRenderer.act(() => {
    renderer.root
      .findAll(
        node =>
          node.props.accessibilityLabel === 'More options for BB-20270124-0019',
      )[0]
      .props.onPress();
  });
  await ReactTestRenderer.act(() => {
    buttons.find(button => button.style === 'destructive')!.onPress!();
  });
  await ReactTestRenderer.act(() => {
    buttons.find(button => button.style === 'destructive')!.onPress!();
  });

  const output = JSON.stringify(renderer.toJSON());
  expect(output).not.toContain('BB-20270124-0019');
  expect(output).toContain('BB-20270112-0048');
});
