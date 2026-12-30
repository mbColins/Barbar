import ReactTestRenderer from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { isBirthDate } from '../src/auth/validation';
import { ProfileProvider, useProfile } from '../src/ProfileContext';
import { EditProfileScreen } from '../src/screens/EditProfileScreen';

test('accepts only real past birth dates', () => {
  expect(isBirthDate('05/14/1996')).toBe(true);
  expect(isBirthDate('02/30/1996')).toBe(false);
  expect(isBirthDate('05/14/2999')).toBe(false);
});

test('saves a new name', async () => {
  let saved = '';
  const Spy = () => {
    saved = useProfile().profile.fullName;
    return null;
  };
  const goBack = jest.fn();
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
          <EditProfileScreen
            navigation={{ goBack } as never}
            route={{} as never}
          />
        </ProfileProvider>
      </SafeAreaProvider>,
    );
  });

  await ReactTestRenderer.act(() => {
    renderer.root
      .findAll(node => node.props.accessibilityLabel === 'Full Name')
      .find(node => node.props.onChangeText)!
      .props.onChangeText('Jane Doe');
  });
  await ReactTestRenderer.act(() => {
    renderer.root
      .findAll(node => node.props.accessibilityRole === 'button')
      .find(
        node =>
          node.findAll(c => c.props.children === 'Save Changes').length > 0,
      )!
      .props.onPress();
  });
  expect(saved).toBe('Jane Doe');
  expect(goBack).toHaveBeenCalled();
});
