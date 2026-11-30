# Phương án chuyển App QLDA sang quản lý nhiều dự án

Lập ngày 30/11/2026, áp dụng từ app 1.9.0. Tài liệu chỉ nói về khung app, không chứa số liệu dự án.

## 1. Phạm vi (đã chốt 30/11/2026)

- App **chỉ quản lý các dự án có thư mục** trong thư mục Tập đoàn trên Drive (`0. DỰ ÁN TRIMICO GROUP`). Hiện có 2 dự án: `(1. VGIP) KCN Văn Giang` và `(2. TT) KCN Tiến Thắng`.
- **Không nhập** danh sách dự án từ website hay nguồn khác. Khi có thư mục dự án mới, app quét thấy và đưa vào sau, khi người dùng đồng ý.
- **Mọi dự án dùng chung một cây thư mục mẫu** (mục 3), gồm cả chỗ để ảnh và thông tin dự án đưa lên app.
- Thông số dự án (TMĐT, vốn chủ sở hữu, vốn vay, diện tích…) **thay đổi theo thời điểm**. Vì vậy chúng được lưu thành **các dòng có ngày và căn cứ**, không ghi đè một giá trị duy nhất (mục 4).

## 2. Nhận diện dự án bằng cách quét thư mục

- App kết nối thư mục `0. DỰ ÁN TRIMICO GROUP` và đọc các thư mục con **ngay cấp đầu** có tên dạng `(<số thứ tự>. <MÃ>) <Tên dự án>`. Ví dụ `(2. TT) KCN Tiến Thắng` cho ra thứ tự 2, mã `TT`, tên `KCN Tiến Thắng`.
- Thư mục có tên không theo dạng này thì bỏ qua (thư mục chung, tài liệu tham khảo…).
- Mỗi lần kết nối, app so danh sách quét được với **Sổ dự án**:
  - **Thư mục mới:** hiện ở mục "Thư mục dự án mới" kèm nút **Đưa vào app**. Bấm thì app hỏi loại hình, tạo các thư mục còn thiếu theo cây mẫu (**chỉ tạo mới, không đổi tên hay di chuyển gì**), tạo `00. APP QLDA\du-lieu.json` khung rồi ghi vào Sổ.
  - **Thư mục bị đổi tên:** khớp lại theo `driveId`, cập nhật tên trong Sổ, không tạo dự án mới.
  - **Thư mục không còn:** đánh dấu "Không tìm thấy thư mục", giữ nguyên dữ liệu, không tự xoá.
