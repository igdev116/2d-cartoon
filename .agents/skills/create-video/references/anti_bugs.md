# Anti-Bugs & Luật Cứng Thiết Kế (Sunlit Editorial + Multi-Stage + 2.5D + Audio Studio)

Nguyên tắc cốt lõi cho mọi tập `#OngBaMinh`. **Tuyệt đối không lặp lại bất kỳ lỗi nào dưới đây.**

> **Nguyên tắc Tư Duy Hình Ảnh (Canvas2D-First — Không Rập Khuôn Thư Viện):** Vẫn kế thừa chuẩn nét/màu và nền tảng kỹ thuật (`palette`, `OUTLINE`, `CEL_SHADOW`, `textures.js`, `effects.js`, `characters.js`) để giữ đồng nhất bản sắc kênh; đồng thời tự do sáng tạo bối cảnh, đạo cụ, cutaway và visual gag thuần Canvas2D trong `props_custom.js` / `cutaway_stages.js` — tuyệt đối không hạ cấp hay cắt xén ý tưởng chỉ vì `src/` chưa có sẵn hàm!

---

## Luật 1 — Bảng Màu Sunlit Editorial, Nét Viền & Thời Tiết
- **Phân cấp nét viền & Bầu trời/Mây chuẩn:** Tiền cảnh dùng `OUTLINE = "#2C221E"` (`STROKE_W = 2.6–2.8`), tránh đen tuyền & `#FFFFFF` (`CREAM_WHITE = "#FAF5EA"`). Hậu cảnh (mặt trời, quầng sáng, mây, đồi xa, sỏi đất, bóng đổ) **bỏ viền đen**. Mây giông bắt buộc vẽ **1 silhouette khối liền Bezier đậm (`opacity = 1.0`, bóng đáy đậm hơn)** — CẤM chồng nhiều vòng tròn bán trong suốt `rgba` lộ vết cắt! Cây cối phải đúng hệ thực vật vùng miền (biển dùng dừa cong/phi lao tán mềm, đồng bằng dùng tre/chuối — CẤM vẽ 3 tam giác thông Noel).
- **Cel Shading, Hồi tưởng & Thời tiết (`effects.js`):** Chủ thể tiếp đất có `CEL_SHADOW` + `drawContactShadow`; cao trào dùng `applyMoodTint(ctx, mood, 0.15..0.24)`. Mọi cảnh hồi tưởng quá khứ (*"Hồi xưa..."*) **bắt buộc dùng `applySepiaFlashback(ctx, time, 1.0)`** (nâu vàng + vignette + vạch xước phim cổ). Mưa dùng `drawRain` có `clipY` (`Math.min(waterTop, GROUND_Y)`, tắt sạch khi `overcast < 0.2`). Hồi kết luôn nắng sáng.

## Luật 2 — Chiều Sâu 2.5D, Kiến Trúc Thật & Chống Đè Hình
- **Z-Order, Bàn 2 lớp & Tỷ Lệ Cutaway Bếp:** Tách `Lớp sau` → `Chủ thể` → `Lớp trước`. Cảnh bàn/bếp screen-space (`720x1280`) tách `Backdrop` (cửa sổ/kệ đồ tạo chiều sâu, cấm sọc gỗ phẳng) → `Nhân vật đứng SAU bàn ở tỷ lệ thật (scale 2.1–2.4x, chân khuất sau bàn)` → `Mặt bàn & đạo cụ` → `Tay cầm/thả đạo cụ có giới hạn chiều dài giải phẫu` (tuyệt đối KHÔNG thu nhỏ nhân vật như búp bê đứng trên bàn, KHÔNG tay cao su giãn dài!).
- **Vật lý, Móng Chạm Đất & Ngọn lửa thật:** Mọi nhà/kho/chòi/hộp lọc/hải đăng bắt buộc có **móng gạch, chân gỗ chạm đúng `GROUND_Y` hoặc bãi đá kè đỡ** (CẤM nhà/hộp lọc/hải đăng bay lơ lửng!). Phần ngập bán trong suốt (`alpha 0.5–0.6`). Bục/thang có chân tựa; vòi rót cao hơn miệng chai; **lửa bếp (đỏ/xanh) bắt buộc vẽ dạng lưỡi lửa nhiều tầng nằm BÊN TRONG cửa vòm lò**. Cấm tường/chòi cắt chữ badge/biển báo; cấm đạo cụ nền dính tangent sát bàn tay. Sau `ctx.clip()...ctx.restore()`, **bắt buộc vẽ lại `tracePath()` trước `ctx.stroke()`**. Dùng `mulberry32(seed)`.

