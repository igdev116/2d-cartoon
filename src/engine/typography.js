import { CANVAS_W, SAFE_ZONE } from "../theme/palette.js";
import { EASE_POP_IN, EASE_POP_OUT, clamp } from "./math.js";

/**
 * Bold Top Kinetic Title / Hook with Safe Horizontal Clamp (compensating 1.12 overshoot + 36px side padding)
 * and crisp EASE_POP_IN (`0.24s`) -> EASE_POP_OUT (`0.16s`, `scale -> 0`) transitions.
 */
export function drawKineticTitle(ctx, titleObj, time, segEndSec) {
  if (!titleObj || !titleObj.text) return;
  const elapsed = Math.max(0, time - titleObj.start);
  const enter = EASE_POP_IN(clamp(elapsed / 0.24, 0, 1));
  const effectiveEnd = titleObj.end != null ? titleObj.end : segEndSec;
  const timeToEnd = effectiveEnd - time;
  if (timeToEnd <= 0) return;

  let exitScale = 1;
  let exitAlpha = 1;
  if (timeToEnd < 0.16) {
    const outU = clamp(1 - timeToEnd / 0.16, 0, 1); // 0 -> 1 as exiting
    exitScale = Math.max(0, 1 - EASE_POP_OUT(outU));
    exitAlpha = clamp(1 - outU * 1.15, 0, 1);
  }

  const scale = enter * exitScale;
  const alpha = clamp(elapsed / 0.08, 0, 1) * exitAlpha;
  if (alpha <= 0.01 || scale <= 0.02) return;

  const text = titleObj.text;
  const fill = titleObj.color || "#FFF4B8";
  // Safe Horizontal Clamp: 36px margin each side AND divided by 1.12 overshoot so text NEVER clips at edges!
  const maxWidth = (CANVAS_W - 72) / 1.12;
  let fontSize = titleObj.size || (text.length <= 8 ? 92 : text.length <= 13 ? 80 : text.length <= 18 ? 68 : 58);
  ctx.save();
  ctx.font = `900 ${fontSize}px "Baloo2Local", sans-serif`;
  const measured = ctx.measureText(text).width;
  if (measured > maxWidth) {
    fontSize = Math.max(38, Math.floor(fontSize * (maxWidth / measured)));
  }

  const titleY = titleObj.y != null ? titleObj.y : 230;
  const tiltDeg = titleObj.tilt != null ? titleObj.tilt : -2.0;

  ctx.globalAlpha = alpha;
  ctx.translate(CANVAS_W / 2, titleY);
  ctx.rotate((tiltDeg * Math.PI) / 180);
  ctx.scale(scale, scale);

  ctx.font = `900 ${fontSize}px "Baloo2Local", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;

  const strokeW = Math.max(10, Math.round(fontSize * 0.19));

  // Crisp solid hard block drop shadow
  ctx.lineWidth = strokeW;
  ctx.strokeStyle = "#2C221E";
  ctx.strokeText(text, 5, 7);
  ctx.fillStyle = "#2C221E";
  ctx.fillText(text, 5, 7);

  // Thick warm-charcoal comic outline
  ctx.lineWidth = strokeW;
  ctx.strokeStyle = "#2C221E";
  ctx.strokeText(text, 0, 0);

  // Vibrant sunlit fill
  ctx.fillStyle = fill;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

/**
 * Bottom subtitles are DISABLED channel-wide per user preference (keeping Top Kinetic Titles / Hook only).
 * Pass `{ force: true }` only if an episode explicitly requests burned-in subtitles.
 */
export function drawSubtitle(ctx, text, opts = {}) {
  if (!opts || !opts.force || !text) return;
  ctx.save();
  ctx.font = `700 37px "Baloo2Local", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;

  const maxWidth = 580;
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  const lineH = 44;
  const baseY = SAFE_ZONE.bottomSubtitleY - ((lines.length - 1) * lineH) / 2;

  lines.forEach((ln, i) => {
    const y = baseY + i * lineH;
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#1E1B18";
    ctx.strokeText(ln, CANVAS_W / 2, y);

    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(ln, CANVAS_W / 2, y);
  });

  ctx.restore();
}
