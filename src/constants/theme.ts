/**
 * Matiks Score Reveal - Design Tokens & Theme Constants
 *
 * Centralized theming so every component stays visually consistent.
 * All color, spacing, typography, and animation config lives here.
 */

export const Colors = {
  /** Primary background – deep navy/space gradient anchors */
  bgDark: '#0B0D1A',
  bgMid: '#141729',

  /** Accent palette */
  primary: '#6C63FF', // vibrant indigo
  primaryLight: '#8B83FF',
  gold: '#FFD700',
  goldDark: '#C5A200',
  flame: '#FF6B35',
  flameDark: '#CC4A1A',

  /** Text */
  textPrimary: '#FFFFFF',
  textSecondary: '#A0A3BD',
  textMuted: '#5A5D7A',

  /** UI surfaces */
  cardBg: 'rgba(255,255,255,0.06)',
  cardBorder: 'rgba(255,255,255,0.10)',
  shimmer: 'rgba(255,255,255,0.35)',

  /** Confetti particle colors */
  confetti: ['#FFD700', '#FF6B35', '#6C63FF', '#00E5A0', '#FF4081', '#00BFFF'],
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
  caption: 12,
  body: 16,
  subtitle: 20,
  title: 28,
  hero: 64,
} as const;

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  black: '900' as const,
};

/** Shared spring / timing presets for Reanimated 3 */
export const AnimConfig = {
  /** Score counter total duration in ms */
  scoreCountDuration: 2000,

  /** Spring for the score overshoot effect */
  scoreOvershootSpring: {
    damping: 12,
    stiffness: 120,
    mass: 0.8,
  },

  /** Combo badge bounce spring */
  comboBounceSpring: {
    damping: 8,
    stiffness: 180,
    mass: 0.6,
  },

  /** Flame pulse cycle duration in ms */
  flamePulseDuration: 800,

  /** Rank slide-up config */
  rankSlideSpring: {
    damping: 14,
    stiffness: 100,
    mass: 1,
  },
  /** Stagger delay after score counter completes */
  rankStaggerDelay: 200,

  /** Share button shimmer cycle in ms */
  shimmerCycleDuration: 2000,

  /** Press feedback spring */
  pressFeedbackSpring: {
    damping: 10,
    stiffness: 300,
    mass: 0.5,
  },

  /** Confetti particle count */
  confettiCount: 60,
  /** Confetti burst duration in ms */
  confettiBurstDuration: 2500,
} as const;
