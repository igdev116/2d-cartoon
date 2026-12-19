# BÁO CÁO CHI TIẾT VẤN ĐỀ & GIẢI PHÁP NÂNG CẤP — TẬP "NƯỚC MẮM THÙNG GỖ" + CORE/SKILL

Màu sắc Sáng Tươi Hiện Đại, tạo hình thùng gỗ, nhạc nền mộc và câu nối Seamless Loop cuối video hiện tại đã đạt chuẩn — **giữ nguyên 100%**. Tuy nhiên bản dựng này vẫn tạo cảm giác "dở và diễn giả" do lỗi vật lý/tương tác tay ở nhiều phân đoạn đinh, bố cục quanh quẩn 1 góc nhìn, và mất hoàn toàn sơ đồ vòng tròn chu trình ở đầu Hồi 5.

Đọc kỹ toàn bộ **Phần 1 (Chi tiết tất cả các vấn đề)** trước khi triển khai **Phần 2 & Phần 3 (Giải pháp)**.

---

## PHẦN 1: CHI TIẾT CÁC VẤN ĐỀ HIỆN TẠI

### 1.1. Vấn đề gốc rễ từ Skill & Core (Gây mất vòng tròn chu trình `A → B → C`)
1. **Mất sạch sơ đồ vòng đời/chu trình ở đầu Hồi 5 (`00:52.0–00:55.6`):**
   - Trong suốt `3.5 giây` câu tóm tắt *"Muối giữ cá, nắng đánh thức men, thời gian chắt thành giọt mắm"*, khoảng trời trung tâm trống trơn, chỉ thấy Ông đi bộ lững thững qua lại khiến nhịp chốt bị hẫng và thiếu điểm nhấn thị giác đặc trưng của kênh.
   - **Nguyên nhân từ Skill:** Câu *"Cấm kết video bằng 3–4 thẻ chữ/pill bay giữa trời trống"* trong `references/anti_bugs.md` gây hiểu nhầm khiến AI xóa luôn cả sơ đồ vòng tròn mũi tên cong có icon (`A → B → C`).
   - **Nguyên nhân từ Core:** Thư viện `src/assets/infographics.js` hiện thiếu một hàm chuẩn `drawCycleDiagram` để tái sử dụng đồng bộ cho các tập có quy trình tuần hoàn.

### 1.2. Vấn đề về Bố cục, Hình ảnh & Lỗi dựng hình
2. **Quanh quẩn 1 góc nhìn (~80% thời lượng):** Phần lớn video nhìn đúng 1 góc cố định vào chiếc thùng gỗ, thiếu các nhịp zoom cận thực sự vào thao tác tay, dòng nước mắm chảy và chi tiết trong thùng nên nhịp thị giác bị đều.
3. **Thang gỗ đứng thẳng bất hợp lý (`00:00–00:59`):** Chiếc thang dựng thẳng góc `90°` lơ lửng giữa sân, khiến Ông Bà phải đứng thăng bằng ngay trên mép thanh trên cùng trông rất gượng gạo.
4. **Nét vẽ lỗi thừa trong kho muối (`00:00`, `00:15–00:17`):** Có 1 đường kẻ đen chéo cắt từ đỉnh đống muối sang góc phải kho `Ủ 1 NĂM` trông như lỗi stroke; đồng thời thiếu chi tiết trực quan minh họa cho vế *"rút hết vị chát đắng"*.
5. **Bọt chua vẽ như chùm bóng bay (`00:31.6–00:35.3`):** Lớp bọt chua tràn thùng bị vẽ thành **6 quả bóng tròn xanh–tím khổng lồ to hơn cả đầu Ông**, vừa giả vừa phá vỡ kỷ luật tỷ lệ thế giới (`World-Scale Discipline`).
6. **Top Title quá dài sát mép (`00:48.0–00:51.6`):** Chuỗi `ĐỢT ĐẦU: NƯỚC MẮM NHĨ NGON NHẤT!` dài 7 từ, khi bật nảy `EASE_POP_IN` bị tràn sát/chạm mép khung `720px`.
7. **Lỗi vật lý đôi đũa bay (`00:58.3–01:00.0`):** Ở cảnh mâm cơm cuối, ngay lúc Ông Bà giơ 2 tay lên trời thì **2 đôi đũa tự bay lơ lửng cắm thẳng đứng trên đĩa thức ăn**.

