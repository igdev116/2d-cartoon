# BÁO CÁO VẤN ĐỀ & GIẢI PHÁP POLISH — TẬP "ĐÓNG CHÀ BẮT CÁ SÔNG"

Phần Audio/SFX (nhạc mộc, đóng cọc, `ding` 5 sao, `tape_stop`, `sad_trombone`, `ui_pop` vòng tròn) và cấu trúc kể chuyện hiện đã rất tốt — **giữ nguyên 100%**. Hãy đọc kỹ từng **Vấn đề** và sửa dứt điểm theo đúng **Giải pháp** dưới đây:

---

## PHẦN 1: CHI TIẾT CÁC VẤN ĐỀ HIỆN TẠI

1. **Toàn bộ Kinetic Title nằm sai vị trí (tụt xuống đáy đất `y ~ 960`):** Suốt 68 giây, mọi tiêu đề đều bị đặt ở vùng đất đáy khiến 45%–50% bầu trời phía trên trống trơn, còn chữ bị đè lên cành chà và chân lưới (`00:14`, `00:36`, `00:43`); một số beat (`00:08`, `00:38`, `01:03`) thoát bằng alpha fade mờ chậm.
2. **Cọc tre đâm xuyên qua thân chiếc ghe (`00:09–00:33`):** Khi cắm cọc (`00:09–00:12`), cọc tự rơi từ trời đâm xuyên qua thân thuyền trong khi Ông đứng chắp tay không thao tác; từ `00:18–00:33` ghe tiếp tục nằm đè lên các cọc tre xuyên qua đáy.
3. **Thiếu bóng râm dưới bè lục bình (`00:14–00:17`):** Thoại nhấn mạnh *"che nắng, giữ bóng mát dưới lòng sông"* nhưng vùng nước dưới bè lục bình vẫn sáng trưng y chang ngoài nắng.
4. **Đầu Ông Bà đè che chữ trên biển `KHÁCH SẠN CÁ` (`00:31–00:33`):** Biển 5 sao đặt quá thấp nên đỉnh đầu 2 nhân vật che mất chữ `SẠN`.
5. **Bỏ sót động tác dỡ chà & Cá nhảy đứng đơ như sticker (`00:43–00:46.5`):** Đống chà + lục bình biến mất bụp trong `0.5s` không thấy Ông Bà nhấc lên ghe; khi kéo lưới, 5–6 con cá nằm ngang bất động lơ lửng trên mặt nước, còn tép nhỏ vẫn bơi lọt bên dưới lưới.
6. **Cắt mũi ghe rìa phải, lặp pose & cua kẹp tay đứng bất động `3.5s` (`00:47–00:58.5`):**
   - `00:47–00:50`: Mũi ghe thò cụt lủn ở mép phải khung hình.
   - `00:51–00:54.5`: Lúc cá trốn sạch, Bà ban đầu giơ 2 tay `cheer` cười tươi (`00:51`), còn Ông đứng cứng 1 pose giơ tay miệng chữ O suốt `2.5s`.
   - `00:55–00:58.5`: Lưới kéo lên là 1 hình thang xám trơn không mắt lưới; con cua kẹp tay và ngôi sao `ÁI KẸP!` đứng bất động suốt `3.5s`, chữ `ÁI KẸP!` bị tràn khỏi viền ngôi sao.
7. **Thùng cá vẽ hình chữ nhật trơn & thả cá con rơi vào lòng ghe (`00:59.5–01:03.5`):** Giỏ/thùng trên tay Ông Bà chỉ là khối chữ nhật nâu phẳng lì; ở `01:02–01:03`, Bà đổ 2 con cá con rơi thẳng vào chiếc ghe đậu sát bờ thay vì rơi xuống nước sông; `01:03.5` camera pan cắt nửa người Ông bên trái.
8. **Nhãn vòng tròn `drawCycleDiagram` hơi nhỏ & sát nhau (`01:04–01:06`):** Hai hộp chữ phía dưới (`CHỪA CÁ CON GIỮ SÔNG` và `RONG TÉP NUÔI CÁ`) nằm sát rạt nhau, cỡ chữ hơi nhỏ trên màn hình điện thoại.

---

## PHẦN 2: GIẢI PHÁP SỬA TRIỆT ĐỂ

1. **Đưa 100% Kinetic Title lên TÂM KHOẢNG TRỜI THOÁNG (`y = 215–250`):**
   - Chỉnh `defaultY = 235` trong `drawKineticTitle` (chỉ nâng lên `y = 148–160` khi có biển 5 sao hoặc vòng tròn chu trình phía dưới), xóa hoàn toàn Title ở vùng đất đáy; đảm bảo mọi Title vào bằng `EASE_POP_IN` (`0.24s`) và thoát dứt khoát bằng `EASE_POP_OUT` (`0.16s`, `scale → 0`, cấm alpha fade chậm).
