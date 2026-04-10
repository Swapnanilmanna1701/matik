/**
 * ComboStreakBadge — "🔥 7 Combo Streak!" badge with:
 *   1. Entry: scale from 0 → 1.15 → 1.0 via withSequence + withSpring (bounce)
 *   2. Flame emoji: looping pulse (scale + opacity) using withRepeat + withSequence
 *
 * The badge remains hidden until `visible` is true (triggered after score count).
 * All animations run on the UI thread.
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
  Easing,
} from 'react-native-reanimated';
import { Colors, FontSize, FontWeight, Spacing, AnimConfig } from '../constants/theme';

interface ComboStreakBadgeProps {
  /** The combo streak count */
  streak: number;
  /** Whether the badge should animate in */
  visible: boolean;
}

export const ComboStreakBadge: React.FC<ComboStreakBadgeProps> = ({
  streak,
  visible,
}) => {
  // Badge entry animation
  const badgeScale = useSharedValue(0);
  const badgeOpacity = useSharedValue(0);

  // Flame pulse animation
  const flameScale = useSharedValue(1);
  const flameOpacity = useSharedValue(1);

  useEffect(() => {
    if (!visible) return;

    // Badge bounce entry: 0 → 1.15 → 1.0
    badgeOpacity.value = withTiming(1, { duration: 150 });
    badgeScale.value = withSequence(
      // Quick spring to overshoot
      withSpring(1.15, AnimConfig.comboBounceSpring),
      // Settle to 1.0
      withSpring(1.0, { damping: 14, stiffness: 200, mass: 0.5 })
    );

    // Start flame pulse loop after a short delay (let badge land first)
    const pulseDelay = 400; // ms after badge appears

    flameScale.value = withDelay(
      pulseDelay,
      withRepeat(
        withSequence(
          withTiming(1.25, {
            duration: AnimConfig.flamePulseDuration / 2,
            easing: Easing.inOut(Easing.ease),
          }),
          withTiming(1.0, {
            duration: AnimConfig.flamePulseDuration / 2,
            easing: Easing.inOut(Easing.ease),
          })
        ),
        -1, // infinite repeats
        true // reverse
      )
    );

    flameOpacity.value = withDelay(
      pulseDelay,
      withRepeat(
        withSequence(
          withTiming(0.6, {
            duration: AnimConfig.flamePulseDuration / 2,
            easing: Easing.inOut(Easing.ease),
          }),
          withTiming(1.0, {
            duration: AnimConfig.flamePulseDuration / 2,
            easing: Easing.inOut(Easing.ease),
          })
        ),
        -1,
        true
      )
    );
  }, [visible, badgeScale, badgeOpacity, flameScale, flameOpacity]);

  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgeScale.value }],
    opacity: badgeOpacity.value,
  }));

  const flameStyle = useAnimatedStyle(() => ({
    transform: [{ scale: flameScale.value }],
    opacity: flameOpacity.value,
  }));

  return (
    <Animated.View style={[styles.badge, badgeStyle]}>
      <Animated.Text style={[styles.flame, flameStyle]}>🔥</Animated.Text>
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
    // Subtle shadow for depth
    shadowColor: Colors.flame,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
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
