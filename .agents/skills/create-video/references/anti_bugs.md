# Anti-Bugs & Luật Cứng Thiết Kế (Chưng Cất Toàn Bộ Feedback Thực Chiến)

Tổng hợp toàn bộ tiêu chuẩn kiểm định hình ảnh, diễn hoạt, camera và âm thanh thực chiến. **Tuyệt đối không để các tập sau lặp lại bất kỳ lỗi nào dưới đây.**

---

## Luật 1 — Camera Liên Tục & Bố Cục Đảo Cỡ Cảnh
- **CẤM hard-cut / teleport giữa các cảnh ngoài trời** trên cùng Unified World Space. Mọi cảnh ngoài trời nối liền phải nằm chung 1 track trong `CAMERA_TRACKS` dùng `evaluateTrack()` (`easeInOutCubic`). Chỉ được phép cắt cảnh cứng khi đổi hẳn bối cảnh (Đêm Hook → Ngày, Ngoài trời ↔ Nội thất Nhà Chòi).
- **Cấm khóa chết góc rộng (wide shot) toàn video:** Luôn đảo nhịp Wide → Mid → Close-up; ở cảnh nhấn (biểu cảm, sinh vật, cơ chế), zoom để chủ thể chiếm **55%–75% chiều ngang** khung hình.
- **Thứ tự zoom 1 chiều:** Cảnh rọi đèn/khám phá mở từ trung cảnh thấy người cầm đạo cụ trước → bật hiệu ứng → zoom 1 chiều mượt vào vật thể (cấm ngược: cận → lùi xa → cận lại).
- **Không cắt mất nhân vật ở mép khung** & đất nền cutaway phải vẽ đủ sâu (`CANVAS_H + 900`) để khi zoom out wide không bao giờ lộ nền trời xanh ở đáy màn hình.

## Luật 2 — Snappy Easing (Cấm Linear Lề Mề)
- Mọi hành động vật lý (kéo ván, quăng lưới, sập rèm/mùng, bật rổ/thùng, mọc cây, mọc/tụt cột tiền) **BẮT BUỘC** dùng cấu trúc 3 pha:
  1. **Anticipation (Lấy đà):** Giữ 0% trạng thái ngắn kèm tư thế co tay/ngả người.
  2. **Snap Action (`0.28s–0.45s`):** `easeOutQuart` / `easeOutExpo` (tung lưới, sập mùng, mọc tiền) hoặc `easeOutBack` (nâng ván cống, bật rổ, mọc cây, pop-up).
  3. **Damped Settle:** Dư chấn nảy mềm bằng `dampedSettle(v, 2.5, 6.0)` + stagger `0.08s` giữa nhiều đối tượng (VD: từng cây mọc bật nối đuôi nhau thay vì bật cùng lúc).
- **Nhân vật di chuyển phải có animation bước đi (`pose: "walk"` + nội suy `x`)**, tuyệt đối không teleport từ bên này sang bên kia trong 1 frame.

## Luật 3 — Vật Lý, Luồng Chảy & Z-Order Chuẩn
- **Cấm `ctx.clip()` chặn ngang đường đi của vật thể đang chảy** (từng gây lỗi chém đứt nửa đầu tôm ở miệng cống). Luồng chảy đi xuyên nhiều vùng phải dùng **1 pipeline liên tục duy nhất** qua các pha.
- **Tách Z-Order Back / Front cho mọi công trình có vật đi xuyên qua:** Vẽ `Công trình Back + Nước` → `Sinh vật / Luồng chảy` → `Khung cột dọc / Ván / Thành Front`. Tuyệt đối không để sinh vật vẽ đè lên cột khung cống/bờ/cột nhà.
- **Bất biến vật lý cửa/ván đóng:** Khi cửa/ván đóng kín (`gateOpen < 0.22`), **KHÔNG ĐƯỢC** rò thác nước, bọt trắng hay sinh vật bơi xuyên qua ván. Ngược lại, khi thoại nói *"thấy nước chảy thì đi"*, ván bắt buộc phải đang **MỞ CAO**.
- **Trọng lực & hướng vật thể:**
  - Kéo vật nặng → nhân vật phải **ngả mạnh lưng về SAU** (không bao giờ nghiêng về trước).
  - Vật bị đứt/rơi (sào gỗ, mưa tôm) phải có **trọng lực rõ ràng** và rơi xuất phát đúng chỗ hợp lý (mưa đồ rơi từ *dưới* mép mái lá, không rơi xuyên qua nóc mái; sào đứt bật văng rơi khỏi khung, cấm treo đứng im lơ lửng giữa trời).
  - Bọt nước luôn kẹp sát mặt nước, không rơi xuống lớp đất hoặc đè lên cỏ/rễ cây.
  - Hướng đầu sinh vật khớp 100% chiều bơi; mực nước rút sát đáy phải hạ thật thấp (~15% độ sâu) kéo cả ghe tụt theo.

