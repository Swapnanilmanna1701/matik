/**
 * ShareButton — Futuristic CTA with:
 *   1. Animated neon border that pulses between cyan and purple
 *   2. Diagonal holographic shimmer sweep on loop
 *   3. Press: scale-down → scale-up + haptic + brief color flash
 *   4. Entry: dramatic slide-up with rotation
 *   5. Glassmorphism card effect
 */

import React, { useEffect, useCallback, useState } from 'react';
import { StyleSheet, Text, Pressable, View, LayoutChangeEvent } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSpring,
  withDelay,
  withSequence,
  cancelAnimation,
  Easing,
  interpolate,
  interpolateColor,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, FontWeight, Spacing, neonGlow, getAnimConfig } from '../constants/theme';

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
  const entryTranslateY = useSharedValue(40);
  const entryRotate = useSharedValue(3);
  const borderColor = useSharedValue(0);
  const flashOpacity = useSharedValue(0);

  const [buttonWidth, setButtonWidth] = useState(300);

  const handleLayout = useCallback((e: LayoutChangeEvent) => {
    setButtonWidth(e.nativeEvent.layout.width);
  }, []);

  useEffect(() => {
    if (!visible) return;

    // Entry animation
    entryOpacity.value = withTiming(1, {
      duration: reducedMotion ? 50 : 500,
      easing: Easing.out(Easing.cubic),
    });
    entryTranslateY.value = withSpring(0, { damping: 12, stiffness: 80 });
    entryRotate.value = withSpring(0, { damping: 10, stiffness: 120 });

    if (!reducedMotion) {
      // Shimmer loop
      shimmerX.value = withDelay(
        300,
        withRepeat(
          withTiming(1, {
            duration: config.shimmerCycleDuration,
            easing: Easing.inOut(Easing.ease),
          }),
          -1,
          false
        )
      );

      // Border color cycling: cyan → purple → cyan
      borderColor.value = withRepeat(
        withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.sin) }),
        -1,
        true
      );
    }

    return () => {
      cancelAnimation(shimmerX);
      cancelAnimation(pressScale);
      cancelAnimation(entryOpacity);
      cancelAnimation(entryTranslateY);
      cancelAnimation(entryRotate);
      cancelAnimation(borderColor);
      cancelAnimation(flashOpacity);
    };
  }, [visible, shimmerX, pressScale, entryOpacity, entryTranslateY, entryRotate,
      borderColor, flashOpacity, config, reducedMotion]);

  const handlePressIn = useCallback(() => {
    pressScale.value = withSpring(0.93, config.pressFeedbackSpring);
    flashOpacity.value = withTiming(0.15, { duration: 50 });
  }, [pressScale, flashOpacity, config]);

  const handlePressOut = useCallback(() => {
    pressScale.value = withSpring(1.0, config.pressFeedbackSpring);
    flashOpacity.value = withTiming(0, { duration: 200 });
  }, [pressScale, flashOpacity, config]);

  const handlePress = useCallback(async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    onPress?.();
  }, [onPress]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: pressScale.value },
      { translateY: entryTranslateY.value },
      { rotate: `${entryRotate.value}deg` },
    ],
    opacity: entryOpacity.value,
  }));

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: shimmerX.value * (buttonWidth * 0.9) },
      { rotate: '20deg' },
    ],
  }));

  const borderStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      borderColor.value,
      [0, 0.5, 1],
      [Colors.neonCyan, Colors.neonPurple, Colors.neonCyan]
    ),
  }));

  const flashStyle = useAnimatedStyle(() => ({
    opacity: flashOpacity.value,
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
        accessibilityHint="Opens the share dialog"
      >
        <Animated.View style={[styles.button, borderStyle]} onLayout={handleLayout}>
          {/* Shimmer overlay */}
          <Animated.View style={[styles.shimmer, shimmerStyle]} />
          {/* Press flash overlay */}
          <Animated.View style={[styles.flash, flashStyle]} />

          <Text
            style={styles.icon}
            importantForAccessibility="no"
            accessibilityElementsHidden
          >
            🏆
          </Text>
          <Text style={styles.label}>Share Result</Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'center',
    marginTop: Spacing.md,
    width: '80%',
  },
  pressable: {
    borderRadius: 18,
    overflow: 'hidden',
  },
  button: {
    backgroundColor: Colors.bgCard,
    borderRadius: 18,
    borderWidth: 1.5,
    paddingVertical: Spacing.md + 4,
    paddingHorizontal: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...neonGlow(Colors.neonCyan, 0.4),
  },
  shimmer: {
    position: 'absolute',
    top: -30,
    bottom: -30,
    width: 45,
    backgroundColor: 'rgba(0, 240, 255, 0.12)',
  },
  flash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.neonCyan,
  },
  icon: {
    fontSize: 22,
    marginRight: Spacing.sm,
  },
  label: {
    color: Colors.textPrimary,
    fontSize: FontSize.body + 2,
    fontWeight: FontWeight.bold,
    letterSpacing: 1,
  },
});
