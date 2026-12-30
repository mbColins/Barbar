import { Alert, type AlertButton } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BookingProvider } from '../src/booking/BookingContext';
import { AppointmentDetailsScreen } from '../src/screens/AppointmentDetailsScreen';

test('cancels the appointment only after confirmation', async () => {
  let buttons: AlertButton[] = [];
  jest.spyOn(Alert, 'alert').mockImplementation((_title, _body, options) => {
    buttons = options ?? [];
  });
  const popTo = jest.fn();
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
          <AppointmentDetailsScreen
            navigation={{ popTo } as never}
            route={{ params: { reference: 'BB-20270112-0048' } } as never}
          />
        </BookingProvider>
      </SafeAreaProvider>,
    );
  });
  const output = () => JSON.stringify(renderer.toJSON());
  expect(output()).toContain('BB-20270112-0048');

  await ReactTestRenderer.act(() => {
    renderer.root
      .findAll(node => node.props.accessibilityRole === 'button')
      .find(
        node => node.findAll(c => c.props.children === 'Cancel').length > 0,
      )!
      .props.onPress();
  });
  expect(popTo).not.toHaveBeenCalled();

  await ReactTestRenderer.act(() => {
    buttons.find(button => button.style === 'destructive')!.onPress!();
  });
  expect(popTo).toHaveBeenCalled();
  expect(output()).not.toContain('BB-20270112-0048');
});
