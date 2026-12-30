import Clipboard from '@react-native-clipboard/clipboard';
import { Linking } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ReactTestRenderer from 'react-test-renderer';
import { loadInviteLink } from '../src/data/referrals';
import { InviteScreen } from '../src/screens/InviteScreen';

jest.mock('../src/data/referrals', () => ({
  ...jest.requireActual('../src/data/referrals'),
  loadInviteLink: jest.fn(),
}));

test('without a link only the code can be used, until Retry works', async () => {
  jest
    .mocked(loadInviteLink)
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce('https://barberbook.example/join?ref=X');
  const copy = jest.spyOn(Clipboard, 'setString');
  const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue();
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <InviteScreen onBack={jest.fn()} />
      </SafeAreaProvider>,
    );
  });
  const button = (label: string) =>
    renderer.root
      .findAll(
        node =>
          node.props.accessibilityRole === 'button' &&
          node.props.onPress !== undefined,
      )
      .find(node => node.findAll(c => c.props.children === label).length > 0)!;
  const press = (label: string) =>
    ReactTestRenderer.act(async () => {
      await button(label).props.onPress();
    });

  expect(button('WhatsApp').props.disabled).toBe(true);
  await press('Copy Code');
  expect(copy).toHaveBeenCalledWith('JOE2026BB');

  await press('Retry');
  await press('WhatsApp');
  expect(openURL.mock.calls[0][0]).toContain('whatsapp://send?text=Hey');
  expect(openURL.mock.calls[0][0]).toContain(
    encodeURIComponent('https://barberbook.example/join?ref=X'),
  );
});
