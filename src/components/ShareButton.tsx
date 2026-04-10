/**
 * ShareButton — "Share Result" CTA with:
 *   1. Looping shimmer/glint via animated translateX
 *   2. Press: scale-down → scale-up with haptic feedback
 *
 * Production hardening:
 *   - cancelAnimation() on all shared values at unmount
 *   - Haptics wrapped in try/catch (fails gracefully on web/simulator)
 *   - useCallback on all handlers to prevent re-renders
 *   - Accessibility label + role on Pressable
 *   - Cross-platform shadow via boxShadow helper
 *   - Shimmer width derived from layout measurement
 *   - Reduced-motion support
 */

import React, { useEffect, useCallback, useState } from 'react';
import { StyleSheet, Text, Pressable, View, LayoutChangeEvent } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSpring,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, FontWeight, Spacing, boxShadow, getAnimConfig } from '../constants/theme';

interface ShareButtonProps {
  visible: boolean;
  onPress?: () => void;
  reducedMotion?: boolean;
}

export const ShareButton: React.FC<ShareButtonProps> = ({
  visible,
  onPress,
  reducedMotion = false,
}) => {
  const config = getAnimConfig(reducedMotion);

  const shimmerX = useSharedValue(-1);
  const pressScale = useSharedValue(1);
  const entryOpacity = useSharedValue(0);
  const entryTranslateY = useSharedValue(30);

  // Measure button width so shimmer covers full surface
  const [buttonWidth, setButtonWidth] = useState(300);

  const handleLayout = useCallback((e: LayoutChangeEvent) => {
    setButtonWidth(e.nativeEvent.layout.width);
  }, []);

  useEffect(() => {
    if (!visible) return;

    entryOpacity.value = withTiming(1, {
      duration: reducedMotion ? 50 : 400,
      easing: Easing.out(Easing.cubic),
    });
    entryTranslateY.value = withSpring(0, { damping: 14, stiffness: 100 });

    // Only run shimmer loop if not reduced motion
    if (config.shimmerCycleDuration > 0) {
      shimmerX.value = withRepeat(
        withTiming(1, {
          duration: config.shimmerCycleDuration,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        false
      );
    }

    return () => {
      cancelAnimation(shimmerX);
      cancelAnimation(pressScale);
      cancelAnimation(entryOpacity);
      cancelAnimation(entryTranslateY);
    };
  }, [visible, shimmerX, pressScale, entryOpacity, entryTranslateY, config, reducedMotion]);

  const handlePressIn = useCallback(() => {
    pressScale.value = withSpring(0.92, config.pressFeedbackSpring);
  }, [pressScale, config]);

  const handlePressOut = useCallback(() => {
    pressScale.value = withSpring(1.0, config.pressFeedbackSpring);
  }, [pressScale, config]);

  const handlePress = useCallback(async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      // Haptics not supported (web, simulator, some devices) — fail silently
    }
    onPress?.();
  }, [onPress]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: pressScale.value },
      { translateY: entryTranslateY.value },
    ],
    opacity: entryOpacity.value,
  }));

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: shimmerX.value * (buttonWidth * 0.8) },
      { rotate: '20deg' },
    ],
  }));

  if (!visible) return null;

  return (
    <Animated.View style={[styles.wrapper, containerStyle]}>
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={styles.pressable}
        accessibilityRole="button"
        accessibilityLabel="Share your game result"
        accessibilityHint="Opens the share dialog to share your score"
      >
        <View style={styles.button} onLayout={handleLayout}>
          <Animated.View style={[styles.shimmer, shimmerStyle]} />
          <Text
            style={styles.icon}
            importantForAccessibility="no"
            accessibilityElementsHidden
          >
            🏆
          </Text>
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
    ...boxShadow(Colors.primary, 4, 16, 0.4, 8),
  },
  shimmer: {
    position: 'absolute',
    top: -30,
    bottom: -30,
    width: 40,
    backgroundColor: Colors.shimmer,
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
