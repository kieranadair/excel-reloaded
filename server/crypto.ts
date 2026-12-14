const encoder = new TextEncoder();
export const hex = (bytes: ArrayBuffer | Uint8Array) => [...new Uint8Array(bytes)].map(byte => byte.toString(16).padStart(2, '0')).join('');
export const randomToken = () => hex(crypto.getRandomValues(new Uint8Array(32)));
export const digest = async (value: string) => hex(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
async function signingKey(secret: string) {
  return crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
export async function signature(secret: string, value: string) {
  return hex(await crypto.subtle.sign('HMAC', await signingKey(secret), encoder.encode(value)));
}
export async function validSignature(secret: string, value: string, provided: string) {
  if (!/^[a-f0-9]{64}$/.test(provided)) return false;
  const bytes = Uint8Array.from(provided.match(/../g)!, part => parseInt(part, 16));
  return crypto.subtle.verify('HMAC', await signingKey(secret), bytes, encoder.encode(value));
}
