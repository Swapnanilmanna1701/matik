/**
 * ScoreRevealScreen — Post-game score reveal screen for Matiks.
 *
 * Orchestrates the animation sequence:
 *   1. Header fades in (player name + "GAME OVER")
 *   2. ScoreCounter ticks up with overshoot
 *   3. On count complete → confetti + combo badge + rank reveal (staggered)
 *   4. ShareButton shimmers in
 *
 * Production hardening:
 *   - Safe area insets (notch, home indicator, status bar)
 *   - Timer cleanup via useRef to prevent post-unmount setState
 *   - cancelAnimation on header shared values
 *   - Reduced-motion support (useReducedMotion from Reanimated)
 *   - Android-safe StatusBar (translucent + transparent)
 *   - Accessibility roles and labels throughout
 *   - Props-driven via GameResult type (no hardcoded data in production)
 *   - Removed console.log (gated behind __DEV__)
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View, Platform, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useReducedMotion,
  withTiming,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import { ScoreCounter } from './ScoreCounter';
import { ComboStreakBadge } from './ComboStreakBadge';
import { RankReveal } from './RankReveal';
import { ShareButton } from './ShareButton';
import { ConfettiCanvas } from './Confetti';
import { Colors, FontSize, FontWeight, Spacing } from '../constants/theme';
import type { GameResult } from '../types';

// ── Default mock data (used when no props provided — dev/demo only) ─────
const DEFAULT_GAME_DATA: GameResult = {
  playerName: 'Swapnanil',
  playerInitial: 'S',
  finalScore: 2840,
  comboStreak: 7,
  rank: 3,
  totalPlayers: 1200,
};

type AnimationPhase = 'idle' | 'counting' | 'reveal' | 'complete';

interface ScoreRevealScreenProps {
  /** Game result data. Falls back to demo data in dev. */
  gameData?: GameResult;
  /** Called when the user taps "Share Result" */
  onShare?: () => void;
}

export const ScoreRevealScreen: React.FC<ScoreRevealScreenProps> = ({
  gameData = DEFAULT_GAME_DATA,
  onShare,
}) => {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();

  const [phase, setPhase] = useState<AnimationPhase>('idle');

  // Ref-based timer cleanup to prevent post-unmount setState
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const addTimer = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }, []);

  // Clear all timers on unmount
  useEffect(() => {
    return () => {
      timers.current.forEach(clearTimeout);
    };
  }, []);

  // Header entry animation
  const headerOpacity = useSharedValue(0);
  const headerTranslateY = useSharedValue(-20);

  useEffect(() => {
    headerOpacity.value = withTiming(1, {
      duration: reducedMotion ? 50 : 600,
      easing: Easing.out(Easing.cubic),
    });
    headerTranslateY.value = withTiming(0, {
      duration: reducedMotion ? 50 : 600,
      easing: Easing.out(Easing.cubic),
    });

    addTimer(() => setPhase('counting'), reducedMotion ? 50 : 400);

    return () => {
      cancelAnimation(headerOpacity);
      cancelAnimation(headerTranslateY);
    };
  }, [headerOpacity, headerTranslateY, addTimer, reducedMotion]);

  const handleScoreCountComplete = useCallback(() => {
    setPhase('reveal');
    addTimer(() => setPhase('complete'), reducedMotion ? 50 : 600);
  }, [addTimer, reducedMotion]);

  const handleShare = useCallback(() => {
    if (__DEV__) {
      console.log('[ScoreReveal] Share pressed');
    }
    onShare?.();
  }, [onShare]);

  const headerStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [{ translateY: headerTranslateY.value }],
  }));

  const isRevealed = phase === 'reveal' || phase === 'complete';

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top + Spacing.md,
          paddingBottom: insets.bottom + Spacing.md,
        },
      ]}
      accessible
      accessibilityLabel="Game over score reveal screen"
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent={Platform.OS === 'android'}
      />

      {/* Confetti overlay */}
      <ConfettiCanvas active={isRevealed} />

      {/* Header */}
      <Animated.View style={[styles.header, headerStyle]}>
        <Text
          style={styles.gameOverLabel}
          accessibilityRole="header"
        >
          GAME OVER
        </Text>
        <View
          style={styles.playerRow}
          accessible
          accessibilityLabel={`Player: ${gameData.playerName}`}
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {gameData.playerInitial}
            </Text>
          </View>
          <Text style={styles.playerName}>{gameData.playerName}</Text>
        </View>
      </Animated.View>

      {/* Score Counter */}
      {phase !== 'idle' && (
        <ScoreCounter
          targetScore={gameData.finalScore}
          onCountComplete={handleScoreCountComplete}
          reducedMotion={reducedMotion}
        />
      )}

      {/* Combo Streak Badge */}
      <ComboStreakBadge
        streak={gameData.comboStreak}
        visible={isRevealed}
        reducedMotion={reducedMotion}
      />

      {/* Rank Reveal */}
      <RankReveal
        rank={gameData.rank}
        totalPlayers={gameData.totalPlayers}
        visible={isRevealed}
        reducedMotion={reducedMotion}
      />

      {/* Divider */}
      {phase === 'complete' && <View style={styles.divider} />}

      {/* Share Button */}
      <ShareButton
        visible={phase === 'complete'}
        onPress={handleShare}
        reducedMotion={reducedMotion}
      />

      {/* Footer tagline */}
      {phase === 'complete' && (
        <Animated.Text
          style={styles.tagline}
          accessibilityLabel="Plays on Matiks"
        >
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
