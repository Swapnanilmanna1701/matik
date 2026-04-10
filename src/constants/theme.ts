/**
 * Matiks Score Reveal — Design Tokens & Theme Constants
 *
 * Centralized theming so every component stays visually consistent.
 * Includes responsive font scaling, platform-aware shadows, and
 * animation configs that respect reduced-motion preferences.
 */

import { Dimensions, PixelRatio, Platform } from 'react-native';

// ── Responsive Scaling ──────────────────────────────────────────────────
const { width: SCREEN_W } = Dimensions.get('window');
const BASE_WIDTH = 375; // iPhone 11 Pro baseline
const scale = (size: number) =>
  PixelRatio.roundToNearestPixel(size * (SCREEN_W / BASE_WIDTH));

// ── Colors ──────────────────────────────────────────────────────────────
export const Colors = {
  bgDark: '#0B0D1A',
  bgMid: '#141729',

  primary: '#6C63FF',
  primaryLight: '#8B83FF',
  gold: '#FFD700',
  goldDark: '#C5A200',
  flame: '#FF6B35',
  flameDark: '#CC4A1A',

  textPrimary: '#FFFFFF',
  textSecondary: '#A0A3BD',
  textMuted: '#5A5D7A',

  cardBg: 'rgba(255,255,255,0.06)',
  cardBorder: 'rgba(255,255,255,0.10)',
  shimmer: 'rgba(255,255,255,0.35)',

  /** Error boundary fallback */
  error: '#FF4444',

  confetti: ['#FFD700', '#FF6B35', '#6C63FF', '#00E5A0', '#FF4081', '#00BFFF'],
} as const;

// ── Spacing ─────────────────────────────────────────────────────────────
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

// ── Typography ──────────────────────────────────────────────────────────
export const FontSize = {
  caption: scale(12),
  body: scale(16),
  subtitle: scale(20),
  title: scale(28),
  hero: scale(58),
} as const;

export const FontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  black: '900',
} as const;

// ── Platform-Aware Shadows ──────────────────────────────────────────────
/**
 * Returns cross-platform shadow styles.
 * iOS uses shadow* props; Android uses elevation.
 */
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
    android: {
      elevation,
    },
    default: {
      shadowColor: color,
      shadowOffset: { width: 0, height: offsetY },
      shadowOpacity: opacity,
      shadowRadius: radius,
    },
  });
}

// ── Animation Config ────────────────────────────────────────────────────

/**
 * Returns animation durations. When `reducedMotion` is true, all durations
 * collapse to near-instant so the UI still responds but without vestibular
 * discomfort. Spring configs get critically damped.
 */
export function getAnimConfig(reducedMotion: boolean) {
  const instant = reducedMotion;

  return {
    scoreCountDuration: instant ? 50 : 2000,

    scoreOvershootSpring: instant
      ? { damping: 100, stiffness: 300, mass: 1 }
      : { damping: 12, stiffness: 120, mass: 0.8 },

    comboBounceSpring: instant
      ? { damping: 100, stiffness: 300, mass: 1 }
      : { damping: 8, stiffness: 180, mass: 0.6 },

    flamePulseDuration: instant ? 0 : 800,

    rankSlideSpring: instant
      ? { damping: 100, stiffness: 300, mass: 1 }
      : { damping: 14, stiffness: 100, mass: 1 },

    rankStaggerDelay: instant ? 0 : 200,

    shimmerCycleDuration: instant ? 0 : 2000,

    pressFeedbackSpring: instant
      ? { damping: 100, stiffness: 300, mass: 1 }
      : { damping: 10, stiffness: 300, mass: 0.5 },

    confettiCount: instant ? 0 : 60,
    confettiBurstDuration: instant ? 0 : 2500,
  } as const;
}

/** Static fallback for module-level usage (non-reduced-motion) */
export const AnimConfig = getAnimConfig(false);