2. **Sửa vị trí đậu ghe & Diễn thật động tác cắm cọc – thả chà (`00:09–00:33`):**
   - Luôn giữ **ghe đậu tách gọn bên cạnh (trái hoặc phải) khu vực cọc tre**, tuyệt đối không bao giờ để cọc tre đâm xuyên qua thân/đáy thuyền (ở cảnh `00:18–00:33` đậu ghe sát rìa trái hoặc phải của chà, chỉ chồm tay thả cám/treo đèn sang vùng chà).
   - Tại `00:09–00:12`: Cho Ông dùng `custom_arms` + `drawBentArm` **cầm vồ/tay nhấn từng cây cọc tre xuống bùn** rồi **Bà và Ông vung tay quăng từng nhánh tre/bần rơi tỏm vào giữa khung cọc**.
3. **Thêm vùng bóng râm mát dưới bè lục bình (`00:14–00:17`):**
   - Ngay khi bè lục bình phủ kín mặt nước, vẽ **lớp bóng râm mềm gradient xanh sẫm (`rgba(15, 55, 75, 0.24)`) phủ thẳng từ đáy rễ lục bình xuống lòng chà**, kèm 2–3 tia nắng phía trên dừng lại ở mặt lá lục bình để minh họa trực quan *"che nắng, giữ bóng mát"*.
4. **Nâng cao biển `KHÁCH SẠN CÁ 5 SAO` (`00:31–00:33`):**
   - Đẩy tọa độ `y` của biển lên cao hơn đỉnh đầu Ông Bà tối thiểu `35px` (hoặc treo gọn ở khoảng trời trống phía trên cụm chà) để đọc rõ trọn vẹn 5 ngôi sao và chữ `KHÁCH SẠN CÁ` không bị đầu nhân vật che khuất.
5. **Diễn thật pha Dỡ Chà & Cá Nhảy Trắng Xóa (`00:43–00:46.5`):**
   - `00:43.0–00:44.0`: Animate **tay Ông Bà nhấc tuần tự 3–4 nhánh chà gác lên lòng ghe** (không xóa bụp toàn bộ trong 1 frame).
   - `00:44.2–00:46.5`: Khi lưới kéo sát mặt nước, **mọi con cá/tôm nằm gọn TRONG lòng lưới**, animate **từng con cá bật nhảy lên–xuống theo parabol lệch pha (`sin` + xoay thân `±35°`) kèm bọt nước trắng `drawWaterSplash` bắn tung tóe** liên tục (xóa hoàn toàn kiểu cá nằm ngang bất động như sticker).
6. **Sửa cảnh hở khe đáy & cua kẹp tay sống động (`00:47–00:58.5`):**
   - `00:47–00:50`: Chỉnh `cam.x` lùi sang trái `~25px` (hoặc dịch ghe ra khỏi khung hoàn toàn) để không bị thò mẩu mũi ghe cụt ở rìa phải.
   - `00:51–00:54.5`: Chuyển Bà từ `cheer` sang `wave_warn` / `worried` (`00:51`) rồi `facepalm` (`00:53`); cho Ông chuyển động nhún vai/lắc tay hoảng hốt (`panic`) theo nhịp cá lủi qua khe (không đứng cứng 1 frame suốt `2.5s`).
   - `00:55–00:58.5`: Vẽ **tấm lưới có mắt lưới đan chéo rủ mềm** trên tay Ông; animate **cánh tay Ông giật rung bần bật lên–xuống (`sin(t * 28)`) kéo theo con cua đang kẹp chặt ngón tay**, ngôi sao nổ `ÁI KẸP!` phồng to hơn để chữ lọt gọn bên trong và nảy rung nhẹ theo nhịp kẹp; thêm 1 tiếng `comic_boing_ua` ngắn ngay `00:55.2`.
7. **Vẽ lại sọt tre & thả cá con rơi đúng xuống DÒNG SÔNG (`00:59.5–01:03.5`):**
   - Thay khối chữ nhật nâu trơn bằng **chiếc sọt tre/thúng đan nan có miệng tròn, vành tre và vài con cá lấp ló bên trong**.
   - Cho **Bà đứng ở mũi ghe (hoặc dời chiếc ghe sang phải 1 đoạn khỏi mép bờ)** để khi Bà nghiêng sọt ở `01:02–01:03`, **2–3 con cá con nhảy cầu vồng rơi thẳng xuống mặt nước sông (`drawWaterSplash` nhỏ) rồi bơi vút ra khơi** — tuyệt đối không rơi vào lòng ghe!
8. **Chỉnh chữ vòng tròn `drawCycleDiagram` (`01:04–01:06`):**
   - Tăng nhẹ bán kính vòng tròn lên `~145px` và tăng `fontSize` nhãn lên `~15%` để 2 hộp chữ dưới (`CHỪA CÁ CON GIỮ SÔNG` và `RONG TÉP NUÔI CÁ`) tách thoáng nhau, sắc nét tuyệt đối trên điện thoại.