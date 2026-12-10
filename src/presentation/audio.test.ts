import { afterEach, describe, expect, it, vi } from 'vitest';
import { createArcadeAudio } from './audio';
import type { ArcadeAudioAssets } from './audio-assets';

class FakeAudio {
  static instances: FakeAudio[] = [];
  static nextPlay: (() => Promise<void>) | undefined;
  loop = false;
  preload = '';
  volume = 1;
  muted = false;
  currentTime = 0;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  play = vi.fn(() => FakeAudio.nextPlay?.() ?? Promise.resolve());
  pause = vi.fn();
  constructor(public src: string) {
    FakeAudio.instances.push(this);
  }
}

const assets: ArcadeAudioAssets = {
  music: { url: '/nested/music.mp3', volume: 0.2 },
  sounds: Object.fromEntries(['accepted', 'complete', 'miss', 'streak', 'run'].map(cue => [cue, { url: `/nested/${cue}.wav`, volume: 0.1 }])) as ArcadeAudioAssets['sounds'],
};

function setup() {
  FakeAudio.instances = [];
  FakeAudio.nextPlay = undefined;
  vi.stubGlobal('Audio', FakeAudio);
  vi.stubGlobal('AudioContext', undefined);
  return createArcadeAudio(assets);
}

afterEach(() => vi.unstubAllGlobals());

describe('arcade audio lifecycle', () => {
  it('requires a gesture and separate sound/music preferences', async () => {
    const audio = setup();
    const music = FakeAudio.instances[0];
    audio.setPlayback({ running: true, musicEnabled: false, soundsEnabled: true });
    audio.play('accepted');
    expect(music.play).not.toHaveBeenCalled();
    expect(FakeAudio.instances).toHaveLength(1);
    audio.unlock();
    await vi.waitFor(() => expect(music.muted).toBe(false));
    audio.play('accepted');
    expect(FakeAudio.instances[1].src).toBe('/nested/accepted.wav');
    audio.setPlayback({ running: false, musicEnabled: true, soundsEnabled: true });
    expect(FakeAudio.instances[1].pause).toHaveBeenCalledOnce();
    audio.play('complete');
    expect(FakeAudio.instances).toHaveLength(2);
    audio.dispose();
  });

  it('stays paused when an unlock finishes after the round pauses', async () => {
    const audio = setup();
    const music = FakeAudio.instances[0];
    let resolvePlay!: () => void;
    FakeAudio.nextPlay = () => new Promise<void>(resolve => { resolvePlay = resolve; });
    audio.setPlayback({ running: true, musicEnabled: true, soundsEnabled: false });
    audio.unlock();
    audio.setPlayback({ running: false, musicEnabled: true, soundsEnabled: false });
    resolvePlay();
    await vi.waitFor(() => expect(music.muted).toBe(false));
    expect(music.play).toHaveBeenCalledOnce();
    expect(music.pause).toHaveBeenCalled();
    music.currentTime = 30;
    audio.restartMusic();
    expect(music.currentTime).toBe(0);
    audio.dispose();
  });

  it('handles rejected music and replacement sound playback', async () => {
    const audio = setup();
    const music = FakeAudio.instances[0];
    FakeAudio.nextPlay = () => Promise.reject(new Error('Playback blocked'));
    audio.setPlayback({ running: true, musicEnabled: true, soundsEnabled: true });
    audio.unlock();
    await vi.waitFor(() => expect(music.muted).toBe(false));
    audio.play('miss');
    await Promise.resolve();
    audio.dispose();
    expect(music.pause).toHaveBeenCalled();
  });
});
