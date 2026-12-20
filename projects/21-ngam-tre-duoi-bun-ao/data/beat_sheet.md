# Action Beat Sheet — Episode 21: Ngâm Tre Dưới Đáy Ao Bùn (`61.31s` · `1839 frames`)

## 1. Multi-Stage Architecture + Mandatory Script Cast + Scientific Simulation & Gag Plan
- **Stage 1 — Main Outdoor 3-Zone Village World (`x = 180..1720`):**
  - **Zone A (`GROVE_CX = 385`):** Swaying Vietnamese village bamboo grove (`bụi tre làng`) + cool late-winter breeze leaves.
  - **Zone B (`POND_CX = 930`):** Cutaway rural village mud pond (`ao bùn quê`, `waterTop = GROUND_Y + 6`, `mudBed = GROUND_Y + 135`) + shaded bamboo drying rack (`giàn phơi râm`, grounded wooden posts).
  - **Zone C (`HOUSE_CX = 1410`, `COOP_CX = 1585`):** Traditional brick-footed bamboo-rafter village house (`GROUND_Y` solid plinth) + grounded wooden chicken coop (`chòi gà`) with 2 chickens.
- **Stage 2 (`14.20–22.05s`) — Dedicated Screen-Space Cutaway #1:** Macro cross-section inside a sunken hollow bamboo culm buried in dark pond mud — smiling anaerobic bacteria (`drawMicrobe`) swim in and devour glowing white starch/sugar cubes (`100% -> 0%`) as fermentation bubbles rise.
- **Stage 3 (`31.50–36.25s`) — Dedicated Screen-Space Cutaway #2:** Macro Termite Tooth-Break Comedy Gag on a gleaming golden-amber soaked bamboo beam — 3 bib-wearing termites charge in, chomp hard → metallic sparks + shattered teeth flying (`GÃY RĂNG!`) → waving white flags fleeing!
- **Mandatory Script Cast:** `Ông`, `Bà`, **2 Village Neighbors (`2 bác hàng xóm đội nón lá`, green & blue shirts)** laughing beside Bà at `51.0–55.8s`, plus 2 chickens & cheeky termite squad.
- **Strict Verb-to-Pose & State Continuity:**
  - `04.7–08.9s`: Ông swings machete chopping mature bamboo -> culm visibly bends & falls.
  - `09.7–13.7s`: Ông & Bà push tied bundle into mud pond + heave heavy river stones sinking it down to mud bed with splashes.
  - `26.6–31.2s`: Hauling & rinsing muddy poles on drying rack -> color shifts muddy dark-green -> gleaming golden-amber hardened bamboo.
  - `41.0–45.8s`: Impatient Ông walks carrying bright-green UN-SOAKED pole & sets it onto chicken coop roof while Bà waves warning (`wave_warn`).
  - `46.4–50.5s`: Termites chew green pole (sawdust raining!) -> **COOP ROOF COLLAPSES** into broken rubble (`48.6s`, chickens flee, Ông panics!).
  - `51.0–55.8s`: Coop stays **100% collapsed rubble**; Ông ACTUALLY **CROUCHES LOW (`crouch_custom`)** amid broken green bamboo splinters propping his chin (`sad`, sigh cloud!) while Bà + 2 neighbors belly-laugh (`cover_laugh + laugh`)!
  - `56.3–61.3s`: Act-5 `drawCycleDiagram` (`r = 148, font = 21`) -> Seamless Loop matching `00:00` sturdy bamboo house!

