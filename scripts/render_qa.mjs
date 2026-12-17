import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { execSync } from "node:child_process";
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
const qaDir = path.join(projDir, "qa");
const tmpFramesDir = path.join(projDir, "build", "qa_tmp");
fs.mkdirSync(qaDir, { recursive: true });
fs.mkdirSync(tmpFramesDir, { recursive: true });

const timestampsPath = path.join(projDir, "data", "timestamps.json");
const timestamps = JSON.parse(fs.readFileSync(timestampsPath, "utf8"));

// Load custom qa_points.json if present, else auto-sample up to 16 peak action timestamps across segments (max 2 sheets)
const qaPointsPath = path.join(projDir, "scenes", "qa_points.json");
let sheets;
if (fs.existsSync(qaPointsPath)) {
  const cfg = JSON.parse(fs.readFileSync(qaPointsPath, "utf8"));
  sheets = cfg.sheets;
} else {
  const segs = timestamps.segments || [];
  const step = Math.max(1, segs.length / 16);
  const picks = [];
  for (let i = 0; i < Math.min(16, segs.length); i++) {
    const seg = segs[Math.min(segs.length - 1, Math.floor(i * step))];
    const mid = seg.start + (seg.end - seg.start) * 0.55;
    picks.push(Number(mid.toFixed(1)));
  }
  sheets = [{ name: "qa_sheet_01.jpg", secs: picks.slice(0, 8) }];
  if (picks.length > 8) {
    sheets.push({ name: "qa_sheet_02.jpg", secs: picks.slice(8, 16) });
  }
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

  const canvas = page.locator("#stage");
  for (const sheet of sheets) {
    const secs = sheet.secs;
    const files = [];
    for (let idx = 0; idx < secs.length; idx++) {
      const sec = secs[idx];
      const f = Math.min(timestamps.totalFrames - 1, Math.max(0, Math.round(sec * timestamps.fps)));
      await page.evaluate((frameIdx) => window.renderFrame(frameIdx), f);
      const fpath = path.join(tmpFramesDir, `${sheet.name}_${idx}.png`);
      await canvas.screenshot({ path: fpath });
      files.push({ sec, fpath });
    }

    const cols = Math.min(4, files.length);
    const tileW = 300;
    const tileH = 534;
    const inputs = files.map((o) => `-i "${o.fpath}"`).join(" ");
    const filterInputs = files
      .map(
        (o, i) =>
          `[${i}:v]scale=${tileW}:${tileH},drawtext=text='${o.sec.toFixed(1)}s':x=8:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.7[v${i}]`
      )
      .join(";");
    const stackInputs = files.map((_, i) => `[v${i}]`).join("");
    const coords = files.map((_, i) => `${(i % cols) * tileW}_${Math.floor(i / cols) * tileH}`).join("|");
    const rawSheet = path.join(tmpFramesDir, `raw_${sheet.name}`);
    const finalSheet = path.join(qaDir, sheet.name);

    execSync(
      `ffmpeg -hide_banner -loglevel error -y ${inputs} -filter_complex "${filterInputs};${stackInputs}xstack=inputs=${files.length}:layout=${coords}[out]" -map "[out]" -q:v 4 "${rawSheet}"`
    );

    // Compress cleanly below 500KB using the same scale/quality rules as compress_media.sh
    execSync(
      `ffmpeg -hide_banner -loglevel error -y -i "${rawSheet}" -vf "scale='min(1280,iw)':-2" -q:v 5 "${finalSheet}"`
    );
    const sizeKB = Math.round(fs.statSync(finalSheet).size / 1024);
    console.log(`Generated ${finalSheet} (${sizeKB} KB, ${files.length} frames)`);
  }
} finally {
  await browser.close();
  server.close();
}
