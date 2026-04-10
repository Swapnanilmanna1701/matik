/**
 * Shared types for the Matiks Score Reveal screen.
 */

/** Data required to render the post-game score reveal */
export interface GameResult {
  playerName: string;
  playerInitial: string;
  /** Final score — must be >= 0 */
  finalScore: number;
  /** Combo streak count — 0 means no streak to display */
  comboStreak: number;
  /** Player rank (1-indexed) */
  rank: number;
  /** Total players in the match */
  totalPlayers: number;
}

/** Props accepted by the confetti canvas (both platforms) */
export interface ConfettiCanvasProps {
  active: boolean;
}
