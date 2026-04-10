/**
 * GlowRing — Pulsing radial neon glow ring behind the score counter.
 *
 * Two concentric rings scale and pulse in opacity, creating a
 * "power-up" charging effect. Colors shift between cyan and purple.
 */

import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  withSequence,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import { Colors, AnimConfig } from '../constants/theme';

interface GlowRingProps {
  active: boolean;
  /** Triggers the burst flash when score lands */
  burst?: boolean;
}

export const GlowRing: React.FC<GlowRingProps> = ({ active, burst = false }) => {
  const ring1Scale = useSharedValue(0.5);
  const ring1Opacity = useSharedValue(0);
  const ring2Scale = useSharedValue(0.3);
  const ring2Opacity = useSharedValue(0);
  const burstScale = useSharedValue(0);
  const burstOpacity = useSharedValue(0);

  useEffect(() => {
    if (!active) return;

    const dur = AnimConfig.glowPulseDuration;
    if (dur === 0) return;

    // Ring 1: slow pulse
    ring1Opacity.value = withRepeat(
      withTiming(0.5, { duration: dur, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    ring1Scale.value = withRepeat(
      withTiming(1.1, { duration: dur, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );

    // Ring 2: offset pulse
    ring2Opacity.value = withDelay(
      dur / 2,
      withRepeat(
        withTiming(0.35, { duration: dur * 1.2, easing: Easing.inOut(Easing.sin) }),
        -1,
        true
      )
    );
    ring2Scale.value = withDelay(
      dur / 2,
      withRepeat(
        withTiming(1.3, { duration: dur * 1.2, easing: Easing.inOut(Easing.sin) }),
        -1,
        true
      )
    );

    return () => {
      cancelAnimation(ring1Scale);
      cancelAnimation(ring1Opacity);
      cancelAnimation(ring2Scale);
      cancelAnimation(ring2Opacity);
    };
  }, [active, ring1Scale, ring1Opacity, ring2Scale, ring2Opacity]);

  // Burst flash when score lands
  useEffect(() => {
    if (!burst) return;

    burstScale.value = withSequence(
      withTiming(2.5, { duration: 200, easing: Easing.out(Easing.cubic) }),
      withTiming(0, { duration: 600, easing: Easing.in(Easing.cubic) })
    );
    burstOpacity.value = withSequence(
      withTiming(0.7, { duration: 100 }),
      withTiming(0, { duration: 700 })
    );

    return () => {
      cancelAnimation(burstScale);
      cancelAnimation(burstOpacity);
    };
  }, [burst, burstScale, burstOpacity]);

  const ring1Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring1Scale.value }],
    opacity: ring1Opacity.value,
  }));

  const ring2Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring2Scale.value }],
    opacity: ring2Opacity.value,
  }));

  const burstStyle = useAnimatedStyle(() => ({
    transform: [{ scale: burstScale.value }],
    opacity: burstOpacity.value,
  }));

  if (!active) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      <Animated.View style={[styles.ring, styles.ring1, ring1Style]} />
      <Animated.View style={[styles.ring, styles.ring2, ring2Style]} />
      <Animated.View style={[styles.ring, styles.burst, burstStyle]} />
    </View>
  );
};

const RING_SIZE = 280;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
  },
  ring1: {
    backgroundColor: Colors.glowCyan,
  },
  ring2: {
    backgroundColor: Colors.glowPurple,
  },
  burst: {
    backgroundColor: Colors.neonCyan,
    width: RING_SIZE * 1.5,
    height: RING_SIZE * 1.5,
    borderRadius: (RING_SIZE * 1.5) / 2,
  },
});
