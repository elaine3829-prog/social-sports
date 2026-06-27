import { Platform, Vibration } from 'react-native';

// Web: synthesize a pleasant three-note chime via Web Audio API
// Mobile: haptic pulse pattern (add expo-av + sound file for real chime)
export function playMatchChime() {
  if (Platform.OS === 'web') {
    try {
      const ctx = new AudioContext();
      const notes = [523.25, 659.25, 783.99]; // C5 E5 G5
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.value = freq;
        const t = ctx.currentTime + i * 0.18;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.35, t + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
        osc.start(t);
        osc.stop(t + 0.6);
      });
    } catch {}
  } else {
    Vibration.vibrate([0, 80, 60, 80, 60, 120]);
  }
}