### 1.3. Vấn đề về Animation & Diễn xuất "giả" theo từng mốc giây
8. **`00:07.0–00:10.5` (*"Mở nút thùng gỗ, nước mắm thơm lừng, trong vắt"*):** Ông cúi người chạm vào nút gỗ nhưng **nút không rút ra, hoàn toàn không có dòng nước mắm màu cánh gián chảy vào hũ**, và không có làn hơi thơm bay lên.
9. **`00:24.6–00:28.3` (*"Gài vỉ tre, đè đá phơi nắng"*):** Diễn giả cực lộ — Ông chỉ cầm **1 viên đá nhỏ xíu** nhấp nhẹ vào mép ngoài thành thùng gỗ, trong khi trên miệng thùng từng **tảng đá khổng lồ to gấp 5 lần tự mọc bụp lên**; Bà đứng bên dưới nhìn bất động.
10. **`00:28.6–00:31.3` (*"Ông tiếc muối, rắc có tí xíu"*):** Tay Ông vươn ra rắc 3–4 chấm muối **rơi thẳng ra bên ngoài vách gỗ** chứ không rơi vào lòng thùng cá; Bà đứng dưới giơ 2 tay cứng đơ suốt 3 giây không có nhịp vẫy ngăn cản.
11. **`00:31.6–00:35.3` (*"3 hôm nổi bọt chua loét, Ông chạy tóe khói"* — Đoạn hài cao trào bị xịt):**
    - Bà bị **teleport** trong 1 frame từ bên phải thang (`00:31.3`) sang đứng tít bên trái thùng (`00:31.6`).
    - Đúng câu ***"Ông chạy tóe khói"*** nhưng **Ông không hề chạy** — chỉ nhích qua lại đúng 1 bước ngay cạnh thang và hoàn toàn không có đám khói bụi tung lên dưới chân.
12. **`00:43.6–00:47.3` (*"Kéo lù tưới ngược nhiều vòng"*):** Bà đứng trên thang **giơ thẳng 2 tay trống không chĩa vào thành thùng bất động suốt 4 giây** (không cầm gáo hay xô); dòng nước mắm tưới ngược chỉ được vẽ bằng **2 đường nét đứt vàng kiểu mũi tên sơ đồ**; ngoài ra Top Title ở `00:47.0` bị thoát bằng alpha fade mờ chậm thay vì `EASE_POP_OUT`.
13. **`00:48.0–00:51.6` (*"Đợt đầu: nước mắm nhĩ ngon nhất"*):** Chai `NHĨ` đã đầy sẵn từ trước (không diễn quá trình nước mắm chảy nhỏ giọt dâng dần trong chai); Ông Bà đứng đóng băng suốt 4 giây (Ông giữ nguyên miệng chữ O cứng đơ).
14. **`00:56.0–01:00.0` (*"Nắng cả năm cá vẫn ngon"*):** Hai ông bà bật pose **`cheer` giơ 2 tay chữ V đứng cứng suốt 1.5 giây cuối** (vi phạm trực tiếp luật cấm kết bằng pose `cheer` đứng im trong `anti_bugs.md`).

### 1.4. Vấn đề nhỏ về Audio (`projects/{N}-{slug}/audio/cue_sheet.py`)
15. **Thiếu micro-SFX khớp các hành động đinh mới:** Chưa có tiếng rút nút + dòng nước mắm chảy róc rách vào hũ/chai (`00:08`, `00:49`), tiếng chạy vút hài hước lúc Ông chạy tóe khói (`00:34`), tiếng đổ nước tưới lù (`00:45`), và chuỗi 3 tiếng `ui_pop` tăng dần cao độ khớp 3 mắt xích vòng tròn chu trình (`00:52–00:55`).

---

