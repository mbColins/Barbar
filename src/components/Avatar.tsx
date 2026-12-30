import { Image, StyleSheet, View } from 'react-native';
import { colors, radius } from '../theme';
import { Icon } from './Icon';

type Props = {
  uri?: string | null; // undefined shows the sample photo, null none
  size: number;
};

export function Avatar({ uri, size }: Props) {
  const frame = [styles.frame, { width: size, height: size }];

  if (uri === null) {
    return (
      <View style={[frame, styles.empty]}>
        <Icon name="person" size={size / 2} />
      </View>
    );
  }
  return (
    <Image
      source={uri ? { uri } : require('../assets/profile-avatar.png')}
      style={frame}
    />
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceCard,
  },
});
