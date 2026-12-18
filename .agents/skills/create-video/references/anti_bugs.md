# Anti-Bugs & Luật Cứng Thiết Kế (Sunlit Editorial + Snappy Cubic + 2.5D + Audio Studio)

Nguyên tắc cốt lõi cho mọi tập `#OngBaMinh`. **Tuyệt đối không lặp lại bất kỳ lỗi nào dưới đây.**

---

## Luật 1 — Bảng Màu Sunlit Editorial, Nét Viền & Thời Tiết
- **Phân cấp nét viền:** Tiền cảnh (nhân vật, sinh vật, đạo cụ tương tác) dùng nâu than ấm `OUTLINE = "#2C221E"` (`STROKE_W = 2.6–2.8`), tránh đen tuyền và `#FFFFFF` gắt (`CREAM_WHITE = "#FAF5EA"`). Hậu cảnh (mây, mặt trời, đồi xa, rặng cây xa, sỏi đất, bóng đổ, vệt sáng nước) **bỏ viền đen hoàn toàn**.
- **2-Tone Cel Shading & Thời tiết đồng bộ:** Mọi nhân vật, sinh vật, công trình tiếp đất có `CEL_SHADOW` + `drawContactShadow`. Dùng `applyMoodTint(ctx, mood, 0.15..0.22)` cho cao trào/sự cố. Khi mưa/giông/đêm/sương độc, truyền `{ overcast }` hoặc `sunAlpha: 0` vào `drawSkyAndCelestial` — cấm trời mưa mà Mặt Trời sáng rực. Hồi kết luôn sáng rực ban ngày.

## Luật 2 — Chiều Sâu 2.5D, Z-Order & Vật Lý Thật
- **Z-Order 3 lớp & Bàn bếp 2 lớp:** Tách `Lớp sau (~0.85x)` → `Chủ thể` → `Lớp trước`. Với thao tác bếp/bàn/máy móc cận cảnh, tách `Backdrop` (vẽ sau nhân vật) và `Foreground` (mặt bàn/nồi/khuôn + tay thao tác `drawBentArm` vẽ trước nhân vật dùng `pose: "custom_arms"`).
- **Vật thể ngập nước & Vật lý chuẩn:** Phần ngập vẽ dưới nước bán trong suốt (`alpha 0.5–0.6`) + sóng mảnh. Dùng `mulberry32(seed)` tạo biến thiên tự nhiên. Kéo vật nặng ngả lưng về sau; rơi đi theo parabol; dòng chảy không bị `ctx.clip()` cắt ngang và không rò khi cửa đóng (`gateOpen < 0.22`).

## Luật 3 — Camera "Hold → Snap", Screen Occupancy, Surface Detailing & Prop-Driven Storytelling
- **Luật Camera "Hold → Snap" (`0.35s–0.65s`, Cấm Trôi Lờ Đờ):** Cấm nội suy chậm `1.5s–2.5s` giữa 2 mốc thoại. Dùng cặp keyframe **`[t, x, y, zoom, "hold"]` → `[t+0.42, x2, y2, z2, "snap"|"whip"]`** (`EASE_CAM_SNAP` `0.35s–0.55s` hoặc `EASE_CAM_WHIP` `0.45s–0.65s`). Đảo cỡ cảnh mỗi **`<= 4.5s`**, tối thiểu **4 pha Close-up thật (`zoom >= 1.45x`)**/tập. Cho phép Flash/Match-Cut ngắn (`0.10s`) khi nhảy bước thời gian (Sáng ↔ Đêm). Đất cutaway sâu `CANVAS_H + 900`.
- **Screen Occupancy & World Compression:** Gom công trình chính trong **`1100–1500px`** (cho sân nhà/xưởng hẹp); khung Wide chiếm tối thiểu **`32%–38%`** chiều cao khung, Close-up (`1.55x–1.90x`) lấp đầy **`55%–70%`** khung.
- **Surface Detailing (No Flat Primitives):** Cấm vẽ mái/tường/lò/hầm/bờ cỏ bằng hình học phẳng trơn; bắt buộc dùng helper trong `src/assets/textures.js`. Cấm vẽ vi khuẩn/virus kiểu chấm tròn mặt cười pastel.
- **Rigging Safety & Hold Duration:** Cấm kéo giãn tay vượt chiều dài giải phẫu (`drawBentArm` có sẵn Arm Length Clamp `64px`); mọi hành động vật lý đinh (xay, vắt, rót, ép, đào) kéo dài tối thiểu **`0.9s–1.2s`** và diễn rõ quá trình (cấm hiện mờ bóng ma).
- **Emotion Escalation & Prop-driven Storytelling:** Phân tầng cảm xúc (`slump` buồn rũ vai → `hold_nose`/`think` → `panic` ôm đầu), **cấm lặp pose `panic` hoặc `cheer` quá 2 lần/video**. Khi Top Kinetic Title đã nêu từ khóa chính, **cấm đóng `drawStampBadge` cùng nội dung**. Chỉ dùng `infographics.js` khi có số liệu/đo lường/chứng nhận; gag hài ưu tiên đạo cụ gắn tay (`getOngHandPos`/`getBaHandPos` hoặc `custom_arms`) & giữ chặt **State Continuity**.

