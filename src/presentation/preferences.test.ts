import { afterEach, expect, it, vi } from 'vitest';
import { loadPreferences, savePreferences } from './preferences';

afterEach(() => vi.unstubAllGlobals());

it('ignores retired FX settings while retaining independent saved audio choices', () => {
  const setItem = vi.fn();
  vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ reducedEffects: true, musicEnabled: false, soundsEnabled: true }), setItem });
  const preferences = loadPreferences();
  expect(preferences).toEqual({ musicEnabled: false, soundsEnabled: true });
  savePreferences(preferences);
  expect(setItem).toHaveBeenCalledWith('cellrush.preferences', '{"musicEnabled":false,"soundsEnabled":true}');
});