## Luật 3 — Multi-Stage Architecture, Camera "Hold → Smooth Snap" & Emotional Ending
- **Multi-Stage Cutaway & Chống Trống Bầu Trời:** Kết hợp **Main Outdoor 3-Zone World (`1100–1450px`, không bám 1 tâm `cam.x` > 55%)** với **`2–3` Dedicated Cutaway Stages đắt giá nhất/tập** (*Indoor Kitchen / Counter Table*, *Macro Mechanism Cutaway* `1.5x–1.9x`, *Dedicated Sepia Flashback*, *Neighbor Fence / Barrier Gate*). Dedicated Cutaway Stage vẽ độc lập ở **screen-space (`720x1280` + micro-zoom cục bộ, tách khỏi `WORLD_W`)** để không lệch khung. Vì dùng Bottom Kinetic Hook (`y = 1070`), các cảnh rộng phải dựng hậu cảnh/tán cây/mái nhà/mây nhiều tầng vươn cao, tránh bỏ trống 45% nửa trên khung hình.
- **Camera "Hold (Cố Định) → Smooth Snap" (`0.48s–0.72s`, Cấm Lắc):** `"hold"` **đứng im tuyệt đối** — sự sống đến từ nhân vật & môi trường. Move cam dùng `[t, x, y, zoom, "hold"]` → `[t+0.55..0.72, x2, y2, z2, "snap"|"whip"]`. Đảo cỡ cảnh `<= 4.5s`, tối thiểu **4 pha Close-up (`>= 1.42x`)**/tập. Thêm `drawForegroundCornerFoliage`.
- **Real Hand Contact & `crouch`:** Động từ vật lý đinh bắt buộc tay chạm đạo cụ (`custom_arms`/`sit_custom`/`crouch_custom` + `drawBentArm`). Thao tác sát đất dùng `crouch`/`crouch_custom`.
- **Cycle Summary & Seamless Emotional Ending:** Dùng `drawCycleDiagram` (`radius = 148`, `labelFontSize = 21`) cho nhịp tóm tắt đầu Hồi 5, chốt `2–4s` cuối bằng cảnh sinh hoạt ấm áp sống động khớp mượt về `00:00` (cấm `cheer` đứng cứng, cấm kết bằng 3–4 pill chữ tĩnh).

## Luật 4 — Mô Phỏng Khoa Học, Ẩn Dụ Thành Ngữ & Strict State Continuity
- **Scientific Simulation & 4 Nguyên Lý Tạo Gag (Không Lặp Bài Cũ):** Chủ động biến cơ chế khoa học và câu nói dân gian của từng chủ đề mới thành hình ảnh sống động theo 4 nguyên lý tổng quát: *(1) Nhân hóa hiện tượng chuyển pha vật lý* (nóng → lạnh đổi màu, vi sinh vật ăn chất thải); *(2) Diễn nghĩa đen thành ngữ/câu nói* (hình ảnh hóa trực diện câu chữ hài); *(3) Đối lập quy mô phóng đại* (tương phản lớn–bé rõ rệt tạo tiếng cười); *(4) Bộ đếm thời gian/trạng thái sống động* (ngày–đêm/lịch xoay chuyển rõ tiến trình).
- **Khớp Động Từ Thoại & Chống Đóng Băng (`<= 1.5s`):** Mọi động từ đinh trong thoại phải diễn đúng hình ảnh vật lý thật: *"ngồi"* → ngồi thật trên ghế/bậc (`crouch_custom`/`sit_bridge`); *"ngồi thụp/xổm"* → `crouch_custom` sát mục tiêu; *"cầm thả"* → tay nhân vật trực tiếp cầm rồi mở tay thả (CẤM vật tự lơ lửng giữa không trung!); *"kéo bạt"* → tấm bạt lớn căng trùm vật thể. Mọi cảnh hoạt động phải có tiến trình biến đổi thật (cát trải dần, nước dâng dần, muối mọc dần, núi muối tan dần) và chu kỳ chuyển động liên tục — **CẤM đứng tượng `> 1.5s`** hay hiện sẵn thành quả trước khi làm xong!
- **Strict State Continuity:** Đã nói *"bán hết"* hoặc *"chuồng trống trơn"* → **bắt buộc xóa vật nuôi khỏi chuồng (hoặc chỉ để viền bóng ma nét đứt)**; đã nói *"say lăn ngửa"* → lật ngửa lộ 4 chân + má đỏ + mắt xoắn `@`; sang ban ngày tắt sạch `Zzz` đêm; không teleport, không diễn giả.
- **3 Pha & Trọng Lượng:** Động tác đinh chạy `Anticipation (15%) → EASE_IMPACT (25%) → Settle + Hold (60%)` kèm `bodyTilt` + `squashY` + `popTime`; chạy dùng `pose: "run"`, đi bộ dùng `walkSpeed`. Title/Diagram vào `EASE_POP_IN`, thoát `EASE_POP_OUT` (`scale → 0`, biên `>= 0.12s` trước `seg.end`).

