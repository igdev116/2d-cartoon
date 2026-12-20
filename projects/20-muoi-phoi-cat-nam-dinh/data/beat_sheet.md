# Action Beat Sheet — Tập 20: Nghề Làm Muối Phơi Cát Nam Định (`58.44s`, `1753 frames`)

## Multi-Stage Map + Mandatory Script Cast Manifest + Scientific Simulation & Visual Gag Plan
- **Main Outdoor Coastal Salt Field (3-Zone, `GROUND_Y = 860`, chống trống nửa trên bầu trời bằng rặng phi lao cao, hải đăng ven biển & kho muối mái ngói):**
  - **Zone A — Bãi Phơi Cát Đen (`x: 160..620`, `SAND_YARD_CX = 400`):** Bãi cát đen rộng, mương dẫn nước biển & gàu tát nước, cào gỗ rải cát.
  - **Zone B — Chạt Lọc Lót Cói (`x: 740..1100`, `CHAT_CX = 920`):** Khung chạt lọc xây gạch lót chiếu cói sạch + máng tre hứng nước chạt siêu mặn vào bể dưới.
  - **Zone C — Ô Phơi Muối Trắng & Chòi Trà (`x: 1180..1620`, `PAN_CX = 1365`, `TEA_HUT_X = 1565`):** Ô phơi xi măng kết tinh núi muối trắng tinh, bãi bạt che của hàng xóm & chòi lá uống trà.
- **3 High-Impact Dedicated Cutaway Stages (`scenes/cutaway_stages.js`, screen-space `720×1280`):**
  1. **Stage 2 (`8.20–15.30s`) — Macro Cát Đen Hút Nắng & Kết Áo Muối:** Hạt cát đen tỏa sóng nhiệt `40°C` làm giọt nước biển nhân hóa bay vút lên trời `×2 SPEED`, đồng hồ quay `8h → 11h → 14h` tinh thể muối trắng kết bám kín từng hạt cát.
  2. **Stage 3 (`18.55–25.95s`) — Macro Mặt Cắt Chạt Lọc Lót Cói:** Nước biển rưới xuống cuốn muối thành dòng nước chạt trong vắt nhỏ giọt phía dưới, còn hạt cát đen & rác bùn bật nảy bị chặn sạch phía trên chiếu cói!
  3. **Stage 4 (`26.00–32.25s`) — Macro Đo Độ Mặn Bằng Trứng Gà (`Mini-Burst #1: 28.4s/29.0s`):** Bà thả quả trứng gà tươi tõm xuống chậu nước chạt → trứng nảy vọt lên **nổi lềnh bềnh như phao (`ĐẠT CHUẨN!`)** đối lập máy đo điện tử bị gạch bỏ!
- **Mandatory Script Cast:** Ông, Bà + **2 bác hàng xóm diêm dân đội nón lá** vội chạy kéo tấm bạt xanh che muối ở `49.0–53.5s`.
- **Strict State Continuity & Act-5 Plan:**
  - Mưa rào `44.9–48.8s` (**Mini-Burst #2 `45.8s/46.4s`**): `drawRain(clipY = GROUND_Y)` + `drawStormFlash` làm núi muối trắng **tan thật từ `100% → 0%` thành vũng nước mặn phẳng lỳ**, sang `49.0s` mưa tắt sạch, hửng nắng, ông ngồi tiếc bên vũng nước (không còn núi muối!).
  - Act-5 `drawCycleDiagram` (`53.55–56.45s`, `r = 148`, `labelFontSize = 21`) → Seamless Loop (`56.5–58.44s`) trời hửng nắng về đúng bãi phơi cát nối mượt `00:00`.
  - Bottom Kinetic Hook giữ gọn ở `SAFE_ZONE.bottomHookY = 1070`, đồng bộ chính xác `getWordTime`.
