import { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  View,
} from 'react-native';
import { colors, radius } from '../theme';

const TRACK = 128;
const SEGMENT = 64;

export function LoadingBar() {
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let loop: Animated.CompositeAnimation | undefined;
    let cancelled = false;

    AccessibilityInfo.isReduceMotionEnabled().then(reduceMotion => {
      if (cancelled) {
        return;
      }
      if (reduceMotion) {
        progress.setValue(0.5);
        return;
      }
      const sweep = (toValue: number) =>
        Animated.timing(progress, {
          toValue,
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        });
      loop = Animated.loop(Animated.sequence([sweep(1), sweep(0)]));
      loop.start();
    });

    return () => {
      cancelled = true;
      loop?.stop();
    };
  }, [progress]);

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, TRACK - SEGMENT],
  });

  return (
    <View style={styles.track} accessibilityRole="progressbar">
      <Animated.View
        style={[styles.segment, { transform: [{ translateX }] }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: TRACK,
    height: 2,
    borderRadius: radius.full,
    backgroundColor: colors.outlineSubtle,
    overflow: 'hidden',
  },
  segment: {
    width: SEGMENT,
    height: 2,
    backgroundColor: colors.primary,
  },
});
