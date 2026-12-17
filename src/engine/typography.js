import { CANVAS_W, SAFE_ZONE } from "../theme/palette.js";
import { easeOutBack, clamp } from "./math.js";

export function drawKineticTitle(ctx, titleObj, time, segEndSec) {
  if (!titleObj || !titleObj.text) return;
  const elapsed = Math.max(0, time - titleObj.start);
  const enter = easeOutBack(clamp(elapsed / 0.24, 0, 1), 1.8);
  const timeToEnd = segEndSec - time;
  const exit = timeToEnd < 0.14 ? clamp(timeToEnd / 0.14, 0, 1) : 1;
  const scale = enter * (0.85 + 0.15 * exit);
  const alpha = clamp(enter, 0, 1) * exit;
  if (alpha <= 0.01) return;

  const text = titleObj.text;
  const fill = titleObj.color || "#FFF4B8";
  const fontSize = text.length > 15 ? 44 : 52;
  const titleY = titleObj.y != null ? titleObj.y : SAFE_ZONE.topTitleY;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(CANVAS_W / 2, titleY);
  ctx.rotate((-2 * Math.PI) / 180);
  ctx.scale(scale, scale);

  ctx.font = `800 ${fontSize}px "Baloo2Local", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;

  ctx.fillStyle = "#1E1B18";
  ctx.fillText(text, 4, 5);

  ctx.lineWidth = 12;
  ctx.strokeStyle = "#1E1B18";
  ctx.strokeText(text, 0, 0);

  ctx.fillStyle = fill;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

export function drawSubtitle(ctx, text) {
  if (!text) return;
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
