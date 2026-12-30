import ReactTestRenderer from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NotificationsProvider } from '../src/NotificationsContext';
import { NotificationsScreen } from '../src/screens/NotificationsScreen';

test('opening a notification marks it read', async () => {
  const onOpenAppointment = jest.fn();
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <NotificationsProvider>
          <NotificationsScreen
            onBack={jest.fn()}
            onOpenAppointment={onOpenAppointment}
          />
        </NotificationsProvider>
      </SafeAreaProvider>,
    );
  });
  const output = () => JSON.stringify(renderer.toJSON());
  expect(output()).toContain('4 unread');

  await ReactTestRenderer.act(() => {
    renderer.root
      .findAll(node =>
        String(node.props.accessibilityLabel).startsWith('One Customer Ahead'),
      )[0]
      .props.onPress();
  });
  expect(onOpenAppointment).toHaveBeenCalledWith('BB-20270112-0048');
  expect(output()).toContain('3 unread');
});
