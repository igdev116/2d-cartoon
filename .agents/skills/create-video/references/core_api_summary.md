# Core API Summary (Tra Cứu Nhanh — Không Cần Mở Đọc Code Gốc)

Đường dẫn import từ `projects/{N}/scenes/*.js` dùng prefix `../../../src/`.

## 1. Theme & Engine (`src/theme/`, `src/engine/`)
- `theme/palette.js`: `CANVAS_W (720)`, `CANVAS_H (1280)`, `WORLD_W (2600)` *(gom công trình chính trong **`1100–1450px`**)*, `GROUND_Y (860)` *(tối ưu không phụ đề đáy — đất chỉ chiếm ~32.8%)*, `POND_BED_Y (1040)`, `RIVER_BED_Y (1060)`, `SAFE_ZONE`, `OUTLINE ("#2C221E")`, `STROKE_W (2.7)`, `CREAM_WHITE ("#FAF5EA")`, `CONTACT_SHADOW`, `CEL_SHADOW`, `getTheme(nightMix: 0..1)` *(gồm `skyTop/skyMid/skyHorizon`, `hillBack/hillFront`, `foliageBack/foliageFront`, `accentGold/accentCoral`, `soilTop/soilMid/soilDeep`, `waterPond/waterPondDeep/waterMurky/waterSheen`)*, `drawContactShadow(ctx, x, y, rx, ry?, alpha=0.22)`, `applyMoodTint(ctx, mood, intensity=1)` *(`"warm" | "danger" | "polluted" | "cool" | "hud_dim"`)*
- `engine/math.js`: `clamp`, `lerp`, `smoothstep`, `easeOutCubic`, `easeOutQuart`, `easeOutExpo`, `easeInOutCubic`, `easeInOutQuart`, `easeOutBack`, `easeInBack`, `dampedSettle`, `cubicBezier(x1,y1,x2,y2)`, `EASE_CAM_SNAP` (`0.22,1,0.36,1`), `EASE_CAM_WHIP` (`0.76,0,0.24,1`), `EASE_POP_IN`, `EASE_POP_OUT`, `EASE_IMPACT`, `squashStretch(t, amp=0.16) -> {sx, sy}`, `mulberry32(seed)`
- `engine/camera_core.js`: `evaluateTrack(tracks, time) -> {x, y, zoom, shake: 0}` *(keyframe 5 phần tử `[t, x, y, zoom, easeName]` với `"snap"` `(0.35,0,0.20,1)` | `"whip"` `(0.45,0,0.35,1)` mượt 2 đầu không giật ở 30fps | `"hold"` *(đứng im tuyệt đối — CẤM lắc/drift camera trong khung cố định!)* | `"linear"` | `"outCubic"` | `"inOutQuart"`)*, `punchZoom(time, triggerTime, amount=0.06, dur=0.28)`, `applyCamera(ctx, cam, time)`
- `engine/timeline_core.js`: `BaseTimeline(data, buildTitleBeatsFn)`, `getWordTime(seg, keyword, fallbackFrac=0.5)`, `buildSubtitleChunks(seg, fps, chunkSize=4)`
- `engine/typography.js`: `drawKineticTitle(ctx, titleObj, time, segEndSec)` *(Bottom Kinetic Hook mặc định `SAFE_ZONE.bottomHookY = 1070`, cỡ chữ gọn `37–50px`, viền mảnh + bóng mềm nhẹ đỡ che hình, Safe Horizontal Clamp + `EASE_POP_IN`/`EASE_POP_OUT`; luôn đồng bộ `start` bằng `getWordTime`)*; `drawSubtitle(ctx, text)` *(ĐÃ TẮT MẶC ĐỊNH toàn kênh — không hiển thị phụ đề đáy!)*

