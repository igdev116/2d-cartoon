import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";

const ROOT = process.cwd();

function parseArgs(argv) {
  let project = "projects/1";
  let fps = 8;
  let width = 360;
  let crf = 32;
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--project" && argv[i + 1]) project = argv[++i];
    else if (argv[i] === "--fps" && argv[i + 1]) fps = Math.max(4, Math.min(15, Number(argv[++i]) || 8));
    else if (argv[i] === "--width" && argv[i + 1]) width = Math.max(240, Math.min(540, Number(argv[++i]) || 360));
    else if (argv[i] === "--crf" && argv[i + 1]) crf = Math.max(24, Math.min(38, Number(argv[++i]) || 32));
  }
  return { project: project.replace(/^\/+|\/+$/g, ""), fps, width, crf };
}

const { project, fps: previewFps, width: outW, crf } = parseArgs(process.argv);
const projDir = path.join(ROOT, project);
const qaDir = path.join(projDir, "qa");
fs.mkdirSync(qaDir, { recursive: true });

const timestamps = JSON.parse(fs.readFileSync(path.join(projDir, "data/timestamps.json"), "utf8"));
const outVideo = path.join(qaDir, "motion_preview.mp4");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".ttf": "font/ttf",
  ".woff2": "font/woff2",
  ".png": "image/png",
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  const filePath = path.join(ROOT, urlPath === "/" ? "src/renderer.html" : urlPath);
  if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();

const chromeCandidates = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);
const executablePath = chromeCandidates.find((p) => fs.existsSync(p));

const browser = await chromium.launch({
  ...(executablePath ? { executablePath } : {}),
  headless: true,
  args: ["--no-sandbox", "--disable-gpu-sandbox"],
});

// Burn crisp wall-clock seconds into top-left so temporal/motion freezes are immediately pinpointed!
const vf = [
  `scale=${outW}:-2`,
  `drawtext=text='%{pts\\:hms}':x=8:y=8:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.68`,
].join(",");

const ffmpeg = spawn(
  "ffmpeg",
  [
    "-hide_banner",
    "-loglevel",
    "error",
    "-y",
    "-f",
    "image2pipe",
    "-vcodec",
    "png",
    "-framerate",
    String(previewFps),
    "-i",
    "-",
    "-vf",
    vf,
    "-an",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    String(crf),
    "-preset",
    "veryfast",
    "-movflags",
    "+faststart",
    outVideo,
  ],
  { stdio: ["pipe", "inherit", "inherit"] }
);

const ffmpegDone = new Promise((resolve, reject) => {
  ffmpeg.on("close", (code) => {
    if (code === 0) resolve();
    else reject(new Error(`ffmpeg exited with code ${code}`));
  });
  ffmpeg.on("error", reject);
});

const tStart = Date.now();
const srcFps = timestamps.fps || 30;
const totalSrcFrames = timestamps.totalFrames;
const totalPreviewFrames = Math.max(1, Math.ceil((totalSrcFrames / srcFps) * previewFps));

try {
  const page = await browser.newPage({ viewport: { width: 720, height: 1280, deviceScaleFactor: 1 } });
  page.on("pageerror", (err) => console.error("PAGEERROR:", err));

  await page.goto(`http://127.0.0.1:${port}/src/renderer.html?project=${encodeURIComponent(project)}`, {
    waitUntil: "networkidle",
  });
  await page.evaluate(
    async ({ ts, proj }) => {
      await window.initProject(ts, proj);
    },
    { ts: timestamps, proj: project }
  );

  for (let p = 0; p < totalPreviewFrames; p++) {
    const srcFrame = Math.min(totalSrcFrames - 1, Math.round((p / previewFps) * srcFps));
    const dataUrl = await page.evaluate((frameIdx) => {
      window.renderFrame(frameIdx);
      return document.getElementById("stage").toDataURL("image/png");
    }, srcFrame);

    const base64 = dataUrl.slice("data:image/png;base64,".length);
    const buf = Buffer.from(base64, "base64");
    if (!ffmpeg.stdin.write(buf)) {
      await new Promise((r) => ffmpeg.stdin.once("drain", r));
    }
  }

  ffmpeg.stdin.end();
  await ffmpegDone;
} finally {
  await browser.close();
  server.close();
}

const sizeBytes = fs.statSync(outVideo).size;
const sizeKB = Math.round(sizeBytes / 1024);
const elapsed = ((Date.now() - tStart) / 1000).toFixed(1);
console.log(
  `Generated ${outVideo} (${sizeKB} KB, ${totalPreviewFrames} frames @ ${previewFps}fps, ${outW}px wide, ${elapsed}s)`
);
