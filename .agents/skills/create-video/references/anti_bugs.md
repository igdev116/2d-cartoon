# Anti-Bugs & Luật Cứng Thiết Kế (Chuẩn "Sáng Tươi Hiện Đại" + 2.5D + Audio Studio)

Tổng hợp toàn bộ tiêu chuẩn màu sắc, chiều sâu, nhân vật thương hiệu, diễn hoạt, camera và âm thanh thực chiến cho mọi tập. **Tuyệt đối không để các tập mới lặp lại bất kỳ lỗi nào dưới đây.**

---

## Luật 1 — Bảng Màu "Sáng Tươi Hiện Đại" (Sunlit Editorial) & Phân Cấp Nét Viền
- **Phân cấp nét viền (Line Hierarchy):**
  - *Tiền cảnh* (nhân vật, sinh vật chính, đạo cụ tương tác, thực vật gần): dùng nâu than ấm `OUTLINE = "#2C221E"` (`STROKE_W = 2.6–2.8`), tránh đen tuyền gắt và tránh `#FFFFFF` gắt (dùng `CREAM_WHITE = "#FAF5EA"`).
  - *Hậu cảnh & chi tiết phụ* (mây, mặt trời, đồi xa, rặng cây xa, tia nắng, sỏi/vân đất, bóng đổ, vệt sáng mặt nước): **BỎ VIỀN ĐEN HOÀN TOÀN** — chỉ dùng mảng màu hoặc nét mảnh cùng tông đậm hơn ~15%.
- **Hệ màu nắng sáng & độ sâu khí quyển (đã cấu hình sẵn trong `palette.js`):**
  - Trời gradient 3 tầng nắng đẹp (`#64C5F0` → `#AEE5FA` → `#F7F5E8`); mặt trời vàng tươi `#FFE066` có hào quang `radialGradient` mềm, không viền.
  - Đồi/rặng cây 2 lớp tươi sức sống (`#9AD9B5` xa, `#65C184` gần kèm cụm tán mờ); cỏ `#86D14D`; thực vật 2 tông (`#45965C` sau scale `0.85x`, `#6FD165` trước; điểm nhấn `#FFBD38` / `#FF7547`).
  - Nước trong xanh ngọc (`#3EC4DF` → `#1E8EB0`; nước đục/bùn `#9C7E56`) kèm vệt sáng gợn sóng `#DCF9FF` và bóng đáy mềm.
  - Đất cutaway 3 tầng ấm & sáng: mặt ẩm `#8C5636` (~20–25px) → đất nung ấm `#B57245` (vân/sỏi cùng tông `#995D36`/`#D6A882`, không viền đen) → tầng sâu đáy `#7D4A2B` nổi rõ phụ đề chữ trắng mà không tối nặng.
- **2-Tone Cel Shading, Bóng Tiếp Xúc & Color Grading:**
  - Mọi nhân vật, sinh vật và đạo cụ lớn tiếp đất bắt buộc có mảng bóng cel-shading ở mặt khuất sáng (`CEL_SHADOW`) + bóng tiếp xúc elip mờ ngay chân/đáy (`drawContactShadow`, `rgba(44,34,30,0.20)`).
  - Dùng `applyMoodTint(ctx, mood, intensity)` (`"warm"` cao trào nóng, `"danger"`/`"polluted"` rủi ro/ô nhiễm, `"cool"` trầm lắng) phủ lớp tint nhẹ (`alpha 0.15–0.22`) trước lớp chữ/HUD để cảm xúc đổi rõ ngay lập tức.
- **Đồng bộ Thời tiết & Thiên thể:** Khi cảnh có mưa, giông, mây mù hoặc sương độc, **bắt buộc** truyền `{ overcast: 0..1 }` (hoặc `sunAlpha: 0`) vào `drawSkyAndCelestial` để ẩn/che Mặt Trời, kéo mây xám + hạ sáng nền trời, kết hợp `applyMoodTint(ctx, "cool" | "polluted" | "danger", ...)` — tuyệt đối cấm trời mưa mà Mặt Trời vẫn sáng rực.

