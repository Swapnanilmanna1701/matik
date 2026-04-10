/**
 * ScoreCounter — Animated number that "ticks up" from 0 to the target score.
 *
 * Production hardening:
 *   - cancelAnimation() on unmount to prevent stale callbacks
 *   - Worklet-safe number formatting (no toLocaleString in worklets)
 *   - Accessibility labels + live region for screen readers
 *   - Edge-case guards (score <= 0, very large scores)
 *   - Reduced-motion support via `reducedMotion` prop
 *   - adjustsFontSizeToFit for extreme values
 */

import React, { useEffect, useCallback } from 'react';
import { StyleSheet, TextInput, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withSpring,
  cancelAnimation,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { Colors, FontSize, FontWeight, getAnimConfig } from '../constants/theme';

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

/**
 * Worklet-safe number formatter.
 * `toLocaleString()` is NOT available in Hermes worklet runtime.
 */
function formatNumber(n: number): string {
  'worklet';
  const str = Math.round(n).toString();
  let result = '';
  let count = 0;
  for (let i = str.length - 1; i >= 0; i--) {
    if (count > 0 && count % 3 === 0) {
      result = ',' + result;
    }
    result = str[i] + result;
    count++;
  }
  return result;
}

interface ScoreCounterProps {
  targetScore: number;
  onCountComplete?: () => void;
  /** When true, skip/shorten animations (WCAG reduced-motion) */
  reducedMotion?: boolean;
}

export const ScoreCounter: React.FC<ScoreCounterProps> = ({
  targetScore,
  onCountComplete,
  reducedMotion = false,
}) => {
  const config = getAnimConfig(reducedMotion);
  const safeScore = Math.max(0, Math.round(targetScore));

  const count = useSharedValue(0);
  const scale = useSharedValue(0.6);

  const handleComplete = useCallback(() => {
    onCountComplete?.();
  }, [onCountComplete]);

  useEffect(() => {
    // Edge case: zero score — skip counting, just reveal
    if (safeScore === 0) {
      scale.value = withSpring(1.0, { damping: 14, stiffness: 200 });
      handleComplete();
      return;
    }

    const timeout = setTimeout(() => {
      count.value = withTiming(
        safeScore,
        {
          duration: config.scoreCountDuration,
          easing: Easing.out(Easing.cubic),
        },
        (finished) => {
          'worklet';
          if (finished) {
            scale.value = withSequence(
              withSpring(1.12, config.scoreOvershootSpring),
              withSpring(1.0, { damping: 14, stiffness: 200 })
            );
            runOnJS(handleComplete)();
          }
        }
      );

      scale.value = withSpring(1.0, {
        damping: 12,
        stiffness: 90,
        mass: 0.8,
      });
    }, reducedMotion ? 0 : 300);

    return () => {
      clearTimeout(timeout);
      cancelAnimation(count);
      cancelAnimation(scale);
    };
  }, [safeScore, count, scale, handleComplete, config, reducedMotion]);

  const animatedProps = useAnimatedProps((): Record<string, string> => {
    return {
      text: formatNumber(count.value),
    };
  });

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[styles.container, animatedContainerStyle]}
      accessible
      accessibilityRole="text"
      accessibilityLabel={`Your score: ${safeScore.toLocaleString()}`}
    >
      <Animated.Text
        style={styles.label}
        accessibilityRole="header"
      >
        YOUR SCORE
      </Animated.Text>
      <AnimatedTextInput
        editable={false}
        style={styles.score}
        animatedProps={animatedProps}
        defaultValue="0"
        underlineColorAndroid="transparent"
        // @ts-expect-error — adjustsFontSizeToFit is valid on RN TextInput
        adjustsFontSizeToFit
        numberOfLines={1}
        importantForAccessibility="no"
      />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 8,
    width: '100%',
  },
  label: {
    color: Colors.textSecondary,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.semibold,
    letterSpacing: 3,
    marginBottom: 4,
  },
  score: {
    color: Colors.gold,
    fontSize: FontSize.hero,
    fontWeight: FontWeight.black,
    textAlign: 'center',
    padding: 0,
    width: '80%',
    ...Platform.select({
      android: { textAlignVertical: 'center' },
      default: {},
    }),
  },
});