## PHẦN 2: GIẢI PHÁP NÂNG CẤP CORE & SKILL (KHÔI PHỤC VÒNG TRÒN CHU TRÌNH CHO MỌI TẬP)

### 2.1. Tạo hàm chuẩn `drawCycleDiagram` trong `src/assets/infographics.js`
Export thêm hàm dùng chung (tuân thủ bảng màu `palette.js`, `OUTLINE`, `EASE_POP_IN`, `EASE_POP_OUT`):
- `drawCycleDiagram(ctx, cx, cy, radius, { nodes = [], activeCount = 3, progress = 1, exitProgress = 0, time = 0, dimBackdrop = true })`
  - `nodes = [{ label, color, drawIconFn }]` (3–4 mắt xích xếp đều trên vòng tròn).
  - **Animate tuần tự theo từng vế thoại:** Từng mắt xích bật nảy bằng `EASE_POP_IN` (vòng tròn nền kem `CREAM_WHITE`, viền `OUTLINE`, **icon minh họa vẽ trực tiếp bên trong**, nhãn chữ đậm gọn dễ đọc phía dưới), theo sau là **cung mũi tên cong mượt có đầu mũi tên + chấm sáng chạy dọc vòng cung** nối sang mắt xích kế tiếp (cấm vẽ mũi tên thẳng hình vuông).
  - Khép kín vòng tròn bằng cung mũi tên cuối nối về Node 1, và thoát đồng bộ 1 khối bằng **`EASE_POP_OUT` (`scale → 0`, Unified Group Exit)**.

### 2.2. Cập nhật rõ ràng trong `.agents/skills/create-video/`
- **`references/anti_bugs.md` (Luật 3 — giữ dung lượng gọn `<= 8.5 KB`):** Làm rõ ranh giới — **cấm** dùng 3–4 thanh chữ/pill tĩnh xếp hàng thay cho cảnh sinh hoạt cuối; **khuyến khích** dùng **`drawCycleDiagram` (vòng tròn mũi tên cong có icon)** ngay ở nhịp tóm tắt quy trình/tuần hoàn đầu Hồi 5 (trước cảnh sinh hoạt ấm áp chốt hạ 3–4 giây cuối).
- **`references/core_api_summary.md` (Mục `2C`):** Bổ sung 1 dòng chữ ký rút gọn của `drawCycleDiagram`.

---

## PHẦN 3: GIẢI PHÁP SỬA TRIỆT ĐỂ TẬP "NƯỚC MẮM THÙNG GỖ"

### 1. Sửa giàn đứng bên thùng & kho muối (`00:00–00:59`)
- Thay chiếc thang đứng `90°` lơ lửng bằng **bục/giàn gỗ có bậc thang và sàn đứng phẳng chắc chắn áp sát thành thùng** để Ông Bà đứng thao tác vững vàng tự nhiên.
- **Xóa sạch đường kẻ đen chéo thừa** trong kho muối `Ủ 1 NĂM`; thêm vài hạt muối lấp lánh nhẹ và **1–2 giọt nước chát rỉ xuống rãnh thoát dưới đáy kho** ở `00:15–00:17` khớp câu *"rút hết vị chát đắng"*.

### 2. Sửa `00:07.0–00:10.5` (`TRONG VẮT MÀU CÁNH GIÁN!`)
- Zoom nhẹ **`1.35x`** vào vòi thùng gỗ & hũ sành.
- Animate tay Ông **rút hẳn nút gỗ ra khỏi lỗ vòi** → **dòng nước mắm trong màu hổ phách/cánh gián chảy đều từ vòi xuống hũ** kèm bọt nhỏ lấp lánh và 2–3 làn hơi thơm uốn lượn bay lên.

### 3. Sửa `00:24.6–00:28.3` (`GÀI VỈ TRE · ĐÈ ĐÁ PHƠI NẮNG!`)
- Cho **Ông dùng cả 2 tay (`custom_arms` + `drawBentArm`) ôm từng tảng đá kích thước thật (`drawDetailedRock`)** nhấc qua mép thùng rồi **đặt trực tiếp xuống mặt vỉ tre** (`EASE_IMPACT` + rung nhẹ + `wood_thud`) — các tảng đá chỉ xuất hiện đúng khung tay Ông đặt xuống.
- Cho **Bà đứng phía dưới chuyền/đưa đá lên** (hoặc vịn giữ giàn gỗ, `lookAt: "up"`, `expression: "happy"`) thay vì đứng im bất động.