## 2A. Universal Assets (Dùng Cho Mọi Tập)
- `assets/world.js`:
  - `drawSkyAndCelestial(ctx, theme, time, cam, {sunAlpha=1, overcast=0, birds=true, sunMotes=true})` *(tự động thở hào quang mặt trời, mây trôi nhanh, chim bay xa & bụi nắng)*, `drawHills(ctx, theme, cam)` *(đồi 2 lớp + rặng tre xa bám `GROUND_Y = 860`)*, `drawForegroundCornerFoliage(ctx, time, cam, {style="tropical"|"mai", alpha=0.88})` *(cành lá/hoa góc trên & cỏ mép đáy parallax, né sạch vùng Top Title)*
  - `drawHutBack(ctx, theme, {lanternGlow})`, `drawHutFront(ctx, {showNet, netDrop, netSettle, basketLeftVisible, basketRightVisible, basketLeftScale, basketRightScale, time})`
  - `drawWoodenSign(ctx, x, y, text, style)` *(`"wood" | "bubble_cream" | "bubble_blue" | "yellow_arrow"`)*
- `assets/characters.js`:
  - `DEFAULT_CHAR_SCALE (1.18)` — Living Idle Rig mặc định có thở `2.2–2.4px`, đung đưa tay `idle`, chớp mắt & gật/nghiêng đầu (`headTilt`).
  - `drawGrandfather(ctx, x, footY, time, {pose, expression, facing, isSpeaking, hat, scale, bodyTilt, headTilt, lookAt, popTime, squashY, walkSpeed})`
    - `pose`: `"idle" | "walk" | "run" | "crouch" | "crouch_custom" | "reach_help" | "cover_laugh" | "facepalm" | "hands_on_hips" | "wave_warn" | "cheer" | "panic" | "sad" | "slump" | "crank" | "point_right" | "flashlight" | "windup_net" | "cast_net" | "set_net" | "pull_rope" | "climb" | "fall" | "sit_bridge" | "shovel" | "hoist" | "toss" | "hold_nose" | "think" | "hold_tool" | "custom_arms"`
    - `expression`: `"happy" | "celebrate" | "panic" | "strain" | "sad" | "exhausted" | "worried" | "laugh" | "exasperated" | "amazed" | "smug"`
    - `lookAt`: `"camera" | "left" | "right" | "up" | "down"` *(dịch con ngươi mắt theo hướng thực tế)*; `popTime` *(nhún nảy `squashStretch` `0.32s` khi đổi phản ứng)*; `squashY` *(trọng lượng nén/giãn giữ thể tích)*; `walkSpeed` *(taper sải chân chống trượt)*
  - `drawGrandmother(ctx, x, footY, time, {pose, expression, facing, isSpeaking, scale, bodyTilt, headTilt, lookAt, popTime, squashY, walkSpeed})`
    - `pose`: `"idle" | "walk" | "run" | "crouch" | "crouch_custom" | "reach_help" | "cover_laugh" | "facepalm" | "hands_on_hips" | "wave_warn" | "sit_sort" | "sit_custom" | "sit_panic" | "point_left" | "point_right" | "cheer" | "clap" | "panic" | "sad" | "slump" | "toss" | "hold_nose" | "think" | "hold_tool" | "custom_arms"`
  - `getOngHandPos(ong)` / `getBaHandPos(ba)` & `getOngShoulderPos(ong)` / `getBaShoulderPos(ba)` *(đã tự động trừ hạ vai cho `crouch`/`crouch_custom`/`sit_custom` để kết hợp `drawBentArm` chống tay cao su)*
  - `drawBentArm(ctx, sx, sy, ex, ey, hx, hy, sleeveColor, longSleeve=false, maxArmLen=76)` *(tích hợp sẵn Arm Length Clamp chống tay cao su; dùng cùng `pose: "custom_arms"` / `"sit_custom"` cho mọi động từ tương tác trực tiếp)*
- `assets/overlays.js`: `drawMoneyStack(ctx, x, bottomY, heightFrac, flyAwayT=0)`, `drawBanknotes(ctx, time, progress)`

