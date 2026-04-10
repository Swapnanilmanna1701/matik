/**
 * ScoreRevealScreen — Futuristic post-game score reveal for Matiks.
 *
 * Layout: Fixed background layers (Aurora + Particles + Confetti) sit
 * behind an Animated.ScrollView that holds all interactive content.
 * This ensures the screen is scrollable on smaller devices while the
 * ambient effects remain pinned.
 *
 * Animation sequence:
 *   Phase 1 (idle → counting): Aurora + particles + header + avatar
 *   Phase 2 (counting): Glow ring + score tick-up + neon glow ramp
 *   Phase 3 (reveal): Burst + confetti + combo badge + rank card
 *   Phase 4 (complete): Share button + tagline
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View, Platform, StatusBar, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useReducedMotion,
  withTiming,
  withDelay,
  withSpring,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import { AuroraBackground } from './AuroraBackground';
import { FloatingParticles } from './FloatingParticles';
import { GlowRing } from './GlowRing';
import { AvatarRing } from './AvatarRing';
import { ScoreCounter } from './ScoreCounter';
import { ComboStreakBadge } from './ComboStreakBadge';
import { RankReveal } from './RankReveal';
import { ShareButton } from './ShareButton';
import { ConfettiCanvas } from './Confetti';
import { Colors, FontSize, FontWeight, Spacing } from '../constants/theme';
import type { GameResult } from '../types';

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
  gameData?: GameResult;
  onShare?: () => void;
}

export const ScoreRevealScreen: React.FC<ScoreRevealScreenProps> = ({
  gameData = DEFAULT_GAME_DATA,
  onShare,
}) => {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();

  const [phase, setPhase] = useState<AnimationPhase>('idle');

  // Timer management
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const addTimer = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => { timers.current.forEach(clearTimeout); };
  }, []);

  // Header animations
  const headerOpacity = useSharedValue(0);
  const headerTranslateY = useSharedValue(-30);
  const gameOverGlow = useSharedValue(0);

  // Tagline
  const taglineOpacity = useSharedValue(0);
  const taglineTranslateY = useSharedValue(20);

  useEffect(() => {
    headerOpacity.value = withDelay(
      200,
      withTiming(1, { duration: reducedMotion ? 50 : 800, easing: Easing.out(Easing.cubic) })
    );
    headerTranslateY.value = withDelay(
      200,
      withSpring(0, { damping: 14, stiffness: 80 })
    );
    gameOverGlow.value = withDelay(
      400,
      withTiming(1, { duration: reducedMotion ? 50 : 1200, easing: Easing.out(Easing.cubic) })
    );

    addTimer(() => setPhase('counting'), reducedMotion ? 100 : 1000);

    return () => {
      cancelAnimation(headerOpacity);
      cancelAnimation(headerTranslateY);
      cancelAnimation(gameOverGlow);
    };
  }, [headerOpacity, headerTranslateY, gameOverGlow, addTimer, reducedMotion]);

  const handleScoreCountComplete = useCallback(() => {
    setPhase('reveal');
    addTimer(() => setPhase('complete'), reducedMotion ? 50 : 800);
  }, [addTimer, reducedMotion]);

  const handleShare = useCallback(() => {
    if (__DEV__) console.log('[ScoreReveal] Share pressed');
    onShare?.();
  }, [onShare]);

  // Tagline entrance
  useEffect(() => {
    if (phase !== 'complete') return;
    taglineOpacity.value = withDelay(
      400,
      withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) })
    );
    taglineTranslateY.value = withDelay(
      400,
      withSpring(0, { damping: 14, stiffness: 80 })
    );
    return () => {
      cancelAnimation(taglineOpacity);
      cancelAnimation(taglineTranslateY);
    };
  }, [phase, taglineOpacity, taglineTranslateY]);

  // Animated styles
  const headerStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [{ translateY: headerTranslateY.value }],
  }));

  const gameOverGlowStyle = useAnimatedStyle(() => ({
    textShadowColor: Colors.neonCyan,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: gameOverGlow.value * 12,
    opacity: 0.4 + gameOverGlow.value * 0.6,
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ translateY: taglineTranslateY.value }],
  }));

  const isRevealed = phase === 'reveal' || phase === 'complete';
  const isCounting = phase === 'counting' || isRevealed;

  return (
    <View
      style={[styles.root, { paddingTop: insets.top }]}
      accessible
      accessibilityLabel="Game over score reveal screen"
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent={Platform.OS === 'android'}
      />

      {/* ── Fixed background layers (don't scroll) ── */}
      <AuroraBackground />
      <FloatingParticles />
      <ConfettiCanvas active={isRevealed} />

      {/* ── Scrollable content ── */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + Spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
        bounces
        overScrollMode="always"
      >
        {/* Header */}
        <Animated.View style={[styles.header, headerStyle]}>
          <Animated.Text
            style={[styles.gameOverLabel, gameOverGlowStyle]}
            accessibilityRole="header"
          >
            GAME OVER
          </Animated.Text>

          <View style={styles.playerRow}>
            <AvatarRing initial={gameData.playerInitial} visible={phase !== 'idle'} />
            <View style={styles.playerInfo}>
              <Text style={styles.playerName}>{gameData.playerName}</Text>
              <Text style={styles.playerSubtitle}>Math Duel Champion</Text>
            </View>
          </View>
        </Animated.View>

        {/* Score area with glow ring behind */}
        <View style={styles.scoreArea}>
          <GlowRing active={isCounting} burst={isRevealed} />
          {isCounting && (
            <ScoreCounter
              targetScore={gameData.finalScore}
              onCountComplete={handleScoreCountComplete}
              reducedMotion={reducedMotion}
            />
          )}
        </View>

        {/* Combo Streak */}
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

        {/* Tagline */}
        {phase === 'complete' && (
          <Animated.Text
            style={[styles.tagline, taglineStyle]}
            accessibilityLabel="Plays on Matiks"
          >
            Plays on Matiks
          </Animated.Text>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.bgDeep,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  gameOverLabel: {
    color: Colors.neonCyan,
    fontSize: FontSize.tiny,
    fontWeight: FontWeight.bold,
    letterSpacing: 8,
    marginBottom: Spacing.md,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playerInfo: {
    marginLeft: Spacing.md,
  },
  playerName: {
    color: Colors.textPrimary,
    fontSize: FontSize.subtitle,
    fontWeight: FontWeight.bold,
  },
  playerSubtitle: {
    color: Colors.textSecondary,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.medium,
    marginTop: 2,
  },
  scoreArea: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Spacing.xs,
    width: '100%',
  },
  divider: {
    width: '50%',
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.cardBorder,
    marginVertical: Spacing.sm,
  },
  tagline: {
    color: Colors.textMuted,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.medium,
    marginTop: Spacing.lg,
    letterSpacing: 2,
  },
});
