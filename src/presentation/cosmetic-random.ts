export function createCosmeticRandom() {
  let seed = globalThis.crypto?.getRandomValues(new Uint32Array(1))[0] || Date.now() || 1;
  return () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4_294_967_296;
  };
}

