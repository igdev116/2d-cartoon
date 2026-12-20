# BÁO CÁO VẤN ĐỀ & GIẢI PHÁP POLISH — TẬP "NGÂM TRE BÙN BỀN TRĂM NĂM"

Bản dựng (`61.3s`) đã rất tốt ở nhịp kể chuyện, Seamless Loop `01:00 → 00:00`, Bottom Kinetic Hook sạch đồng bộ lời thoại, 2 cảnh Macro Cutaway (vi khuẩn ăn tinh bột & mối cắn gãy răng), vòng tròn `drawCycleDiagram` và nền Audio/SFX — **giữ nguyên toàn bộ phần tốt này**.

Đọc kỹ **Phần 1 (Vấn đề)** và xử lý dứt điểm theo **Phần 2 (Giải pháp)** để nâng tập này lên chuẩn xuất bản:

---

## PHẦN 1: CHI TIẾT CÁC VẤN ĐỀ TỒN ĐỌNG

1. **Lỗi "đá tự mọc" & Ông ôm đá oval đứng đóng băng (`00:02–00:04` & `00:09.7–00:13.7`):**
   - Ở `00:03–00:04`, 2 viên đá tự mọc sẵn trên bó tre khi Ông mới dùng sào ấn xuống.
   - Ở `00:10–00:13.7`, Ông ôm 1 cục đá hình oval xám trơn đứng đóng băng suốt `4 giây` không hề ném, trong khi 3 tảng đá `drawDetailedRock` lần lượt tự mọc bụp lên trên bó tre kèm 2 cụm sóng trắng hơi cứng.
2. **Bà đặt tay cứng lên vai Ông khi chặt tre (`00:05.0–00:07.3`):** Tay Bà duỗi đặt cứng lên vai Ông suốt `2s`; điểm dao chặt hơi lệch trước khi thân tre bên cạnh ngã đổ.
3. **Thanh tiến độ Macro dừng ở `1%` (`00:21`):** Nhãn dưới đã báo `✓ SẠCH ĐƯỜNG • THỚ TRE CỨNG ĐANH!` nhưng thanh phần trăm phía trên vẫn dừng ở `1%`.
4. **Đứng đóng băng 4 giây ở cảnh ủ 4 tháng (`00:22–00:25`):** Ông chỉ tay và Bà chắp tay đứng bất động 100% suốt `4 giây`, bầu trời đứng im không có cảm giác tua nhanh nhiều tháng.
5. **Cảnh rửa & phơi râm (`00:26–00:31.3`) diễn cứng & đổ nước lệch:** Ông giữ ca gỗ nghiêng bất động `3s` đổ nước ra ngoài mép trái thanh tre; Bà duỗi tay chạm thanh tre đứng tượng `2.5s`; tới `00:29–00:31` Ông vẫn cầm ca trống đứng `amazed` đóng băng.
6. **2 con mối bay giật lùi ngược chiều (`00:34.3–00:35.3`):** Khi giương cờ trắng bỏ chạy sang mép trái, 2 con mối bên trái vẫn hướng đầu sang phải nên bị bay lùi.
7. **Lỗi gác tre tươi, Bà đóng băng `panic` 8 giây & mọt quá bé (`00:41.0–00:50.6`):**
   - `00:41–00:43`: Cây tre tươi nằm ngang đâm qua ngực Ông rồi tự trồi thẳng đứng lên mái chòi.
   - `00:41–00:49`: Bà đứng giữ nguyên 1 pose giơ 2 tay kêu la suốt **`8 giây liên tiếp`**.
   - `00:46–00:49`: Đứng góc xa nên đàn mọt gặm xà tre bé như chấm bụi, khó thấy trên điện thoại; không có cú Snap Close-up.
   - `00:49.6–00:50.3`: Khi sập mái, tấm mái vàng biến mất hoàn toàn không thấy mảnh sập, và 1 con gà chạy chui kẹt vào giữa 2 chân Ông.
