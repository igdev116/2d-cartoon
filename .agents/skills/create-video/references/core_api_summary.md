# Core API Summary (Tra Cứu Nhanh — Không Cần Mở Code Gốc)

Import từ `projects/{N}-{slug}/scenes/*.js` dùng prefix `../../../src/`.

## 1. Theme & Engine (`src/theme/`, `src/engine/`)
- `theme/palette.js`: `CANVAS_W (720)`, `CANVAS_H (1280)`, `WORLD_W (2600)` *(gom công trình trong `1100–1450px`)*, `GROUND_Y (860)`, `POND_BED_Y (1040)`, `RIVER_BED_Y (1060)`, `SAFE_ZONE`, `OUTLINE ("#2C221E")`, `STROKE_W (2.7)`, `CREAM_WHITE ("#FAF5EA")`, `CONTACT_SHADOW`, `CEL_SHADOW`, `getTheme(nightMix: 0..1)` *(`skyTop/Mid/Horizon`, `hillBack/Front`, `foliageBack/Front`, `accentGold/Coral`, `soilTop/Mid/Deep`, `waterPond/Deep/Murky/Sheen`)*, `drawContactShadow(ctx, x, y, rx, ry?, alpha=0.22)`, `applyMoodTint(ctx, mood, intensity=1)` *(`"warm"|"danger"|"polluted"|"cool"|"hud_dim"`)*
- `engine/math.js`: `clamp`, `lerp`, `smoothstep`, `easeOutCubic/Quart/Expo`, `easeInOutCubic/Quart`, `easeOutBack`, `easeInBack`, `dampedSettle`, `cubicBezier(x1,y1,x2,y2)`, `EASE_CAM_SNAP` *(`0.22,1,0.36,1` — object animation; camera dùng đường cong mượt 2 đầu ở `camera_core.js`)*, `EASE_CAM_WHIP`, `EASE_POP_IN`, `EASE_POP_OUT`, `EASE_IMPACT`, `squashStretch(t, amp=0.16) -> {sx, sy}`, `mulberry32(seed)`
- `engine/camera_core.js`: `evaluateTrack(tracks, time) -> {x, y, zoom, shake: 0}` *(keyframe 5 phần tử `[t, x, y, zoom, easeName]`: `"snap"` `(0.35,0,0.20,1)` | `"whip"` `(0.45,0,0.35,1)` | `"hold"` đứng im tuyệt đối | `"linear"` | `"outCubic"` | `"inOutQuart"`)*, `punchZoom(time, triggerTime, amount=0.06, dur=0.28)`, `applyCamera(ctx, cam, time)`
- `engine/timeline_core.js`: `BaseTimeline(data, buildTitleBeatsFn)`, `getWordTime(seg, keyword, fallbackFrac=0.5)`, `buildSubtitleChunks(seg, fps, chunkSize=4)`
- `engine/typography.js`: `drawKineticTitle(ctx, titleObj, time, segEndSec)` *(Bottom Kinetic Hook `SAFE_ZONE.bottomHookY = 1070`, `37–50px`, bóng mềm nhẹ, Safe Clamp + `EASE_POP_IN`/`EASE_POP_OUT`; đồng bộ `getWordTime`)*; `drawSubtitle(ctx, text)` *(TẮT MẶC ĐỊNH toàn kênh)*

## 2A. Universal Assets
- `assets/world.js`:
  - `drawSkyAndCelestial(ctx, theme, time, cam, {sunAlpha=1, overcast=0, birds=true, sunMotes=true})`, `drawHills(ctx, theme, cam)`, `drawForegroundCornerFoliage(ctx, time, cam, {style="tropical"|"mai", alpha=0.88})` *(giữ thoáng trời & vùng Bottom Kinetic Hook)*
  - `drawHutBack(ctx, theme, {lanternGlow})`, `drawHutFront(ctx, {showNet, netDrop, netSettle, basketLeftVisible, basketRightVisible, basketLeftScale, basketRightScale, time})`
  - `drawWoodenSign(ctx, x, y, text, style)` *(`"wood"|"bubble_cream"|"bubble_blue"|"yellow_arrow"`)*
