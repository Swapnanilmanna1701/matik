/**
 * RankReveal — Player rank (#3 of 1,200) slides up from below the fold with fade.
 *
 * Staggered 200ms after the score counter completes (controlled by `visible` prop).
 * Uses withSpring for the slide + withTiming for opacity to get a natural feel.
 *
 * All animations on the UI thread — no setState.
 */

import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { Colors, FontSize, FontWeight, Spacing, AnimConfig } from '../constants/theme';

interface RankRevealProps {
  /** Current rank (e.g. 3) */
  rank: number;
  /** Total players (e.g. 1200) */
  totalPlayers: number;
  /** Set to true when the score counter finishes */
  visible: boolean;
}

export const RankReveal: React.FC<RankRevealProps> = ({
  rank,
  totalPlayers,
  visible,
}) => {
  const translateY = useSharedValue(80); // start 80px below
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (!visible) return;

    // 200ms stagger after becoming visible
    const delay = AnimConfig.rankStaggerDelay;

    translateY.value = withDelay(
      delay,
      withSpring(0, AnimConfig.rankSlideSpring)
    );

    opacity.value = withDelay(
      delay,
      withTiming(1, {
        duration: 500,
        easing: Easing.out(Easing.cubic),
      })
    );
  }, [visible, translateY, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <View style={styles.rankBadge}>
        <Text style={styles.hash}>#</Text>
        <Text style={styles.rankNumber}>{rank}</Text>
      </View>
      <Text style={styles.ofTotal}>
        of {totalPlayers.toLocaleString()} players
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
    fontSize: FontSize.hero - 10,
    fontWeight: FontWeight.black,
  },
  ofTotal: {
    color: Colors.textSecondary,
    fontSize: FontSize.body,
    fontWeight: FontWeight.medium,
    marginTop: Spacing.xs,
  },
});