## Luật 4 — Đồ Họa Hữu Cơ, Ánh Sáng & Tính Nhất Quán Nhân Vật
- **Không vẽ kiểu hình khối ghép thô:** Tán cây dùng Bezier lượn sóng + lá hạnh nhân, gốc/rễ đước dày liền nét (khi chặt phải giữ bộ rễ dày bị cắt ngang thân trên mặt nước, không vẽ ụ nấm sợi chỉ), đồ vật (sọt tre có nan dọc + đai ngang, ghe có mui sọc + viền đỏ, gậy vác vai + tay nải) phải có chi tiết thật — **CẤM vẽ hình oval/sỏi màu thay cho tôm/cua/vật thể trong thùng**.
- **Tỷ lệ tương phản & Sequential Reveal:** Khi so sánh lớn/nhỏ (thùng `NHÀ ĂN` vs `BÁN`, trúng vs thất), kích thước phải chênh rõ (`~1.4x`), xuất hiện **tuần tự đúng nhịp lời thoại**, nhân vật có pose khác nhau (không copy-paste 2 nhân vật giơ tay y hệt nhau).
- **Double-Clip cho vùng sáng đèn pin:** Tia đèn dùng gradient vàng ấm bán trong suốt (`alpha <= 0.28`, không phủ trắng đục bạc nền). Mọi chi tiết phát sáng (mắt tôm đỏ) phải **double-clip vừa trong biên vật thể vừa trong đa giác hình nón đèn** → **0 chấm sáng ngoài vùng tối**, và ẩn/đẩy hẳn đèn pin ra mép khung khi zoom sâu (không để đèn bay trơ trọi).
- **Nhất quán nhân vật & đạo cụ:** Không tự ý đổi nón/trang phục ở 1 cảnh rời; cột đèn/đèn bão cố định xuyên suốt (không biến mất hay dính vào tay nhân vật); thanh viền mùng/đèn treo chòi phải đặt đủ cao trên đỉnh đầu nhân vật & trên đỉnh cột tiền; thoại nói *"ngồi lựa"* thì nhân vật phải **ngồi** thực sự.

## Luật 5 — Living World (Zero Static Frames)
- Không có khung hình chết: cây lay gió, mây trôi, nước gợn sóng, nhân vật thở & chớp mắt, sinh vật trên sàn/trong ao có `phase` + `freq` riêng theo seed (giãy, nhảy nhẹ ngẫu nhiên, không đồng bộ đều tăm tắp).
- **Đàn côn trùng/chim (muỗi, ruồi...):** Xuất phát tản ngẫu nhiên từ nhiều góc/độ cao khác nhau (cấm xếp hàng ngang/chéo thẳng tắp) và **né vùng khuôn mặt/mắt nhân vật**.

## Luật 6 — Typography, Pop-Up & Safe Zone
- **Subtitle:** 3–4 từ/nhịp, viền đen dày, đặt vùng dưới (`y ~ 965`), **không overlap và tuyệt đối không nhảy ngược**.
- **Top Kinetic Title:** Bật đúng nhịp từ khóa, tắt dứt khoát (`beat.end`) ngay khi rời cảnh để không dính chữ cũ sang cảnh sau, và **không lặp Top Title đè lên biển báo cùng chữ** ở ngay dưới. Khi tán cây cao, đẩy `y` lên `122–158` trong nền trời xanh.
- **Bóng suy nghĩ / Bảng thông tin:** Dùng đám mây bồng bềnh (không dùng elip trơn), scale `easeOutBack` to rõ (~70% bề ngang khi là tâm điểm), đặt dưới Top Title (không đè chữ) và **đóng gọn trước khi chuyển ý**.

## Luật 7 — Audio 100% Python Studio (Cấm Scrape MP3 Rời & Raw Synth Rẻ Tiền)
- **100% Python offline deterministic** qua `audio/build_audio.py` (FluidSynth + `GeneralUser_GS.sf2` + Physical Modeling DSP + Spotify Pedalboard). **Cấm** dùng `raw white noise` cho nước/lá, **cấm** dùng sóng `sine/sawtooth` trần cho nhạc hài, và **cấm** tải SFX MP3 chưa kiểm chứng.
- **Phối khí BGM chia đoạn theo tâm trạng cảnh:** Đoạn Hook 3–4s đầu phải thoáng (chỉ Bass + Kick/Hat nhẹ, cấm dồn dập lặp gây đau đầu); dùng `ui_pop` ấm (Marimba + Woodblock trầm) ở các nhịp nhấn hook & nhãn chính.
- **Phân tầng SFX 3 cấp rõ ràng (không đều nhau/không chìm):**
  - *Nền Foley* (`-13..-9.5 dB`): nước chảy (lọc `<= 3kHz`), gió/whoosh, lá rụng (lọc `<= 3kHz`, giảm gain nhẹ tránh như xé giấy), đàn muỗi 3D Doppler có pitch wobble.
  - *UI Pop & Nhấn ngắn* (`-6.5..-4.0 dB`): `ui_pop`, `wood_thud`, `flashlight_click`, `water_bloop_burst`, `curtain_whoosh_thump` (có tiếng vải *phựt!* khớp pha `0.28s`).
  - *Hero Comedy / Twist* (`-1.5..+1.2 dB`): đi kèm **Comedy Tape-Stop (`0.15–0.22s`) + BGM Dropout (`0.35–0.45s`)** để tiếng gag bật lên sắc nét.
- **Voice & Mastering:** Voice `-14.0 LUFS` (cắt micro-gap khó chịu bằng `VOICE_SPLICES` trong `cue_sheet.py` của riêng tập đó, không hardcode trong `audio/mixer.py`), BGM under voice `-15..-17 dB`, Master Peak `<= -1.5 dBFS`.
