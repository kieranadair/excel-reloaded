export interface PresentationPreferences {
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