- `assets/characters.js`:
  - `DEFAULT_CHAR_SCALE (1.18)` — Living Idle Rig (thở, đung đưa tay, chớp mắt, `headTilt`).
  - `drawGrandfather(ctx, x, footY, time, {pose, expression, facing, isSpeaking, hat, scale, bodyTilt, headTilt, lookAt, popTime, squashY, walkSpeed})`
    - `pose`: `"idle"|"walk"|"run"|"crouch"|"crouch_custom"|"reach_help"|"cover_laugh"|"facepalm"|"hands_on_hips"|"wave_warn"|"cheer"|"panic"|"sad"|"slump"|"crank"|"point_right"|"flashlight"|"windup_net"|"cast_net"|"set_net"|"pull_rope"|"climb"|"fall"|"sit_bridge"|"shovel"|"hoist"|"toss"|"hold_nose"|"think"|"hold_tool"|"custom_arms"`
    - `expression`: `"happy"|"celebrate"|"panic"|"strain"|"sad"|"exhausted"|"worried"|"laugh"|"exasperated"|"amazed"|"smug"`
    - `lookAt`: `"camera"|"left"|"right"|"up"|"down"`; `popTime` *(nhún `0.32s`)*; `squashY`; `walkSpeed`
  - `drawGrandmother(ctx, x, footY, time, {pose, expression, facing, isSpeaking, scale, bodyTilt, headTilt, lookAt, popTime, squashY, walkSpeed})`
    - `pose`: giống Ông + `"sit_sort"|"sit_custom"|"sit_panic"|"point_left"|"clap"`
  - `getOngHandPos/getBaHandPos` & `getOngShoulderPos/getBaShoulderPos` *(tự bù hạ vai `crouch`/`sit_custom`)*
  - `drawBentArm(ctx, sx, sy, ex, ey, hx, hy, sleeveColor, longSleeve=false, maxArmLen=76)` *(chống tay cao su)*
- `assets/overlays.js`: `drawMoneyStack(ctx, x, bottomY, heightFrac, flyAwayT=0)`, `drawBanknotes(ctx, time, progress)`

## 2B. Water / Mangrove Pack
- Chỉ đọc [pack_mangrove.md](./pack_mangrove.md) khi tập có ao / sông / cống / rừng đước.

## 2C. Infographics (`src/assets/infographics.js`)
- `drawAnimatedCounter(ctx, x, y, {from, to, progress, unit, label, color, decimals})`
- `drawBarChartRace(ctx, x, y, {bars: [{label, value, maxVal, color, badge}], progress, width, height, trendArrow})`
- `drawDialGauge(ctx, x, y, {value, dangerZone, label, radius, time})`
- `drawThermometer(ctx, x, y, {level, height, label, time})`
- `drawStampBadge(ctx, x, y, {text, subtext, progress, color, angleDeg})` *(cấm lặp chữ Bottom Kinetic Hook)*
- `drawSplitRatioBar(ctx, x, y, {leftPct, leftLabel, rightLabel, leftColor, rightColor, progress, width})`
- `drawProcessMagnifier(ctx, x, y, radius, {progress, exitProgress, titleTop, titleBottom, drawContentFn, dimBackdrop})`
- `drawCycleDiagram(ctx, cx, cy, radius, {nodes: [{label, color, drawIconFn}], activeCount, progress, exitProgress, time, dimBackdrop, labelFontSize=21})` *(vòng tròn 3–4 nút đầu Hồi 5, dùng `radius=148`)*

## 2D. Textures (`src/assets/textures.js`)
- `drawTiledRoof(ctx, x, y, w, h, {color, shadeColor, rows=4, slope=18, ridge=true})`
- `drawBrickSurface(ctx, x, y, w, h, {baseColor, altColor, brickW=20, brickH=10, radius=4, arched=false, archRx, archRy})` *(`arched: true` dùng `(x,y)` là tâm vòm)*
- `drawWoodPlanks(ctx, x, y, w, h, {color, vertical=true, count=6, grain=true})`
- `drawOrganicGrassEdge(ctx, startX, endX, groundY, theme, seed, gaps=[])`
- `drawBackdropBananaAndFoliage(ctx, x, groundY, scale=1, seed=1, time=0)`
- `drawOrganicOdorWaves(ctx, x, y, time, {color, count=3, height=68, spread=46, alpha=0.78})`
- `drawMicrobe(ctx, x, y, radius, time, {type="bacteria"|"virus", color, phase=0})`
- `drawDetailedRock(ctx, x, y, rx, ry, seed, {style="river"|"cliff"|"mossy", wet=false, rotation=0})` *(cấm đá `ellipse()` trơn)*
- `drawRockCluster(ctx, x, y, width, height, count=7, seed=1, {style="mossy", wet=false, visibleCount=count})`