## 2B. Water / Mangrove Pack (Chỉ Dùng Khi Tập Có Ao / Sông / Cống / Đước)
> Với tập bối cảnh khác (ruộng bậc thang, vườn cây, sân phơi, nhà bếp, làng nghề...), **KHÔNG gọi** `drawBankAndWalls`, `drawSoilForeground`, `drawSluice*`, `drawMangroves*`; hãy vẽ mặt đất & đạo cụ riêng trong `projects/{N}/scenes/props_custom.js` dùng chung `palette.js` (`OUTLINE`, `STROKE_W`).
- `assets/world.js`: `drawBankAndWalls(ctx, theme)`, `drawSoilForeground(ctx, theme)`, `drawSluiceGateBack(ctx, theme, {lanternGlow, pondLevel, riverLevel, flowDir, flowStrength, highTideIndicator, culvertCreatures, time})`, `drawSluiceFrameFront(ctx, theme, {gateOpen, crankAngle})` *(LUÔN vẽ SAU lớp sinh vật!)*
- `assets/nature.js`: `drawMangroves(ctx, theme, time, {chopped, chopFall, heatWaves, regrow, regrowTime})`, `drawMangroveFrontRoots(ctx, theme, opts)`, `drawPondDetritus(ctx, theme, progress, time)`, `drawWater(ctx, theme, time, {pondLevel, riverLevel}) -> {pondTop, riverTop}`, `drawWaterfallArc(ctx, theme, time, flowDir, flowStrength, pondTop, riverTop)`, `drawRiverFoam(ctx, time, flowDir, flowStrength, pondTop, riverTop)`, `drawBoat(ctx, x, riverTopY, time, tilt=0)`
- `assets/creatures.js`: `drawShrimp(ctx, x, y, scale, dir, {pink, hero, dead, skinny, glowingEyes, bindle, time})`, `drawCrab(ctx, x, y, scale, time)`, `drawFish(ctx, x, y, scale, dir)`, `drawMosquito(ctx, x, y, time, scale, tilt)`, `drawShrimpMound(ctx, centerX, floorY, time, dumpProgress)`, `drawThoughtBubbleSea(ctx, x, y, scale)` *(screen-space)*
- `assets/overlays.js`: `drawNetBack(ctx, time, opts)`, `drawNetFront(ctx, time, {visible, fullness, torn, untied, ropeAttached, ropeStart, pullTension, deployProgress, arcY, tailBounceY, postRip})`, `drawFlashlightSpotlight(ctx, originX, originY, targetX, targetY, time, beamOn=true)` *(double-clipped)*, `drawAstronomyCard(ctx, time, progress)`, `drawTideArrow(ctx, x, y, dirDown, time)`

## 2C. Animated Infographics (`src/assets/infographics.js` — Chỉ Dùng Khi Có Số Liệu/Đo Lường/Chứng Nhận)
- `drawAnimatedCounter(ctx, x, y, {from, to, progress, unit, label, color, decimals})` *(đếm nhảy số `easeOutExpo`)*
- `drawBarChartRace(ctx, x, y, {bars: [{label, value, maxVal, color, badge}], progress, width, height, trendArrow})` *(cột so sánh)*
- `drawDialGauge(ctx, x, y, {value, dangerZone, label, radius, time})` *(đồng hồ kim vùng đỏ/xanh)*
- `drawThermometer(ctx, x, y, {level, height, label, time})` *(nhiệt kế tăng/giảm)*
- `drawStampBadge(ctx, x, y, {text, subtext, progress, color, angleDeg})` *(đóng mộc `CỘP!` — cấm lặp chữ với Top Title)*
- `drawSplitRatioBar(ctx, x, y, {leftPct, leftLabel, rightLabel, leftColor, rightColor, progress, width})` *(thanh chia tỷ lệ)*
- `drawProcessMagnifier(ctx, x, y, radius, {progress, exitProgress, titleTop, titleBottom, drawContentFn, dimBackdrop})` *(kính lúp vi mô)*
- `drawCycleDiagram(ctx, cx, cy, radius, {nodes: [{label, color, drawIconFn}], activeCount, progress, exitProgress, time, dimBackdrop})` *(vòng tròn chu trình 3–4 mắt xích có icon & cung mũi tên cong + chấm sáng cho nhịp tóm tắt đầu Hồi 5)*

