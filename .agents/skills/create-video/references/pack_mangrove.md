# Water / Mangrove Pack (Chỉ Đọc Khi Tập Có Bối Cảnh Ao / Sông / Cống / Rừng Đước)

Đường dẫn import từ `projects/{N}-{slug}/scenes/*.js` dùng prefix `../../../src/`.
Với tập bối cảnh trên cạn (vườn cây, sân phơi, nhà bếp, làng nghề...), **KHÔNG gọi** các hàm này; vẽ mặt đất & đạo cụ riêng trong `projects/{N}-{slug}/scenes/props_custom.js` dùng chung `palette.js` (`OUTLINE`, `STROKE_W`).

- `assets/world.js`:
  - `drawBankAndWalls(ctx, theme)`, `drawSoilForeground(ctx, theme)`
  - `drawSluiceGateBack(ctx, theme, {lanternGlow, pondLevel, riverLevel, flowDir, flowStrength, highTideIndicator, culvertCreatures, time})`
  - `drawSluiceFrameFront(ctx, theme, {gateOpen, crankAngle})` *(LUÔN vẽ SAU lớp sinh vật!)*
- `assets/nature.js`:
  - `drawMangroves(ctx, theme, time, {chopped, chopFall, heatWaves, regrow, regrowTime})`, `drawMangroveFrontRoots(ctx, theme, opts)`
  - `drawPondDetritus(ctx, theme, progress, time)`
  - `drawWater(ctx, theme, time, {pondLevel, riverLevel}) -> {pondTop, riverTop}`
  - `drawWaterfallArc(ctx, theme, time, flowDir, flowStrength, pondTop, riverTop)`
  - `drawRiverFoam(ctx, time, flowDir, flowStrength, pondTop, riverTop)`
  - `drawBoat(ctx, x, riverTopY, time, tilt=0)`
- `assets/creatures.js`:
  - `drawShrimp(ctx, x, y, scale, dir, {pink, hero, dead, skinny, glowingEyes, bindle, time})`
  - `drawCrab(ctx, x, y, scale, time)`, `drawFish(ctx, x, y, scale, dir)`, `drawMosquito(ctx, x, y, time, scale, tilt)`
  - `drawShrimpMound(ctx, centerX, floorY, time, dumpProgress)`, `drawThoughtBubbleSea(ctx, x, y, scale)` *(screen-space)*
- `assets/overlays.js`:
  - `drawNetBack(ctx, time, opts)`, `drawNetFront(ctx, time, {visible, fullness, torn, untied, ropeAttached, ropeStart, pullTension, deployProgress, arcY, tailBounceY, postRip})`
  - `drawFlashlightSpotlight(ctx, originX, originY, targetX, targetY, time, beamOn=true)` *(double-clipped)*
  - `drawAstronomyCard(ctx, time, progress)`, `drawTideArrow(ctx, x, y, dirDown, time)`
