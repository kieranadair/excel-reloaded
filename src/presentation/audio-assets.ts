/// <reference types="vite/client" />

export type SoundCue = 'accepted' | 'complete' | 'miss' | 'streak' | 'run';

export type Tone = {
  frequency: number;
  endFrequency?: number;
  offset: number;
  duration: number;
  wave?: OscillatorType;
};

export type SoundAsset =
  | { tones: readonly Tone[]; volume: number }
  | { url: string; volume: number };

export type ArcadeAudioAssets = {
  music: { url: string; volume: number };
  sounds: Record<SoundCue, SoundAsset>;
};

export const arcadeAudioAssets: ArcadeAudioAssets = {
  music: { url: `${import.meta.env.BASE_URL}audio/acid-breaks-471277.mp3`, volume: 0.35 },
  sounds: {
    accepted: { volume: 0.045, tones: [{ frequency: 740, endFrequency: 960, offset: 0, duration: 0.045, wave: 'sine' }] },
    complete: { volume: 0.11, tones: [
      { frequency: 523.25, offset: 0, duration: 0.1 },
      { frequency: 783.99, offset: 0.055, duration: 0.14 },
      { frequency: 1046.5, offset: 0.11, duration: 0.18 },
    ] },
    miss: { volume: 0.09, tones: [{ frequency: 180, endFrequency: 70, offset: 0, duration: 0.17, wave: 'triangle' }] },
    streak: { volume: 0.1, tones: [
      { frequency: 659.25, offset: 0, duration: 0.12, wave: 'triangle' },
      { frequency: 783.99, offset: 0.08, duration: 0.12, wave: 'triangle' },
      { frequency: 1046.5, offset: 0.16, duration: 0.24, wave: 'triangle' },
    ] },
    run: { volume: 0.1, tones: [
      { frequency: 523.25, offset: 0, duration: 0.12 },
      { frequency: 659.25, offset: 0.07, duration: 0.12 },
      { frequency: 783.99, offset: 0.14, duration: 0.12 },
      { frequency: 1046.5, offset: 0.21, duration: 0.3 },
    ] },
  },
};
