import { clamp } from "./math.js";

export function buildSubtitleChunks(seg, fps, chunkSize = 4) {
  const words = seg.words || [];
  const segEndSec = seg.renderEndFrame / fps;
  if (words.length === 0) {
    return [{ text: seg.text, start: seg.start, end: segEndSec }];
  }

  const chunks = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    const slice = words.slice(i, i + chunkSize);
    chunks.push({
      text: slice.map((w) => w.word).join(" "),
      start: i === 0 ? seg.start : slice[0].start,
      end: segEndSec,
    });
  }
  for (let i = 0; i < chunks.length - 1; i++) {
    chunks[i].end = Math.max(chunks[i].start + 0.05, chunks[i + 1].start);
  }
  return chunks;
}

export function getWordTime(seg, keyword, fallbackFrac = 0.5) {
  const lower = keyword.toLowerCase();
  const w = (seg.words || []).find((item) => item.word.toLowerCase().includes(lower));
  if (w) return w.start;
  return seg.start + (seg.end - seg.start) * fallbackFrac;
}

export class BaseTimeline {
  constructor(data, buildTitleBeatsFn = () => []) {
    this.data = data;
    this.fps = data.fps || 30;
    this.totalFrames = data.totalFrames;
    this.segments = data.segments.map((seg) => ({
      ...seg,
      subtitleChunks: buildSubtitleChunks(seg, this.fps),
      titleBeats: buildTitleBeatsFn(seg) || [],
    }));
  }

  getState(frame) {
    const f = clamp(frame, 0, this.totalFrames - 1);
    const time = f / this.fps;

    let seg = this.segments[this.segments.length - 1];
    for (const s of this.segments) {
      if (f >= s.startFrame && f < s.renderEndFrame) {
        seg = s;
        break;
      }
    }

    const segFrames = Math.max(1, seg.renderEndFrame - seg.startFrame);
    const segProgress = clamp((f - seg.startFrame) / segFrames, 0, 1);

    // Non-overlapping subtitle chunk lookup (never jumps backward!)
    let activeChunk = seg.subtitleChunks[0].text;
    for (const ch of seg.subtitleChunks) {
      if (time >= ch.start && time < ch.end) {
        activeChunk = ch.text;
        break;
      }
    }

    // Active kinetic title beat (respects optional beat.end so titles shut off cleanly)
    let activeTitle = null;
    for (const tb of seg.titleBeats) {
      if (time >= tb.start && (tb.end == null || time < tb.end)) {
        activeTitle = tb;
      }
    }

    const isSpeaking = (seg.words || []).some((w) => time >= w.start && time <= w.end);

    return {
      frame: f,
      time,
      segment: seg,
      segProgress,
      subtitle: activeChunk,
      isSpeaking,
      title: activeTitle,
    };
  }
}
