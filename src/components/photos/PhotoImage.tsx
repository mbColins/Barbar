import { useState } from 'react';
import {
  Image,
  StyleSheet,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors } from '../../theme';

type Props = {
  source: ImageSourcePropType;
  style: StyleProp<ViewStyle>;
  contain?: boolean;
};

// A photo with a plain placeholder until it has loaded.
export function PhotoImage({ source, style, contain }: Props) {
  const [loaded, setLoaded] = useState(false);
  return (
    <View style={[!loaded && styles.skeleton, style]}>
      <Image
        source={source}
        onLoadEnd={() => setLoaded(true)}
        resizeMode={contain ? 'contain' : 'cover'}
        style={styles.image}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: { backgroundColor: colors.surfaceCard },
  image: { width: '100%', height: '100%' },
});
