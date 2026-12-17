# Core API Summary (Tra Cứu Nhanh — Không Cần Mở Đọc Code Gốc)

Đường dẫn import từ `projects/{N}/scenes/*.js` dùng prefix `../../../src/`.

## 1. Theme & Engine (`src/theme/`, `src/engine/`)
- `theme/palette.js`: `CANVAS_W (720)`, `CANVAS_H (1280)`, `WORLD_W (2600)`, `GROUND_Y (740)`, `POND_BED_Y (930)`, `RIVER_BED_Y (950)`, `SAFE_ZONE`, `OUTLINE ("#2C221E")`, `STROKE_W (2.7)`, `CREAM_WHITE ("#FAF5EA")`, `CONTACT_SHADOW`, `CEL_SHADOW`, `getTheme(nightMix: 0..1)` *(gồm `skyTop/skyMid/skyHorizon`, `hillBack/hillFront`, `foliageBack/foliageFront`, `accentGold/accentCoral`, `soilTop/soilMid/soilDeep`, `waterPond/waterPondDeep/waterMurky/waterSheen`)*, `drawContactShadow(ctx, x, y, rx, ry?, alpha=0.22)`, `applyMoodTint(ctx, mood, intensity=1)` *(`"warm" | "danger" | "polluted" | "cool" | "hud_dim"`)*
- `engine/math.js`: `clamp(v, min, max)`, `lerp(a, b, t)`, `smoothstep(e0, e1, x)`, `easeOutCubic(t)`, `easeOutQuart(t)`, `easeOutExpo(t)`, `easeInOutCubic(t)`, `easeOutBack(t, overshoot=1.7)`, `dampedSettle(v, freq=2.5, decay=6.0)`, `mulberry32(seed)`
- `engine/camera_core.js`: `evaluateTrack(tracks, time) -> {x, y, zoom, shake: 0}`, `applyCamera(ctx, cam, time)` *(muốn rung máy, gán `cam.shake = px` trực tiếp trong `director.js`)*
- `engine/timeline_core.js`: `BaseTimeline(data, buildTitleBeatsFn)`, `getWordTime(seg, keyword, fallbackFrac=0.5)`, `buildSubtitleChunks(seg, fps, chunkSize=4)`
- `engine/typography.js`: `drawKineticTitle(ctx, titleObj, time, segEndSec)` *(hỗ trợ `titleObj.y` & `titleObj.end`)*, `drawSubtitle(ctx, text)`

## 2A. Universal Assets (Dùng Cho Mọi Tập)
- `assets/world.js`:
  - `drawSkyAndCelestial(ctx, theme, time, cam, {sunAlpha=1, overcast=0})`, `drawHills(ctx, theme, cam)`
  - `drawHutBack(ctx, theme, {lanternGlow})`, `drawHutFront(ctx, {showNet, netDrop, netSettle, basketLeftVisible, basketRightVisible, basketLeftScale, basketRightScale, time})`
  - `drawWoodenSign(ctx, x, y, text, style)` *(`"wood" | "bubble_cream" | "bubble_blue" | "yellow_arrow"`)*
- `assets/characters.js`:
  - `drawGrandfather(ctx, x, footY, time, {pose, expression, facing, isSpeaking, hat})`
    - `pose`: `"idle" | "walk" | "cheer" | "panic" | "sad" | "crank" | "point_right" | "flashlight" | "windup_net" | "cast_net" | "set_net" | "pull_rope"`
    - `expression`: `"happy" | "celebrate" | "panic" | "strain" | "sad"`
  - `getOngHandPos(ong) -> {x, y}`
  - `drawGrandmother(ctx, x, footY, time, {pose, expression, facing, isSpeaking})`
    - `pose`: `"idle" | "sit_sort" | "sit_panic" | "point_left" | "cheer" | "clap" | "panic" | "sad"`
- `assets/overlays.js`: `drawMoneyStack(ctx, x, bottomY, heightFrac, flyAwayT=0)`, `drawBanknotes(ctx, time, progress)`