## 2. Action Beats Table
| Secs | Stage / Zone | Ông (Action/Expr/lookAt) ↔ Bà (Reaction/Expr/lookAt) | Camera (`Hold -> Snap/Whip`) | World State / Props | Bottom Hook (`y=1070`, `getWordTime`) | Hero SFX |
|---|---|---|---|---|---|---|
| `0.00–2.10` | Stage 1 · Zone C | Ông `point_right + amazed` ↔ Bà `clap + smug` admiring sturdy 100-yr bamboo house | `1410, 1.24x hold` | Gleaming golden bamboo rafters | — | `sparkle_eyes` |
| `2.10–4.40` | Stage 1 · Zone B | Ông & Bà shoving green bamboo raft down into dark mud pond (`strain`/`smug`) | `whip -> 930, 1.16x` | Mud pond splash + sinking bundle | `DÌM TRE XUỐNG ĐÁY AO BÙN!` (`dìm`) | `soft_whoosh`, `water_bloop_burst` |
| `4.70–9.20` | Stage 1 · Zone A | Ông swinging machete chopping mature bamboo (`strain`) ↔ Bà collecting cut pole (`happy`) | `whip -> 385, 1.44x` (CU #1) | Mature culm tilts & falls, winter leaves | `CHẶT TRE GIÀ CUỐI ĐÔNG!` (`chặt`) | `axe_chop_fall`, `gentle_leaf_rustle` |
| `9.70–14.15` | Stage 1 · Zone B | Ông & Bà tying bundle, pushing into pond & lifting mossy river stones (`strain`) | `whip -> 930, 1.20x` | Stones sink raft straight to mud bed + splash | `CHÈN ĐÁ NẶNG CHO CHÌM HẲN!` (`chèn`) | `rope_creak`, `wet_dump`, `water_bloop_burst` |
| `14.20–18.50` | Stage 2 · Macro Tube | Underwater mud bacteria swimming into hollow bamboo fiber pores | Screen-space cutaway | Sugar cubes `100%`, bacteria entering | `VI KHUẨN CHUI VÔ THỚ TRE!` (`chui`) | `tiny_water_droplet`, `water_bloop_burst` |
| `18.50–22.05` | Stage 2 · Macro Tube | Bacteria actively chomping & clearing glowing white sugar cubes (`100% -> 0%`) | Screen-space cutaway | Sugar meter drops `100% -> 0%`, gas bubbles | `ĂN SẠCH TINH BỘT NGỌT!` (`ăn`) | `ui_pop`, `water_bloop_burst` |
| `22.15–26.35` | Stage 1 · Zone B | Pond bubbling steadily as month counter flips `THÁNG 1 -> THÁNG 4`; Ông & Bà watching | `snap -> 930, 1.42x` (CU #2) | Rising bubble streams + month HUD | `SỦI BỌT RÚT SẠCH ĐƯỜNG!` (`sủi`) | `water_bloop_burst`, `ui_pop` |
| `26.58–31.45` | Stage 1 · Zone B-C | Ông & Bà rinsing mud & drying stalks under shade rack -> golden-amber hardened shine! | `whip -> 1125, 1.24x` | Stalks shift dark-mud -> golden-amber + glints | `PHƠI RÂM • VÀNG ÓNG CỨNG ĐANH!` (`vàng`) | `minnaert_water_rush`, `sparkle_eyes` |
| `31.50–36.25` | Stage 3 · Macro Termites | Mini-Burst #1 (`33.7s / 34.2s`): 3 bib-wearing termites charge golden beam -> **CRACK! GÃY RĂNG!** -> flee! | Screen-space cutaway | Sparks, flying teeth, white surrender flags | `MỐI CẮN GÃY RĂNG • BỎ CHẠY!` (`gãy`) | `wood_thud`, `comic_boing_ua`, `soft_whoosh` |
| `36.34–40.75` | Stage 1 · Zone C | Ông tapping rock-solid golden house pillar proudly ↔ Bà clapping happy | `whip -> 1410, 1.22x` | 100-yr bamboo rafters gleaming solid | `KÈO CỘT BỀN HÀNG CHỤC NĂM!` (`vững`) | `wood_thud`, `bloom_grow` |
| `41.04–46.10` | Stage 1 · Zone C | Impatient Ông carrying fresh GREEN bamboo pole up onto chicken coop roof ↔ Bà `wave_warn` | `snap -> 1545, 1.44x` (CU #3) | Bright green raw pole placed on coop roof | `NÔN NÓNG • GÁC TRE TƯƠI!` (`tre`) | `tape_stop`, `comic_uh_oh`, `wood_thud` |
| `46.42–50.85` | Stage 1 · Zone C | Mini-Burst #2 (`48.6s / 49.1s`): Termites chew sawdust -> **COOP ROOF COLLAPSES!** Chickens scatter, Ông panics! | `snap -> 1575, 1.32x` | Roof visibly crashes into green rubble + dust | `MỌT GẶM RỖNG • SẬP CÁI RẦM!` (`sập`) | `tape_stop`, `wood_thud`, `sad_trombone` |
| `51.06–56.05` | Stage 1 · Zone C | Ông CROUCHED (`crouch_custom + sad`) amid rubble ↔ Bà + 2 neighbors belly-laughing (`cover_laugh`) | `1495, 1.04x -> 1555, 1.42x` (CU #4) | 100% collapsed rubble + sigh cloud | `ÔNG TIẾC HÙI HỤI • CẢ XÓM CƯỜI!` (`cười`) | `comic_boing_ua`, `cheeky_ending` |
| `56.26–61.32` | Stage 1 · Panorama -> C | Act-5 `drawCycleDiagram` (`r=148, font=21`) -> Seamless Loop to sturdy bamboo house (`00:00`) | `whip -> 960, 0.90x -> 1410, 1.24x` | 3-node cycle diagram -> sunny Zone C | `TRE GIÀ • NGÂM BÙN • BỀN LÂU!` (`tre`) | `dropout`, `dreamy_harp` |