## 2D. Surface Textures & Organic Details (`src/assets/textures.js` — Bắt Buộc Dùng Cho Công Trình Custom)
- `drawTiledRoof(ctx, x, y, w, h, {color, shadeColor, rows=4, slope=18, ridge=true})` *(mái ngói sóng vảy cá + nóc + bóng đổ dưới mái)*
- `drawBrickSurface(ctx, x, y, w, h, {baseColor, altColor, brickW=20, brickH=10, radius=4, arched=false, archRx, archRy})` *(tường/lò gạch xếp so le hoặc vòm gạch đỏ hầm biogas `arched: true`)*
- `drawWoodPlanks(ctx, x, y, w, h, {color, vertical=true, count=6, grain=true})` *(vách/bàn/cửa gỗ có mạch nan & vân gỗ)*
- `drawOrganicGrassEdge(ctx, startX, endX, groundY, theme, seed, gaps=[])` *(bờ cỏ răng cưa hữu cơ + khóm cỏ rải seed, chừa sẵn khoảng trống mương/ao `gaps`)*
- `drawBackdropBananaAndFoliage(ctx, x, groundY, scale=1, seed=1, time=0)` *(bụi chuối tán cao + rặng cây trung cảnh xóa khoảng trời trống)*
- `drawOrganicOdorWaves(ctx, x, y, time, {color, count=3, height=68, spread=46, alpha=0.78})` *(khói mùi Bezier mềm bán trong suốt)*
- `drawMicrobe(ctx, x, y, radius, time, {type="bacteria"|"virus", color, phase=0})` *(vi khuẩn xanh có lông tơ + nhân tế bào hoặc virus tím gai — chấm dứt kiểu emoji)*
- `drawDetailedRock(ctx, x, y, rx, ry, seed, {style="river"|"cliff"|"mossy", wet=false, rotation=0})` *(đá đa giác hữu cơ 7–10 đỉnh `mulberry32`, 3 sắc độ sáng–tối, gân nứt, rêu bám & bọt sóng nước — CẤM vẽ đá bằng `ellipse()` trơn!)*
- `drawRockCluster(ctx, x, y, width, height, count=7, seed=1, {style="mossy", wet=false, visibleCount=count})` *(xếp chồng đá tảng lớn đáy → đá vừa → sỏi chèn khe tự nhiên cho đập đá, bờ suối, sườn núi)*

## 2E. Weather, Water & Landscape Effects (`src/assets/effects.js` — Bắt Buộc Dùng Cho Mưa/Lũ/Núi Đá)
- `drawRain(ctx, cam, time, {intensity=0.8, angleDeg=14, clipY=GROUND_Y, count=58, splash=true, seed=77})` *(hạt mưa tản đều `mulberry32`, tự `ctx.clip()` dừng ngay tại `clipY` kèm gợn sóng bắn lên; tắt sạch khi `overcast < 0.2`)*
- `drawStormFlash(ctx, time, triggerTimes=[], maxAlpha=0.28)` *(chớp sáng giông bão ngắn `easeOutExpo`)*
- `drawDynamicWaterSurface(ctx, startX, endX, surfaceY, bottomY, time, {mode="calm"|"flood"|"rapids", waveAmp=7, flowSpeed=120, foam=true})` *(nước lũ phù sa đục có vệt dòng chảy xiết + sóng cuộn + bọt trắng)*
- `drawWaterSplash(ctx, x, y, progress, {dir=1, scale=1, color="#E6F7FF"})` *(nước & bọt trắng bắn parabol khi sóng đánh/vật rơi/đóng cọc)*
- `drawLimestoneMountains(ctx, theme, cam, {seed=13, peaks=6, baseY=GROUND_Y+12})` *(núi đá vôi nhiều chóp góc cạnh phân mảng sáng–tối không viền đen)*

