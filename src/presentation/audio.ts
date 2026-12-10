import { arcadeAudioAssets, type ArcadeAudioAssets, type SoundCue } from './audio-assets';

export type AudioPlayback = {
  musicEnabled: boolean;
  soundsEnabled: boolean;
  running: boolean;
};

export function createArcadeAudio(assets: ArcadeAudioAssets = arcadeAudioAssets) {
  const music = new Audio(assets.music.url);
  music.loop = true;
  music.preload = 'none';
  music.volume = assets.music.volume;
  let playback: AudioPlayback = { musicEnabled: false, soundsEnabled: false, running: false };
  let context: AudioContext | undefined;
  let unlocked = false;
  let priming = false;
  let primed = false;
  let disposed = false;
  const oscillators = new Map<OscillatorNode, GainNode>();
  const fileSounds = new Set<HTMLAudioElement>();

  const musicWanted = () => unlocked && !disposed && playback.running && playback.musicEnabled;

  function syncMusic() {
    if (!musicWanted()) {
      music.pause();
      return;
    }
    if (priming) return;
    void music.play().then(() => {
      if (!musicWanted()) music.pause();
    }).catch(() => {
      // A later explicit user gesture can retry blocked or interrupted playback.
    });
  }

  function stopSounds() {
    for (const [oscillator, envelope] of oscillators) {
      oscillator.onended = null;
      oscillator.stop();
      oscillator.disconnect();
      envelope.disconnect();
    }
    oscillators.clear();
    for (const sound of fileSounds) sound.pause();
    fileSounds.clear();
  }

  return {
    unlock() {
      if (disposed) return;
      unlocked = true;
      try {
        context ??= new AudioContext();
        if (context.state === 'suspended') void context.resume().catch(() => {});
      } catch {
        // Music remains available if this browser does not support synthesis.
      }
      if (!primed && !priming) {
        priming = true;
        music.muted = true;
        void music.play().then(() => {
          primed = true;
        }).catch(() => {}).finally(() => {
          priming = false;
          music.pause();
          music.muted = false;
          syncMusic();
        });
      } else {
        syncMusic();
      }
    },

    setPlayback(next: AudioPlayback) {
      playback = next;
      if (!next.running || !next.soundsEnabled) stopSounds();
      syncMusic();
    },

    restartMusic() {
      music.currentTime = 0;
    },

    play(cue: SoundCue) {
      if (disposed || !unlocked || !playback.running || !playback.soundsEnabled) return;
      const asset = assets.sounds[cue];
      if ('url' in asset) {
        const sound = new Audio(asset.url);
        sound.volume = asset.volume;
        fileSounds.add(sound);
        const release = () => fileSounds.delete(sound);
        sound.onended = release;
        sound.onerror = release;
        void sound.play().catch(release);
        return;
      }
      if (!context || context.state !== 'running') return;
      for (const tone of asset.tones) {
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        const start = context.currentTime + tone.offset;
        const end = start + tone.duration;
        oscillator.type = tone.wave ?? 'sine';
        oscillator.frequency.setValueAtTime(tone.frequency, start);
        oscillator.frequency.exponentialRampToValueAtTime(tone.endFrequency ?? tone.frequency, end);
        envelope.gain.setValueAtTime(0, start);
        envelope.gain.linearRampToValueAtTime(asset.volume, start + 0.008);
        envelope.gain.exponentialRampToValueAtTime(0.0001, end);
        oscillator.connect(envelope);
        envelope.connect(context.destination);
        oscillators.set(oscillator, envelope);
        oscillator.onended = () => {
          oscillators.delete(oscillator);
          oscillator.disconnect();
          envelope.disconnect();
        };
        oscillator.start(start);
        oscillator.stop(end);
      }
    },

    dispose() {
      disposed = true;
      music.pause();
      stopSounds();
      if (context && context.state !== 'closed') void context.close().catch(() => {});
    },
  };
}
