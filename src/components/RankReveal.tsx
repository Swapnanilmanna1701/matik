/**
 * RankReveal — "#3 of 1,200" slides up from below with fade.
 *
 * Production hardening:
 *   - cancelAnimation() on unmount
 *   - Edge-case guards (rank/totalPlayers validation)
 *   - Accessibility label combining rank + total
 *   - Responsive translateY offset based on screen height
 *   - Reduced-motion support
 */

import React, { useEffect } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import { Colors, FontSize, FontWeight, Spacing, getAnimConfig } from '../constants/theme';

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

  // Validate inputs
  const safeRank = Math.max(1, Math.round(rank));
  const safePlayers = Math.max(1, Math.round(totalPlayers));

  // Responsive: offset is ~10% of screen height
  const slideOffset = Math.round(screenH * 0.1);

  const translateY = useSharedValue(slideOffset);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (!visible) return;

    const delay = config.rankStaggerDelay;

    translateY.value = withDelay(
      delay,
      withSpring(0, config.rankSlideSpring)
    );

    opacity.value = withDelay(
      delay,
      withTiming(1, {
        duration: reducedMotion ? 50 : 500,
        easing: Easing.out(Easing.cubic),
      })
    );

    return () => {
      cancelAnimation(translateY);
      cancelAnimation(opacity);
    };
  }, [visible, translateY, opacity, config, slideOffset, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[styles.container, animatedStyle]}
      accessible
      accessibilityRole="text"
      accessibilityLabel={`Ranked number ${safeRank} of ${safePlayers.toLocaleString()} players`}
    >
      <View style={styles.rankBadge}>
        <Text style={styles.hash}>#</Text>
        <Text
          style={styles.rankNumber}
          adjustsFontSizeToFit
          numberOfLines={1}
        >
          {safeRank}
        </Text>
      </View>
      <Text style={styles.ofTotal}>
        of {safePlayers.toLocaleString()} players
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: Spacing.lg,
  },
  rankBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  hash: {
    color: Colors.primary,
    fontSize: FontSize.title,
    fontWeight: FontWeight.bold,
    marginRight: 2,
  },
  rankNumber: {
    color: Colors.textPrimary,
    fontSize: FontSize.hero - 4,
    fontWeight: FontWeight.black,
  },
  ofTotal: {
    color: Colors.textSecondary,
    fontSize: FontSize.body,
    fontWeight: FontWeight.medium,
    marginTop: Spacing.xs,
  },
});