8. **Cảnh cả xóm cười (`00:51.0–00:55.8`) đóng băng 4.8s & camera drift chậm:** Camera zoom trôi chậm liên tục `4.5s` (lệch `Hold → Snap`); cả 4 người đứng gần như bất động suốt `4.8s`, 2 hàng xóm chỉ tay chứ không ôm bụng cười ngặt nghẽo.
9. **Thiếu pha Snap Close-up (`1.45x–1.55x`) ở Main Outdoor World:** Toàn bộ cảnh ngoài trời đang giữ gần 1 cỡ cảnh Wide/Medium ngang nhau.

---

## PHẦN 2: GIẢI PHÁP POLISH DỨT ĐIỂM

1. **Sửa `00:02–00:04` & `00:09.7–00:13.7` (Ném đá thật, xóa "đá tự mọc"):**
   - Ở `00:02–00:04`: Chỉ để Ông dùng sào ấn bó tre chìm nhẹ xuống đáy ao bùn, **ẩn sạch đá** ở cảnh mở đầu này (chờ tới `00:11` mới thả đá).
   - Ở `00:09.7–00:13.7`: Thay cục đá oval trên tay Ông bằng **`drawDetailedRock`**; animate **3 nhịp Ông nhấc → vung tay ném parabol từng tảng đá rơi tỏm xuống bó tre (`drawWaterSplash` tự nhiên thay 2 mảng trắng kiểu gối)** đúng lúc từng viên đá xuất hiện trên bó tre (`visibleCount: 1 → 2 → 3`) làm bó tre chìm hẳn xuống đáy bùn, sau đó Ông buông tay phủi bụi/gật gù `happy`.
2. **Sửa `00:05–00:09` (Chặt tre già cuối đông):**
   - Cho **Bà đứng lùi nhẹ nửa bước cầm sẵn sợi dây lạt/giữ bó tre (`pose: "hold_tool"` / `"happy"`, `lookAt: "right"`)** thay vì đặt tay cứng lên vai Ông; chỉnh tọa độ điểm vung dao chạm khít đúng gốc cây tre sắp đổ (kèm `Snap Zoom 1.38x` vào thân tre bị chặt & mùn tre bắn ra).
3. **Sửa `00:21` (Macro thớ tre):** Ép giá trị hiển thị về đúng **`0%`** khi bật nhãn xanh `✓ SẠCH ĐƯỜNG • THỚ TRE CỨNG ĐANH!`.
4. **Làm sống cảnh ủ 4 tháng (`00:22–00:25`):**
   - Thêm hiệu ứng **tua nhanh thời gian nhẹ** (mây trôi nhanh hơn, mặt trời hơi dịch nhẹ hoặc thêm gợn vòng sáng mỗi nhịp nhảy `THÁNG 1 → 4`).
   - Đổi nhịp micro-beat của Ông Bà: Bà gật đầu/chống nạnh mỉm cười nhìn ao (`lookAt: "left"`), Ông gật gù hạ tay xuống rồi chống hông quan sát bọt khí (xóa đóng băng `4s`). Thêm `water_bloop_burst` rõ hơn ở Audio.
5. **Sửa `00:26–00:31.3` (Rửa sạch & Phơi râm vàng óng):**
   - `00:26–00:28.2`: Ông nghiêng tay **nhấp tưới 2–3 nhịp dọc vào thân bó tre** (dòng nước dội trúng thanh tre + bọt nước văng xuống dưới); Bà dùng **khăn lau/vuốt qua lại dọc thanh tre** (`custom_arms` + `drawBentArm`, hết đứng duỗi tay cứng).
   - `00:28.5–00:31.3`: Ông đặt ca xuống, **chuyển sang gõ thử vào thanh tre vàng óng / giơ ngón cái `amazed`**, Bà gật gù cười `smug` khi ánh kim lấp lánh bật lên.
6. **Sửa `00:34.3–00:35.3` (Mối quay đầu bỏ chạy):**
   - Lật ngang (`scale(-1, 1)`) **2 con mối bên trái quay đầu sang trái** ngay khi giương cờ trắng để cả 3 con đều lao thẳng đầu ra 2 mép màn hình (thêm `soft_whoosh` + `comic_boing_ua` rõ hơn ở Audio).
