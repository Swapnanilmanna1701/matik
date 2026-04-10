/**
 * ComboStreakBadge — Futuristic "🔥 7 Combo Streak!" with:
 *   1. Entry: scale 0 → 1.2 → 1.0 bounce + rotation wiggle
 *   2. Shockwave ring: expanding circle that fades out on entry
 *   3. Neon border glow that pulses
 *   4. Flame emoji: looping scale + opacity + slight rotation pulse
 *   5. Glassmorphism card effect
 *
 * All Reanimated 3, UI thread safe.
 */

import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  withRepeat,
  withDelay,
  cancelAnimation,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { Colors, FontSize, FontWeight, Spacing, neonGlow, getAnimConfig } from '../constants/theme';

interface ComboStreakBadgeProps {
  streak: number;
  visible: boolean;
  reducedMotion?: boolean;
}

export const ComboStreakBadge: React.FC<ComboStreakBadgeProps> = ({
  streak,
  visible,
  reducedMotion = false,
}) => {
  const config = getAnimConfig(reducedMotion);

  const badgeScale = useSharedValue(0);
  const badgeOpacity = useSharedValue(0);
  const badgeRotate = useSharedValue(0);
  const flameScale = useSharedValue(1);
  const flameOpacity = useSharedValue(1);
  const flameRotate = useSharedValue(0);

  // Shockwave ring
  const shockScale = useSharedValue(0.5);
  const shockOpacity = useSharedValue(0);

  // Neon border glow
  const borderGlow = useSharedValue(0);

  useEffect(() => {
    if (!visible) return;

    // Badge entrance: scale + rotation wiggle
    badgeOpacity.value = withTiming(1, { duration: 200 });
    badgeScale.value = withSequence(
      withSpring(1.2, config.comboBounceSpring),
      withSpring(1.0, { damping: 12, stiffness: 180, mass: 0.5 })
    );
    badgeRotate.value = withSequence(
      withTiming(-3, { duration: 80 }),
      withTiming(3, { duration: 80 }),
      withTiming(-1.5, { duration: 60 }),
      withTiming(0, { duration: 60 })
    );

    // Shockwave ring burst
    if (config.shockwaveDuration > 0) {
      shockOpacity.value = withSequence(
        withTiming(0.6, { duration: 50 }),
        withTiming(0, {
          duration: config.shockwaveDuration,
          easing: Easing.out(Easing.cubic),
        })
      );
      shockScale.value = withTiming(3.0, {
        duration: config.shockwaveDuration,
        easing: Easing.out(Easing.cubic),
      });
    }

    // Flame pulse
    if (config.flamePulseDuration > 0) {
      const halfDur = config.flamePulseDuration / 2;

      flameScale.value = withDelay(
        500,
        withRepeat(
          withTiming(1.3, { duration: halfDur, easing: Easing.inOut(Easing.ease) }),
          -1,
          true
        )
      );
      flameOpacity.value = withDelay(
        500,
        withRepeat(
          withTiming(0.55, { duration: halfDur, easing: Easing.inOut(Easing.ease) }),
          -1,
          true
        )
      );
      // Subtle flame rotation wobble
      flameRotate.value = withDelay(
        500,
        withRepeat(
          withTiming(8, { duration: halfDur * 1.5, easing: Easing.inOut(Easing.sin) }),
          -1,
          true
        )
      );
    }

    // Neon border pulse
    borderGlow.value = withDelay(
      600,
      withRepeat(
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.sin) }),
        -1,
        true
      )
    );

    return () => {
      cancelAnimation(badgeScale);
      cancelAnimation(badgeOpacity);
      cancelAnimation(badgeRotate);
      cancelAnimation(flameScale);
      cancelAnimation(flameOpacity);
      cancelAnimation(flameRotate);
      cancelAnimation(shockScale);
      cancelAnimation(shockOpacity);
      cancelAnimation(borderGlow);
    };
  }, [visible, badgeScale, badgeOpacity, badgeRotate, flameScale, flameOpacity,
      flameRotate, shockScale, shockOpacity, borderGlow, config, reducedMotion]);

  const badgeStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: badgeScale.value },
      { rotate: `${badgeRotate.value}deg` },
    ],
    opacity: badgeOpacity.value,
  }));

  const flameStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: flameScale.value },
      { rotate: `${flameRotate.value}deg` },
    ],
    opacity: flameOpacity.value,
  }));

  const shockwaveStyle = useAnimatedStyle(() => ({
    transform: [{ scale: shockScale.value }],
    opacity: shockOpacity.value,
  }));

  const borderStyle = useAnimatedStyle(() => ({
    borderColor: Colors.flame,
    borderWidth: interpolate(borderGlow.value, [0, 1], [1, 2]),
  }));

  if (streak <= 0) return null;

  return (
    <View style={styles.wrapper}>
      {/* Shockwave ring */}
      <Animated.View style={[styles.shockwave, shockwaveStyle]} />

      <Animated.View
        style={[styles.badge, badgeStyle, borderStyle]}
        accessible
        accessibilityLabel={`${streak} combo streak`}
        accessibilityRole="text"
      >
        <Animated.Text
          style={[styles.flame, flameStyle]}
          importantForAccessibility="no"
          accessibilityElementsHidden
        >
          🔥
        </Animated.Text>
        <View style={styles.textContainer}>
          <Text style={styles.streakCount}>{streak}</Text>
          <Text style={styles.streakLabel}> Combo Streak!</Text>
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'center',
    marginVertical: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shockwave: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: Colors.flameBright,
    backgroundColor: 'transparent',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: 50,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 4,
    ...neonGlow(Colors.flame, 0.6),
  },
  flame: {
    fontSize: 28,
    marginRight: Spacing.sm,
  },
  textContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  streakCount: {
    color: Colors.flameBright,
    fontSize: FontSize.subtitle + 2,
    fontWeight: FontWeight.black,
  },
  streakLabel: {
    color: Colors.textPrimary,
    fontSize: FontSize.body,
    fontWeight: FontWeight.semibold,
  },
});
