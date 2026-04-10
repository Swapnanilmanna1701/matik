/**
 * ConfettiCanvas (web) — Reanimated-only particle burst fallback.
 *
 * Used on web where @shopify/react-native-skia is unavailable.
 *
 * Production hardening:
 *   - useWindowDimensions instead of stale Dimensions.get()
 *   - Single shared progress value passed from parent (not per-particle)
 *   - cancelAnimation on unmount
 *   - React.memo on ConfettiParticle
 *   - Reduced particle count for web perf
 */

import React, { useMemo, useEffect, useRef } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  cancelAnimation,
  Easing,
  type SharedValue,
} from 'react-native-reanimated';
import { Colors, AnimConfig } from '../../constants/theme';
import type { ConfettiCanvasProps } from '../../types';

const PARTICLE_COUNT = 40; // fewer for web perf
const BURST_DURATION = AnimConfig.confettiBurstDuration;
const GRAVITY = 600;

interface Particle {
  x0: number;
  y0: number;
  vx: number;
  vy: number;
  rotSpeed: number;
  color: string;
  size: number;
}

function generateParticles(screenW: number, screenH: number): Particle[] {
  const centerX = screenW / 2;
  const centerY = screenH * 0.35;
  const particles: Particle[] = [];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 200 + Math.random() * 500;
    particles.push({
      x0: centerX + (Math.random() - 0.5) * 40,
      y0: centerY + (Math.random() - 0.5) * 20,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 300,
      rotSpeed: (Math.random() - 0.5) * 12,
      color: Colors.confetti[Math.floor(Math.random() * Colors.confetti.length)],
      size: 4 + Math.random() * 8,
    });
  }
  return particles;
}

export const ConfettiCanvas: React.FC<ConfettiCanvasProps> = ({ active }) => {
  const { width, height } = useWindowDimensions();
  const activationCount = useRef(0);
  if (active) activationCount.current += 1;

  const particles = useMemo(
    () => generateParticles(width, height),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [active, width, height]
  );

  const progress = useSharedValue(0);

  useEffect(() => {
    if (active) {
      progress.value = 0;
      progress.value = withTiming(1, {
        duration: BURST_DURATION,
        easing: Easing.linear,
      });
    }

    return () => {
      cancelAnimation(progress);
    };
  }, [active, progress]);

  if (!active) return null;

  return (
    <View style={styles.overlay} pointerEvents="none">
      {particles.map((p, i) => (
        <ConfettiParticle key={i} particle={p} progress={progress} />
      ))}
    </View>
  );
};

// ── Memoized particle ───────────────────────────────────────────────────

interface ConfettiParticleProps {
  particle: Particle;
  progress: SharedValue<number>;
}

const ConfettiParticle = React.memo<ConfettiParticleProps>(
  ({ particle, progress }) => {
    const { x0, y0, vx, vy, rotSpeed, color, size } = particle;
    const totalTime = BURST_DURATION / 1000;

    const style = useAnimatedStyle(() => {
      const t = progress.value * totalTime;
      const x = x0 + vx * t;
      const y = y0 + vy * t + 0.5 * GRAVITY * t * t;
      const rotation = rotSpeed * t;
      const fadeStart = 0.6;
      const opacity =
        progress.value < fadeStart
          ? 1
          : 1 - (progress.value - fadeStart) / (1 - fadeStart);

      return {
        position: 'absolute' as const,
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size * 0.6,
        borderRadius: 2,
        backgroundColor: color,
        opacity,
        transform: [{ rotate: `${rotation}rad` }],
      };
    });

    return <Animated.View style={style} />;
  }
);

ConfettiParticle.displayName = 'ConfettiParticle';

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
  },
});
