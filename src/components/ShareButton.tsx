/**
 * ShareButton — "Share Result" CTA with:
 *   1. A looping shimmer/glint effect across the button surface
 *   2. On press: scale-down → scale-up with haptic-like feedback
 *
 * Shimmer is implemented as an animated translateX on a diagonal highlight
 * overlay, driven by withRepeat + withTiming on the UI thread.
 *
 * Press feedback uses withSequence(withSpring(0.92), withSpring(1.0))
 * plus expo-haptics for real device feedback.
 */

import React, { useEffect } from 'react';
import { StyleSheet, Text, Pressable, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, FontWeight, Spacing, AnimConfig } from '../constants/theme';

interface ShareButtonProps {
  /** Whether the button is visible / interactive */
  visible: boolean;
  onPress?: () => void;
}

export const ShareButton: React.FC<ShareButtonProps> = ({
  visible,
  onPress,
}) => {
  // Shimmer position (-1 = fully left, 1 = fully right)
  const shimmerX = useSharedValue(-1);
  // Press feedback scale
  const pressScale = useSharedValue(1);
  // Entry
  const entryOpacity = useSharedValue(0);
  const entryTranslateY = useSharedValue(30);

  useEffect(() => {
    if (!visible) return;

    // Entry animation
    entryOpacity.value = withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) });
    entryTranslateY.value = withSpring(0, { damping: 14, stiffness: 100 });

    // Looping shimmer: slides from left to right, then resets
    shimmerX.value = withRepeat(
      withTiming(1, {
        duration: AnimConfig.shimmerCycleDuration,
        easing: Easing.inOut(Easing.ease),
      }),
      -1, // infinite
      false // no reverse — restart from -1 each time
    );
  }, [visible, shimmerX, entryOpacity, entryTranslateY]);

  const handlePressIn = () => {
    pressScale.value = withSpring(0.92, AnimConfig.pressFeedbackSpring);
  };

  const handlePressOut = () => {
    pressScale.value = withSpring(1.0, AnimConfig.pressFeedbackSpring);
  };

  const handlePress = () => {
    // Haptic feedback (light impact)
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress?.();
  };

  const containerStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: pressScale.value },
      { translateY: entryTranslateY.value },
    ],
    opacity: entryOpacity.value,
  }));

  /**
   * Shimmer overlay: a semi-transparent white band that slides diagonally
   * across the button. We animate its translateX based on shimmerX.
   */
  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: shimmerX.value * 200 }, // 200px travel range
      { rotate: '20deg' },
    ],
  }));

  return (
    <Animated.View style={[styles.wrapper, containerStyle]}>
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={styles.pressable}
      >
        <View style={styles.button}>
          {/* Shimmer overlay */}
          <Animated.View style={[styles.shimmer, shimmerStyle]} />

          {/* Button content */}
          <Text style={styles.icon}>🏆</Text>
          <Text style={styles.label}>Share Result</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'center',
    marginTop: Spacing.xl,
    width: '80%',
  },
  pressable: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  button: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: Spacing.md + 2,
    paddingHorizontal: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    // Shadow for depth
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  shimmer: {
    position: 'absolute',
    top: -30,
    bottom: -30,
    width: 40,
    backgroundColor: Colors.shimmer,
    // Slight blur effect via opacity
    opacity: 0.5,
  },
  icon: {
    fontSize: 20,
    marginRight: Spacing.sm,
  },
  label: {
    color: Colors.textPrimary,
    fontSize: FontSize.body + 2,
    fontWeight: FontWeight.bold,
    letterSpacing: 0.5,
  },
});