## Luật 5 — Mandatory Script Cast, Tương Tác Đôi & Đồ Họa Hữu Cơ
- **Mandatory Script Cast:** 100% nhân vật phụ được lời thoại nhắc tên (*cả xóm/hàng xóm, lính Tây, ông cố nón lá, người lạ...*) **bắt buộc xuất hiện thật trên màn hình**, giữ chung tỷ lệ bầu bĩnh & `OUTLINE`.
- **Tương Tác Đôi (Action–Reaction & Eye-Line):** Khi 1 nhân vật hành động chính, người còn lại **CẤM đứng `idle` trơ mặt nhìn camera** — bắt buộc dùng `pose` + `expression` phản ứng tương xứng và đặt `lookAt` đúng hướng.
- **No Clone Ovals & World-Scale Discipline:** Đá/sỏi dùng `drawDetailedRock`/`drawRockCluster`; vi sinh vật dùng `drawMicrobe`; bọt/hạt đúng tỷ lệ tự nhiên theo `mulberry32`. Tái dùng `drawGrandfather` & `drawGrandmother`.

## Luật 6 — Bottom Kinetic Hook (KHÔNG Subtitle Đáy) & Đồng Bộ Đúng Từ Thoại
- **KHÔNG gắn Subtitle đáy:** Toàn kênh tắt `drawSubtitle` — chỉ giữ **Bottom Kinetic Hook** (`<= 28` ký tự, `1.5s–3.5s / beat`, tuyệt đối `<= 4.2s`) đặt gọn ở dải đất đáy sâu (**bỏ `y` để dùng mặc định `SAFE_ZONE.bottomHookY = 1070`**, cỡ chữ gọn `37–50px`, viền mảnh & bóng mờ nhẹ để mắt không phải ngước lên trời và không đè công trình/hầm ngầm).
- **Bắt buộc đồng bộ `getWordTime`:** `start` của mỗi Hook phải gọi `getWordTime(seg, keyword)` đúng lúc thoại đọc tới (**CẤM bật sớm từ `seg.start`!**). HUD ngang kẹp gọn `[28, 692]`.

## Luật 7 — Audio 100% Python Studio & Khung Thời Lượng Ngọt (`52–58s` · Trần `<= 65s`)
- **Khung ngọt kịch bản:** Ưu tiên vùng ngọt **`190–225 từ` (`52–58s`, `3.8–4.1 từ/s`)**, chỉ giãn tới trần **`245 từ` (`<= 65s`)** khi mạch truyện thật sự cần đất thở (ưu tiên câu chuyện tự nhiên); rà kỹ dấu phẩy & chính tả để TTS không đọc vấp.
- **100% Python offline** (`audio/build_audio.py`: FluidSynth + `GeneralUser_GS.sf2` + DSP + Pedalboard); giữ nguyên 100% nhịp thở gốc của `voice.mp3`.
- **BGM & SFX 3 cấp:** `2–4` mốc `Tape-Stop / Dropout` (`0.35s`) + `mood_segments` dạng dict; Target: Voice `-14.0 LUFS`, BGM `-15..-17 dB`, Master Peak `<= -1.5 dBFS`.
