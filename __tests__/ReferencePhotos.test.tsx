import { Alert } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ReactTestRenderer from 'react-test-renderer';
import { uploadPhoto } from '../src/data/photoUpload';
import { ProfileProvider, useProfile } from '../src/ProfileContext';
import { ReferencePhotosScreen } from '../src/screens/ReferencePhotosScreen';

jest.mock('../src/data/photoUpload', () => ({ uploadPhoto: jest.fn() }));

let count = 0;
const onBook = jest.fn();

async function render() {
  const Spy = () => {
    count = useProfile().haircut.photos.length;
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
        <ProfileProvider>
          <Spy />
          <ReferencePhotosScreen onBack={jest.fn()} onBook={onBook} />
        </ProfileProvider>
      </SafeAreaProvider>,
    );
  });
  const find = (match: (props: Record<string, any>) => boolean) =>
    renderer.root.findAll(
      node => node.props.onPress !== undefined && match(node.props),
    )[0];
  const withText = (label: string) =>
    renderer.root
      .findAll(node => node.props.accessibilityRole === 'button')
      .find(node => node.findAll(c => c.props.children === label).length > 0)!;
  const press = async (target: ReactTestRenderer.ReactTestInstance) => {
    await ReactTestRenderer.act(async () => {
      await target.props.onPress();
    });
  };
  const byLabel = (label: string) =>
    find(props => props.accessibilityLabel === label);
  return { renderer, withText, byLabel, press };
}

test('a saved photo can be attached to a booking', async () => {
  const { withText, byLabel, press } = await render();
  await press(byLabel('Clean Buzz Cut'));
  await press(withText('Use for Booking'));
  await press(withText('Low Taper'));
  expect(onBook).toHaveBeenCalledWith('low-taper', 'buzz-cut');
});

test('deleting a photo asks first', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const { withText, byLabel, press } = await render();
  await press(byLabel('Clean Buzz Cut'));
  await press(withText('Remove from saved photos'));
  expect(count).toBe(8);
  const remove = alert.mock.calls[0][2]!.find(b => b.style === 'destructive')!;
  await ReactTestRenderer.act(() => remove.onPress!());
  expect(count).toBe(7);
  alert.mockRestore();
});

test('a failed upload can be retried', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  jest.mocked(launchImageLibrary).mockResolvedValue({
    assets: [{ uri: 'file:///cut.jpg', type: 'image/jpeg', fileSize: 1000 }],
  });
  jest
    .mocked(uploadPhoto)
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce('file:///cut.jpg');
  const { withText, press } = await render();
  await press(withText('Add Photo'));
  await press(withText('Choose from gallery'));
  await press(withText('Waves'));
  await press(withText('Save Photo'));
  expect(count).toBe(8);
  await press(withText('Retry'));
  expect(count).toBe(9);
  alert.mockRestore();
});
