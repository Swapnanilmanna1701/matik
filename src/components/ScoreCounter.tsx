/**
 * ScoreCounter — Animated number that "ticks up" from 0 to the target score.
 *
 * Approach:
 *   1. A shared value drives from 0 → targetScore via withTiming (easeOut).
 *   2. On completion, a second shared value applies a brief withSequence
 *      overshoot (scale 1 → 1.15 → 1.0) using withSpring.
 *   3. The displayed number is derived on the UI thread with useDerivedValue
 *      and rendered via an AnimatedTextInput trick to avoid setState.
 *
 * All animation logic stays on the UI thread — no JS-thread setState.
 */

import React, { useEffect, useCallback } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withSequence,
  withSpring,
  useAnimatedStyle,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { Colors, FontSize, FontWeight, AnimConfig } from '../constants/theme';

// Animate a TextInput so we can update text on the UI thread via animatedProps
const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

interface ScoreCounterProps {
  /** The final score to animate to */
  targetScore: number;
  /** Called (on JS thread) when the count animation finishes */
  onCountComplete?: () => void;
}

export const ScoreCounter: React.FC<ScoreCounterProps> = ({
  targetScore,
  onCountComplete,
}) => {
  const count = useSharedValue(0);
  const scale = useSharedValue(0.6); // start slightly small for dramatic entrance

  const handleComplete = useCallback(() => {
    onCountComplete?.();
  }, [onCountComplete]);

  useEffect(() => {
    // Slight initial delay for dramatic effect
    const timeout = setTimeout(() => {
      // Animate the number value 0 → targetScore
      count.value = withTiming(
        targetScore,
        {
          duration: AnimConfig.scoreCountDuration,
          easing: Easing.out(Easing.cubic),
        },
        (finished) => {
          'worklet';
          if (finished) {
            // Overshoot bounce on the scale when counting completes
            scale.value = withSequence(
              withSpring(1.12, AnimConfig.scoreOvershootSpring),
              withSpring(1.0, { damping: 14, stiffness: 200 })
            );
            // Notify JS thread that counting is done
            runOnJS(handleComplete)();
          }
        }
      );

      // Scale entrance: 0.6 → 1.0
      scale.value = withSpring(1.0, {
        damping: 12,
        stiffness: 90,
        mass: 0.8,
      });
    }, 300);

    return () => clearTimeout(timeout);
  }, [targetScore, count, scale, handleComplete]);

  /**
   * animatedProps lets us set `text` directly on the native TextInput
   * from the UI thread — no setState, no bridge crossing.
   */
  const animatedProps = useAnimatedProps((): any => {
    return {
      text: Math.round(count.value).toLocaleString(),
    };
  });

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.container, animatedContainerStyle]}>
      <Animated.Text style={styles.label}>YOUR SCORE</Animated.Text>
      <AnimatedTextInput
        editable={false}
        style={styles.score}
        animatedProps={animatedProps}
        defaultValue="0"
        underlineColorAndroid="transparent"
      />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 8,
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
    // Prevent cursor & selection on Android
    // (editable=false handles most, but belt-and-suspenders)
    minWidth: 220,
  },
});
