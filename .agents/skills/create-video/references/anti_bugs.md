# Anti-Bugs & Luật Cứng Thiết Kế (Sunlit Editorial + Snappy Cubic + 2.5D + Audio Studio)

Nguyên tắc cốt lõi cho mọi tập `#OngBaMinh`. **Tuyệt đối không lặp lại bất kỳ lỗi nào dưới đây.**

---

## Luật 1 — Bảng Màu Sunlit Editorial, Nét Viền & Thời Tiết
- **Phân cấp nét viền:** Tiền cảnh dùng `OUTLINE = "#2C221E"` (`STROKE_W = 2.6–2.8`), tránh đen tuyền & `#FFFFFF` (`CREAM_WHITE = "#FAF5EA"`). Hậu cảnh (mây, trời, đồi xa, sỏi đất, bóng đổ) **bỏ viền đen**.
- **Cel Shading & Thời tiết (`effects.js`):** Chủ thể tiếp đất có `CEL_SHADOW` + `drawContactShadow`; cao trào dùng `applyMoodTint(ctx, mood, 0.15..0.24)`. Mưa/lũ/sóng/núi đá dùng `src/assets/effects.js`: `drawRain` bắt buộc có `clipY` (`Math.min(waterTop, GROUND_Y)`, cấm rơi xuyên đất & **tắt sạch khi `overcast < 0.2`**). Hồi kết luôn nắng sáng.

## Luật 2 — Chiều Sâu 2.5D, Z-Order & Vật Lý Nguyên Nhân → Kết Quả
- **Z-Order & Bàn 2 lớp:** Tách `Lớp sau` → `Chủ thể` → `Lớp trước`. Cảnh bàn/bếp tách `Backdrop` (sau nhân vật) và `Foreground` (mặt bàn/nồi + tay `drawBentArm` trước nhân vật dùng `pose: "custom_arms"`).
- **Vật lý, Kiến trúc & Trọng lực thật:** Phần ngập bán trong suốt (`alpha 0.5–0.6`). Dao động mạnh phải có tác nhân trực tiếp (sóng + `drawWaterSplash`, dòng xiết, gió); cọc/cột có chân móng; **bục/thang phải có chân tựa & sàn đứng phẳng áp sát công trình; vòi rót cao hơn miệng chai để dòng chảy đúng trọng lực**. Sau `ctx.clip()` + `ctx.restore()`, **bắt buộc vẽ lại `tracePath()` trước `ctx.stroke()`** (chống lỗi nét đen chéo thừa). Dùng `mulberry32(seed)`.

## Luật 3 — Camera "Hold → Smooth Snap", Bố Cục Không Sub Đáy, Real Hand Contact & Emotional Ending
- **Camera "Hold (Cố Định) → Smooth Snap" (`0.48s–0.72s`, Mượt 30fps & Cấm Lắc):** `"hold"` **đứng im tuyệt đối (CẤM lắc X/Y hay micro-drift)** — sự sống đến từ nhân vật & môi trường. Move cam dùng `[t, x, y, zoom, "hold"]` → `[t+0.55..0.72, x2, y2, z2, "snap"|"whip"]` (`EASE_CAM_SNAP(0.35,0,0.20,1)`, `EASE_CAM_WHIP(0.45,0,0.35,1)` `0.62s–0.75s` cho pan `> 300px`). Đảo cỡ cảnh `<= 4.5s`, tối thiểu **4 pha Close-up (`1.42x–1.58x`, tránh `>= 1.8x` vì `DEFAULT_CHAR_SCALE = 1.18`)**/tập.
- **3-Zone Stage & World Compression (`GROUND_Y = 860`):** Đất chiếm ~26%–32% chiều cao (trừ khi khoe rễ/hầm). Gom công trình trong `1100–1450px` chia thành **3 khu vực sân khấu rõ rệt (không bám 1 tâm `cam.x` > 55% thời lượng)**; Wide `0.94x–1.08x`, Medium `1.15x–1.28x`, Close-up `1.42x–1.58x`; thêm `drawForegroundCornerFoliage` (giữ trống Top Title `y: 145–270`).
- **Real Hand Contact, `crouch` & Hero Mechanism Close-up:** Động từ vật lý đinh bắt buộc tay chạm đạo cụ (`custom_arms`/`sit_custom`/`crouch_custom` + `drawBentArm` dùng `getOngShoulderPos`/`getBaShoulderPos`). Thao tác sát đất/gầm sàn **bắt buộc `pose: "crouch"` / `"crouch_custom"`** (cấm đứng thẳng duỗi tay). Nhân vật khung cửa & thú phụ phải có hoạt ảnh nhỏ. **Tối thiểu 1 Snap Close-up (`1.50x–1.60x`) trực diện vào cơ chế kỹ thuật cốt lõi.**
- **No Muddy Alpha Crossfade, Cycle Summary & Emotional Ending:** Cấm alpha-fade 2 màu tương phản; mặt cắt mở/đóng bằng **iris/radial clip**. **Cấm** thay cảnh sinh hoạt cuối bằng 3–4 thanh chữ/pill tĩnh hoặc lặp pose `cheer` đứng im — **khuyến khích dùng `drawCycleDiagram` (vòng tròn mũi tên cong có icon)** ngay nhịp tóm tắt quy trình đầu Hồi 5, rồi chốt 3–4 giây cuối bằng cảnh sinh hoạt ấm áp sống động (cụng trà, gắp cơm chấm mắm, vẫy tay).
- **Surface Detailing, Living Soil & Emotion Escalation:** Dùng `textures.js` (cấm hình học phẳng); lòng đất có địa tầng, rễ, giun/mạch nước; phân tầng cảm xúc (`slump` → `think` → `panic`, cấm lặp `panic`/`cheer` `> 2` lần); không đóng `drawStampBadge` lặp chữ Top Title.