- **Sổ dự án** (`so-du-an.json`) để trong thư mục `0. DỰ ÁN TRIMICO GROUP\00. APP QLDA - CHUNG\`. Sổ chỉ chứa mã, tên, `driveId`, loại hình và **tóm tắt** của từng dự án (tình trạng, % tiến độ, mốc tiếp theo, số cảnh báo, ngày cập nhật). Nhờ vậy màn Danh mục dự án chỉ cần đọc một file.

## 3. Cây thư mục mẫu cho mọi dự án

Lấy cây của KCN Văn Giang (đã sắp xếp ngày 23/11/2026) làm gốc. Đánh dấu **(bắt buộc)** cho các thư mục app cần đọc đúng tên; các thư mục còn lại là gợi ý.

```
(N. MÃ) Tên dự án
├─ 00. APP QLDA                         (bắt buộc – app tự tạo; người dùng không cần mở)
├─ 00. Thông tin dự án                  (bắt buộc – MỚI: nơi đưa thông tin và ảnh lên app)
│   ├─ thong-tin-du-an.xlsx             (bảng thông số theo thời điểm – mục 4)
│   ├─ 01. Ảnh đại diện                 (1 ảnh dùng làm ảnh thẻ dự án; nhiều ảnh thì lấy ảnh mới nhất)
│   ├─ 02. Ảnh tiến độ\YYYY.MM.DD - mô tả\   (ảnh hiện trường, flycam theo đợt)
│   └─ 03. Phối cảnh - mặt bằng         (phối cảnh, mặt bằng tổng thể, sơ đồ vị trí)
├─ 00. Chờ phân loại
├─ 01. Thành lập công ty dự án
├─ 02. Hồ sơ thực hiện dự án
│   ├─ 01. Quy hoạch
│   ├─ 02. Tiến độ triển khai\YYYY.MM.DD\       (bắt buộc – nhập file tiến độ)
│   ├─ 03. Hồ sơ đề xuất ctđt
│   ├─ 04. Sau Chủ trương đầu tư
│   │   ├─ 03. Hồ sơ ĐTM-GPMT · 04. Hồ sơ pccc · 05. Thoả thuận hướng tuyến
│   │   ├─ 06. Hso BCNCKT · 10. Giao đất · 11. Thông báo khởi công · 12. Thiết kế BVTC
│   ├─ 05. Kiểm toán
│   ├─ 06. Báo cáo                              (bắt buộc; GPMB tuần: 06. Báo cáo GPMB)
│   ├─ 07. Điều chỉnh CTĐT
│   ├─ 09. GPMB\00. Quy trình - chung · 01. Đợt 1 …   (bắt buộc nếu bật phân hệ GPMB)
│   └─ 10. Vận hành KCN
├─ 03. Các văn bản                              (bắt buộc – app dùng để nhận đúng thư mục dự án)
│   ├─ 00. CV nội bộ TRIMICO · 01. CV đi · 02. CV đến
│   ├─ 03. Tờ trình (bắt buộc) · 04. Tờ trình đến nội bộ · 05. Văn bản ký các bên
├─ 04. Hồ sơ FS dự án
├─ 05. Hợp đồng
├─ 06. Nhà thầu
├─ 07. Brochure
├─ 08. Chương trình sự kiện
├─ 09. Dự án tmdv
├─ 10. Xúc tiến
├─ 11. Spec
├─ 12. Lễ khởi công
├─ 13. NH
└─ 14. Bản đồ - Quy hoạch vùng (tham khảo)
```

Quy tắc giữ như hiện nay: bản cũ vào `99. Bản cũ` ngay tại chỗ; bản trùng vào `98. Chờ xoá…`; tên file `YYYY.MM.DD. Số hiệu. Trích yếu (verN)`.

**Chênh lệch hiện có ở KCN Tiến Thắng, chỉnh khi áp cây mẫu:** `04. Sau CTĐT\03. Hồ sơ DTM` đổi thành `03. Hồ sơ ĐTM-GPMT`. Thiếu `00. Thông tin dự án`, `00. Chờ phân loại`, `05. Hợp đồng`, `08`, `09`, `11`, `13`; app chỉ **tạo thêm** các thư mục này. Đổi tên thư mục chỉ làm khi người dùng đồng ý, có nhật ký và script hoàn tác như đợt sắp xếp 23/11.

**Ảnh:** app **chỉ đọc** ảnh trong `00. Thông tin dự án`. Ảnh trong `07. Brochure`, `12. Lễ khởi công` hay flycam trong hồ sơ BCNCKT không bị quét. Muốn đưa lên app thì chép ảnh đã chọn vào đúng thư mục, nhờ vậy app không hiện nhầm ảnh nháp hay ảnh nội bộ. App tự tạo bản nhỏ (cạnh dài khoảng 480 px) lưu trong `00. APP QLDA\anh-nho\`. Thiếu ảnh thì hiện biểu tượng của loại hình.

## 4. Thông tin dự án theo thời điểm

File `00. Thông tin dự án\thong-tin-du-an.xlsx` do người dùng tự nhập bằng Excel. App đọc file này qua SheetJS, thư viện đã có sẵn.

**Sheet "Thông số":** mỗi lần một chỉ tiêu thay đổi thì **thêm một dòng mới**, không sửa dòng cũ.

| Ngày | Chỉ tiêu | Giá trị | Đơn vị | Loại số liệu | Căn cứ | Ghi chú |
|---|---|---|---|---|---|---|
| 01/01/2026 | Tổng mức đầu tư | 0 | tỷ đồng | Pháp lý | QĐ số …/QĐ-UBND | GĐ1 |
| 01/06/2026 | Tổng mức đầu tư | 0 | tỷ đồng | Nội bộ | Báo cáo FS nội bộ | |
| 01/01/2026 | Vốn chủ sở hữu | 0 | tỷ đồng | Pháp lý | QĐ số … | |

- **Loại số liệu:** `Pháp lý` (có QĐ hoặc văn bản cơ quan nhà nước), `Nội bộ` (FS, nghị quyết, tờ trình), `Dự kiến`.
- **Giá trị đang dùng** là dòng mới nhất đến hôm nay. Nếu dòng `Pháp lý` mới nhất khác dòng `Nội bộ` mới nhất, app hiện **cả hai** và báo lệch. Theo quy tắc QĐ là số liệu gốc, số chính thức là số `Pháp lý`.
- **Căn cứ:** app tách số hiệu và gắn với văn bản trong Sổ văn bản nếu có, để bấm vào là mở file.
- App hiện **lịch sử thay đổi** của từng chỉ tiêu (bảng và đường thời gian), ví dụ TMĐT qua các lần điều chỉnh CTĐT.

**Sheet "Danh mục chỉ tiêu":** danh sách chỉ tiêu chuẩn để chọn từ ô thả xuống, giúp các dự án dùng cùng tên.

| Nhóm | Chỉ tiêu |
|---|---|
| Chung | Tên dự án · Tên thương mại · Chủ đầu tư · Nhà đầu tư, liên danh (tỷ lệ) · Loại hình · Địa điểm · Tình trạng |
| Quy mô | Diện tích · Diện tích theo giai đoạn · Đất công nghiệp cho thuê · Mật độ xây dựng |
| Vốn | Tổng mức đầu tư · TMĐT theo giai đoạn · Vốn chủ sở hữu · Tỷ lệ vốn chủ · Vốn vay · Đã giải ngân |
| Tiến độ | Thời hạn hoạt động · Tiến độ góp vốn · Hoàn thành hạ tầng · Đưa vào hoạt động |
| Kinh doanh | Giá thuê · Tỷ lệ lấp đầy · Doanh thu dự kiến |

Danh mục có thể thêm chỉ tiêu; chỉ tiêu ngoài danh mục vẫn đọc được nhưng bị đánh dấu "chưa chuẩn".

**Vì sao dùng Excel trong thư mục dự án thay vì nhập trong app:** người không dùng app vẫn cập nhật được; mỗi lần sửa có lịch sử phiên bản của Drive; số liệu nằm cạnh hồ sơ căn cứ; repo công khai không bao giờ chứa số liệu. Giai đoạn sau có thể thêm nút "Thêm dòng" trong app để ghi thẳng vào file.

## 5. Mô hình phân loại (danh mục dùng chung trong repo)

Danh mục là cấu hình của app, nằm trong file mới `danh-muc.js`, không có số liệu.

| Tầng | Giá trị |
|---|---|
| **Nhóm** | Nhà ở · Công nghiệp · TM-DV · Tiện ích xã hội · Năng lượng · Hạ tầng hỗ trợ · Nông nghiệp · Khác |
| **Loại hình** | Khu CN, Cụm CN, Khu đô thị, NOXH, Nhà ở TM, Văn phòng, Khách sạn, Trung tâm TM, Khu du lịch, Sân golf, Bệnh viện, Trường học, Điện mặt trời, Điện gió, HTGT, Hạ tầng logistics, Nông nghiệp, Khác |
| **Dạng** | `khu` · `caotang` · `tuyen` (quyết định thông số kỹ thuật và hình minh họa) |
| **Bộ mốc** | `khu`, `nangluong`, `tuyen`, mỗi bộ có GĐ1 (pháp lý, chuẩn bị) và GĐ2 (thi công, kinh doanh) |
| **Phân hệ** | Tab bật theo loại hình: GPMB, thuê đất (dạng khu); PPA (năng lượng); kinh doanh (BĐS) |

Mỗi mốc gắn **mã bước chuẩn** của thư viện công việc. Ngày của mốc tự lấy từ việc tiến độ có `idcv` tương ứng, không nhập hai lần.

## 6. Dữ liệu và lưu trữ

| Lớp | Nơi lưu |
|---|---|
| Danh mục phân loại | Repo: `danh-muc.js` |
| Sổ dự án, thư viện bước chuẩn, VBPL | Drive: `0. DỰ ÁN TRIMICO GROUP\00. APP QLDA - CHUNG\` |
| Thông số và ảnh (người dùng nhập) | Drive: `<dự án>\00. Thông tin dự án\` |
| Dữ liệu làm việc của app | Drive: `<dự án>\00. APP QLDA\du-lieu.json` (như hiện nay) |

`D.duAn` thêm các trường `ma, loai, dang, boMoc, phanHe[]` (cấu hình, lưu trong `du-lieu.json`), và `thongSo` (**bản đọc** từ xlsx kèm thời điểm đọc, để xem khi chưa kết nối). `chuanHoa()` tự bổ sung mặc định cho KCN Văn Giang: mã `VGIP`, Khu CN, dạng khu, bộ mốc khu.

## 7. Thay đổi theo file

| File | Việc |
|---|---|
| `danh-muc.js` (mới) | Bảng phân loại, bộ mốc, biểu tượng, danh mục chỉ tiêu chuẩn, cây thư mục mẫu (để tạo thư mục còn thiếu) |
| `du-an.js` (mới) | Quét thư mục Tập đoàn, Sổ dự án, "Thư mục dự án mới", bộ chọn dự án, màn Danh mục dự án, Thông tin dự án (đọc xlsx, lịch sử chỉ tiêu, báo lệch Pháp lý và Nội bộ), ảnh |
| `app.js` | Khoá lưu trữ theo mã dự án; `chuanHoa()` mặc định `duAn`; bỏ chữ cố định về tên và thư mục dự án; ghi ngay phần chờ trước khi chuyển dự án; kiểm tra mã dự án trước khi ghi; lọc tab theo phân hệ |
| `drive.js` | Kết nối thư mục Tập đoàn thay cho thư mục một dự án; token Changes API theo từng dự án |
| `hoso-moi.js` | Bỏ qua `00. Thông tin dự án` khi gợi ý hồ sơ mới; báo khi `thong-tin-du-an.xlsx` hoặc ảnh đổi để đọc lại |
| `vong-doi.js`, `kiem-tra-luat.js` | Đọc thư viện và VBPL từ `00. APP QLDA - CHUNG`; dự án có bản riêng thì dùng bản riêng |
| `app.js` `MAU`, `gd2.js` | Bỏ `mauThamKhao` chứa tên file cụ thể khỏi repo; chuyển vào `D.caiDat`. **Làm sớm:** `gd2.js` đang có tên file kèm số hợp đồng trên repo công khai |
| `index.html`, `sw.js`, `style.css` | Nạp file mới, nút Danh mục dự án, kiểu thẻ, tăng phiên bản |
| `claude/cap-nhat-qlda.md` | Lệnh `/cap-nhat-qlda` nhận mã dự án; có thể lập gói "thêm dòng thông số" khi đọc được QĐ điều chỉnh CTĐT mới |

## 8. Phân kỳ

**GĐ A, app 1.10.0: cây mẫu và thông tin dự án (vẫn một dự án)**
> **Đã làm 30/11/2026** (chưa đẩy lên GitHub): thư mục và file thông số Văn Giang; danh-muc.js, du-an.js, tab Dự án, bộ mốc, thẻ dự án trên Tổng quan, bỏ tên dự án ghi cứng, mẫu tham khảo tự tìm. Khác phương án: ảnh thu nhỏ giữ trong trình duyệt (IndexedDB) thay cho thư mục anh-nho.
1. Tạo `00. Thông tin dự án` cho KCN Văn Giang cùng file `thong-tin-du-an.xlsx` mẫu (2 sheet, ô thả xuống chỉ tiêu). Người dùng tự nhập số; Claude có thể lập sẵn các dòng `Pháp lý` từ QĐ đã có trong hồ sơ để người dùng duyệt.
2. `danh-muc.js`; mở rộng `D.duAn`; thẻ **Thông tin dự án** (chỉ tiêu hiện hành, lịch sử, báo lệch, ảnh đại diện).
3. Bộ mốc 2 giai đoạn trên Tổng quan, tự lấy ngày theo `idcv`.
4. Bỏ chữ cố định về tên dự án; chuyển `mauThamKhao` khỏi repo.

**GĐ B, app 1.11.0: nhiều dự án**
> **Đã làm 30/11/2026** (thử trên máy với thư mục Tập đoàn giả lập 2 dự án). Khác phương án: khoá trình duyệt cũ giữ cho dự án đang mở, dự án khác cất ở `<khoá>@<MÃ>` (không phải đổi tên khoá). Đã chép thư viện bước chuẩn và VBPL vào `00. APP QLDA - CHUNG` trên Drive. Tiến Thắng đưa vào app bằng nút "Đưa vào app…" sau khi kết nối thư mục Tập đoàn.
1. Kết nối thư mục Tập đoàn; quét dự án; Sổ dự án; bộ chọn dự án; khoá lưu trữ theo dự án.
2. "Thư mục dự án mới → Đưa vào app": tạo các thư mục còn thiếu theo cây mẫu và `00. APP QLDA` khung. Áp dụng đầu tiên cho KCN Tiến Thắng.
3. Chuyển thư viện bước chuẩn và VBPL về `00. APP QLDA - CHUNG`.

**GĐ C, app 1.12.0: Danh mục dự án**
> **Đã làm 30/11/2026** (thử trên máy với thư mục Tập đoàn giả lập). Màn tên "Các dự án", file `cac-du-an.js`. Phân hệ hiện chỉ có tab GPMB tương ứng; thuê đất, PPA chưa có tab riêng. Báo cáo gộp là Excel lấy từ Sổ dự án.
1. Màn Danh mục: thẻ có ảnh, tình trạng, dải mốc, TMĐT hiện hành, cảnh báo; thống kê theo nhóm.
2. Bật và tắt phân hệ theo loại hình.
3. Báo cáo gộp nhiều dự án.

## 9. Rủi ro và cách chặn

| Rủi ro | Cách chặn |
|---|---|
| Ghi dữ liệu dự án này vào file dự án khác | So `D.duAn.ma` với dự án đang mở trước mỗi lần ghi; lệch thì dừng |
| Mất thay đổi khi chuyển dự án | Ghi ngay phần chờ, đợi xong mới mở dự án khác |
| App làm xáo trộn thư mục | Khi áp cây mẫu, app chỉ **tạo** thư mục còn thiếu; đổi tên làm thủ công, có nhật ký và hoàn tác |
| Số liệu trong xlsx nhập sai hoặc lệch QĐ | Báo lệch Pháp lý và Nội bộ; chỉ tiêu ngoài danh mục bị đánh dấu; căn cứ phải tìm thấy trong Sổ văn bản |
| Xlsx bị chuyển thành Google Sheets | App báo "cần giữ định dạng .xlsx" (Google Sheets cần đường đọc khác) |
| Lộ số liệu trên repo công khai | Repo chỉ có danh mục và khung; số liệu chỉ nằm trên Drive |

## 10. Kiểm thử

- Dựng thư mục Tập đoàn giả trên máy (2 dự án theo cây mẫu, 1 thư mục tên sai dạng, 1 dự án mới), số liệu đều là 0. Chạy `python -m http.server 8765 --bind 127.0.0.1`, giả lập Drive bằng ghi đè `fetch`.
- File xlsx mẫu có: chỉ tiêu nhiều mốc thời gian, dòng ngày tương lai, lệch Pháp lý và Nội bộ, chỉ tiêu ngoài danh mục.
- Mở bản sao dữ liệu KCN Văn Giang bằng app mới rồi lưu: sau khi bỏ các trường mới, nội dung phải giống hệt bản cũ.
- Chuyển qua lại giữa các dự án khi đang sửa: không ghi chéo file.
- `node --check` mọi file .js; tăng `PHIEN_BAN_APP`, `?v=`, `BAN`; ghi `GHI CHU PHIEN BAN.md`.

## 11. Còn cần chốt

1. Tên thư mục mới: `00. Thông tin dự án` (đề xuất) hay tên khác?
2. Danh mục chỉ tiêu ở mục 4 đã đủ chưa, cần thêm chỉ tiêu nào?
3. Ý nghĩa của `11. Spec` và `13. NH` (có đưa vào cây mẫu chung không)?
