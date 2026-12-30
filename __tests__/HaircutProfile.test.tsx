import ReactTestRenderer from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FavoritesProvider } from '../src/FavoritesContext';
import { ProfileProvider, useProfile } from '../src/ProfileContext';
import { HaircutProfileScreen } from '../src/screens/HaircutProfileScreen';

test('preferences change only in edit mode and are then saved', async () => {
  let fade = '';
  const Spy = () => {
    fade = useProfile().haircut.preferences.fade;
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
          <FavoritesProvider>
            <Spy />
            <HaircutProfileScreen
              navigation={{ goBack: jest.fn() } as never}
              route={{} as never}
            />
          </FavoritesProvider>
        </ProfileProvider>
      </SafeAreaProvider>,
    );
  });
  const button = (label: string) =>
    renderer.root
      .findAll(node => node.props.accessibilityRole === 'button')
      .find(node => node.findAll(c => c.props.children === label).length > 0)!;

  expect(button('Mid Fade').props.disabled).toBeDefined();
  await ReactTestRenderer.act(() => {
    button('Edit Preferences').props.onPress();
  });
  const chip = () =>
    renderer.root.findAll(
      node =>
        node.props.accessibilityState?.disabled === false &&
        node.props.onPress !== undefined &&
        node.findAll(c => c.props.children === 'High Fade').length > 0,
    )[0];
  await ReactTestRenderer.act(() => {
    chip().props.onPress();
  });
  expect(fade).toBe('low');
  await ReactTestRenderer.act(() => {
    button('Save Changes').props.onPress();
  });
  expect(fade).toBe('high');
});
