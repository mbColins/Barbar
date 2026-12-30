import { Alert } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ReactTestRenderer from 'react-test-renderer';
import { LoyaltyProvider, useLoyalty } from '../src/LoyaltyContext';
import { LoyaltyScreen } from '../src/screens/LoyaltyScreen';

test('redeeming asks first, takes the points and gives a code', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  let state!: ReturnType<typeof useLoyalty>;
  const Spy = () => {
    state = useLoyalty();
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
        <LoyaltyProvider>
          <Spy />
          <LoyaltyScreen onBack={jest.fn()} />
        </LoyaltyProvider>
      </SafeAreaProvider>,
    );
  });
  const button = (label: string) =>
    renderer.root.findAll(
      node =>
        node.props.accessibilityLabel === label &&
        node.props.onPress !== undefined,
    )[0];

  expect(button('Redeem Priority Weekend Booking').props.disabled).toBe(true);
  await ReactTestRenderer.act(() =>
    button('Redeem Free Haircut').props.onPress(),
  );
  expect(state.balance).toBe(1250);
  await ReactTestRenderer.act(() => alert.mock.calls[0][2]![1].onPress!());
  expect(state.balance).toBe(50);
  expect(state.vouchers).toHaveLength(1);
  expect(state.activity[0].points).toBe(-1200);
  expect(button('Redeem Free Beard Trim').props.disabled).toBe(true);
  alert.mockRestore();
});
