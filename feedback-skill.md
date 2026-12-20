# BÁO CÁO CHI TIẾT VẤN ĐỀ, XUNG ĐỘT & GIẢI PHÁP CẬP NHẬT SKILL `create-video`

Bộ skill hiện tại (`SKILL.md` ~8.3 KB, `anti_bugs.md` ~7.7 KB) đã khá gọn và có thêm **"Nguyên tắc Tư Duy Hình Ảnh"** rất đáng giá. Tuy nhiên, qua rà soát chéo toàn bộ 5 file Markdown, vẫn còn **6 xung đột nội bộ**, **2 điểm hở ở nguyên tắc mới**, và **3 nút thắt gây tốn token / dễ chùng nhịp kịch bản**.

Đọc kỹ toàn bộ **Phần 1 (Vấn đề & Xung đột chi tiết)** trước khi triển khai **Phần 2 (Giải pháp cập nhật đồng bộ)** và **Phần 3 (Kiểm tra nhanh)**.

---

## PHẦN 1: CHI TIẾT CÁC VẤN ĐỀ & XUNG ĐỘT HIỆN TẠI

### 1.1. Sáu xung đột trực tiếp giữa các file trong Skill
1. **Lệch chuẩn độ dài kịch bản ngay bên trong `references/story_dna.md`:**
   - Tiêu đề Mục 2 đã đổi sang **`52–65s`, `195–245 từ`, `16–20 câu`**, nhưng dòng cuối Mục 3 vẫn giữ thông số cũ **`3.6–4.0 từ/giây` → `230–265 từ` → `62–68s`**. Ở Bước 1, AI rất dễ bị kéo dài kịch bản tới `260+ từ` (~70s) gây loãng nhịp.
2. **Xung đột vị trí chữ giữa `SKILL.md` / `anti_bugs.md` với `core_api_summary.md` & `style_bible.jpg`:**
   - Hệ thống đã chốt **Bottom Kinetic Hook (`y = 1070`, `37–50px`)**, nhưng trong `core_api_summary.md` vẫn còn 2 chỗ nhắc **`Top Title`** (`drawForegroundCornerFoliage`, `drawStampBadge`), còn ảnh `resources/style_bible.jpg` vẫn mang bố cục cũ (Top Title to trên trời + Subtitle đáy). Khi AI mở `style_bible.jpg` ở Bước 2, rất dễ bị ảnh mẫu kéo ngược lại bố cục cũ.
3. **Lệch thông số Easing & thời lượng Snap Camera giữa `core_api_summary.md` và `anti_bugs.md`:**
   - `core_api_summary.md` ghi `EASE_CAM_SNAP (0.22,1,0.36,1)` ở mục `math.js`, `"snap" (0.35,0,0.20,1)` ở `camera_core.js`, và thời lượng **`0.35s–0.55s`** ở Mục 4 (`scenes/camera.js`); trong khi `SKILL.md` và `anti_bugs.md` quy định **`0.48s–0.72s`** (`[t+0.55..0.72]`). Sự lệch nhau này làm nhịp camera giữa các tập không đồng nhất và dễ giật judder ở 30fps nếu AI bám theo `0.35s`.
4. **Lệch số lượng Mini-Burst QA giữa `SKILL.md` và `core_api_summary.md`:**
   - `SKILL.md` Bước 3 bắt buộc **`>= 2` cụm Motion Mini-Burst**, nhưng `core_api_summary.md` Mục 4 (`scenes/qa_points.json`) vẫn ghi **`1 cụm mini-burst 3–4 frame`**. Khi code `qa_points.json`, AI thường chỉ sinh 1 cụm và bỏ sót kiểm tra chuyển động.
5. **Lệch kiến trúc bối cảnh giữa `story_dna.md` (Hồi 2) với `SKILL.md` / `anti_bugs.md`:**
   - `SKILL.md` và `anti_bugs.md` đã nâng cấp lên **Multi-Stage Cutaway**, nhưng `story_dna.md` Hồi 2 vẫn ghi **`Unified Cutaway` trên cùng 1 mặt cắt ngang 2D**, khiến kịch bản Bước 1 dễ tự bó hẹp trong 1 sân ngoài trời duy nhất.
