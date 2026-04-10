/**
 * ComboStreakBadge — "🔥 7 Combo Streak!" with:
 *   1. Entry: scale 0 → 1.15 → 1.0 via withSequence + withSpring
 *   2. Flame: looping pulse (scale 1↔1.25, opacity 1↔0.6) via withRepeat
 *
 * Production hardening:
 *   - cancelAnimation() on all shared values at unmount
 *   - Fixed double-bounce bug (withRepeat reverse + bidirectional sequence)
 *   - Edge guard: don't render if streak <= 0
 *   - Accessibility labels, decorative emoji hidden from screen readers
 *   - Cross-platform shadow via boxShadow helper
 *   - Reduced-motion support
 */

import React, { useEffect } from 'react';
import { StyleSheet, Text, View, Platform } from 'react-native';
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
} from 'react-native-reanimated';
import { Colors, FontSize, FontWeight, Spacing, boxShadow, getAnimConfig } from '../constants/theme';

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
  const flameScale = useSharedValue(1);
  const flameOpacity = useSharedValue(1);

  useEffect(() => {
    if (!visible) return;

    // Badge bounce entry: 0 → 1.15 → 1.0
    badgeOpacity.value = withTiming(1, { duration: 150 });
    badgeScale.value = withSequence(
      withSpring(1.15, config.comboBounceSpring),
      withSpring(1.0, { damping: 14, stiffness: 200, mass: 0.5 })
    );

    // Skip flame pulse if reduced motion or flamePulseDuration === 0
    if (config.flamePulseDuration > 0) {
      const pulseDelay = 400;
      const halfDur = config.flamePulseDuration / 2;

      // Fixed: use withRepeat on a single withTiming (not bidirectional sequence)
      // with reverse=true to ping-pong between 1.0 and 1.25
      flameScale.value = withDelay(
        pulseDelay,
        withRepeat(
          withTiming(1.25, {
            duration: halfDur,
            easing: Easing.inOut(Easing.ease),
          }),
          -1,
          true // reverse: ping-pong 1.0 ↔ 1.25
        )
      );

      flameOpacity.value = withDelay(
        pulseDelay,
        withRepeat(
          withTiming(0.6, {
            duration: halfDur,
            easing: Easing.inOut(Easing.ease),
          }),
          -1,
          true // reverse: ping-pong 1.0 ↔ 0.6
        )
      );
    }

    return () => {
      cancelAnimation(badgeScale);
      cancelAnimation(badgeOpacity);
      cancelAnimation(flameScale);
      cancelAnimation(flameOpacity);
    };
  }, [visible, badgeScale, badgeOpacity, flameScale, flameOpacity, config, reducedMotion]);

  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgeScale.value }],
    opacity: badgeOpacity.value,
  }));

  const flameStyle = useAnimatedStyle(() => ({
    transform: [{ scale: flameScale.value }],
    opacity: flameOpacity.value,
  }));

  // Don't render if streak is invalid
  if (streak <= 0) return null;

  return (
    <Animated.View
      style={[styles.badge, badgeStyle]}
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
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.flame,
    borderRadius: 50,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 4,
    alignSelf: 'center',
    marginVertical: Spacing.md,
    ...boxShadow(Colors.flame, 0, 12, 0.3, 8),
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
    color: Colors.flame,
    fontSize: FontSize.subtitle + 2,
    fontWeight: FontWeight.black,
  },
  streakLabel: {
    color: Colors.textPrimary,
    fontSize: FontSize.body,
    fontWeight: FontWeight.semibold,
  },
});
