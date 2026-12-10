import type { FieldPatternId } from './background-fields';
import type { ScenePatternId } from './background-scenes';

export type BackgroundPresetId = FieldPatternId | ScenePatternId;
export type BackgroundReaction = { id: number; kind: 'complete' | 'streak' | 'run' };
export type InkColour = readonly [number, number, number];

export const backgroundPresets: readonly { id: BackgroundPresetId; label: string }[] = [
  { id: 'fractal-overdose', label: 'FRACTAL OVERDOSE' },
  { id: 'acid-xerox', label: 'ACID XEROX' },
  { id: 'seahorse-spiral', label: 'SEAHORSE SPIRAL' },
  { id: 'psychotropic-ink', label: 'PSYCHOTROPIC INK' },
  { id: 'chrome-eclipse', label: 'CHROME ECLIPSE' },
  { id: 'sonic-engraving', label: 'SONIC ENGRAVING' },
  { id: 'hardcore-cut-up', label: 'HARDCORE CUT-UP' },
  { id: 'dreamscape-transmission', label: 'DREAMSCAPE' },
  { id: 'pressure-tunnel', label: 'PRESSURE TUNNEL' },
  { id: 'spectral-canyon', label: 'SPECTRAL CANYON' },
];

export const backgroundPalettes: readonly { name: string; colours: readonly InkColour[] }[] = [
  { name: 'Equinox', colours: [[9,8,29],[23,31,100],[8,142,167],[64,213,172],[221,233,26],[246,143,24],[210,45,38],[102,14,79]] },
  { name: 'Acid press', colours: [[9,18,10],[20,78,35],[109,255,0],[220,249,19],[10,165,138],[244,145,24],[228,237,172],[58,26,86]] },
  { name: 'Ultraviolet ink', colours: [[13,7,31],[77,24,133],[191,33,128],[242,99,48],[218,227,32],[18,164,183],[105,64,151],[229,211,160]] },
  { name: 'Solar transmission', colours: [[17,12,31],[28,44,116],[17,163,177],[232,179,63],[240,97,28],[166,32,75],[102,53,127],[214,225,177]] },
  { name: 'Hardcore print', colours: [[15,12,20],[211,26,43],[238,225,187],[27,36,105],[243,123,32],[167,29,89],[87,183,164],[206,225,41]] },
  { name: 'Toxic ocean', colours: [[8,18,28],[5,109,137],[69,211,178],[180,237,25],[240,188,22],[230,65,51],[95,22,103],[210,222,174]] },
  { name: 'Infrared paper', colours: [[18,8,28],[99,22,81],[216,45,46],[243,119,29],[224,208,40],[44,153,164],[40,53,119],[224,213,178]] },
];

export type BackgroundSelection = { presetId: BackgroundPresetId; paletteIndex: number };
export function advanceBackground(selection: BackgroundSelection, steps = 1): BackgroundSelection {
  const index = backgroundPresets.findIndex(preset => preset.id === selection.presetId);
  return {
    presetId: backgroundPresets[(index + steps) % backgroundPresets.length].id,
    paletteIndex: (selection.paletteIndex + steps) % backgroundPalettes.length,
  };
}

export function backgroundPalette(index: number, seconds: number): readonly InkColour[] {
  const colours = backgroundPalettes[index % backgroundPalettes.length].colours;
  const phase = seconds / 18;
  const offset = Math.floor(phase);
  const blend = phase - offset;
  return colours.map((colour, position) => {
    if (position === 0) return colour;
    const first = colours[1 + (position - 1 + offset) % (colours.length - 1)];
    const next = colours[1 + (position + offset) % (colours.length - 1)];
    return first.map((channel, component) => Math.round(channel + (next[component] - channel) * blend)) as unknown as InkColour;
  });
}

export const backgroundRenderLimits = { fps: 20, maxPixels: 1_000_000, maxPixelRatio: 1.5, rotationMs: 20_000 } as const;
export type BackgroundRenderFrame = { presetId: BackgroundPresetId; paletteIndex: number; seconds: number; pulse: number; width: number; height: number };
export type BackgroundWorkerRequest = { type: 'init'; canvas: OffscreenCanvas } | { type: 'render'; frame: BackgroundRenderFrame };
export type BackgroundWorkerResponse = { type: 'ready' | 'rendered' | 'failed' };