6. **Xung đột giữa "chống rập khuôn" ở đầu `anti_bugs.md` và danh sách gag cứng ở Luật 4:**
   - Đầu file `anti_bugs.md` vừa thêm nguyên tắc **không rập khuôn**, nhưng Luật 4 lại liệt kê cứng tới **6–7 gag đặc thù của tập Rượu Đế** (*kính lúp 1 xu, hơi vác tay nải, bơm hơi phồng heo, núi tiền vs chai mặt buồn `• • •`, `BỮA 1→3`, gà đội mũ cối gác barie*). LLM có xu hướng bám chặt ví dụ cụ thể trong prompt rồi lặp lại máy móc các gag này ở các tập mới.
   - *(Lỗi phụ đồng bộ đường dẫn)*: `core_api_summary.md` và `story_dna.md` vẫn còn nhiều chỗ ghi đường dẫn cũ **`projects/{N}/`** thay vì **`projects/{N}-{slug}/`**.

### 1.2. Hai điểm hở trong "Nguyên tắc Tư Duy Hình Ảnh" & Kiến trúc Cutaway
7. **Nguyên tắc Canvas2D-First thiếu rào chắn bảo vệ bản sắc kênh & lệch tên file:**
   - Nếu không nhắc rõ ranh giới giữa *nền tảng kỹ thuật phải tái dùng* (`palette.js`, `OUTLINE`, `CEL_SHADOW`, `textures.js`, `effects.js`, `characters.js`) và *phần sáng tạo tự do* (bối cảnh, đạo cụ riêng, cutaway, gag hài), AI có thể hiểu quá đà rồi tự vẽ lại đá/mưa/nhà bằng hình khối phẳng thô sơ.
   - `anti_bugs.md` có nhắc tới file **`cutaway_stages.js`**, nhưng cây thư mục `scenes/` và Bước 2 mục 4 của `SKILL.md` chưa hề liệt kê file này.
8. **Thiếu quy ước hệ tọa độ cho `Dedicated Cutaway Stages` & rủi ro trống 45% nửa trên bầu trời:**
   - Skill chưa khóa rõ rằng Dedicated Cutaway Stage vẽ theo **screen-space (`720x1280` + micro-zoom cục bộ)** tách khỏi hệ `WORLD_W = 2600` của camera chính → AI dễ quên reset transform làm sân khấu cutaway bị lệch khung.
   - Khi chuyển chữ Hook xuống đáy (`y = 1070`), nửa trên khung hình không còn Top Title lấp khoảng trống; nếu hậu cảnh/tán cây/mái nhà vẽ thấp thì bầu trời trên dễ trống trải tới `~45%`.

### 1.3. Hai nút thắt gây tốn token AI & dễ chùng nhịp kịch bản
9. **`references/core_api_summary.md` quá nặng (`~14.5 KB`) do nhúng cố định Pack Sông Nước:**
   - Nguyên mục `2B. Water / Mangrove Pack` (ao, cống, đước, tôm, thuyền, lưới...) chiếm dung lượng lớn và bị AI đọc lặp đi lặp lại ở **mọi tập trên cạn** dù hoàn toàn không dùng tới, gây tốn token input không cần thiết.
10. **Nguy cơ chùng nhịp & phình code khi kịch bản kéo sát trần `65s` hoặc đẻ quá nhiều sân khấu phụ lướt nhanh:**
    - Khung `52–65s` là hợp lý để kể chuyện tự nhiên (không nên cắt cụt xuống `35–40s`), nhưng nếu AI coi `245 từ` là mục tiêu phải viết cho đầy, nhồi `3–4` sự cố nhỏ và vẽ mới `4–5` bối cảnh phụ chỉ xuất hiện `1–2 giây`, lượng code trong `director.js` / `props_custom.js` sẽ phình thêm `25–30%`, vừa đốt token vừa dễ sót lỗi State Continuity ở đoạn cuối tập.

