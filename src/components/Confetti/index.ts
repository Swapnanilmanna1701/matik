/**
 * Platform barrel for ConfettiCanvas.
 * Metro resolves:
 *   - ConfettiCanvas.native.tsx → iOS / Android (@shopify/react-native-skia)
 *   - ConfettiCanvas.web.tsx    → Web (Reanimated-only fallback)
 */
export { ConfettiCanvas } from './ConfettiCanvas';
