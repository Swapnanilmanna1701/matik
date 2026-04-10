/**
 * Matiks — Animated Score Reveal & Combo Streak UI
 *
 * Entry point: renders the ScoreRevealScreen as the root view.
 * Reanimated 3 is configured via babel.config.js plugin.
 */

import React from 'react';
import { ScoreRevealScreen } from './src/components/ScoreRevealScreen';

export default function App() {
  return <ScoreRevealScreen />;
}
