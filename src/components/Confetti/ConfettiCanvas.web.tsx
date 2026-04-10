/**
 * ConfettiCanvas fallback for platforms where @shopify/react-native-skia
 * is not available (e.g., web).
 *
 * Uses Reanimated-only approach: renders multiple Animated.View "particles"
 * with randomized physics trajectories.
 */

import React, { useMemo, useEffect } from 'react';
import { StyleSheet, Dimensions, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { Colors, AnimConfig } from '../../constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const PARTICLE_COUNT = 40; // fewer for perf on web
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

function generateParticles(): Particle[] {
  const particles: Particle[] = [];
  const centerX = SCREEN_WIDTH / 2;
  const centerY = SCREEN_HEIGHT * 0.35;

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

interface ConfettiCanvasProps {
  active: boolean;
}

export const ConfettiCanvas: React.FC<ConfettiCanvasProps> = ({ active }) => {
  const particles = useMemo(() => generateParticles(), []);

  if (!active) return null;

  return (
    <View style={styles.overlay} pointerEvents="none">
      {particles.map((p, i) => (
        <ConfettiParticle key={i} particle={p} />
      ))}
    </View>
  );
};

const ConfettiParticle: React.FC<{ particle: Particle }> = ({ particle }) => {
  const { x0, y0, vx, vy, rotSpeed, color, size } = particle;
  const totalTime = BURST_DURATION / 1000;
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(1, {
      duration: BURST_DURATION,
      easing: Easing.linear,
    });
  }, [progress]);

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
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
  },
});