### 4. Sửa `00:28.6–00:31.3` (`ÔNG TIẾC MUỐI: RẮC CÓ TÍ XÍU!`)
- Đưa bàn tay Ông **vươn sâu vào bên trên lòng miệng thùng**, nghiêng nắm tay rắc đúng vài hạt muối rơi thẳng **vào bên trong mặt cá** (biểu cảm Ông `smug` tinh nghịch).
- Cho **Bà đứng dưới dùng `pose: "wave_warn"` có biên độ vẫy tay liên nhịp + đầu lắc nhẹ (`expression: "exasperated"`, `lookAt: "up"`)** ngăn cản Ông.

### 5. Sửa `00:31.6–00:35.3` (`3 HÔM NỔI BỌT CHUA LOÉT!`)
- **Xóa teleport của Bà:** Giữ Bà đứng liên tục ở cùng 1 phía thùng gỗ, chuyển sang `pose: "hold_nose"` + `expression: "exasperated"`.
- **Vẽ lại bọt chua hữu cơ đúng tỷ lệ:** Xóa 6 quả bóng bay xanh–tím khổng lồ; thay bằng **lớp bọt nhỏ–vừa đùn trào nhiều tầng màu trắng ngà/vàng lục có bong bóng nổ lép bép + dải khói mùi `drawOrganicOdorWaves` + 3–4 con ruồi vo ve**.
- **Diễn thật *"Ông chạy tóe khói"* (`00:33.8–00:35.3`):** Ông chuyển sang `panic`, nghiêng người về trước **chạy nước rút cực nhanh (guồng chân nhanh + tọa độ `x` vọt thẳng ra khỏi mép phải khung hình bằng `easeInCubic`), để lại chuỗi đám mây khói bụi trắng cuộn tròn phía sau gót chân**.

### 6. Sửa `00:43.6–00:47.3` (`KÉO LÙ TƯỚI NGƯỢC NHIỀU VÒNG!`)
- Cho **Ông đứng dưới múc nước mắm từ hũ hứng** chuyền/kéo lên, còn **Bà đứng trên sàn gỗ tay cầm rõ chiếc gáo gỗ/ca sành nghiêng tay đổ dòng nước mắm cánh gián chảy thật từ miệng gáo rưới đều lên mặt thùng đá** (lặp 2 nhịp tay múc–đổ tự nhiên, có giọt bắn nhẹ). Có thể giữ thêm 1 mũi tên vòng cong mảnh tinh tế phụ trợ, nhưng bắt buộc thấy hành động cầm gáo đổ thật.
- Sửa Top Title `00:47.0` thoát đúng bằng **`EASE_POP_OUT` (`scale → 0`)**, cấm alpha fade chậm.

### 7. Sửa `00:48.0–00:51.6` (`ĐỢT ĐẦU: MẮM NHĨ NGON NHẤT!`)
- Rút gọn Top Title thành **`ĐỢT ĐẦU: MẮM NHĨ NGON NHẤT!`** để gọn đẹp trong khung `720px`, không sát mép khi overshoot.
- **Snap Zoom cận `1.48x`** vào vòi gỗ và chai thủy tinh `NHĨ`: animate **dòng nước mắm cánh gián chảy từ vòi vào miệng chai làm mực mắm bên trong chai dâng dần từ `10% → 90%`** kèm tia sáng lấp lánh.
- Cho Ông chuyển từ `amazed` sang gật gù hít hà mùi thơm (`happy`), Bà cười `smug` tự hào chỉ vào chai mắm (xóa cảnh đóng băng 4 giây).

