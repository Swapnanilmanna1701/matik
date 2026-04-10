/**
 * RankReveal — Futuristic holographic rank card with:
 *   1. Slide up from below + fade (staggered after score)
 *   2. Glassmorphism card with neon border
 *   3. Holographic shimmer sweep across the card surface
 *   4. Rank number has a neon text shadow that pulses
 *   5. "#" symbol rotates in as if spinning from 3D
 */

import React, { useEffect } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  withRepeat,
  cancelAnimation,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { Colors, FontSize, FontWeight, Spacing, neonGlow, getAnimConfig } from '../constants/theme';

interface RankRevealProps {
  rank: number;
  totalPlayers: number;
  visible: boolean;
  reducedMotion?: boolean;
}

export const RankReveal: React.FC<RankRevealProps> = ({
  rank,
  totalPlayers,
  visible,
  reducedMotion = false,
}) => {
  const config = getAnimConfig(reducedMotion);
  const { height: screenH } = useWindowDimensions();

  const safeRank = Math.max(1, Math.round(rank));
  const safePlayers = Math.max(1, Math.round(totalPlayers));

  const slideOffset = Math.round(screenH * 0.12);

  const translateY = useSharedValue(slideOffset);
  const opacity = useSharedValue(0);
  const shimmerX = useSharedValue(-1);
  const hashRotate = useSharedValue(-90);
  const glowPulse = useSharedValue(0);

  useEffect(() => {
    if (!visible) return;

    const delay = config.rankStaggerDelay;

    // Slide up + fade
    translateY.value = withDelay(delay, withSpring(0, config.rankSlideSpring));
    opacity.value = withDelay(
      delay,
      withTiming(1, {
        duration: reducedMotion ? 50 : 500,
        easing: Easing.out(Easing.cubic),
      })
    );

    // Hash rotate entrance
    hashRotate.value = withDelay(
      delay,
      withSpring(0, { damping: 8, stiffness: 120, mass: 0.6 })
    );

    // Holographic shimmer sweep (looping)
    if (!reducedMotion) {
      shimmerX.value = withDelay(
        delay + 600,
        withRepeat(
          withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
          -1,
          false
        )
      );

      // Rank number glow pulse
      glowPulse.value = withDelay(
        delay + 400,
        withRepeat(
          withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
          -1,
          true
        )
      );
    }

    return () => {
      cancelAnimation(translateY);
      cancelAnimation(opacity);
      cancelAnimation(shimmerX);
      cancelAnimation(hashRotate);
      cancelAnimation(glowPulse);
    };
  }, [visible, translateY, opacity, shimmerX, hashRotate, glowPulse, config, slideOffset, reducedMotion]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  const hashStyle = useAnimatedStyle(() => ({
    transform: [{ rotateY: `${hashRotate.value}deg` }],
  }));

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: shimmerX.value * 250 },
      { rotate: '15deg' },
    ],
  }));

  const rankGlowStyle = useAnimatedStyle(() => ({
    textShadowColor: Colors.neonCyan,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: interpolate(glowPulse.value, [0, 1], [4, 18]),
  }));

  return (
    <Animated.View
      style={[styles.container, containerStyle]}
      accessible
      accessibilityRole="text"
      accessibilityLabel={`Ranked number ${safeRank} of ${safePlayers.toLocaleString()} players`}
    >
      <View style={styles.card}>
        {/* Holographic shimmer overlay */}
        <Animated.View style={[styles.shimmer, shimmerStyle]} />

        <View style={styles.rankRow}>
          <Animated.Text style={[styles.hash, hashStyle]}>#</Animated.Text>
          <Animated.Text
            style={[styles.rankNumber, rankGlowStyle]}
            adjustsFontSizeToFit
            numberOfLines={1}
          >
            {safeRank}
          </Animated.Text>
        </View>
        <Text style={styles.ofTotal}>
          of {safePlayers.toLocaleString()} players
        </Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: Spacing.md,
    width: '80%',
    alignSelf: 'center',
  },
  card: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    backgroundColor: Colors.bgCard,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.neonCyanDim,
    overflow: 'hidden',
    ...neonGlow(Colors.neonCyan, 0.3),
  },
  shimmer: {
    position: 'absolute',
    top: -40,
    bottom: -40,
    width: 50,
    backgroundColor: 'rgba(0, 240, 255, 0.08)',
    opacity: 0.6,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  hash: {
    color: Colors.neonCyan,
    fontSize: FontSize.title + 4,
    fontWeight: FontWeight.bold,
    marginRight: 4,
  },
  rankNumber: {
    color: Colors.textPrimary,
    fontSize: FontSize.hero,
    fontWeight: FontWeight.black,
  },
  ofTotal: {
    color: Colors.textSecondary,
    fontSize: FontSize.body,
    fontWeight: FontWeight.medium,
    marginTop: Spacing.xs,
    letterSpacing: 0.5,
  },
});
