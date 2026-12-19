# CẢI THIỆN SKILL `create-video` & SHARED CORE — CHỐNG LỖI EFFECT, TAY TẦM THẤP & BỎ SÓT CLOSE-UP CƠ CHẾ

Qua kiểm nghiệm thực tế trên tập gần nhất (Nhà Phao Tân Hóa), bộ skill mới đã giữ nhịp (`~64s`), bố cục không sub đáy và Top Kinetic Title rất tốt, nhưng vẫn để lọt **4 nhóm lỗi hệ thống** sẽ lặp lại ở các tập có mưa bão, sông lũ, thao tác tầm thấp hoặc cơ chế kỹ thuật.

Hãy nâng cấp đồng bộ **Shared Core + Skill** theo cấu trúc **Vấn đề → Giải pháp** dưới đây (giữ `anti_bugs.md` gọn **`<= 8.5 KB`** và giữ tương thích ngược 100% với các tập cũ):

---

## 1. THIẾU MODULE EFFECT THỜI TIẾT / CHẤT LỎNG DÙNG CHUNG

- **Vấn đề:** `src/assets/` đã có `textures.js` và `infographics.js`, nhưng **chưa có thư viện Effect thời tiết & nước động** (`effects.js`). Do đó khi gặp tập có mưa bão, nước lũ, sóng xô hay núi đá, AI phải tự vẽ vội trong `props_custom.js`, dẫn tới lỗi mưa vẽ thành 1–2 vạch nét đứt rơi xuyên xuống lòng đất, trời nắng vẫn rơi mưa, nước lũ phẳng lì như ao tù và núi đá biến thành khối hình thang trơn.
- **Giải pháp — Tạo mới `src/assets/effects.js` (dùng chung `palette.js` & `mulberry32`):**
  1. `drawRain(ctx, cam, time, { intensity = 0.8, angleDeg = 14, clipY = GROUND_Y, count = 55, splash = true })`
     - Sinh các hạt mưa tản đều ngẫu nhiên theo `mulberry32(seed)` khắp bề ngang khung hình (cấm xếp trên 1–2 đường thẳng).
     - **Bắt buộc `ctx.clip()` dừng ngay tại `clipY`** (`Math.min(waterTop, GROUND_Y)`) — tuyệt đối không bao giờ rơi xuyên mặt nước hay xuyên xuống lòng đất; tự vẽ vài gợn sóng nhỏ bắn lên ngay `clipY` nếu `splash: true`.
     - Tự động không vẽ gì khi `intensity <= 0.02`.
  2. `drawStormFlash(ctx, time, triggerTimes = [], maxAlpha = 0.28)`
     - Chớp sáng giông bão ngắn (`0.12s–0.18s`) dùng `easeOutExpo`, đồng bộ với `overcast`.
  3. `drawDynamicWaterSurface(ctx, startX, endX, surfaceY, bottomY, time, { mode = "calm" | "flood" | "rapids", waveAmp = 8, flowSpeed = 120, foam = true })`
     - Ở mode `"flood"` / `"rapids"`: tự động dùng tông nước lũ đục phù sa ấm, thêm **vệt dòng chảy xiết nằm ngang chạy liên tục + đỉnh sóng cuộn nhấp nhô + bọt trắng** (xóa cảm giác mảng màu phẳng lì).
  4. `drawWaterSplash(ctx, x, y, progress, { dir = 1, scale = 1, color = "#E6F7FF" })`
     - Cụm giọt nước + bọt trắng bắn tung tóe theo quỹ đạo parabol khi sóng đánh, vật rơi xuống nước hoặc cột cắm xuống nền.
  5. `drawLimestoneMountains(ctx, theme, cam, { seed = 1, peaks = 5 })`
     - Dãy núi đá vôi/núi cao nhiều chóp góc cạnh phân mảng sáng–tối không viền đen (dùng thay `drawHills` cho các tập miền núi/trung du).

---

## 2. LỖI DUỖI TAY CỨNG KHI THAO TÁC TẦM THẤP (SÁT ĐẤT / GẦM SÀN)

- **Vấn đề:** `characters.js` đã có `drawBentArm` với Arm Length Clamp, nhưng nhân vật **chưa có pose ngồi xổm / cúi gập thân (`crouch`)**. Khi kịch bản yêu cầu thao tác sát mặt đất hoặc dưới gầm sàn (lót thùng, gieo hạt, nhặt đồ, sửa gốc cây), AI đặt nhân vật đứng thẳng rồi kéo 2 cánh tay dài ngoằng xuống đất trông rất cứng và mất tự nhiên.
- **Giải pháp — Bổ sung vào `src/assets/characters.js`:**
  - Thêm `pose: "crouch"` và `pose: "crouch_custom"` cho cả `drawGrandfather` và `drawGrandmother`: hạ trọng tâm thân người xuống sát đất (~`-38px` đến `-45px` tùy `scale`), gối khuỵu tự nhiên, lưng hơi nghiêng về phía trước.
  - Cập nhật `getOngShoulderPos` & `getBaShoulderPos` trả đúng tọa độ vai đã hạ thấp khi ở `crouch` / `crouch_custom` để kết hợp `drawBentArm` có khuỷu gập tự nhiên, không bao giờ duỗi thẳng tắp chạm đất.

---

## 3. BỎ SÓT CLOSE-UP CƠ CHẾ ĐINH, VẬT LÝ THIẾU NGUYÊN NHÂN & NHÂN VẬT CỬA SỔ ĐÓNG BĂNG

