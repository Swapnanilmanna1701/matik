/**
 * FloatingParticles — Ambient starfield dots drifting slowly upward.
 *
 * Each dot has randomized position, size, opacity, and drift speed.
 * Creates a space/cyber atmosphere behind the score reveal.
 * Pure Reanimated — no Skia on this one (it's ambient, not burst).
 */

import React, { useMemo, useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import { Colors, AnimConfig } from '../constants/theme';

interface DotConfig {
  x: number;
  y: number;
  size: number;
  baseOpacity: number;
  driftY: number;
  driftDuration: number;
  pulseDuration: number;
  delay: number;
  color: string;
}

function generateDots(w: number, h: number, count: number): DotConfig[] {
  const dots: DotConfig[] = [];
  const colors = [Colors.neonCyan, Colors.neonPurple, Colors.neonPink, Colors.neonGold];

  for (let i = 0; i < count; i++) {
    dots.push({
      x: Math.random() * w,
      y: Math.random() * h,
      size: 1.5 + Math.random() * 3,
      baseOpacity: 0.15 + Math.random() * 0.35,
      driftY: 30 + Math.random() * 60,
      driftDuration: 8000 + Math.random() * 12000,
      pulseDuration: 2000 + Math.random() * 3000,
      delay: Math.random() * 4000,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  }
  return dots;
}

export const FloatingParticles: React.FC = () => {
  const { width, height } = useWindowDimensions();
  const dots = useMemo(
    () => generateDots(width, height, AnimConfig.particleCount),
    [width, height]
  );

  if (AnimConfig.particleCount === 0) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      {dots.map((dot, i) => (
        <FloatingDot key={i} config={dot} />
      ))}
    </View>
  );
};

const FloatingDot = React.memo<{ config: DotConfig }>(({ config }) => {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(config.baseOpacity * 0.3);

  useEffect(() => {
    // Slow vertical drift
    translateY.value = withDelay(
      config.delay,
      withRepeat(
        withTiming(-config.driftY, {
          duration: config.driftDuration,
          easing: Easing.inOut(Easing.sin),
        }),
        -1,
        true
      )
    );

    // Gentle opacity pulse
    opacity.value = withDelay(
      config.delay,
      withRepeat(
        withTiming(config.baseOpacity, {
          duration: config.pulseDuration,
          easing: Easing.inOut(Easing.sin),
        }),
        -1,
        true
      )
    );

    return () => {
      cancelAnimation(translateY);
      cancelAnimation(opacity);
    };
  }, [translateY, opacity, config]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.dot,
        {
          left: config.x,
          top: config.y,
          width: config.size,
          height: config.size,
          borderRadius: config.size / 2,
          backgroundColor: config.color,
        },
        style,
      ]}
    />
  );
});

FloatingDot.displayName = 'FloatingDot';

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
  },
  dot: {
    position: 'absolute',
  },
});
