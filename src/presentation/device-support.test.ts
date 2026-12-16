import { expect, it } from 'vitest';
import { isMobileDevice } from './device-support';

it('detects phones and tablets, including desktop-mode iPads', () => {
  for (const userAgent of ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 'Mozilla/5.0 (Linux; Android 15; Pixel 9)', 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)', 'Mozilla/5.0 (Linux; Android 15; Tablet)']) {
    expect(isMobileDevice({ userAgent, platform: '', maxTouchPoints: 5 })).toBe(true);
  }
  expect(isMobileDevice({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)', platform: 'MacIntel', maxTouchPoints: 5 })).toBe(true);
  expect(isMobileDevice({ userAgent: 'Unknown', platform: '', maxTouchPoints: 1, userAgentData: { mobile: true } })).toBe(true);
});

it('keeps desktop browsers and touchscreen laptops supported', () => {
  for (const device of [
    { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', platform: 'Win32', maxTouchPoints: 10 },
    { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)', platform: 'MacIntel', maxTouchPoints: 0 },
    { userAgent: 'Mozilla/5.0 (X11; Linux x86_64)', platform: 'Linux x86_64', maxTouchPoints: 0 },
  ]) expect(isMobileDevice(device)).toBe(false);
});
