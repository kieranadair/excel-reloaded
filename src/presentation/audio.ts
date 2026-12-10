import { arcadeAudioAssets, type ArcadeAudioAssets, type SoundCue } from './audio-assets';

export type AudioPlayback = {
  musicEnabled: boolean;
  soundsEnabled: boolean;
  running: boolean;
  ending?: boolean;
};

export function createArcadeAudio(assets: ArcadeAudioAssets = arcadeAudioAssets, random = Math.random) {
  const music = new Audio(assets.music.url);
  music.loop = true;
  music.preload = 'none';
  music.volume = assets.music.volume;
  let track = assets.music;
  let lastTrackUrl: string | undefined;
  let revision = 0;
  let playback: AudioPlayback = { musicEnabled: false, soundsEnabled: false, running: false };
  let context: AudioContext | undefined;
  let unlocked = false;
  let priming = false;
  let primed = false;
  let disposed = false;
  let fadeTimer: ReturnType<typeof setInterval> | undefined;
  let fading = false;
  const oscillators = new Map<OscillatorNode, GainNode>();
  const fileSounds = new Set<HTMLAudioElement>();
  const musicWanted = () => unlocked && !disposed && playback.running && playback.musicEnabled;

  function cancelFade() {
    if (fadeTimer !== undefined) clearInterval(fadeTimer);
    fadeTimer = undefined;
    fading = false;
    music.volume = track.volume;
  }

  function fadeMusic() {
    cancelFade();
    if (!unlocked || priming) { music.pause(); return; }
    fading = true;
    const started = Date.now();
    const volume = music.volume;
    const fadeRevision = revision;
    fadeTimer = setInterval(() => {
      if (!fading || disposed || fadeRevision !== revision) return;
      const remaining = Math.max(0, 1 - (Date.now() - started) / 1000);
      music.volume = volume * remaining;
      if (remaining === 0) {
        clearInterval(fadeTimer);
        fadeTimer = undefined;
        fading = false;
        music.pause();
      }
    }, 50);
  }

  function syncMusic() {
    if (!musicWanted()) {
      if (!fading) music.pause();
      return;
    }
    if (priming) return;
    const requestRevision = revision;
    void music.play().then(() => {
      if (requestRevision === revision && !musicWanted() && !fading) music.pause();
    }).catch(() => {});
  }

  function unlock() {
    if (disposed) return;
    unlocked = true;
    try {
      context ??= new AudioContext();
      if (context.state === 'suspended') void context.resume().catch(() => {});
    } catch {}
    if (!primed && !priming) {
      priming = true;
      music.muted = true;
      const requestRevision = revision;
      void music.play().then(() => {
        if (requestRevision === revision) primed = true;
      }).catch(() => {}).finally(() => {
        if (requestRevision !== revision || disposed) return;
        priming = false;
        music.pause();
        music.muted = false;
        syncMusic();
      });
    } else syncMusic();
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
    unlock,
    startRound() {
      if (disposed) return track;
      cancelFade();
      revision += 1;
      music.pause();
      const playlist = assets.playlist?.length ? assets.playlist : [assets.music];
      const alternatives = playlist.filter(candidate => candidate.url !== lastTrackUrl);
      const choices = alternatives.length ? alternatives : playlist;
      track = choices[Math.floor(random() * choices.length)];
      lastTrackUrl = track.url;
      music.src = track.url;
      music.currentTime = 0;
      music.volume = track.volume;
      music.muted = false;
      primed = false;
      priming = false;
      unlock();
      return track;
    },

    setPlayback(next: AudioPlayback) {
      if (disposed) return;
      const wasRunning = playback.running;
      playback = next;
      if (!next.running || !next.soundsEnabled) stopSounds();
      if (!next.musicEnabled) { cancelFade(); music.pause(); return; }
      if (next.ending && wasRunning) { fadeMusic(); return; }
      if (next.ending && fading) return;
      if (!next.running) { cancelFade(); music.pause(); return; }
      cancelFade();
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
      revision += 1;
      cancelFade();
      music.pause();
      stopSounds();
      if (context && context.state !== 'closed') void context.close().catch(() => {});
    },
  };
}
