import { CANVAS_W, CANVAS_H } from "../theme/palette.js";
import {
  lerp,
  clamp,
  easeOutCubic,
  easeInOutQuart,
  EASE_CAM_SNAP,
  EASE_CAM_WHIP,
  dampedSettle,
} from "./math.js";

function applyEase(u, easeName = "snap") {
  switch (easeName) {
    case "hold":
      return u >= 1 ? 1 : 0;
    case "whip":
      return EASE_CAM_WHIP(u);
    case "linear":
      return u;
    case "outCubic":
      return easeOutCubic(u);
    case "inOutQuart":
      return easeInOutQuart(u);
    case "snap":
    default:
      return EASE_CAM_SNAP(u);
  }
}

/**
 * Evaluate continuous keyframe camera tracks at `time` (seconds).
 * Supports both legacy 4-tuple `[t, x, y, zoom]` and 5-tuple `[t, x, y, zoom, easeName]`,
 * where `easeName` on key `b` controls the transition `a -> b`:
 * `"snap"` (default EASE_CAM_SNAP) | `"whip"` | `"hold"` | `"linear"` | `"outCubic"` | `"inOutQuart"`.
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
      const u = clamp((time - a[0]) / span, 0, 1);
      const easeName = typeof b[4] === "string" ? b[4] : "snap";
      if (easeName === "hold") {
        // Rock-solid locked framing during Hold (ZERO camera sway/drift, ZERO C1 pop on transition!)
        return { x: a[1], y: a[2], zoom: a[3], shake: 0 };
      }
      const p = applyEase(u, easeName);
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

/**
 * Short elastic punch-zoom pulse (`+amount` zoom) at impact/twist triggers.
 */
export function punchZoom(time, triggerTime, amount = 0.06, dur = 0.28) {
  const dt = time - triggerTime;
  if (dt < 0 || dt > dur) return 0;
  const u = clamp(dt / dur, 0, 1);
  return amount * Math.sin(u * Math.PI) * (1 + 0.35 * dampedSettle(u, 2.0, 5.0));
}

export function applyCamera(ctx, cam, time) {
  const shakeX = cam.shake ? Math.sin(time * 47.3) * cam.shake : 0;
  const shakeY = cam.shake ? Math.cos(time * 53.7) * cam.shake * 0.7 : 0;

  ctx.save();
  ctx.translate(CANVAS_W / 2 + shakeX, CANVAS_H / 2 + shakeY);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);
}
