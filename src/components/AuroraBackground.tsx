/**
 * AuroraBackground — Slow-breathing color-shift gradient that fills the screen.
 *
 * Uses multiple overlapping Animated.Views with opacity cycling to create
 * the illusion of shifting aurora colors. Pure Reanimated, no LinearGradient.
 */

import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import { Colors } from '../constants/theme';

export const AuroraBackground: React.FC = () => {
  const glow1 = useSharedValue(0);
  const glow2 = useSharedValue(0);
  const glow3 = useSharedValue(0);

  useEffect(() => {
    // Three offset breathing glows — each fades in/out at different rates
    glow1.value = withRepeat(
      withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    glow2.value = withDelay(
      1400,
      withRepeat(
        withTiming(1, { duration: 5000, easing: Easing.inOut(Easing.sin) }),
        -1,
        true
      )
    );
    glow3.value = withDelay(
      2800,
      withRepeat(
        withTiming(1, { duration: 6000, easing: Easing.inOut(Easing.sin) }),
        -1,
        true
      )
    );

    return () => {
      cancelAnimation(glow1);
      cancelAnimation(glow2);
      cancelAnimation(glow3);
    };
  }, [glow1, glow2, glow3]);

  const style1 = useAnimatedStyle(() => ({
    opacity: glow1.value * 0.12,
  }));
  const style2 = useAnimatedStyle(() => ({
    opacity: glow2.value * 0.10,
  }));
  const style3 = useAnimatedStyle(() => ({
    opacity: glow3.value * 0.08,
  }));

  return (
    <View style={styles.container} pointerEvents="none">
      <Animated.View style={[styles.blob, styles.blob1, style1]} />
      <Animated.View style={[styles.blob, styles.blob2, style2]} />
      <Animated.View style={[styles.blob, styles.blob3, style3]} />
    </View>
  );
};

const BLOB_SIZE = 400;

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  blob: {
    position: 'absolute',
    width: BLOB_SIZE,
    height: BLOB_SIZE,
    borderRadius: BLOB_SIZE / 2,
  },
  blob1: {
    backgroundColor: Colors.neonCyan,
    top: -100,
    left: -100,
  },
  blob2: {
    backgroundColor: Colors.neonPurple,
    top: '40%',
    right: -120,
  },
  blob3: {
    backgroundColor: Colors.neonPink,
    bottom: -80,
    left: '20%',
  },
});