---

## PHẦN 2: GIẢI PHÁP CẬP NHẬT ĐỒNG BỘ SKILL (`.agents/skills/create-video/`)

*(Giữ `SKILL.md <= 9 KB`, `anti_bugs.md <= 8 KB`, `core_api_summary.md <= 11 KB`; ưu tiên giữ mạch kể chuyện tự nhiên hết sức.)*

### 1. Cập nhật `references/story_dna.md`
- **Mục 1.3:** Đổi `projects/{N}/scenes/props_custom.js` thành **`projects/{N}-{slug}/scenes/props_custom.js`**.
- **Mục 2 & dòng cuối Mục 3:** Đồng bộ khung nhịp thống nhất thành **ưu tiên vùng ngọt `52–58 giây` (`190–225 từ`, `15–19 câu`, nhịp `3.8–4.1 từ/giây`) — trần tối đa `65 giây` (`245 từ`) chỉ giãn tới khi câu chuyện thật sự cần đất thở**. Ghi rõ ưu tiên số 1 là giọng kể tự nhiên có nhịp nghỉ, không cắt cụt lủn, nhưng tránh viết lặp ý.
- **Hồi 2:** Đổi *"Unified Cutaway trên cùng 1 mặt cắt ngang 2D"* thành **"Main World + Dedicated Cutaway Stages"** để mở đất đa bối cảnh ngay từ Bước 1.
- **Hồi 4:** Thêm định hướng **mỗi tập tập trung sâu vào `1–2` cú twist/gag đinh làm cho tới** thay vì dàn trải nhiều sự cố nhỏ lướt vội.

### 2. Cập nhật `SKILL.md`
- **Cây thư mục `scenes/` & Bước 2 mục 4:** Thêm **`cutaway_stages.js` *(tùy chọn)*** vào danh sách file `scenes/` cho khớp `anti_bugs.md`.
- **Bước 1 mục 3 (Script):** Đồng bộ khung nhịp ưu tiên **`190–225 từ` (`~52–58 giây`)**, trần tối đa **`245 từ` (`<= 65 giây`)** khi mạch truyện cần đất thở; ưu tiên kể chuyện tự nhiên, dồn sâu `1–2` cú twist/gag đinh.
- **Bước 2 mục 2 (Đọc tài liệu tham khảo):**
  - Thêm chú thích ngay cạnh link `style_bible.jpg`: *(`style_bible.jpg` chỉ tham khảo nét vẽ, bảng màu & độ bầu bĩnh — bỏ qua bố cục Top Title & Subtitle đáy cũ trong ảnh)*.
  - Thêm 1 dòng: *Chỉ đọc thêm `references/pack_mangrove.md` khi tập có bối cảnh ao / sông / cống / rừng đước.*
- **Bước 2 mục 3 (`beat_sheet.md` — Multi-Stage Architecture):** Bổ sung nguyên tắc tiết kiệm token mà không hạ chất lượng: **ưu tiên `2–3` Dedicated Cutaway Stages đắt giá nhất mỗi tập** (tránh vẽ mới hẳn một bối cảnh/nhân vật phụ chỉ lướt qua `1–2 giây`).

### 3. Tách `references/pack_mangrove.md` & Đồng bộ `references/core_api_summary.md`
- **Tách mục `2B. Water / Mangrove Pack` sang file mới `references/pack_mangrove.md`:**
  - Trong `core_api_summary.md`, thay toàn bộ mục `2B` bằng đúng 1 dòng: `2B. Water / Mangrove Pack: chỉ đọc ./pack_mangrove.md khi tập có ao/sông/cống/đước.` *(giảm `core_api_summary.md` từ `~14.5 KB` xuống `~10.5 KB`)*.