## Luật 2 — Chiều Sâu 2.5D, Vật Lý & Z-Order Chuẩn
- **Z-Order "Bánh kẹp 3 lớp" (Sandwich Layering):** Với mọi bối cảnh có thực vật, nước, chuồng trại hoặc công trình, bắt buộc tách `Lớp sau (tối/nhỏ ~0.85x)` → `Chủ thể/Sinh vật ở giữa` → `Lớp trước (sáng/rõ hơn, che nhẹ một phần chủ thể)`. Cấm vẽ toàn bộ sinh vật đè lên trước toàn bộ cây cối, cột khung hay mặt nước.
- **Vật lý vật thể ngập nước (Submerged Clipping & Sóng mảnh):** Vật thể bơi/ngâm trong nước phải tách rõ phần nổi & phần chìm; phần ngập (chân, bụng dưới, gốc rễ) vẽ **dưới lớp nước bán trong suốt (`alpha 0.50–0.60`)** kèm **vòng gợn sóng mảnh, mềm, bán trong suốt (`alpha <= 0.65`)** ngay mặt nước — tránh vẽ viền trắng dày đục gây nhầm thành phao bơi hay vật rắn.
- **Chống lặp hình học (Organic Seed Variation):** Cấm copy-paste hàng cây, khóm cỏ, bộ rễ, đá cách đều từng pixel. Mọi vật thể tự nhiên phải dùng `mulberry32(seed)` biến thiên chiều cao, độ rộng, góc nghiêng và Bezier.
- **Luồng chảy, Leo trèo & Trọng lực thật:**
  - Cấm `ctx.clip()` chặn ngang đường đi vật thể đang chảy (dùng 1 pipeline liên tục). Khi cửa/ván đóng (`gateOpen < 0.22`) cấm rò nước/bọt/sinh vật xuyên qua; khi thoại nói nước chảy thì ván phải mở cao.
  - Kéo vật nặng → nhân vật **ngả mạnh lưng về SAU**; leo thang/dốc phải nội suy liên tục đúng góc nghiêng từng nhịp (cấm nhảy vọt từ đất lên đỉnh); bị ngã/rơi bắt buộc đi theo **quỹ đạo parabol có trọng lực** kèm tay chân phản xạ hoảng loạn (cấm đứng/treo đơ giữa không trung); vật đứt/rơi xuất phát đúng vị trí; bọt nước kẹp sát mặt nước; hướng đầu sinh vật khớp 100% chiều bơi.

## Luật 3 — Camera Liên Tục, Nhịp Đảo Cỡ Cảnh & Diễn Xuất "Đúng Chữ — Đúng Hành Động"
- **Cấm hard-cut / teleport giữa các cảnh ngoài trời** (chung track `CAMERA_TRACKS` + `evaluateTrack()`; chỉ cắt cứng khi đổi hẳn bối cảnh như Hook Đêm → Ngày, Ngoài trời ↔ Nội thất).
- **Cấm giữ nguyên 1 cỡ cảnh quá `4–5 giây`:** Luôn đảo nhịp giữa `Wide (0.6x–0.95x)` → `Medium (1.2x–1.45x)` → `Close-up / Extreme Close-up (1.7x–2.0x)` (cảnh nhấn để chủ thể chiếm **55%–75%** bề ngang). Tránh dead space bầu trời trống quá `~35%` ở các cảnh nhấn; zoom khám phá đi 1 chiều mượt (không cận → lùi → cận); đất nền cutaway vẽ đủ sâu (`CANVAS_H + 900`).
- **Diễn xuất "Đúng chữ — Đúng hành động" (Literal Visual Payoff):** Các động từ/trạng thái đinh trong thoại phải có biểu đạt hình ảnh tương ứng (không trôi ngang hay đứng `idle` chung chung):
  - Phủ định (*"không làm X, không dùng Y"*): bật icon minh họa nhỏ kèm dấu gạch chéo rõ.
  - Tác động (*ăn, đạp, đào, xịt, chặt, phình to, lớn lên*): vật thể đích biến đổi trực tiếp (biến mất, gập xuống, sục bùn, phình bằng `easeOutBack`, đổi màu...).
  - Tư thế/cảm xúc cụ thể (*ngồi rung đùi, chống nạnh cười, hoảng hốt ôm đầu*): vẽ đúng pose đó.

