import { CANVAS_W, CANVAS_H } from "../theme/palette.js";
import { lerp, easeInOutCubic, clamp } from "./math.js";

/**
 * Evaluate continuous keyframe camera tracks at `time` (seconds).
 * Each track: { start, end, keys: [[t, x, y, zoom], ...] }
 */
export function evaluateTrack(tracks, time) {
  let track = tracks[tracks.length - 1];
  for (const tr of tracks) {
    if (time >= tr.start && time < tr.end) {
      track = tr;
      break;
    }
  }
  const keys = track.keys;
  if (time <= keys[0][0]) {
    return { x: keys[0][1], y: keys[0][2], zoom: keys[0][3], shake: 0 };
  }
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (time >= a[0] && time <= b[0]) {
      const span = Math.max(0.0001, b[0] - a[0]);
      const p = easeInOutCubic(clamp((time - a[0]) / span, 0, 1));
      return {
        x: lerp(a[1], b[1], p),
        y: lerp(a[2], b[2], p),
        zoom: lerp(a[3], b[3], p),
        shake: 0,
      };
    }
  }
  const last = keys[keys.length - 1];
  return { x: last[1], y: last[2], zoom: last[3], shake: 0 };
}

export function applyCamera(ctx, cam, time) {
  const shakeX = cam.shake ? Math.sin(time * 47.3) * cam.shake : 0;
  const shakeY = cam.shake ? Math.cos(time * 53.7) * cam.shake * 0.7 : 0;

  ctx.save();
  ctx.translate(CANVAS_W / 2 + shakeX, CANVAS_H / 2 + shakeY);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);
}
