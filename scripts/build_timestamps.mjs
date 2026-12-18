import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT = process.cwd();
const FPS = 30;

function parseArgs(argv) {
  let project = "projects/1";
  let skipWhisper = false;
  let tailSec = 0.0;
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--project" && argv[i + 1]) {
      project = argv[++i];
    } else if (argv[i] === "--skip-whisper") {
      skipWhisper = true;
    } else if (argv[i] === "--tail" && argv[i + 1]) {
      tailSec = Math.max(0, parseFloat(argv[++i]) || 0);
    }
  }
  return { project: project.replace(/^\/+|\/+$/g, ""), skipWhisper, tailSec };
}

const { project, skipWhisper, tailSec } = parseArgs(process.argv);
const projDir = path.join(ROOT, project);
const rootVoice = path.join(projDir, "voice.mp3");
const legacyVoice = path.join(projDir, "input/voice.mp3");
let voiceInput = legacyVoice;
if (fs.existsSync(rootVoice)) {
  voiceInput = rootVoice;
} else if (fs.existsSync(projDir)) {
  const rootMp3 = fs.readdirSync(projDir).filter((f) => f.toLowerCase().endsWith(".mp3")).sort()[0];
  if (rootMp3) voiceInput = path.join(projDir, rootMp3);
}
const buildDir = path.join(projDir, "build");
const dataDir = path.join(projDir, "data");
fs.mkdirSync(buildDir, { recursive: true });
fs.mkdirSync(dataDir, { recursive: true });

const voiceTight = path.join(buildDir, "voice_tight.wav");
const voice16k = path.join(buildDir, "voice_tight_16k.wav");
const whisperPrefix = path.join(buildDir, "whisper");
const whisperJson = `${whisperPrefix}.json`;
const scenesPath = path.join(dataDir, "scenes.json");
const outPath = path.join(dataDir, "timestamps.json");

if (!fs.existsSync(voiceInput)) {
  throw new Error(`Missing voice input: ${voiceInput}`);
}

// 1. Preserve 100% natural pauses & pacing from voice.mp3 (NO silence stripping!) -> 48kHz mono + 16kHz mono
if (!skipWhisper || !fs.existsSync(voiceTight)) {
  const afFlag = tailSec > 0 ? `-af "apad=pad_dur=${tailSec}" ` : "";
  execSync(
    `ffmpeg -hide_banner -loglevel error -y -i "${voiceInput}" ` +
      `${afFlag}-ar 48000 -ac 1 -c:a pcm_s16le "${voiceTight}"`
  );
  execSync(
    `ffmpeg -hide_banner -loglevel error -y -i "${voiceTight}" -ar 16000 -ac 1 -c:a pcm_s16le "${voice16k}"`
  );
}

// 2. Run whisper-cli offline on CPU (-ng avoids Metal crash; -mc 0 prevents hallucination loops)
if (!skipWhisper || !fs.existsSync(whisperJson)) {
  const modelPath = path.join(ROOT, "tools/models/ggml-large-v3-turbo-q5_0.bin");
  if (!fs.existsSync(modelPath)) {
    throw new Error(
      `Missing Whisper model: ${modelPath}\n` +
        `Download: curl -fL https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo-q5_0.bin -o tools/models/ggml-large-v3-turbo-q5_0.bin`
    );
  }
  const whisperCandidates = [
    process.env.WHISPER_CLI,
    "/opt/homebrew/bin/whisper-cli",
    "/usr/local/bin/whisper-cli",
  ].filter(Boolean);
  const whisperBin = whisperCandidates.find((p) => fs.existsSync(p)) || "whisper-cli";
  execSync(
    `"${whisperBin}" -ng -mc 0 -m "${modelPath}" -l vi -ojf -of "${whisperPrefix}" "${voice16k}"`,
    { stdio: ["ignore", "ignore", "pipe"] }
  );
}