## Luật 4 — Snappy Easing (Cấm Linear Lề Mề) & Living World
- Mọi hành động vật lý (kéo ván, quăng lưới, sập mùng, bật rổ, mọc cây, mọc/tụt cột tiền) bắt buộc cấu trúc **3 pha**: (1) *Anticipation* lấy đà ngắn → (2) *Snap Action (`0.28s–0.45s`)* bằng `easeOutQuart`/`easeOutExpo` hoặc `easeOutBack` → (3) *Damped Settle* bằng `dampedSettle(v, 2.5, 6.0)` + stagger `0.08s` giữa các vật thể.
- Nhân vật di chuyển phải đi bộ (`pose: "walk"` + nội suy `x`), không teleport.
- **Zero Static Frames:** Cây lay gió, mây trôi, nước gợn sóng, nhân vật thở & chớp mắt, sinh vật có `phase`/`freq` riêng theo seed. Đàn côn trùng/chim xuất phát tản ngẫu nhiên nhiều góc/độ cao và **né khuôn mặt/mắt nhân vật**.

## Luật 5 — Đồ Họa Hữu Cơ, Ánh Sáng & Nhất Quán Nhân Vật
- **Không vẽ hình khối ghép thô:** Vẽ chi tiết thật (tán Bezier + lá, sọt đan nan + đai ngang, ghe mui sọc, gậy vác vai + tay nải) — **cấm dùng chấm oval/sỏi màu thay cho sinh vật/đồ vật**.
- **Tỷ lệ tương phản, World-Scale Discipline & Sequential Reveal:** Vật so sánh lớn/nhỏ chênh rõ `~1.4x`, bật tuần tự khớp thoại, 2 nhân vật dùng pose khác nhau. **Kỷ luật tỷ lệ thế giới:** Cấm phóng to sinh vật nhỏ (côn trùng, sâu, tôm, mầm bệnh...) bay lơ lửng trực tiếp trong không gian thực ngang cỡ đầu nhân vật — nếu cần nhấn mạnh, bắt buộc đóng khung trong **Kính lúp, Bóng suy nghĩ hoặc Huy hiệu HUD riêng**.
- **Double-Clip cho vùng đèn pin:** Tia đèn gradient vàng ấm (`alpha <= 0.28`); chi tiết phát sáng (mắt đỏ) double-clip vừa trong vật thể vừa trong hình nón đèn → 0 chấm sáng ngoài vùng tối; ẩn đèn pin khi zoom sâu.
- **Nhân vật thương hiệu & Nhân vật phụ:**
  - **Ông & Bà là cặp nhân vật cố định toàn kênh** trong `src/assets/characters.js` (dáng bầu bĩnh mềm mại + góc mặt 3/4 nhẹ, không phụ kiện rườm rà: Ông sơ mi đi biển vàng nắng họa tiết lá nhiệt đới mảng lớn + quần đùi navy; Bà áo bà ba truyền thống trơn đỏ san hô tươi + quần dài ống mềm xám than) — luôn tái dùng `drawGrandfather` / `drawGrandmother`, không tự đổi trang phục rời rạc.
  - **Nhân vật phụ (hàng xóm, thương lái, cháu nhỏ, kỹ sư...):** Vẽ random diện mạo/trang phục theo chủ đề trong `projects/{N}/scenes/props_custom.js`, bắt buộc dùng chung quy chuẩn (có cổ nối liền thân–đầu, khớp vai bo tròn mượt không hở, `OUTLINE = "#2C221E"`, cel-shading + `drawContactShadow`).
  - Cột đèn cố định xuyên suốt; thanh mùng/đèn treo đặt đủ cao trên đầu nhân vật & cột tiền; thoại nói *"ngồi"* thì nhân vật phải ngồi thật.