## Luật 4 — Animation Có Hồn (3 Pha, Trọng Lượng, Pop Bounce & Chống Diễn Giả)
- **Title / Kính lúp / Cycle Diagram:** Vào **`EASE_POP_IN` (`0.22s–0.28s`)** → Thoát **`EASE_POP_OUT` (`0.15s–0.20s`, `scale → 0`, chừa biên `>= 0.12s` trước `seg.end`)**. **Cấm thoát bằng alpha fade chậm.**
- **Chu kỳ 3 pha (Anti Sin-Loop) & Trọng Lượng:** Động tác đinh chạy theo **`Anticipation (15%) → Impact/Action (EASE_IMPACT, 25%) → Settle + Hold (60%)`** (kèm `punchZoom` `+0.05x`), cấm dùng `sin()` lặp đều như robot. Phối hợp **`bodyTilt` + `squashY` + `popTime`** (nhún nảy khi đổi cảm xúc/ra lực); chạy hoảng dùng `pose: "run"`, đi bộ dùng `walkSpeed` chống trượt chân.
- **Zero Teleport, Micro-Beat `<= 2.0s` & Anti-Fake-Acting:** Cấm nhân vật teleport giữa 2 cảnh liền kề hay đóng băng `> 2.5s` (đổi nhịp `lookAt`/gật đầu/biểu cảm mỗi `<= 2.0s`). Cấm lối tắt tượng trưng: nói động từ gì phải vẽ vật thật & dòng chảy/khói bụi thật (rút nút gỗ trên tay, cầm gáo đổ dòng thật, chai dâng mực `10%→90%`, chạy vọt khỏi khung tung khói bụi). Cây lay gió, mây trôi, nước gợn.

## Luật 5 — Đồ Họa Hữu Cơ, Tương Tác Đôi (Action–Reaction) & Nhất Quán Nhân Vật
- **Luật Tương Tác Đôi (Action–Reaction & Eye-Line):** Trong mọi cảnh có cả Ông & Bà, khi 1 người đang thực hiện hành động chính (vác nặng, xếp đá, làm sai, gặp sự cố), **người còn lại CẤM đứng `idle` buông tay cười mỉm nhìn camera** — bắt buộc dùng `pose` + `expression` phản ứng tương xứng (`reach_help + worried`, `hands_on_hips + exasperated`, `cover_laugh + laugh`, `wave_warn + panic`) và đặt `lookAt` hướng về phía người kia / đạo cụ.
- **No Clone Ovals & World-Scale Discipline:** Cấm vẽ đá/sỏi/gỗ bằng `ellipse()` trơn lặp lại (bắt buộc `drawDetailedRock`/`drawRockCluster`), **cấm vẽ bọt/hạt thành 4–6 bóng tròn to bằng đầu người** (phải dùng nhiều phần tử nhỏ–vừa đúng tỷ lệ theo `mulberry32`). Cấm phóng to côn trùng/mầm bệnh bay ngang đầu người (đóng khung `drawProcessMagnifier`). Đèn pin dùng double-clip.
- **Nhân vật thương hiệu:** Tái dùng `drawGrandfather` & `drawGrandmother` (`src/assets/characters.js`). Nhân vật phụ giữ chung tỷ lệ bầu bĩnh, cổ nối liền thân–đầu, `OUTLINE`, `CEL_SHADOW`, `drawContactShadow`.

## Luật 6 — Bottom Kinetic Hook (KHÔNG Subtitle Đáy) & Đồng Bộ Đúng Từ Thoại
- **KHÔNG gắn Subtitle đáy:** Toàn kênh tắt `drawSubtitle` — chỉ giữ **Bottom Kinetic Hook / Title** (`<= 28` ký tự, `1.5s–3.5s / beat`, tuyệt đối `<= 4.2s`) đặt gọn ở vùng đất đáy sâu (**bỏ `y` để dùng mặc định `SAFE_ZONE.bottomHookY = 1070`** — nằm sâu dưới chân nhân vật & chân lưới/cành chà, trên thanh UI đáy, mắt không phải ngước lên trời; cỡ chữ gọn `37–50px`, viền mảnh & bóng mờ nhẹ để không che hình).
- **Bắt buộc đồng bộ đúng từ thoại (`getWordTime`):** `start` của mỗi Hook phải gọi `getWordTime(seg, keyword)` đúng thời điểm giọng đọc nhắc tới vế tương ứng (**CẤM bật sớm từ `seg.start` khi thoại chưa đọc tới!**).
- **HUD & Nhãn Ngang:** Overlay lớn dùng `applyMoodTint(ctx, "hud_dim", p)`; nhãn ngang kẹp trong `[28, 692]` hoặc chia 2 hàng chống cắt mép `720px`.

## Luật 7 — Audio 100% Python Studio & Khung Thời Lượng Ngọt (`58–70s`)
- **Khung ngọt kịch bản:** Bước 1 khóa cứng **`210–255 từ`** (`58–70s`, tránh phình lên `90–100s`).
- **100% Python offline** (`audio/build_audio.py`: FluidSynth + `GeneralUser_GS.sf2` + DSP + Pedalboard); giữ nguyên 100% nhịp thở gốc của `voice.mp3` (KHÔNG dùng `silenceremove`).
- **BGM & SFX 3 cấp:** Hook 3–4s thoáng nhẹ; `2–4` mốc `Tape-Stop / Dropout` (`0.35s`) + `mood_segments` dạng dict; Foley (`-13..-9.5 dB`) · UI Pop (`-6.5..-4.0 dB`) · Hero (`-1.5..+1.2 dB`). Target: Voice `-14.0 LUFS`, BGM `-15..-17 dB`, Master Peak `<= -1.5 dBFS`.
