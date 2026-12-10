export interface PresentationPreferences {
  reducedEffects: boolean;
  musicEnabled: boolean;
  soundsEnabled: boolean;
}

const preferenceStorageKey = 'cellrush.preferences';

export function loadPreferences(): PresentationPreferences {
  let saved: Partial<PresentationPreferences> = {};
  try {
    saved = JSON.parse(localStorage.getItem(preferenceStorageKey) ?? '{}') ?? {};
  } catch {
    saved = {};
  }
  return {
    reducedEffects: typeof saved.reducedEffects === 'boolean' ? saved.reducedEffects : window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    musicEnabled: typeof saved.musicEnabled === 'boolean' ? saved.musicEnabled : true,
    soundsEnabled: typeof saved.soundsEnabled === 'boolean' ? saved.soundsEnabled : true,
  };
}

export function savePreferences(preferences: PresentationPreferences) {
  try {
    localStorage.setItem(preferenceStorageKey, JSON.stringify(preferences));
  } catch {
    return;
  }
}
