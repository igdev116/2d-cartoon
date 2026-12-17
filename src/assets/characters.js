import { OUTLINE, STROKE_W } from "../theme/palette.js";

function drawFaceExpression(ctx, expression, blink, isSpeaking, time) {
  ctx.strokeStyle = OUTLINE;
  ctx.lineCap = "round";

  // Brows
  ctx.lineWidth = 2.2;
  if (expression === "panic" || expression === "sad") {
    ctx.beginPath();
    ctx.moveTo(-11, -10);
    ctx.lineTo(-4, -13);
    ctx.moveTo(11, -10);
    ctx.lineTo(4, -13);
    ctx.stroke();
  } else if (expression === "strain") {
    ctx.beginPath();
    ctx.moveTo(-11, -13);
    ctx.lineTo(-4, -9);
    ctx.moveTo(11, -13);
    ctx.lineTo(4, -9);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-7, -11, 5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(7, -11, 5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }

  // Eyes
  ctx.lineWidth = STROKE_W;
  if (expression === "panic") {
    for (const ex of [-7, 7]) {
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(ex, -3, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(ex, -3, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (expression === "strain") {
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-10, -5);
    ctx.lineTo(-4, -2);
    ctx.lineTo(-10, 0);
    ctx.moveTo(10, -5);
    ctx.lineTo(4, -2);
    ctx.lineTo(10, 0);
    ctx.stroke();
  } else if (blink) {
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-11, -3);
    ctx.lineTo(-3, -3);
    ctx.moveTo(3, -3);
    ctx.lineTo(11, -3);
    ctx.stroke();
  } else {
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-7, -3, 4, 0, Math.PI * 2);
    ctx.arc(7, -3, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mouth
  ctx.lineWidth = 2.5;
  if (expression === "panic") {
    ctx.fillStyle = "#A33E3E";
    ctx.beginPath();
    ctx.ellipse(0, 9, 5.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expression === "strain") {
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(-7, 5, 14, 6, 3);
    ctx.fill();
    ctx.stroke();
  } else if (expression === "sad") {
    ctx.beginPath();
    ctx.arc(0, 12, 7, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (expression === "celebrate") {
    ctx.fillStyle = "#A33E3E";
    ctx.beginPath();
    ctx.arc(0, 5, 8, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (isSpeaking && Math.sin(time * 18) > 0.1) {
    ctx.fillStyle = "#A33E3E";
    ctx.beginPath();
    ctx.ellipse(0, 8, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, 6, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  // Sweat drops for panic / strain
  if (expression === "panic" || expression === "strain") {
    const dropY = (time * 30) % 10;
    ctx.fillStyle = "#7CE0FF";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-20, -14 + dropY);
    ctx.quadraticCurveTo(-24, -6 + dropY, -20, -4 + dropY);
    ctx.quadraticCurveTo(-16, -6 + dropY, -20, -14 + dropY);
    ctx.fill();
    ctx.stroke();
  }
}

export function getOngHandPos(ong) {
  // Exact world coordinates of Ông's gripping hands when braced backward pulling the single curved pole
  return { x: ong.x + 18 * (ong.facing || 1), y: ong.y - 88 };
}

export function drawGrandfather(ctx, x, footY, time, opts = {}) {
  const { pose = "idle", expression = "happy", facing = 1, isSpeaking = false, hat = false } = opts;
  const breath = Math.sin(time * 2.5) * 1.5;
  const blink = (time % 3.6) > 3.46;
  const lean =
    pose === "pull_rope"
      ? -0.40
      : pose === "windup_net"
        ? -0.20
        : pose === "cast_net"
          ? 0.22
          : pose === "set_net"
            ? 0.18
            : pose === "flashlight"
              ? 0.14
              : 0;
  const walkBob = pose === "walk" ? -Math.abs(Math.sin(time * 14)) * 4.5 : 0;

  ctx.save();
  ctx.translate(x, footY + walkBob);
  ctx.scale(facing, 1);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Legs & shoes (braced wide when pulling; striding when walking)
  if (pose === "pull_rope") {
    // Rear left leg planted back, front right leg braced forward!
    ctx.fillStyle = "#2C3838";
    ctx.save();
    ctx.translate(-12, -52);
    ctx.rotate(0.18);
    ctx.fillRect(-6, 0, 13, 46);
    ctx.strokeRect(-6, 0, 13, 46);
    ctx.restore();

    ctx.save();
    ctx.translate(10, -52);
    ctx.rotate(-0.34);
    ctx.fillRect(-6, 0, 13, 48);
    ctx.strokeRect(-6, 0, 13, 48);
    ctx.restore();

    ctx.fillStyle = "#6B442E";
    ctx.beginPath();
    ctx.roundRect(-27, -10, 17, 10, 4);
    ctx.roundRect(14, -10, 18, 10, 4);
    ctx.fill();
    ctx.stroke();
  } else if (pose === "walk") {
    const stride = Math.sin(time * 14) * 0.42;
    ctx.fillStyle = "#2C3838";
    for (const [lx, ang] of [
      [-6, stride],
      [6, -stride],
    ]) {
      ctx.save();
      ctx.translate(lx, -52);
      ctx.rotate(ang);
      ctx.fillRect(-6, 0, 13, 44);
      ctx.strokeRect(-6, 0, 13, 44);
      ctx.fillStyle = "#6B442E";
      ctx.beginPath();
      ctx.roundRect(-7, 40, 17, 10, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else {
    ctx.fillStyle = "#2C3838";
    ctx.fillRect(-16, -54, 13, 46);
    ctx.strokeRect(-16, -54, 13, 46);
    ctx.fillRect(3, -54, 13, 46);
    ctx.strokeRect(3, -54, 13, 46);

    ctx.fillStyle = "#6B442E";
    ctx.beginPath();
    ctx.roundRect(-19, -10, 17, 10, 4);
    ctx.roundRect(2, -10, 17, 10, 4);
    ctx.fill();
    ctx.stroke();
  }

  // Upper body with optional strain lean
  ctx.save();
  ctx.translate(0, -54 + breath * 0.6);
  ctx.rotate(lean);
  ctx.translate(0, 54);

  ctx.fillStyle = "#5B7A96";
  ctx.beginPath();
  ctx.roundRect(-22, -112, 44, 62, 10);
  ctx.fill();
  ctx.stroke();

  // Red scarf + white beard bib + gold buttons
  ctx.fillStyle = "#D95B5B";
  ctx.beginPath();
  ctx.moveTo(-13, -112);
  ctx.lineTo(0, -90);
  ctx.lineTo(13, -112);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#F5F5F5";
  ctx.beginPath();
  ctx.moveTo(-9, -112);
  ctx.quadraticCurveTo(0, -82, 9, -112);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FCE078";
  ctx.beginPath();
  ctx.arc(3, -82, 2.5, 0, Math.PI * 2);
  ctx.arc(3, -68, 2.5, 0, Math.PI * 2);
  ctx.fill();

  let leftAngle = 0.12;
  let rightAngle = -0.12;
  if (pose === "cheer" || pose === "panic") {
    leftAngle = 2.4 + Math.sin(time * 9) * 0.18;
    rightAngle = -2.4 - Math.sin(time * 9) * 0.18;
  } else if (pose === "sad") {
    leftAngle = 2.75;
    rightAngle = -2.75;
  } else if (pose === "crank") {
    leftAngle = 0.2;
    rightAngle = -1.6 + Math.sin(time * 6) * 0.35;
  } else if (pose === "point_right") {
    leftAngle = 0.15;
    rightAngle = -1.45;
  } else if (pose === "flashlight") {
    leftAngle = 0.2;
    rightAngle = -0.95;
  } else if (pose === "windup_net") {
    leftAngle = -0.35;
    rightAngle = -0.62;
  } else if (pose === "cast_net") {
    leftAngle = -1.25;
    rightAngle = -1.55;
  } else if (pose === "set_net") {
    leftAngle = -0.55;
    rightAngle = -0.82;
  } else if (pose === "walk") {
    const sw = Math.sin(time * 14) * 0.45;
    leftAngle = 0.1 + sw;
    rightAngle = -0.1 - sw;
  } else if (pose === "pull_rope") {
    leftAngle = -0.78 + Math.sin(time * 8) * 0.06;
    rightAngle = -0.92 + Math.sin(time * 8) * 0.06;
  } else if (pose === "hat_plant") {
    leftAngle = 2.1;
    rightAngle = -0.5;
  }

  if (pose === "sad") {
    drawSadHeadClutchArms(ctx, "#5B7A96");
  } else {
    drawArm(ctx, -22, -104, leftAngle, "#5B7A96");
    drawArm(ctx, 22, -104, rightAngle, "#5B7A96");
  }

  if (pose === "windup_net") {
    // Rolled dark mesh net bundle held at Ông's chest before snappy throw!
    ctx.save();
    ctx.fillStyle = "#48525A";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(28, -74, 18, 12, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(235,240,244,0.55)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(16, -78);
    ctx.lineTo(40, -70);
    ctx.moveTo(18, -68);
    ctx.lineTo(38, -80);
    ctx.stroke();
    ctx.restore();
  }

  if (pose === "flashlight") {
    ctx.save();
    ctx.translate(22, -104);
    ctx.rotate(rightAngle);
    // Prominent red-and-black flashlight
    ctx.fillStyle = "#D94E41";
    ctx.fillRect(-7, 36, 14, 24);
    ctx.strokeRect(-7, 36, 14, 24);
    ctx.fillStyle = "#231F20";
    ctx.fillRect(-10, 56, 20, 11);
    ctx.strokeRect(-10, 56, 20, 11);
    ctx.fillStyle = "#FFE680";
    ctx.fillRect(-8, 66, 16, 4);
    ctx.restore();
  }

  // Head
  ctx.translate(0, -134 + breath * 0.4);
  ctx.fillStyle = "#F7C9A5";
  ctx.beginPath();
  ctx.arc(-22, 0, 6, 0, Math.PI * 2);
  ctx.arc(22, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#EAEAEA";
  ctx.beginPath();
  ctx.arc(-19, -9, 7, 0, Math.PI * 2);
  ctx.arc(19, -9, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawFaceExpression(ctx, expression, blink, isSpeaking, time);

  if (hat) {
    ctx.fillStyle = "#DFC178";
    ctx.beginPath();
    ctx.moveTo(-34, -12);
    ctx.lineTo(0, -38);
    ctx.lineTo(34, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

export function drawGrandmother(ctx, x, footY, time, opts = {}) {
  const { pose = "idle", expression = "happy", facing = 1, isSpeaking = false } = opts;
  const breath = Math.sin(time * 2.6 + 1) * 1.4;
  const blink = ((time + 1.2) % 3.8) > 3.66;
  const isSitting = pose === "sit_sort" || pose === "sit_panic";

  ctx.save();
  ctx.translate(x, footY);
  ctx.scale(facing, 1);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (isSitting) {
    // Unmistakable low seated / crouching shrimp-sorting posture (lowers head ~38px well clear of mosquito net rail!)
    ctx.fillStyle = "#8F6534";
    ctx.fillRect(-20, -18, 40, 7);
    ctx.strokeRect(-20, -18, 40, 7);
    ctx.fillRect(-15, -11, 6, 11);
    ctx.strokeRect(-15, -11, 6, 11);
    ctx.fillRect(9, -11, 6, 11);
    ctx.strokeRect(9, -11, 6, 11);

    // Bent knees angled outward
    ctx.fillStyle = "#2C3838";
    ctx.beginPath();
    ctx.roundRect(-24, -22, 16, 22, 6);
    ctx.roundRect(8, -22, 16, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.translate(0, 38);
  } else {
    ctx.fillStyle = "#2C3838";
    ctx.fillRect(-14, -50, 12, 42);
    ctx.strokeRect(-14, -50, 12, 42);
    ctx.fillRect(2, -50, 12, 42);
    ctx.strokeRect(2, -50, 12, 42);
  }

  ctx.save();
  ctx.translate(0, breath * 0.5);
  if (isSitting && pose === "sit_sort") {
    ctx.translate(0, -54);
    ctx.rotate(0.10);
    ctx.translate(0, 54);
  }
  ctx.fillStyle = "#9662A6";
  ctx.beginPath();
  ctx.roundRect(-21, -108, 42, 60, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#D95B5B";
  ctx.beginPath();
  ctx.roundRect(-14, -112, 28, 12, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFFFFF";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(0, -90 + i * 12, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  let leftAngle = 0.25;
  let rightAngle = -0.25;
  if (pose === "sort" || pose === "sit_sort") {
    leftAngle = 0.55 + Math.sin(time * 7) * 0.2;
    rightAngle = -0.55 - Math.sin(time * 7) * 0.2;
  } else if (pose === "point_left") {
    leftAngle = 1.45;
    rightAngle = -0.2;
  } else if (pose === "cheer") {
    leftAngle = 2.25 + Math.sin(time * 7) * 0.16;
    rightAngle = -2.25 - Math.sin(time * 7) * 0.16;
  } else if (pose === "clap") {
    leftAngle = -0.65 + Math.sin(time * 14) * 0.25;
    rightAngle = 0.65 - Math.sin(time * 14) * 0.25;
  } else if (pose === "panic" || pose === "sit_panic") {
    leftAngle = 2.3 + Math.sin(time * 16) * 0.55;
    rightAngle = -2.3 + Math.cos(time * 16) * 0.55;
  }

  if (pose === "sad") {
    drawSadHeadClutchArms(ctx, "#9662A6");
  } else {
    drawArm(ctx, -20, -100, leftAngle, "#9662A6");
    drawArm(ctx, 20, -100, rightAngle, "#9662A6");
  }

  ctx.translate(0, -130 + breath * 0.4);
  ctx.fillStyle = "#E6E6E6";
  ctx.beginPath();
  ctx.arc(0, -24, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#F7C9A5";
  ctx.beginPath();
  ctx.arc(0, 0, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#D8D8D8";
  ctx.beginPath();
  ctx.arc(0, -6, 21, Math.PI, 0);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FCE078";
  ctx.beginPath();
  ctx.arc(-21, 5, 4, 0, Math.PI * 2);
  ctx.arc(21, 5, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawFaceExpression(ctx, expression, blink, isSpeaking, time);

  ctx.restore();
  ctx.restore();
}

function drawSadHeadClutchArms(ctx, sleeveColor) {
  // Bent elbows with hands clutching sides of head
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 20, -100);
    ctx.lineTo(s * 34, -120);
    ctx.lineTo(s * 22, -138);
    ctx.stroke();
  }
  ctx.strokeStyle = sleeveColor;
  ctx.lineWidth = 6.5;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 20, -100);
    ctx.lineTo(s * 34, -120);
    ctx.lineTo(s * 22, -138);
    ctx.stroke();
  }
  ctx.fillStyle = "#F7C9A5";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(s * 22, -138, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawArm(ctx, sx, sy, angle, sleeveColor) {
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(angle);
  ctx.fillStyle = sleeveColor;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(-6, 0, 12, 38, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#F7C9A5";
  ctx.beginPath();
  ctx.arc(0, 42, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