- **Vấn đề:**
  1. Ở tập có cơ chế kỹ thuật quan trọng (như vòng trượt ôm cột thép, khớp khóa, van, bẫy), AI vẫn chỉ quay góc rộng/trung khiến chi tiết đinh bé như 1 chấm nhỏ.
  2. Vật thể rung lắc (như bè chòng chành) thiếu tác nhân vật lý trực tiếp (sóng xô, nước bắn); đồ vật/thú nuôi phụ bị vẽ bằng chấm oval trơn hoặc dán tĩnh; nhân vật đứng sau khung cửa sổ chỉ lộ đầu bất động như ảnh thẻ.
  3. Thời tiết bị lệch pha logic (`overcast = 0`, mặt trời sáng rực nhưng mưa vẫn chạy).
- **Giải pháp — Cập nhật gọn 4 file trong `.agents/skills/create-video/`:**
  1. **`references/core_api_summary.md`:**
     - Thêm mục **`2E. Weather, Water & Landscape Effects (src/assets/effects.js)`** liệt kê gọn 5 hàm mới (< 8 dòng).
     - Bổ sung pose `"crouch" | "crouch_custom"` ở mục `assets/characters.js`.
  2. **`references/anti_bugs.md` (chèn gọn ~5–6 dòng, giữ tổng dung lượng `<= 8.5 KB`):**
     - *Vào Luật 1 (Thời tiết & Effect):* Mưa/tuyết/nước lũ bắt buộc gọi từ `src/assets/effects.js` (`drawRain` phải `ctx.clip()` dừng tại `waterTop`/`GROUND_Y`, cấm rơi xuyên đất và **bắt buộc tắt sạch mưa khi `overcast < 0.2` / có nắng**).
     - *Vào Luật 2 (Vật lý Nguyên nhân → Kết quả):* Mọi dao động mạnh (bè lắc, nhà trôi, cây đổ) phải vẽ rõ **tác nhân vật lý trực tiếp** (con sóng xô + `drawWaterSplash`, dòng nước xiết, gió lùa); công trình cắm đất (cọc, cột thép) bắt buộc có chân móng + bụi đất bắn lên khi đóng xuống.
     - *Vào Luật 3 (Tư thế tầm thấp & Cơ chế đinh):* Thao tác sát đất/gầm sàn bắt buộc dùng `pose: "crouch"` / `"crouch_custom"`; nhân vật đứng trong khung cửa sổ vẫn phải có cử động đầu/tay (gật, bưng đồ, vẫy tay), thú nuôi phụ phải có hoạt ảnh nhỏ (ngoáy tai, mổ thóc); **mỗi tập bắt buộc dành ít nhất 1 pha Snap Close-up (`1.50x–1.60x`) trực diện vào cơ chế kỹ thuật/khoa học cốt lõi nhất của bài**.
  3. **`SKILL.md` (Bước 2 & Bước 3):**
     - Ở phần đầu `beat_sheet.md` (`Asset Surface Plan`): thêm mục **(d) `Hero Mechanism & Weather FX Plan`** — ghi rõ 1 dòng: *cơ chế cốt lõi nào sẽ nhận Snap Close-up chính (`1.55x`), và các mốc dùng `effects.js` (mưa/lũ/sóng/chớp) đồng bộ với `overcast`*.
     - Ở Checklist Bước 3 (soi Contact Sheets): bổ sung 1 câu kiểm tra nhanh — *Có mưa rơi xuyên đất/khi trời nắng không? Có đồ vật nào bị vẽ bằng hình oval trơn hay nhân vật/thú phụ đứng đóng băng không? Cơ chế đinh đã được Snap Close-up rõ chưa?*
  4. **`references/brand_caption.md` (Sửa lỗi lệch đường dẫn nhỏ):**
     - Sửa dòng đầu từ `projects/{N}/data/script.md` thành **`projects/{N}-{slug}/title.txt`** cho đồng bộ 100% với cấu trúc thư mục phẳng trong `SKILL.md`.

---

## 4. BỔ SUNG KIỂM TRA 0-TOKEN TRONG `scripts/qa_lint.py`

- **Vấn đề:** `qa_lint.py` hiện chưa bắt lỗi dùng mưa tự vẽ không có clip hoặc bật mưa trong khi trời nắng, và chưa nhắc khi tập có bối cảnh mưa/lũ nhưng không import `effects.js`.
- **Giải pháp:** Thêm 2 cảnh báo `[WARN]` nhẹ vào `scripts/qa_lint.py`:
  1. Cảnh báo nếu `director.js` hoặc `props_custom.js` có vẽ mưa/sóng lũ/thời tiết nhưng chưa import helper từ `../../../src/assets/effects.js`.
  2. Cảnh báo nếu `director.js` gọi `drawRain` với `intensity > 0` tại đoạn có `overcast === 0` (hoặc không truyền `clipY`).

---

## NGHIỆM THU SAU KHI NÂNG CẤP SKILL & CORE
1. Xác nhận `src/assets/effects.js` và pose `crouch`/`crouch_custom` trong `src/assets/characters.js` không gây broken import.
2. Kiểm tra dung lượng `references/anti_bugs.md` vẫn gọn **`<= 8.5 KB`**.
3. Chạy `.venv_audio/bin/python scripts/qa_lint.py --project projects/{N}-{slug}` trên tập Nhà Phao Tân Hóa để xác nhận các rule mới hoạt động sạch, sau đó báo cáo gọn danh sách file đã cập nhật.