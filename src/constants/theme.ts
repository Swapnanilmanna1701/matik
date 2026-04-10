/**
 * Matiks Score Reveal — Futuristic Design Tokens
 *
 * Neon/cyberpunk palette with pulsing glows, aurora gradients,
 * responsive scaling, and reduced-motion configs.
 */

import { Dimensions, PixelRatio, Platform } from 'react-native';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const BASE_WIDTH = 375;
const scale = (size: number) =>
  PixelRatio.roundToNearestPixel(size * (SCREEN_W / BASE_WIDTH));

// ── Neon / Cyberpunk Palette ────────────────────────────────────────────
export const Colors = {
  // Deep space backgrounds
  bgDeep: '#04060F',
  bgDark: '#080C1A',
  bgMid: '#0E1428',
  bgCard: 'rgba(14, 20, 40, 0.85)',

  // Neon accents
  neonCyan: '#00F0FF',
  neonCyanDim: 'rgba(0, 240, 255, 0.15)',
  neonPurple: '#BF5AF2',
  neonPurpleDim: 'rgba(191, 90, 242, 0.15)',
  neonPink: '#FF2D87',
  neonPinkDim: 'rgba(255, 45, 135, 0.12)',
  neonGold: '#FFD60A',
  neonGoldDim: 'rgba(255, 214, 10, 0.15)',
  neonGreen: '#30D158',

  // Flame / streak
  flame: '#FF6B35',
  flameBright: '#FF9500',
  flameGlow: 'rgba(255, 107, 53, 0.4)',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#8E8EA0',
  textMuted: '#4A4A5A',

  // UI surfaces
  cardBg: 'rgba(255, 255, 255, 0.04)',
  cardBorder: 'rgba(255, 255, 255, 0.08)',
  glassHighlight: 'rgba(255, 255, 255, 0.06)',
  shimmer: 'rgba(255, 255, 255, 0.25)',

  // Error
  error: '#FF453A',

  // Aurora gradient stops
  aurora: ['#04060F', '#0E1428', '#1A0E3A', '#0E1428', '#04060F'],
  auroraAccent: ['rgba(0,240,255,0.08)', 'rgba(191,90,242,0.06)', 'rgba(255,45,135,0.04)'],

  // Confetti
  confetti: ['#00F0FF', '#BF5AF2', '#FF2D87', '#FFD60A', '#30D158', '#FF9500'],

  // Glow ring
  glowCyan: 'rgba(0, 240, 255, 0.35)',
  glowPurple: 'rgba(191, 90, 242, 0.25)',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const FontSize = {
  tiny: scale(10),
  caption: scale(12),
  body: scale(16),
  subtitle: scale(20),
  title: scale(28),
  hero: scale(62),
  mega: scale(72),
} as const;

export const FontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  black: '900',
} as const;

export const Screen = {
  width: SCREEN_W,
  height: SCREEN_H,
} as const;

// ── Platform-Aware Shadows ──────────────────────────────────────────────
export function boxShadow(
  color: string,
  offsetY: number,
  radius: number,
  opacity: number,
  elevation: number
) {
  return Platform.select({
    ios: {
      shadowColor: color,
      shadowOffset: { width: 0, height: offsetY },
      shadowOpacity: opacity,
      shadowRadius: radius,
    },
    android: { elevation },
    default: {
      shadowColor: color,
      shadowOffset: { width: 0, height: offsetY },
      shadowOpacity: opacity,
      shadowRadius: radius,
    },
  });
}

/** Neon glow shadow — strong colored glow for futuristic look */
export function neonGlow(color: string, intensity: number = 1) {
  const radius = 20 * intensity;
  return Platform.select({
    ios: {
      shadowColor: color,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.8 * intensity,
      shadowRadius: radius,
    },
    android: { elevation: Math.round(12 * intensity) },
    default: {
      shadowColor: color,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.8 * intensity,
      shadowRadius: radius,
    },
  });
}

// ── Animation Config ────────────────────────────────────────────────────
export function getAnimConfig(reducedMotion: boolean) {
  const rm = reducedMotion;
  return {
    // Score counter
    scoreCountDuration: rm ? 50 : 2400,
    scoreOvershootSpring: rm
      ? { damping: 100, stiffness: 300, mass: 1 }
      : { damping: 10, stiffness: 100, mass: 0.7 },

    // Glow ring pulse
    glowPulseDuration: rm ? 0 : 1500,

    // Combo badge
    comboBounceSpring: rm
      ? { damping: 100, stiffness: 300, mass: 1 }
      : { damping: 6, stiffness: 200, mass: 0.5 },
    flamePulseDuration: rm ? 0 : 700,
    shockwaveDuration: rm ? 0 : 800,

    // Rank reveal
    rankSlideSpring: rm
      ? { damping: 100, stiffness: 300, mass: 1 }
      : { damping: 12, stiffness: 80, mass: 1 },
    rankStaggerDelay: rm ? 0 : 300,

    // Share button
    shimmerCycleDuration: rm ? 0 : 2500,
    pressFeedbackSpring: rm
      ? { damping: 100, stiffness: 300, mass: 1 }
      : { damping: 8, stiffness: 350, mass: 0.4 },

    // Confetti
    confettiCount: rm ? 0 : 80,
    confettiBurstDuration: rm ? 0 : 3000,

    // Ambient particles
    particleCount: rm ? 0 : 25,

    // Screen shake
    shakeDuration: rm ? 0 : 400,
    shakeIntensity: rm ? 0 : 6,
  } as const;
}

export const AnimConfig = getAnimConfig(false);
