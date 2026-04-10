/**
 * ConfettiCanvas — Bonus Skia particle burst when the score finishes counting.
 *
 * Uses @shopify/react-native-skia Canvas with manual frame-based animation.
 * Each particle has:
 *   - Randomized initial velocity (direction + speed)
 *   - Gravity pull downward
 *   - Rotation that spins over time
 *   - Fade-out as particles age
 *   - Random color from the Matiks palette
 *   - Random size (small rectangles / circles)
 *
 * The canvas is overlaid absolutely and is pointer-events: none so it
 * doesn't block interactions below.
 */

import React, { useMemo, useCallback } from 'react';
import { StyleSheet, Dimensions, View } from 'react-native';
import {
  Canvas,
  RoundedRect,
  Circle,
  Group,
} from '@shopify/react-native-skia';
import { useSharedValue, useDerivedValue, withTiming, Easing } from 'react-native-reanimated';
import { Colors, AnimConfig } from '../../constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const PARTICLE_COUNT = AnimConfig.confettiCount;
const BURST_DURATION = AnimConfig.confettiBurstDuration;
const GRAVITY = 600; // px/s²

interface Particle {
  /** Initial x position */
  x0: number;
  /** Initial y position */
  y0: number;
  /** Initial velocity x (px/s) */
  vx: number;
  /** Initial velocity y (px/s, negative = upward) */
  vy: number;
  /** Rotation speed (rad/s) */
  rotSpeed: number;
  /** Particle color */
  color: string;
  /** Particle size */
  size: number;
  /** Shape: 0 = rect, 1 = circle */
  shape: 0 | 1;
  /** Particle width/height ratio for rect */
  aspect: number;
}

/** Generate all particles up front with randomized properties */
function generateParticles(): Particle[] {
  const particles: Particle[] = [];
  const centerX = SCREEN_WIDTH / 2;
  const centerY = SCREEN_HEIGHT * 0.35; // burst origin near score area

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const angle = Math.random() * Math.PI * 2; // random direction
    const speed = 200 + Math.random() * 500; // 200–700 px/s

    particles.push({
      x0: centerX + (Math.random() - 0.5) * 40,
      y0: centerY + (Math.random() - 0.5) * 20,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 300, // bias upward
      rotSpeed: (Math.random() - 0.5) * 12, // -6 to +6 rad/s
      color: Colors.confetti[Math.floor(Math.random() * Colors.confetti.length)],
      size: 4 + Math.random() * 8,
      shape: Math.random() > 0.5 ? 0 : 1,
      aspect: 0.4 + Math.random() * 0.6,
    });
  }

  return particles;
}

interface ConfettiCanvasProps {
  /** Trigger the burst */
  active: boolean;
}

/**
 * Lightweight Skia-based confetti.
 *
 * Because react-native-skia's declarative API doesn't natively support
 * per-frame physics, we use a time-based approach: each particle's position
 * is computed as a function of elapsed time using basic kinematics:
 *   x(t) = x0 + vx * t
 *   y(t) = y0 + vy * t + 0.5 * g * t²
 *
 * We drive the animation with a Reanimated shared value that goes 0 → 1
 * over BURST_DURATION, then each particle computes its own (x, y, rotation, opacity)
 * from that progress value.
 */
export const ConfettiCanvas: React.FC<ConfettiCanvasProps> = ({ active }) => {
  const particles = useMemo(() => generateParticles(), []);
  const progress = useSharedValue(0);

  React.useEffect(() => {
    if (active) {
      progress.value = 0;
      progress.value = withTiming(1, {
        duration: BURST_DURATION,
        easing: Easing.linear,
      });
    }
  }, [active, progress]);

  if (!active) return null;

  return (
    <View style={styles.overlay} pointerEvents="none">
      <Canvas style={styles.canvas}>
        {particles.map((p, i) => (
          <ConfettiParticle key={i} particle={p} progress={progress} />
        ))}
      </Canvas>
    </View>
  );
};

/**
 * Individual particle rendered by Skia.
 * Position derived from shared progress value.
 */
interface ConfettiParticleProps {
  particle: Particle;
  progress: { value: number };
}

const ConfettiParticle: React.FC<ConfettiParticleProps> = ({ particle, progress }) => {
  const { x0, y0, vx, vy, rotSpeed, color, size, shape, aspect } = particle;
  const totalTime = BURST_DURATION / 1000; // seconds

  // Derive transform from progress
  const transform = useDerivedValue(() => {
    const t = progress.value * totalTime;
    const x = x0 + vx * t;
    const y = y0 + vy * t + 0.5 * GRAVITY * t * t;
    const rotation = rotSpeed * t;
    return [{ translateX: x }, { translateY: y }, { rotate: rotation }];
  });

  const opacity = useDerivedValue(() => {
    // Fade out in the last 40% of the animation
    const fadeStart = 0.6;
    if (progress.value < fadeStart) return 1;
    return 1 - (progress.value - fadeStart) / (1 - fadeStart);
  });

  if (shape === 1) {
    return (
      <Group transform={transform} opacity={opacity}>
        <Circle cx={0} cy={0} r={size / 2} color={color} />
      </Group>
    );
  }

  return (
    <Group transform={transform} opacity={opacity}>
      <RoundedRect
        x={-size / 2}
        y={-(size * aspect) / 2}
        width={size}
        height={size * aspect}
        r={1.5}
        color={color}
      />
    </Group>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
  },
  canvas: {
    flex: 1,
  },
});