## Luật 4 — Bảng Chuẩn Motion Curves Spec & Living World
- **Title / Kính lúp / Thẻ HUD:** Vào **`EASE_POP_IN` (`0.22s–0.28s`)** → Thoát **`EASE_POP_OUT` (`0.15s–0.20s`, `scale → 0`)**. **Cấm thoát bằng alpha fade chậm.**
- **Hành động vật lý đinh:** `0.08s` *Anticipation* → `0.20s–0.30s` *`EASE_IMPACT`* → `0.25s` *`dampedSettle` + `squashStretch`* (kèm `punchZoom` `+0.05x` tại cao trào). Nhân vật di chuyển dùng `pose: "walk"`, cấm teleport.
- **Zero Static Frames:** Cây lay gió, mây trôi, nước gợn, nhân vật thở & chớp mắt. Côn trùng/chim/tiền rơi né mặt nhân vật.

## Luật 5 — Đồ Họa Hữu Cơ, Tỷ Lệ & Nhất Quán Nhân Vật
- **Chi tiết thật & World-Scale Discipline:** Cấm chấm oval trơn thay đồ vật/sinh vật; cấm phóng to côn trùng/mầm bệnh bay tự do ngang đầu người (phải đóng khung trong `drawProcessMagnifier` hoặc HUD). Đèn pin dùng double-clip.
- **Nhân vật thương hiệu:** Luôn tái dùng `drawGrandfather` & `drawGrandmother` trong `src/assets/characters.js`. Nhân vật phụ tự vẽ giữ chung tỷ lệ bầu bĩnh, cổ nối liền thân–đầu, `OUTLINE`, `CEL_SHADOW`, `drawContactShadow`.

## Luật 6 — Top Kinetic Title / Hook (KHÔNG Subtitle Đáy) & Safe Clamp
- **KHÔNG gắn Subtitle đáy:** Toàn kênh bỏ hoàn toàn phụ đề đáy (`drawSubtitle` tắt mặc định) — **chỉ giữ Top Kinetic Title / Hook** để khung hình thoáng sạch.
- **Top Kinetic Title (`2.0s–3.5s / beat`, tuyệt đối `<= 4.2s`):** Tự động Safe Horizontal Clamp bù overshoot `1.12` + `36px` biên hai bên (`typography.js`), đặt tâm trời trống `y: 205–245` (nâng `y: 155–168` khi có kính lúp/thẻ bên dưới).
- **HUD & Nhãn Ngang:** Overlay lớn dùng `applyMoodTint(ctx, "hud_dim", p)`; mọi cụm nhãn xếp ngang tự kẹp trong `[28, 692]` hoặc chia 2 hàng (2 trên + 2 dưới) để không bao giờ bị cắt chữ ở mép `720px`.

## Luật 7 — Audio 100% Python Studio & Khung Thời Lượng Ngọt (`58–70s`)
- **Khung ngọt kịch bản:** Bước 1 khóa cứng **`210–255 từ`** (`58–70s`, tránh phình lên `90–100s`).
- **100% Python offline** (`audio/build_audio.py`: FluidSynth + `GeneralUser_GS.sf2` + DSP + Pedalboard); giữ nguyên 100% nhịp thở gốc của `voice.mp3` (KHÔNG dùng `silenceremove`).
- **BGM & SFX 3 cấp:** Hook 3–4s thoáng nhẹ; `2–4` mốc `Tape-Stop / Dropout` (`0.35s`) + `mood_segments` dạng dict; Foley (`-13..-9.5 dB`) · UI Pop (`-6.5..-4.0 dB`) · Hero (`-1.5..+1.2 dB`). Target: Voice `-14.0 LUFS`, BGM `-15..-17 dB`, Master Peak `<= -1.5 dBFS`.
