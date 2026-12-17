export function clamp(v, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1), 0, 1);
  return t * t * (3 - 2 * t);
}

export function easeOutCubic(t) {
  const k = clamp(t, 0, 1);
  return 1 - Math.pow(1 - k, 3);
}

export function easeOutQuart(t) {
  const k = clamp(t, 0, 1);
  return 1 - Math.pow(1 - k, 4);
}

export function easeOutExpo(t) {
  const k = clamp(t, 0, 1);
  return k >= 1 ? 1 : 1 - Math.pow(2, -10 * k);
}

export function easeInOutCubic(t) {
  const k = clamp(t, 0, 1);
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
}

export function easeOutBack(t, overshoot = 1.70158) {
  const k = clamp(t, 0, 1);
  return 1 + (overshoot + 1) * Math.pow(k - 1, 3) + overshoot * Math.pow(k - 1, 2);
}

export function dampedSettle(v, freq = 2.5, decay = 6.0) {
  const k = clamp(v, 0, 1);
  return Math.sin(freq * 2 * Math.PI * k) * Math.exp(-decay * k);
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