## 2B. Water / Mangrove Pack (Chỉ Dùng Khi Tập Có Ao / Sông / Cống / Đước)
> Với tập bối cảnh khác (ruộng bậc thang, vườn cây, sân phơi, nhà bếp, làng nghề...), **KHÔNG gọi** `drawBankAndWalls`, `drawSoilForeground`, `drawSluice*`, `drawMangroves*`; hãy vẽ mặt đất & đạo cụ riêng trong `projects/{N}/scenes/props_custom.js` dùng chung `palette.js` (`OUTLINE`, `STROKE_W`).
- `assets/world.js`: `drawBankAndWalls(ctx, theme)`, `drawSoilForeground(ctx, theme)`, `drawSluiceGateBack(ctx, theme, {lanternGlow, pondLevel, riverLevel, flowDir, flowStrength, highTideIndicator, culvertCreatures, time})`, `drawSluiceFrameFront(ctx, theme, {gateOpen, crankAngle})` *(LUÔN vẽ SAU lớp sinh vật!)*
- `assets/nature.js`: `drawMangroves(ctx, theme, time, {chopped, chopFall, heatWaves, regrow, regrowTime})`, `drawMangroveFrontRoots(ctx, theme, opts)`, `drawPondDetritus(ctx, theme, progress, time)`, `drawWater(ctx, theme, time, {pondLevel, riverLevel}) -> {pondTop, riverTop}`, `drawWaterfallArc(ctx, theme, time, flowDir, flowStrength, pondTop, riverTop)`, `drawRiverFoam(ctx, time, flowDir, flowStrength, pondTop, riverTop)`, `drawBoat(ctx, x, riverTopY, time, tilt=0)`
- `assets/creatures.js`: `drawShrimp(ctx, x, y, scale, dir, {pink, hero, dead, skinny, glowingEyes, bindle, time})`, `drawCrab(ctx, x, y, scale, time)`, `drawFish(ctx, x, y, scale, dir)`, `drawMosquito(ctx, x, y, time, scale, tilt)`, `drawShrimpMound(ctx, centerX, floorY, time, dumpProgress)`, `drawThoughtBubbleSea(ctx, x, y, scale)` *(screen-space)*
- `assets/overlays.js`: `drawNetBack(ctx, time, opts)`, `drawNetFront(ctx, time, {visible, fullness, torn, untied, ropeAttached, ropeStart, pullTension, deployProgress, arcY, tailBounceY, postRip})`, `drawFlashlightSpotlight(ctx, originX, originY, targetX, targetY, time, beamOn=true)` *(double-clipped)*, `drawAstronomyCard(ctx, time, progress)`, `drawTideArrow(ctx, x, y, dirDown, time)`

## 3. Shared Python Audio (`audio/` — gọi từ `projects/{N}/audio/cue_sheet.py`)
- Import: `from audio.cue_sheet import SfxCue, find_word_time`
- `BGM_CONFIG` *(khuyến nghị đổi `key`/`mood`/`seed` mỗi tập để nhạc nền không lặp)*:
  - `{"bpm": 118, "key": "C|D|Eb|E|F|G|A|Bb", "mood": "playful_folk|bright_country|groovy_cheeky", "seed": 1, "sections": [s1, s2, s3, s4]}` (`sections` tùy chọn — bỏ qua sẽ tự chia theo tỷ lệ độ dài video).
- `kind="midi"` (`audio/midi_sfx.py`): `ui_pop(pitch_offset)`, `sad_trombone(short)`, `dreamy_harp()`, `kaching_money()`, `sparkle_eyes(count)`, `comic_uh_oh()`, `comic_boing_ua()`, `bloom_grow()`, `cheeky_ending()`
- `kind="foley"` (`audio/foley_dsp.py`): `minnaert_water_rush(duration, intensity, pan_start, pan_end)`, `water_bloop_burst(count)`, `wood_thud()`, `wood_crank(duration)`, `wood_slide(duration)`, `rope_creak(duration)`, `elastic_snap_twang()`, `axe_chop_fall()`, `gentle_leaf_rustle(duration)`, `tiny_water_droplet()`, `mosquito_swarm_3d(duration, num_mosquitos)`, `soft_whoosh(duration, pan_start, pan_end)`, `fabric_swoosh()`, `curtain_whoosh_thump()`, `flashlight_click()`, `wet_dump()`
- `twist_events`: `{"type": "tape_stop" | "dropout", "time": float, "stop_dur": 0.18, "mute_dur": 0.38, "label": str}`

## 4. Interface Contracts (Export Bắt Buộc Trong `projects/{N}/`)
- `scenes/director.js`:
  - `export function renderScene(ctx, state)` — `state = { frame, time, segment, segProgress, subtitle, isSpeaking, title }`.
- `scenes/camera.js`:
  - `export const CAMERA_TRACKS = [{ name, outdoor: true|false, start, end, keys: [[t, x, y, zoom], ...] }]` *(luôn đúng 4 phần tử; nếu cần rung máy thì gán `cam.shake = px` trong `director.js`)*
  - `export function evaluateCameraTrack(time)` → `return evaluateTrack(CAMERA_TRACKS, time);`
- `scenes/timeline.js`:
  - `export class Timeline extends BaseTimeline { constructor(data) { super(data, buildTitleBeats); } }`
  - `buildTitleBeats(seg)` → `[{ text, start, end?, color, y? }]`
- `scenes/qa_points.json`:
  - `{"sheets": [{"name": "qa_sheet_01.jpg", "secs": [t1, ...]}, {"name": "qa_sheet_02.jpg", "secs": [...]}]}` *(<= 16 mốc, gồm 1 cụm mini-burst 3–4 frame cách nhau 0.15s–0.25s)*
- `audio/cue_sheet.py`:
  - `build_cue_sheet(timestamps_path: Path) -> tuple[float, list[dict], list[SfxCue]]`
  - `SfxCue(time, kind, name, params={}, gain_db=0.0, label="")`
    - VD: `SfxCue(time=1.25, kind="midi", name="ui_pop", params={"pitch_offset": 1}, gain_db=-5.0, label="Pop title")`
  - Tùy chọn: `BGM_CONFIG: dict`, `VOICE_SPLICES: list[tuple[float, float]]`, `VOICE_PAD_AT: float | None`.
