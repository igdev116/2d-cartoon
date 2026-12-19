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

export function easeInOutQuart(t) {
  const k = clamp(t, 0, 1);
  return k < 0.5 ? 8 * k * k * k * k : 1 - Math.pow(-2 * k + 2, 4) / 2;
}

export function easeOutBack(t, overshoot = 1.70158) {
  const k = clamp(t, 0, 1);
  return 1 + (overshoot + 1) * Math.pow(k - 1, 3) + overshoot * Math.pow(k - 1, 2);
}

export function easeInBack(t, overshoot = 1.6) {
  const k = clamp(t, 0, 1);
  return (overshoot + 1) * k * k * k - overshoot * k * k;
}

export function dampedSettle(v, freq = 2.5, decay = 6.0) {
  const k = clamp(v, 0, 1);
  return Math.sin(freq * 2 * Math.PI * k) * Math.exp(-decay * k);
}

/**
 * Accurate CSS-compatible cubic-bezier(x1, y1, x2, y2) solver (Newton-Raphson 5 iters + bisection fallback).
 */
export function cubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (u) => ((ax * u + bx) * u + cx) * u;
  const sampleY = (u) => ((ay * u + by) * u + cy) * u;
  const sampleDX = (u) => (3 * ax * u + 2 * bx) * u + cx;

  return function (x) {
    const t = clamp(x, 0, 1);
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let u = t;
    for (let i = 0; i < 5; i++) {
      const err = sampleX(u) - t;
      if (Math.abs(err) < 1e-5) return sampleY(u);
      const dx = sampleDX(u);
      if (Math.abs(dx) < 1e-6) break;
      u = clamp(u - err / dx, 0, 1);
    }
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 8; i++) {
      const mid = (lo + hi) * 0.5;
      if (sampleX(mid) < t) lo = mid;
      else hi = mid;
    }
    return sampleY((lo + hi) * 0.5);
  };
}

// Channel-wide Smooth Snappy Motion Presets (30fps judder-free S-curves!)
export const EASE_CAM_SNAP = cubicBezier(0.35, 0.0, 0.20, 1.0);
export const EASE_CAM_WHIP = cubicBezier(0.45, 0.0, 0.35, 1.0);
export const EASE_POP_IN = (t) => easeOutBack(t, 1.9);
export const EASE_POP_OUT = (t) => easeInBack(t, 1.6);
export const EASE_IMPACT = easeOutExpo;

/**
 * Elastic squash-and-stretch multiplier (`t in 0..1`) preserving approximate volume (`sy = 1 / sx`).
 */
export function squashStretch(t, amp = 0.16) {
  const k = clamp(t, 0, 1);
  if (k <= 0 || k >= 1) return { sx: 1, sy: 1 };
  const sx = 1 + amp * Math.sin(k * Math.PI * 3.0) * Math.exp(-6.0 * k);
  return { sx, sy: 1 / Math.max(0.5, sx) };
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
