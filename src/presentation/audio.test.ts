import { afterEach, describe, expect, it, vi } from 'vitest';
import { CHARACTER_ENTRANCE_MS } from '../game/round-config';
import { createArcadeAudio } from './audio';
import { createSession, sessionReducer, sessionPlayback } from '../game/session';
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

function setup(customAssets = assets, random?: () => number) {
  FakeAudio.instances = [];
  FakeAudio.nextPlay = undefined;
  vi.stubGlobal('Audio', FakeAudio);
  vi.stubGlobal('AudioContext', undefined);
  return createArcadeAudio(customAssets, random);
}

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('arcade audio lifecycle', () => {
  it('requires a gesture, then plays music and sounds despite obsolete saved mute preferences', async () => {
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ musicEnabled: false, soundsEnabled: false }) });
    const audio = setup();
    const music = FakeAudio.instances[0];
    audio.setPlayback({ running: true });
    audio.play('accepted');
    expect(music.play).not.toHaveBeenCalled();
    expect(FakeAudio.instances).toHaveLength(1);
    audio.unlock();
    await vi.waitFor(() => expect(music.muted).toBe(false));
    expect(music.play.mock.calls.length).toBeGreaterThan(1);
    audio.play('accepted');
    expect(FakeAudio.instances[1].src).toBe('/nested/accepted.wav');
    audio.setPlayback({ running: false });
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
    audio.setPlayback({ running: true });
    audio.unlock();
    audio.setPlayback({ running: false });
    resolvePlay();
    await vi.waitFor(() => expect(music.muted).toBe(false));
    expect(music.play).toHaveBeenCalledOnce();
    expect(music.pause).toHaveBeenCalled();
    audio.dispose();
  });

  it('handles rejected music and replacement sound playback', async () => {
    const audio = setup();
    const music = FakeAudio.instances[0];
    FakeAudio.nextPlay = () => Promise.reject(new Error('Playback blocked'));
    audio.setPlayback({ running: true });
    audio.unlock();
    await vi.waitFor(() => expect(music.muted).toBe(false));
    audio.play('miss');
    await Promise.resolve();
    audio.dispose();
    expect(music.pause).toHaveBeenCalled();
  });
});

it('chooses a different lazy-loaded track for the next round', async () => {
  const library = [{ url: '/nested/one.mp3', volume: 0.2 }, { url: '/nested/two.mp3', volume: 0.2 }];
  const audio = setup({ ...assets, playlist: library }, () => 0);
  audio.startRound();
  await vi.waitFor(() => expect(FakeAudio.instances[0].muted).toBe(false));
  expect(FakeAudio.instances[0].src).toBe('/nested/one.mp3');
  audio.startRound();
  await vi.waitFor(() => expect(FakeAudio.instances[0].muted).toBe(false));
  expect(FakeAudio.instances[0].src).toBe('/nested/two.mp3');
  expect(FakeAudio.instances).toHaveLength(1);
  audio.dispose();
});

it('mutes immediately when presentation stops, resumes the same track, and fades only at round end', async () => {
  vi.useFakeTimers();
  const audio = setup();
  const music = FakeAudio.instances[0];
  audio.setPlayback({ running: true });
  audio.startRound();
  await vi.waitFor(() => expect(music.muted).toBe(false));
  music.currentTime = 20;
  audio.setPlayback({ running: false });
  expect(music.pause).toHaveBeenCalled();
  expect(music.currentTime).toBe(20);
  audio.setPlayback({ running: true });
  const pauses = music.pause.mock.calls.length;
  audio.setPlayback({ running: false, ending: true });
  expect(music.pause.mock.calls.length).toBe(pauses);
  vi.advanceTimersByTime(500);
  expect(music.volume).toBeCloseTo(0.1);
  vi.advanceTimersByTime(500);
  expect(music.volume).toBe(0);
  expect(music.pause.mock.calls.length).toBeGreaterThan(pauses);
  audio.dispose();
});