const DURATION = parseFloat(
  execSync(`ffprobe -v quiet -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${voiceTight}"`, {
    encoding: "utf8",
  }).trim()
);
const TOTAL_FRAMES = Math.round(DURATION * FPS);

const raw = JSON.parse(fs.readFileSync(whisperJson, "utf8"));

// 3. Flatten Whisper tokens into word-level timing entries
const rawWords = [];
for (const seg of raw.transcription || []) {
  for (const tok of seg.tokens || []) {
    if (!tok.text || tok.text.startsWith("[_")) continue;
    const tStart = tok.offsets.from / 1000;
    const tEnd = tok.offsets.to / 1000;
    const piece = tok.text;
    if (piece.startsWith(" ") || rawWords.length === 0) {
      const clean = piece.trim();
      if (clean) rawWords.push({ text: clean, start: tStart, end: tEnd });
    } else {
      const prev = rawWords[rawWords.length - 1];
      prev.text += piece;
      prev.end = Math.max(prev.end, tEnd);
    }
  }
}

// 4. Load canonical scenes from <project>/data/scenes.json if available, else fall back to Whisper segments
let canonicalScenes;
if (fs.existsSync(scenesPath)) {
  canonicalScenes = JSON.parse(fs.readFileSync(scenesPath, "utf8"));
} else {
  canonicalScenes = (raw.transcription || [])
    .map((s, idx) => ({
      sceneKey: `scene_${String(idx + 1).padStart(2, "0")}`,
      text: (s.text || "").trim(),
    }))
    .filter((s) => s.text.length > 0);
}

const totalCanonicalWords = canonicalScenes.reduce((acc, s) => acc + s.text.split(/\s+/).filter(Boolean).length, 0);
console.log(`[${project}] Whisper rawWords=${rawWords.length}, canonicalWords=${totalCanonicalWords}`);

let cursor = 0;
const segments = [];
const allWords = [];

canonicalScenes.forEach((sc, idx) => {
  const wordsArr = sc.text.split(/\s+/).filter(Boolean);
  const segWords = [];
  for (let wi = 0; wi < wordsArr.length; wi++) {
    const rwIdx = Math.min(rawWords.length - 1, Math.round((cursor / Math.max(1, totalCanonicalWords)) * rawWords.length));
    const rw = rawWords[rwIdx] || { start: 0, end: 0.1 };
    const ws = rw.start;
    const we = Math.max(ws + 0.05, rw.end);
    const wordObj = {
      word: wordsArr[wi],
      start: Number(ws.toFixed(3)),
      end: Number(we.toFixed(3)),
      startFrame: Math.round(ws * FPS),
      endFrame: Math.round(we * FPS),
      sceneId: idx,
    };
    segWords.push(wordObj);
    allWords.push(wordObj);
    cursor++;
  }

  const start = idx === 0 ? 0 : segWords[0].start;
  const end = segWords[segWords.length - 1].end;
  segments.push({
    id: idx,
    sceneKey: sc.sceneKey,
    text: sc.text,
    start: Number(start.toFixed(3)),
    end: Number(end.toFixed(3)),
    startFrame: Math.round(start * FPS),
    endFrame: Math.round(end * FPS),
    words: segWords,
  });
});

for (let i = 0; i < segments.length; i++) {
  if (i === 0) {
    segments[i].start = 0;
    segments[i].startFrame = 0;
  }
  if (i < segments.length - 1) {
    segments[i].renderEndFrame = segments[i + 1].startFrame;
  } else {
    segments[i].renderEndFrame = TOTAL_FRAMES;
  }
}

const out = {
  fps: FPS,
  duration: Number(DURATION.toFixed(3)),
  totalFrames: TOTAL_FRAMES,
  segments,
  words: allWords,
};

fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
console.log(`Wrote ${outPath}: ${segments.length} segments, ${allWords.length} words, ${DURATION.toFixed(3)}s (${TOTAL_FRAMES} frames).`);
