/**
 * ScoreRevealScreen — The main post-game score reveal screen for Matiks.
 *
 * Orchestrates the animation sequence:
 *   1. Background fades in
 *   2. Player avatar/name appears
 *   3. ScoreCounter ticks up 0 → 2840 with overshoot
 *   4. On score count complete:
 *      a. Confetti particle burst (Skia)
 *      b. ComboStreakBadge bounces in
 *      c. RankReveal slides up (200ms stagger)
 *   5. ShareButton shimmers in
 *
 * State management uses a single `phase` flag to sequence animations
 * without coupling component internals. Each child listens to its
 * `visible` prop, which is derived from the current phase.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View, StatusBar } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { ScoreCounter } from './ScoreCounter';
import { ComboStreakBadge } from './ComboStreakBadge';
import { RankReveal } from './RankReveal';
import { ShareButton } from './ShareButton';
import { ConfettiCanvas } from './Confetti';
import { Colors, FontSize, FontWeight, Spacing } from '../constants/theme';

// ── Mock Game Data ──────────────────────────────────────────────────────
const GAME_DATA = {
  playerName: 'Swapnanil',
  playerInitial: 'S',
  finalScore: 2840,
  comboStreak: 7,
  rank: 3,
  totalPlayers: 1200,
} as const;

type AnimationPhase = 'idle' | 'counting' | 'reveal' | 'complete';

export const ScoreRevealScreen: React.FC = () => {
  const [phase, setPhase] = useState<AnimationPhase>('idle');

  // Background / header entry
  const headerOpacity = useSharedValue(0);
  const headerTranslateY = useSharedValue(-20);

  // Kick off the animation sequence on mount
  useEffect(() => {
    // Start header fade-in immediately
    headerOpacity.value = withTiming(1, {
      duration: 600,
      easing: Easing.out(Easing.cubic),
    });
    headerTranslateY.value = withTiming(0, {
      duration: 600,
      easing: Easing.out(Easing.cubic),
    });

    // Begin score counting after header settles
    const timer = setTimeout(() => setPhase('counting'), 400);
    return () => clearTimeout(timer);
  }, [headerOpacity, headerTranslateY]);

  const handleScoreCountComplete = useCallback(() => {
    setPhase('reveal');
    // After a beat, mark everything as complete (enables share button)
    const timer = setTimeout(() => setPhase('complete'), 600);
    // Cleanup isn't critical here but good practice
    return () => clearTimeout(timer);
  }, []);

  const handleShare = useCallback(() => {
    // In production: trigger native share sheet
    console.log('Share pressed — would open share sheet');
  }, []);

  const headerStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [{ translateY: headerTranslateY.value }],
  }));

  const isRevealed = phase === 'reveal' || phase === 'complete';

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />

      {/* Confetti layer (absolute overlay) */}
      <ConfettiCanvas active={isRevealed} />

      {/* Header: "Game Over" + player info */}
      <Animated.View style={[styles.header, headerStyle]}>
        <Text style={styles.gameOverLabel}>GAME OVER</Text>
        <View style={styles.playerRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{GAME_DATA.playerInitial}</Text>
          </View>
          <Text style={styles.playerName}>{GAME_DATA.playerName}</Text>
        </View>
      </Animated.View>

      {/* Score Counter */}
      {phase !== 'idle' && (
        <ScoreCounter
          targetScore={GAME_DATA.finalScore}
          onCountComplete={handleScoreCountComplete}
        />
      )}

      {/* Combo Streak Badge */}
      <ComboStreakBadge
        streak={GAME_DATA.comboStreak}
        visible={isRevealed}
      />

      {/* Rank Reveal */}
      <RankReveal
        rank={GAME_DATA.rank}
        totalPlayers={GAME_DATA.totalPlayers}
        visible={isRevealed}
      />

      {/* Divider */}
      {phase === 'complete' && <View style={styles.divider} />}

      {/* Share Button */}
      <ShareButton
        visible={phase === 'complete'}
        onPress={handleShare}
      />

      {/* Footer tagline */}
      {phase === 'complete' && (
        <Animated.Text style={styles.tagline}>
          Plays on Matiks
        </Animated.Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bgDark,
    paddingTop: 60,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  gameOverLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.semibold,
    letterSpacing: 4,
    marginBottom: Spacing.md,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  avatarText: {
    color: Colors.textPrimary,
    fontSize: FontSize.body,
    fontWeight: FontWeight.bold,
  },
  playerName: {
    color: Colors.textPrimary,
    fontSize: FontSize.subtitle,
    fontWeight: FontWeight.bold,
  },
  divider: {
    width: '60%',
    height: 1,
    backgroundColor: Colors.cardBorder,
    marginVertical: Spacing.sm,
  },
  tagline: {
    color: Colors.textMuted,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.medium,
    marginTop: Spacing.xl,
    letterSpacing: 1,
  },
});