## 2E. Effects (`src/assets/effects.js`)
- `drawRain(ctx, cam, time, {intensity=0.8, angleDeg=14, clipY=GROUND_Y, count=58, splash=true, seed=77})` *(tắt khi `overcast < 0.2`)*
- `drawStormFlash(ctx, time, triggerTimes=[], maxAlpha=0.28)`
- `drawDynamicWaterSurface(ctx, startX, endX, surfaceY, bottomY, time, {mode="calm"|"flood"|"rapids", waveAmp=7, flowSpeed=120, foam=true})`
- `drawWaterSplash(ctx, x, y, progress, {dir=1, scale=1, color="#E6F7FF"})`
- `drawLimestoneMountains(ctx, theme, cam, {seed=13, peaks=6, baseY=GROUND_Y+12})`
- `applySepiaFlashback(ctx, time, intensity=1)` *(screen-space sepia + vignette + vạch xước phim cổ)*

## 3. Python Audio (`projects/{N}-{slug}/audio/cue_sheet.py`)
- Import: `from audio.cue_sheet import SfxCue, find_word_time`
- `BGM_CONFIG`: `{"bpm": 118, "key": "C|D|Eb|E|F|G|A|Bb", "mood": "playful_folk|bright_country|groovy_cheeky", "seed": 1, "sections": [s1, s2, s3, s4], "mood_segments": [{"start": s, "end": e, "mood": "tense"|"bright"|"warm"}]}`
- `kind="midi"`: `ui_pop(pitch_offset)`, `sad_trombone(short)`, `dreamy_harp()`, `kaching_money()`, `sparkle_eyes(count)`, `comic_uh_oh()`, `comic_boing_ua()`, `bloom_grow()`, `cheeky_ending()`
- `kind="foley"`: `minnaert_water_rush(duration, intensity, pan_start, pan_end)`, `water_bloop_burst(count)`, `wood_thud()`, `wood_crank(duration)`, `wood_slide(duration)`, `rope_creak(duration)`, `elastic_snap_twang()`, `axe_chop_fall()`, `gentle_leaf_rustle(duration)`, `tiny_water_droplet()`, `mosquito_swarm_3d(duration, num_mosquitos)`, `soft_whoosh(duration, pan_start, pan_end)`, `fabric_swoosh()`, `curtain_whoosh_thump()`, `flashlight_click()`, `wet_dump()`
- `twist_events`: `{"type": "tape_stop"|"dropout", "time": float, "stop_dur": 0.18, "mute_dur": 0.38, "label": str}`

## 4. Interface Contracts (`projects/{N}-{slug}/`)
- `scenes/director.js`: `export function renderScene(ctx, state)` (`{frame, time, segment, segProgress, subtitle, isSpeaking, title}`)
- `scenes/camera.js`: `export const CAMERA_TRACKS = [{name, outdoor, start, end, keys: [[t,x,y,zoom,easeName?]]}]` (`Hold` → `Snap/Whip 0.48s–0.72s`), `export function evaluateCameraTrack(time)`
- `scenes/timeline.js`: `export class Timeline extends BaseTimeline` + `buildTitleBeats(seg)` → `[{text, start, end?, color, y?, tilt?}]`
- `scenes/qa_points.json`: `{"sheets": [{"name": "qa_sheet_01.jpg", "secs": [...]}, {"name": "qa_sheet_02.jpg", "secs": [...]}]}` *(<= 16–20 mốc, `>= 2` cụm mini-burst 2–3 frame cách nhau `0.25s–0.45s`)*
- `audio/cue_sheet.py`: `build_cue_sheet(timestamps_path: Path) -> tuple[float, list[dict], list[SfxCue]]`, `SfxCue(time, kind, name, params={}, gain_db=0.0, label="")`, tùy chọn `BGM_CONFIG`, `VOICE_SPLICES`, `VOICE_PAD_AT`.