- **Sửa sạch 4 chỗ lệch trong `core_api_summary.md`:**
  1. Đổi 2 chỗ còn sót `Top Title` (`drawForegroundCornerFoliage`, `drawStampBadge`) thành **`Bottom Kinetic Hook`** (hoặc *"vùng Hook / khoảng trời thoáng"*).
  2. Đồng bộ Mục 4 (`scenes/camera.js`) thời lượng Snap từ `0.35s–0.55s` thành **`0.48s–0.72s`**; chú thích rõ ở mục `math.js` / `camera_core.js` rằng `EASE_CAM_SNAP` trong `math.js` dùng cho object animation, còn `camera_core.js` dùng đường cong mượt 2 đầu `(0.35,0,0.20,1)` / `(0.45,0,0.35,1)` để mượt ở 30fps.
  3. Cập nhật Mục 4 (`scenes/qa_points.json`) từ `1 cụm mini-burst` thành **`>= 2 cụm mini-burst (2–3 frame cách nhau 0.25s–0.45s)`**.
  4. Đổi toàn bộ `projects/{N}/` còn sót sang **`projects/{N}-{slug}/`**.

### 4. Hoàn thiện `references/anti_bugs.md`
- **Nguyên tắc Tư Duy Hình Ảnh (đầu file):** Bổ sung 1 câu rào chắn bảo vệ bản sắc kênh:
  > *"Vẫn kế thừa chuẩn nét/màu và nền tảng kỹ thuật (`palette`, `OUTLINE`, `CEL_SHADOW`, `textures.js`, `effects.js`, `characters.js`) để giữ đồng nhất kênh; tự do sáng tạo bối cảnh, đạo cụ, cutaway và visual gag thuần Canvas2D trong `props_custom.js` / `cutaway_stages.js`."*
- **Luật 3 (Multi-Stage Cutaway):** Thêm 2 dòng kỹ thuật ngắn:
  1. **Hệ tọa độ độc lập & Tối ưu token:** *Dedicated Cutaway Stage vẽ độc lập ở screen-space (`720x1280` + micro-zoom cục bộ, tách khỏi `WORLD_W` của camera chính) để không lệch khung; tập trung vào `2–3` sân khấu đắt giá nhất/tập.*
  2. **Chống trống nửa trên bầu trời:** *Vì dùng Bottom Kinetic Hook (`y = 1070`), các cảnh rộng phải dựng hậu cảnh/tán cây/mái nhà/mây nhiều tầng vươn cao, tránh bỏ trống 45% nửa trên khung hình.*
- **Luật 4 (Scientific Simulation & Literal Idiom Gags):** Thay danh sách 6–7 gag đóng cứng của tập Rượu Đế bằng **4 nguyên lý tạo gag tổng quát** (chỉ giữ 1–2 ví dụ cực ngắn) để AI tự sáng tạo đúng chủ đề mới không lặp bài:
  1. *Nhân hóa hiện tượng vật lý chuyển pha* (nóng → lạnh đổi màu, vi sinh vật sủi bọt/ăn chất thải).
  2. *Diễn nghĩa đen thành ngữ/câu nói dân gian* (hình ảnh hóa trực diện câu chữ hài hước).
  3. *Đối lập quy mô phóng đại* (tương phản lớn–bé rõ rệt để tạo tiếng cười).
  4. *Bộ đếm thời gian/trạng thái sống động* (lịch/ngày-đêm xoay chuyển rõ tiến trình biến đổi).
- **Luật 7 (Khung thời lượng):** Đồng bộ thành **ưu tiên vùng ngọt `190–225 từ` (`52–58s`), trần `245 từ` (`<= 65s`) khi mạch truyện cần đất thở** (ưu tiên câu chuyện tự nhiên).

---

## PHẦN 3: KIỂM TRA NHANH SAU KHI CẬP NHẬT
1. Xác nhận dung lượng: `SKILL.md <= 9 KB`, `anti_bugs.md <= 8 KB`, `core_api_summary.md <= 11 KB`, có file mới `references/pack_mangrove.md`.
2. Grep nhanh toàn thư mục `.agents/skills/create-video/` đảm bảo **0 kết quả** cho: `Top Title`, `230–265`, `62–68s`, `0.35s–0.55s`, và `projects/{N}/` (trừ `{N}-{slug}`).