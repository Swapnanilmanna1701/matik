/**
 * AvatarRing — Futuristic avatar with:
 *   1. Orbiting neon dots that rotate around the avatar
 *   2. Pulsing outer ring glow
 *   3. Scale-in entrance with spring bounce
 */

import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSpring,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import { Colors, FontSize, FontWeight, neonGlow } from '../constants/theme';

interface AvatarRingProps {
  initial: string;
  visible: boolean;
}

const RING_SIZE = 56;
const DOT_COUNT = 3;
const ORBIT_RADIUS = RING_SIZE / 2 + 8;

export const AvatarRing: React.FC<AvatarRingProps> = ({ initial, visible }) => {
  const entryScale = useSharedValue(0);
  const orbitRotation = useSharedValue(0);
  const ringGlow = useSharedValue(0);

  useEffect(() => {
    if (!visible) return;

    entryScale.value = withSpring(1, { damping: 8, stiffness: 150, mass: 0.6 });

    // Orbit rotation: continuous 360-degree loop
    orbitRotation.value = withRepeat(
      withTiming(360, { duration: 6000, easing: Easing.linear }),
      -1,
      false
    );

    // Ring glow pulse
    ringGlow.value = withRepeat(
      withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );

    return () => {
      cancelAnimation(entryScale);
      cancelAnimation(orbitRotation);
      cancelAnimation(ringGlow);
    };
  }, [visible, entryScale, orbitRotation, ringGlow]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: entryScale.value }],
  }));

  // Generate orbiting dots
  const dots = Array.from({ length: DOT_COUNT }, (_, i) => {
    const baseAngle = (i / DOT_COUNT) * 360;
    return <OrbitDot key={i} baseAngle={baseAngle} rotation={orbitRotation} />;
  });

  const ringStyle = useAnimatedStyle(() => ({
    opacity: 0.3 + ringGlow.value * 0.4,
  }));

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      {/* Outer glow ring */}
      <Animated.View style={[styles.glowRing, ringStyle]} />

      {/* Orbiting dots */}
      {dots}

      {/* Avatar circle */}
      <View style={styles.avatar}>
        <Text style={styles.initial}>{initial}</Text>
      </View>
    </Animated.View>
  );
};

interface OrbitDotProps {
  baseAngle: number;
  rotation: { value: number };
}

const OrbitDot: React.FC<OrbitDotProps> = ({ baseAngle, rotation }) => {
  const dotStyle = useAnimatedStyle(() => {
    const angle = ((baseAngle + rotation.value) * Math.PI) / 180;
    return {
      transform: [
        { translateX: Math.cos(angle) * ORBIT_RADIUS },
        { translateY: Math.sin(angle) * ORBIT_RADIUS },
      ],
    };
  });

  return <Animated.View style={[styles.orbitDot, dotStyle]} />;
};

const styles = StyleSheet.create({
  container: {
    width: RING_SIZE + 24,
    height: RING_SIZE + 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowRing: {
    position: 'absolute',
    width: RING_SIZE + 12,
    height: RING_SIZE + 12,
    borderRadius: (RING_SIZE + 12) / 2,
    borderWidth: 1.5,
    borderColor: Colors.neonCyan,
    ...neonGlow(Colors.neonCyan, 0.4),
  },
  avatar: {
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    backgroundColor: Colors.bgCard,
    borderWidth: 2,
    borderColor: Colors.neonCyan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    color: Colors.neonCyan,
    fontSize: FontSize.subtitle,
    fontWeight: FontWeight.black,
  },
  orbitDot: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.neonCyan,
    ...neonGlow(Colors.neonCyan, 0.8),
  },
});