7. **Sửa `00:37–00:40` (Kèo cột bền hàng chục năm):**
   - Bổ sung nhanh 1 khung cận/nhấn sáng **phần kèo cột tre vàng dưới mái nhà** (`Snap Zoom 1.38x` ở `00:37.5–00:40`) để thấy rõ kèo cột tre vững chắc; Ông Bà gật gù trò chuyện (không đứng tượng `3.5s`).
8. **Làm lại cao trào Tre Tươi – Mọt Gặm – Sập Chòi (`00:41.0–00:50.6`):**
   - `00:41–00:43.2`: Đặt cây tre tươi **vác trên vai Ông** (sau cổ/vai, không đâm xuyên mặt), rồi dùng `custom_arms` **nâng 2 tay đẩy thanh tre lên gác thẳng lên xà mái chòi gà**.
   - **Phân tầng phản ứng của Bà (xóa lỗi giơ tay `panic` suốt 8 giây):** `00:41–00:43` Bà `wave_warn` ngăn Ông → `00:44–00:46` Bà `hands_on_hips + exasperated` lắc đầu ngao ngán → `00:47–00:48.5` Bà giật mình chỉ lên xà tre (`worried`) → `00:49.5` Bà `facepalm` bó tay!
   - **`00:46.5–00:49.0`: THÊM SNAP CLOSE-UP (`1.55x`, `0.48s` `EASE_CAM_SNAP`) thẳng vào xà tre tươi dưới mái chòi** để thấy rõ đàn mọt nâu to rõ đang đục khoét tạo **lỗ đen rỗng ruột + mùn cưa vàng rơi lả tả xuống đầu 2 con gà** đang ngơ ngác ngước lên!
   - `00:49.3–00:50.6`: Lùi nhanh về Medium khi mái đổ sập — giữ lại **tấm mái vàng nằm nghiêng vỡ lệch đè trên đống tre gãy** (không biến mất đột ngột) và cho 2 con gà chạy thoát dứt khoát sang 2 bên ngoài chân Ông (không chui kẹt vào giữa 2 chân).
9. **Sửa `00:51.0–00:55.8` (Ông ngồi tiếc & Cả xóm ôm bụng cười ngặt nghẽo):**
   - Thay cú zoom trôi chậm `4.5s` bằng **`Hold → Smooth Snap (0.55s)`** vào khung trung/cận (`1.38x–1.45x`).
   - Animate **Ông ngồi thụp rung vai thở dài**, tay vò đầu/nhặt 1 khúc tre gãy lên nhìn tiếc hùi hụi (`sad`).
   - Animate **Bà và 2 người hàng xóm thật sự ôm bụng cười rung vai (`cover_laugh` / 1 tay ôm bụng + 1 tay chỉ, thân nhún cười liên nhịp `sin(t * 14)`, mắt cong `^ ^` từ `00:52.5` tới `00:55.8`)**, hết cảnh đứng tượng `4.8s`.

---

## PHẦN 3: NGHIỆM THU NHANH
Xuất 1 Contact Sheet 8 mốc (`< 500 KB`) xác nhận trước khi render full: `00:03.2` (không có đá mọc sớm), `00:11.8` (Ông vung tay ném từng tảng đá `drawDetailedRock` rơi tạo splash), `00:21.0` (thanh tinh bột về đúng `0%`), `00:27.5` (Ông tưới trúng tre + Bà lau tre), `00:34.6` (2 con mối bên trái quay đúng đầu bay sang trái), `00:47.8` (**Snap Close-up `1.55x` mọt gặm rỗng xà tre + mùn cưa rơi**, Bà đổi pose không đóng băng), `00:50.2` (mái sập còn tấm mái nghiêng + gà chạy thoáng không kẹt chân), `00:54.0` (2 hàng xóm + Bà ôm bụng cười nhún vai rõ rệt).