it('cancels an old fade when Replay starts and restores normal volume', async () => {
  vi.useFakeTimers();
  const audio = setup({ ...assets, playlist: [assets.music, { url: '/nested/second.mp3', volume: 0.3 }] }, () => 0);
  const music = FakeAudio.instances[0];
  audio.setPlayback({ running: true });
  audio.startRound();
  await vi.waitFor(() => expect(music.muted).toBe(false));
  audio.setPlayback({ running: false, ending: true });
  vi.advanceTimersByTime(500);
  audio.startRound();
  audio.setPlayback({ running: true });
  await vi.waitFor(() => expect(music.muted).toBe(false));
  vi.advanceTimersByTime(1500);
  expect(music.src).toBe('/nested/second.mp3');
  expect(music.volume).toBe(0.3);
  expect(music.currentTime).toBe(0);
  audio.dispose();
  expect(vi.getTimerCount()).toBe(0);
});

it('ignores an old priming promise after the track changes', async () => {
  const audio = setup({ ...assets, playlist: [assets.music, { url: '/nested/second.mp3', volume: 0.3 }] }, () => 0);
  const music = FakeAudio.instances[0];
  let resolveOld!: () => void;
  FakeAudio.nextPlay = () => new Promise<void>(resolve => { resolveOld = resolve; });
  audio.startRound();
  FakeAudio.nextPlay = undefined;
  audio.startRound();
  audio.setPlayback({ running: true });
  await vi.waitFor(() => expect(music.muted).toBe(false));
  const pauses = music.pause.mock.calls.length;
  resolveOld();
  await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
  expect(music.pause.mock.calls.length).toBe(pauses);
  expect(music.src).toBe('/nested/second.mp3');
  expect(music.volume).toBe(0.3);
  audio.dispose();
});


it('plays from the initial countdown, stays silent in menus, and mutes while unfocused without pausing gameplay and preserves replay boundaries', async () => {
  vi.useFakeTimers();
  const audio = setup();
  const music = FakeAudio.instances[0];
  let session = createSession();
  const sync = () => audio.setPlayback({ ...sessionPlayback(session) });
  const enter = () => {
    session = sessionReducer(session, { type: 'keyUp', code: 'Enter' });
    session = sessionReducer(session, { type: 'keyDown', code: 'Enter' });
  };
  sync();
  enter();
  sync();
  expect(music.play).not.toHaveBeenCalled();
  enter();
  audio.unlock();
  sync();
  await vi.waitFor(() => expect(music.muted).toBe(false));
  expect(session.screen).toBe('entrance');
  const primingCalls = music.play.mock.calls.length;
  session = sessionReducer(session, { type: 'tick', elapsedMs: CHARACTER_ENTRANCE_MS - 1 });
  sync();
  expect(music.play.mock.calls.length).toBe(primingCalls);
  session = sessionReducer(session, { type: 'tick', elapsedMs: 1 });
  audio.startRound();
  sync();
  await vi.waitFor(() => expect(music.muted).toBe(false));
  expect(session.round.phase).toBe('countdown');
  expect(music.play.mock.calls.length).toBeGreaterThan(1);
  music.currentTime = 1;
  session = sessionReducer(session, { type: 'blur' });
  sync();
  const pausedCalls = music.play.mock.calls.length;
  session = sessionReducer(session, { type: 'tick', elapsedMs: 10000 });
  sync();
  expect(music.play.mock.calls.length).toBe(pausedCalls);
  session = sessionReducer(session, { type: 'focus' });
  sync();
  expect(music.play.mock.calls.length).toBeGreaterThan(pausedCalls);
  expect(music.currentTime).toBe(1);
  session = sessionReducer(session, { type: 'tick', elapsedMs: 3000 });
  sync();
  session = sessionReducer(session, { type: 'blur' });
  sync();
  const playingPauseCalls = music.play.mock.calls.length;
  session = sessionReducer(session, { type: 'focus' });
  sync();
  expect(music.play.mock.calls.length).toBeGreaterThan(playingPauseCalls);
  session = sessionReducer(session, { type: 'tick', elapsedMs: 3000 });
  sync();
  expect(music.play.mock.calls.length).toBeGreaterThan(playingPauseCalls);
  session = sessionReducer(session, { type: 'tick', elapsedMs: 90000 });
  sync();
  vi.advanceTimersByTime(1000);
  expect(music.volume).toBe(0);
  session = sessionReducer(session, { type: 'tick', elapsedMs: 3000 });
  enter();
  sync();
  const replayCalls = music.play.mock.calls.length;
  expect(session.screen).toBe('selection');
  session = sessionReducer(session, { type: 'tick', elapsedMs: 5000 });
  sync();
  expect(music.play.mock.calls.length).toBe(replayCalls);
  audio.dispose();
});
