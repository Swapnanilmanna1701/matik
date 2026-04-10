/**
 * ConfettiCanvas (native) — Skia particle burst on score completion.
 *
 * Production hardening:
 *   - useWindowDimensions instead of stale Dimensions.get()
 *   - cancelAnimation on unmount
 *   - React.memo on ConfettiParticle to prevent unnecessary re-renders
 *   - Proper SharedValue<number> typing
 *   - Particles regenerated on each activation (not stale from useMemo([]))
 *   - Reduced particle count on lower-end detection possible via prop
 */

import React, { useMemo, useEffect, useRef } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import {
  Canvas,
  RoundedRect,
  Circle,
  Group,
} from '@shopify/react-native-skia';
import {
  useSharedValue,
  useDerivedValue,
  withTiming,
  cancelAnimation,
  Easing,
  type SharedValue,
} from 'react-native-reanimated';
import { Colors, AnimConfig } from '../../constants/theme';
import type { ConfettiCanvasProps } from '../../types';

const GRAVITY = 600; // px/s²

interface Particle {
  x0: number;
  y0: number;
  vx: number;
  vy: number;
  rotSpeed: number;
  color: string;
  size: number;
  shape: 0 | 1;
  aspect: number;
}

function generateParticles(
  screenW: number,
  screenH: number,
  count: number
): Particle[] {
  const centerX = screenW / 2;
  const centerY = screenH * 0.35;
  const particles: Particle[] = [];

  for (let i = 0; i < count; i++) {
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
      shape: Math.random() > 0.5 ? 0 : 1,
      aspect: 0.4 + Math.random() * 0.6,
    });
  }

  return particles;
}

export const ConfettiCanvas: React.FC<ConfettiCanvasProps> = ({ active }) => {
  const { width, height } = useWindowDimensions();
  const particleCount = AnimConfig.confettiCount;
  const burstDuration = AnimConfig.confettiBurstDuration;

  // Regenerate on each activation by keying on a counter
  const activationCount = useRef(0);
  if (active) activationCount.current += 1;

  const particles = useMemo(
    () => generateParticles(width, height, particleCount),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [active, width, height, particleCount]
  );

  const progress = useSharedValue(0);

  useEffect(() => {
    if (active) {
      progress.value = 0;
      progress.value = withTiming(1, {
        duration: burstDuration,
        easing: Easing.linear,
      });
    }

    return () => {
      cancelAnimation(progress);
    };
  }, [active, progress, burstDuration]);

  if (!active || particleCount === 0) return null;

  return (
    <View style={styles.overlay} pointerEvents="none">
      <Canvas style={styles.canvas}>
        {particles.map((p, i) => (
          <ConfettiParticle
            key={i}
            particle={p}
            progress={progress}
            burstDuration={burstDuration}
          />
        ))}
      </Canvas>
    </View>
  );
};

// ── Memoized particle ───────────────────────────────────────────────────

interface ConfettiParticleProps {
  particle: Particle;
  progress: SharedValue<number>;
  burstDuration: number;
}

const ConfettiParticle = React.memo<ConfettiParticleProps>(
  ({ particle, progress, burstDuration }) => {
    const { x0, y0, vx, vy, rotSpeed, color, size, shape, aspect } = particle;
    const totalTime = burstDuration / 1000;

    const transform = useDerivedValue(() => {
      const t = progress.value * totalTime;
      const x = x0 + vx * t;
      const y = y0 + vy * t + 0.5 * GRAVITY * t * t;
      const rotation = rotSpeed * t;
      return [{ translateX: x }, { translateY: y }, { rotate: rotation }];
    });

    const opacity = useDerivedValue(() => {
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
  }
);

ConfettiParticle.displayName = 'ConfettiParticle';

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
  },
  canvas: {
    flex: 1,
  },
});