## 3. Shared Python Audio (`audio/` — gọi từ `projects/{N}/audio/cue_sheet.py`)
- Import: `from audio.cue_sheet import SfxCue, find_word_time`
- `BGM_CONFIG` *(đổi `key`/`mood`/`seed` mỗi tập; hỗ trợ `mood_segments: [{"start": s, "end": e, "mood": "tense"|"bright"|"warm"}, ...]` để hạ tông/căng thẳng đúng đoạn sự cố)*:
  - `{"bpm": 118, "key": "C|D|Eb|E|F|G|A|Bb", "mood": "playful_folk|bright_country|groovy_cheeky", "seed": 1, "sections": [s1, s2, s3, s4], "mood_segments": [...]}`
- `kind="midi"` (`audio/midi_sfx.py`): `ui_pop(pitch_offset)`, `sad_trombone(short)`, `dreamy_harp()`, `kaching_money()`, `sparkle_eyes(count)`, `comic_uh_oh()`, `comic_boing_ua()`, `bloom_grow()`, `cheeky_ending()`
- `kind="foley"` (`audio/foley_dsp.py`): `minnaert_water_rush(duration, intensity, pan_start, pan_end)`, `water_bloop_burst(count)`, `wood_thud()`, `wood_crank(duration)`, `wood_slide(duration)`, `rope_creak(duration)`, `elastic_snap_twang()`, `axe_chop_fall()`, `gentle_leaf_rustle(duration)`, `tiny_water_droplet()`, `mosquito_swarm_3d(duration, num_mosquitos)`, `soft_whoosh(duration, pan_start, pan_end)`, `fabric_swoosh()`, `curtain_whoosh_thump()`, `flashlight_click()`, `wet_dump()`
- `twist_events`: `{"type": "tape_stop" | "dropout", "time": float, "stop_dur": 0.18, "mute_dur": 0.38, "label": str}`

## 4. Interface Contracts (Export Bắt Buộc Trong `projects/{N}/`)
- `scenes/director.js`:
  - `export function renderScene(ctx, state)` — `state = { frame, time, segment, segProgress, subtitle, isSpeaking, title }`.
- `scenes/camera.js`:
  - `export const CAMERA_TRACKS = [{ name, outdoor: true|false, start, end, keys: [[t, x, y, zoom, easeName?], ...] }]` *(luôn tách `Hold` (`"hold"`) → `Snap` (`0.35s–0.55s`, `"snap"`/`"whip"`), cấm trôi chậm `> 1.1s`!)*
  - `export function evaluateCameraTrack(time)` → `return evaluateTrack(CAMERA_TRACKS, time);`
- `scenes/timeline.js`:
  - `export class Timeline extends BaseTimeline { constructor(data) { super(data, buildTitleBeats); } }`
  - `buildTitleBeats(seg)` → `[{ text, start, end?, color, y?, tilt? }]`
- `scenes/qa_points.json`:
  - `{"sheets": [{"name": "qa_sheet_01.jpg", "secs": [t1, ...]}, {"name": "qa_sheet_02.jpg", "secs": [...]}]}` *(<= 16–20 mốc, gồm 1 cụm mini-burst 3–4 frame cách nhau 0.15s–0.25s)*
- `audio/cue_sheet.py`:
  - `build_cue_sheet(timestamps_path: Path) -> tuple[float, list[dict], list[SfxCue]]`
  - `SfxCue(time, kind, name, params={}, gain_db=0.0, label="")`
  - Tùy chọn: `BGM_CONFIG: dict`, `VOICE_SPLICES: list[tuple[float, float]]` *(chỉ dùng khi user yêu cầu cắt lỗi đọc)*, `VOICE_PAD_AT: float | None`.
