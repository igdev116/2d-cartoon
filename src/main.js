import { CANVAS_W, CANVAS_H } from "./theme/palette.js";

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const params = new URLSearchParams(window.location.search);
const projectPath = (params.get("project") || "projects/1").replace(/^\/+|\/+$/g, "");

let timeline = null;
let renderSceneFn = null;

window.initProject = async function (timestampsData, overrideProject) {
  await document.fonts.ready;
  const target = (overrideProject || projectPath).replace(/^\/+|\/+$/g, "");
  const [timelineMod, directorMod] = await Promise.all([
    import(`../${target}/scenes/timeline.js`),
    import(`../${target}/scenes/director.js`),
  ]);
  timeline = new timelineMod.Timeline(timestampsData);
  renderSceneFn = directorMod.renderScene;
  return { totalFrames: timeline.totalFrames, fps: timeline.fps, project: target };
};

window.renderFrame = function (frameIndex) {
  if (!timeline || !renderSceneFn) throw new Error("Project not initialized");
  const state = timeline.getState(frameIndex);
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  renderSceneFn(ctx, state);
};
