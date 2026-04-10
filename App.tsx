/**
 * Matiks — Animated Score Reveal & Combo Streak UI
 *
 * Production entry point:
 *   - SafeAreaProvider for notch/status-bar/home-indicator handling
 *   - ErrorBoundary to catch Skia / animation crashes gracefully
 *   - GestureHandlerRootView not needed (no gestures) but can be added
 */

import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { ScoreRevealScreen } from './src/components/ScoreRevealScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <ScoreRevealScreen />
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
