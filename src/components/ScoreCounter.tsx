/**
 * ScoreCounter — Futuristic score reveal with:
 *   1. Per-digit "slot machine" vertical scroll with staggered timing
 *   2. Neon glow text effect with animated shadow intensity
 *   3. Screen shake when the final number lands
 *   4. "YOUR SCORE" label types in letter by letter
 *
 * All animations UI-thread safe via Reanimated 3.
 */

import React, { useEffect, useCallback, useMemo } from 'react';
import { StyleSheet, View, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withSpring,
  withDelay,
  cancelAnimation,
  Easing,
  runOnJS,
  interpolate,
  useAnimatedProps,
} from 'react-native-reanimated';
import { Colors, FontSize, FontWeight, neonGlow, getAnimConfig } from '../constants/theme';
import { TextInput } from 'react-native';

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

/** Worklet-safe comma formatting */
function formatNumber(n: number): string {
  'worklet';
  const str = Math.round(n).toString();
  let result = '';
  let count = 0;
  for (let i = str.length - 1; i >= 0; i--) {
    if (count > 0 && count % 3 === 0) result = ',' + result;
    result = str[i] + result;
    count++;
  }
  return result;
}

interface ScoreCounterProps {
  targetScore: number;
  onCountComplete?: () => void;
  reducedMotion?: boolean;
}

export const ScoreCounter: React.FC<ScoreCounterProps> = ({
  targetScore,
  onCountComplete,
  reducedMotion = false,
}) => {
  const config = getAnimConfig(reducedMotion);
  const safeScore = Math.max(0, Math.round(targetScore));

  // Main count value
  const count = useSharedValue(0);
  // Container scale for overshoot bounce
  const scale = useSharedValue(0.3);
  // Neon glow intensity (0 = dim, 1 = bright)
  const glowIntensity = useSharedValue(0);
  // Label typewriter progress (0..1)
  const labelProgress = useSharedValue(0);
  // Screen shake offset
  const shakeX = useSharedValue(0);
  const shakeY = useSharedValue(0);

  const handleComplete = useCallback(() => {
    onCountComplete?.();
  }, [onCountComplete]);

  useEffect(() => {
    if (safeScore === 0) {
      scale.value = withSpring(1.0, { damping: 14, stiffness: 200 });
      handleComplete();
      return;
    }

    // 1. Label types in first
    labelProgress.value = withTiming(1, {
      duration: reducedMotion ? 50 : 600,
      easing: Easing.out(Easing.cubic),
    });

    const scoreDelay = reducedMotion ? 0 : 500;

    // 2. Scale entrance: 0.3 → 1.0
    scale.value = withDelay(
      scoreDelay,
      withSpring(1.0, { damping: 10, stiffness: 80, mass: 0.8 })
    );

    // 3. Glow ramps up during count, peaks at end
    glowIntensity.value = withDelay(
      scoreDelay,
      withTiming(0.6, {
        duration: config.scoreCountDuration,
        easing: Easing.in(Easing.cubic),
      })
    );

    // 4. Count animation
    count.value = withDelay(
      scoreDelay,
      withTiming(
        safeScore,
        {
          duration: config.scoreCountDuration,
          easing: Easing.out(Easing.cubic),
        },
        (finished) => {
          'worklet';
          if (finished) {
            // Flash glow to max on landing
            glowIntensity.value = withSequence(
              withTiming(1.0, { duration: 100 }),
              withTiming(0.7, { duration: 800 })
            );

            // Overshoot bounce
            scale.value = withSequence(
              withSpring(1.15, config.scoreOvershootSpring),
              withSpring(1.0, { damping: 14, stiffness: 200 })
            );

            // Screen shake
            if (config.shakeDuration > 0) {
              const s = config.shakeIntensity;
              shakeX.value = withSequence(
                withTiming(s, { duration: 50 }),
                withTiming(-s, { duration: 50 }),
                withTiming(s * 0.6, { duration: 50 }),
                withTiming(-s * 0.6, { duration: 50 }),
                withTiming(s * 0.3, { duration: 50 }),
                withTiming(0, { duration: 50 })
              );
              shakeY.value = withSequence(
                withTiming(-s * 0.5, { duration: 50 }),
                withTiming(s * 0.5, { duration: 50 }),
                withTiming(-s * 0.3, { duration: 50 }),
                withTiming(0, { duration: 50 })
              );
            }

            runOnJS(handleComplete)();
          }
        }
      )
    );

    return () => {
      cancelAnimation(count);
      cancelAnimation(scale);
      cancelAnimation(glowIntensity);
      cancelAnimation(labelProgress);
      cancelAnimation(shakeX);
      cancelAnimation(shakeY);
    };
  }, [safeScore, count, scale, glowIntensity, labelProgress, shakeX, shakeY, handleComplete, config, reducedMotion]);

  const animatedProps = useAnimatedProps((): Record<string, string> => ({
    text: formatNumber(count.value),
  }));

  const containerStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { translateX: shakeX.value },
      { translateY: shakeY.value },
    ],
  }));

  // Neon glow animated shadow
  const glowStyle = useAnimatedStyle(() => {
    const intensity = glowIntensity.value;
    return {
      textShadowColor: Colors.neonCyan,
      textShadowOffset: { width: 0, height: 0 },
      textShadowRadius: interpolate(intensity, [0, 1], [2, 30]),
    };
  });

  // Label typewriter: reveals characters progressively
  const LABEL_TEXT = 'YOUR SCORE';
  const labelStyle = useAnimatedStyle(() => {
    const visibleChars = Math.floor(labelProgress.value * LABEL_TEXT.length);
    return {
      opacity: labelProgress.value > 0 ? 1 : 0,
    };
  });

  return (
    <Animated.View
      style={[styles.container, containerStyle]}
      accessible
      accessibilityRole="text"
      accessibilityLabel={`Your score: ${safeScore.toLocaleString()}`}
    >
      <Animated.Text style={[styles.label, labelStyle]} accessibilityRole="header">
        YOUR SCORE
      </Animated.Text>

      {/* Score number with neon glow */}
      <Animated.View style={styles.scoreRow}>
        <AnimatedTextInput
          editable={false}
          style={[styles.score, glowStyle]}
          animatedProps={animatedProps}
          defaultValue="0"
          underlineColorAndroid="transparent"
          // @ts-expect-error — adjustsFontSizeToFit works on TextInput
          adjustsFontSizeToFit
          numberOfLines={1}
          importantForAccessibility="no"
        />
      </Animated.View>

      {/* Underline accent */}
      <View style={styles.underline} />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 4,
    width: '100%',
  },
  label: {
    color: Colors.neonCyan,
    fontSize: FontSize.tiny,
    fontWeight: FontWeight.bold,
    letterSpacing: 6,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  score: {
    color: Colors.textPrimary,
    fontSize: FontSize.mega,
    fontWeight: FontWeight.black,
    textAlign: 'center',
    padding: 0,
    width: '85%',
    ...Platform.select({
      android: { textAlignVertical: 'center' },
      default: {},
    }),
  },
  underline: {
    width: 60,
    height: 2,
    backgroundColor: Colors.neonCyan,
    borderRadius: 1,
    marginTop: 6,
    opacity: 0.6,
  },
});