### 8. Khôi phục Vòng Tròn Chu Trình ở `00:52.0–00:55.6` (`MUỐI · NẮNG · THỜI GIAN!`)
- Gọi **`drawCycleDiagram`** đặt nổi bật giữa khoảng trời thoáng (`cx = 360`, `cy = 435`, `radius = 135`), bật tuần tự 3 mắt xích tròn có icon riêng & cung mũi tên cong khớp từng vế thoại:
  1. `00:52.0` (*"Muối giữ cá"*): **Node 1** — Icon hạt muối + cá cơm (`MUỐI GIỮ CÁ`) → cung mũi tên cong chạy sang Node 2.
  2. `00:53.0` (*"nắng đánh thức men"*): **Node 2** — Icon mặt trời + men sáng (`NẮNG THỨC MEN`) → cung mũi tên cong chạy sang Node 3.
  3. `00:54.1` (*"thời gian chắt thành giọt mắm"*): **Node 3** — Icon đồng hồ/lịch + giọt mắm cánh gián (`12 THÁNG → MẮM NHĨ`) → khép kín vòng tròn sáng rực, sau đó thu gọn đồng bộ bằng `EASE_POP_OUT` tại `00:55.6`.

### 9. Sửa cảnh kết `00:56.0–01:00.0` (`NẮNG CẢ NĂM CÁ VẪN NGON!`)
- **Xóa hoàn toàn pose `cheer` giơ 2 tay chữ V đứng cứng** ở `00:58.3–01:00.0` và **xóa lỗi đôi đũa tự bay cắm đứng trên đĩa**.
- Giữ xuyên suốt **cảnh mâm cơm gia đình ấm áp**: Ông Bà cầm đũa gắp thức ăn chấm trực tiếp vào chén nước mắm cánh gián đặt giữa mâm, mỉm cười gật gù thưởng thức (nồi cơm bốc khói nhẹ), rồi Ông hạ đũa xuống bàn quay sang vẫy tay thân thiện ở 1 giây cuối.

### 10. Bổ sung Micro-SFX đồng bộ (`projects/{N}-{slug}/audio/cue_sheet.py`)
- Thêm `water_bloop_burst` / `tiny_water_droplet` + `minnaert_water_rush` nhẹ (`-10.5 dB`) cho cảnh rút nút chảy mắm (`00:08`), tưới lù (`00:45`), và rót đầy chai mắm nhĩ (`00:49`).
- Thêm `soft_whoosh` + `comic_boing_ua` ngay `00:33.8` khớp cú Ông chạy tóe khói vọt ra khỏi khung.
- Thêm chuỗi 3 `ui_pop` tăng dần `pitch_offset` (`0 → +2 → +4`, `-5.0 dB`) đúng 3 nhịp bật mắt xích `drawCycleDiagram` (`00:52.0`, `00:53.0`, `00:54.1`).

---

## PHẦN 4: NGHIỆM THU TRƯỚC KHI RENDER FULL
1. Chạy `.venv_audio/bin/python scripts/qa_lint.py --project projects/{N}-{slug}` xác nhận 0 `[ERROR]` và `references/anti_bugs.md <= 8.5 KB`.
2. Xuất 2 tấm Contact Sheet nén (`< 500 KB`) kiểm chứng các mốc then chốt:
   - `00:08.5` (rút nút + dòng mắm cánh gián chảy vào hũ), `00:16.0` (kho muối sạch nét thừa + giọt nước chát).
   - `00:26.0` (Ông 2 tay đặt tảng đá thật xuống vỉ), `00:30.0` (rắc muối vào sâu trong lòng thùng).
   - `00:33.5` & `00:34.6` (bọt chua hữu cơ + **Ông chạy nước rút vọt khỏi khung để lại khói bụi**, Bà không teleport).
   - `00:45.5` (Bà cầm gáo gỗ nghiêng đổ dòng nước mắm tưới lên mặt thùng thật).
   - `00:49.5` (Snap Zoom rót mắm nhĩ dâng dần trong chai + Title gọn không chạm mép).
   - `00:54.5` (**Vòng tròn `drawCycleDiagram` 3 mắt xích có icon & cung mũi tên cong** sáng rõ trên trời) và `00:59.0` (cảnh chấm mắm mâm cơm ấm áp, hết đũa bay & hết `cheer` đứng cứng).