## Luật 6 — Typography, HUD Nổi Khối & Safe Zone
- **Subtitle & Vùng an toàn đáy (`y: 910–1060`):** 3–4 từ/nhịp, viền đậm, đặt `y ~ 965` trên nền đất đáy ấm `#7D4A2B`, **không overlap và không nhảy ngược**. Ở mọi keyframe camera (kể cả khi zoom cao/pan dọc), giữ sạch dải đáy `y: 910–1060` (screen-space) — **cấm** để biển báo gỗ, hàng rào hay vật thể có chữ trôi xuống vùng này gây đè subtitle.
- **Top Kinetic Title:** Bật đúng từ khóa, tắt dứt khoát (`beat.end`) khi rời cảnh, không lặp đè lên biển báo cùng chữ ở dưới; đẩy `y` lên `122–158` khi tán cây cao.
- **HUD / Kính lúp / Sơ đồ / Bóng suy nghĩ:**
  - Mọi overlay kích thước lớn **bắt buộc** làm tối nhẹ nền sau bằng `applyMoodTint(ctx, "hud_dim", progress)` (`rgba(20,28,34,0.28)`), nhãn chữ bên trong phải **to, đậm, đọc rõ trên màn hình dọc điện thoại** (cấm chữ li ti), và sơ đồ chu trình phải **animate lần lượt từng mắt xích** (sáng/nảy `scale` + mũi tên chạy hướng) khớp từng vế thoại.
  - **Unified Group Exit:** Khi thoát màn hình, toàn bộ cụm HUD/kính lúp/sơ đồ gom trong **1 khối transform chung** thu nhẹ + fade `alpha -> 0` mượt trong `0.25s–0.35s` (cấm cắt bụp 1 frame hoặc rã rời từng phần). Bóng suy nghĩ dùng mây bồng bềnh `easeOutBack` có hình vẽ rõ ràng, đóng gọn trước khi chuyển ý.

## Luật 7 — Audio 100% Python Studio & Nhịp Punch
- **100% Python offline deterministic** qua `audio/build_audio.py` (FluidSynth + `GeneralUser_GS.sf2` + Physical Modeling DSP + Pedalboard). Cấm `raw white noise`, sóng `sine/sawtooth` trần cho nhạc hài, và cấm tải MP3 chưa kiểm chứng.
- **Khung ngọt `62–67 giây`:** Cắt gọn khoảng lặng thừa để tốc độ kể dứt khoát, tránh lê thê quá `70s`.
- **BGM thoáng ở Hook & tối thiểu `2–4` mốc `Tape-Stop` / `BGM Dropout` (`0.35s`):** 3–4s Hook chỉ Bass + Kick/Hat nhẹ + `ui_pop` ấm; gắn Tape-Stop/Dropout đúng câu chuyển ngoặt (*"Nhưng khoan..."*, *"Ai dè..."*, sự cố, gag hài) để phá nhịp đều.
- **Phân tầng SFX 3 cấp + Micro-Foley Close-up:** Nền Foley (`-13..-9.5 dB`, lọc `<= 3kHz`) · UI Pop/Nhấn ngắn (`-6.5..-4.0 dB`) · Hero Comedy (`-1.5..+1.2 dB`). Mọi cảnh Close-up (va chạm, nhảy xuống nước, thao tác nhỏ, biến đổi kích thước, bật icon) bắt buộc có micro-foley khớp đúng khung hình.
- **Voice & Mastering:** Voice `-14.0 LUFS` (cắt micro-gap riêng trong `VOICE_SPLICES` của từng tập), BGM under voice `-15..-17 dB`, Master Peak `<= -1.5 dBFS`.
