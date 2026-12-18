import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";

const ROOT = process.cwd();

function parseProjectArg(argv) {
  let project = "projects/1";
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--project" && argv[i + 1]) {
      project = argv[++i];
    }
  }
  return project.replace(/^\/+|\/+$/g, "");
}

const project = parseProjectArg(process.argv);
const projDir = path.join(ROOT, project);

const timestamps = JSON.parse(fs.readFileSync(path.join(projDir, "data/timestamps.json"), "utf8"));
const buildAudio = path.join(projDir, "build/final_audio.wav");
const legacyAudio = path.join(projDir, "output/final_audio.wav");
const audioPath = fs.existsSync(buildAudio) ? buildAudio : legacyAudio;
const outVideo = path.join(projDir, "final_video.mp4");

if (!fs.existsSync(audioPath)) {
  throw new Error(
    `Missing ${audioPath}. Run .venv_audio/bin/python -m audio.build_audio --project ${project} first.`
  );
}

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
    String(timestamps.fps),
    "-i",
    "-",
    "-i",
    audioPath,
    "-map",
    "0:v:0",
    "-map",
    "1:a:0",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "17",
    "-preset",
    "medium",
    "-c:a",
    "aac",
    "-ar",
    "48000",
    "-b:a",
    "192k",
    "-movflags",
    "+faststart",
    "-shortest",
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

  const total = timestamps.totalFrames;
  for (let f = 0; f < total; f++) {
    const dataUrl = await page.evaluate((frameIdx) => {
      window.renderFrame(frameIdx);
      return document.getElementById("stage").toDataURL("image/png");
    }, f);

    const base64 = dataUrl.slice("data:image/png;base64,".length);
    const buf = Buffer.from(base64, "base64");
    if (!ffmpeg.stdin.write(buf)) {
      await new Promise((r) => ffmpeg.stdin.once("drain", r));
    }

    if ((f + 1) % 250 === 0 || f === total - 1) {
      const elapsed = ((Date.now() - tStart) / 1000).toFixed(1);
      console.log(`[${project}] Rendered ${f + 1}/${total} frames (${elapsed}s)`);
    }
  }

  ffmpeg.stdin.end();
  await ffmpegDone;
} finally {
  await browser.close();
  server.close();
}

console.log(`Master render complete: ${outVideo}`);
