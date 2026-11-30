# CLAUDE.md – App QLDA (KCN Văn Giang và các dự án khác)

Hướng dẫn cho Claude Code khi làm việc với repo này. Trả lời người dùng bằng **tiếng Việt**.

## App là gì
App web (vanilla JS, không build) quản lý dự án KCN Văn Giang – GĐ1: tiến độ, GPMB (QĐ phê duyệt PA, kinh phí, mộ), thuê đất và miễn giảm, hợp đồng – thanh toán, bản vẽ, văn bản, hồ sơ mới, báo cáo.
- Web: https://ncc1102.github.io/app-qlda-vgip/ (GitHub Pages, nhánh `main`, repo **công khai**).
- Một người dùng (chủ repo), dùng trên máy tính và điện thoại.
- **Dữ liệu dự án KHÔNG nằm trong repo.** Dữ liệu thật ở thư mục Google Drive của người dùng: `G:\My Drive\0. DỰ ÁN TRIMICO GROUP\(1. VGIP) KCN Văn Giang\00. APP QLDA\du-lieu.json`. Bối cảnh dự án và việc đang dở: xem `00. APP QLDA\CLAUDE - boi canh du an.md` trên Drive.

## Tệp
| Tệp | Nội dung |
|---|---|
| `index.html` | Khung trang, thanh chức năng; nạp script theo thứ tự `du-lieu-goc.js → app.js → tien-do.js → gd2.js → drive.js → hoso-moi.js → vong-doi.js → kiem-tra-luat.js → danh-muc.js → du-an.js → nhieu-du-an.js → cac-du-an.js → moc-lien-ket.js` (khởi động trong app.js đợi DOMContentLoaded nên mọi file bọc hàm đều kịp) |
| `du-lieu-goc.js` | `window.DU_LIEU_GOC`: **khung trống** (nhóm việc A–H, quy trình mẫu Hưng Yên `quyTrinhMau`, `kiemSoatUuDai`). Không đưa số liệu dự án vào đây |
| `app.js` | Lõi: `D` (dữ liệu), `UI`, `FS` (thư mục), `KHO` (IndexedDB), `LS`, `chuanHoa()`, `luu()` (lưu trình duyệt và ghi `du-lieu.json` sau 700 ms), `render()` (bảng `VE` theo tab), `suaTruong()`, `HD` (xử lý `data-act`), `MAU` (mẫu tờ trình), `taoPhieu()`, GPMB (`tongDot`, `hanChiTra`, `tatCaQD`, `laMo`, `dongBoPheDuyet`), thuê đất và miễn giảm, Tổng quan, Báo cáo (Zalo, Excel, HTML), `quetThuMuc`, `vaoSo`, `moFile` |
| `tien-do.js` | Nhập file tiến độ PL2 (.xlsx), lịch sử phiên bản, `kiemTraSoLieu()` (kiểm tra chéo), nạp bảng di chuyển đường dẫn |
| `gd2.js` | Tab Hợp đồng (`D.hopDong`: giá trị, `dieuChinh`, `thanhToan`), tab Bản vẽ (`D.banVe`), sinh việc từ quy trình mẫu, mẫu tờ trình thanh toán/LCNT/NVTC, `window.SUA_THEM` (sửa trường kiểu mới) |
| `drive.js` | Kết nối trực tiếp Google Drive: OAuth (Google Identity Services, Client ID mặc định trong `GD_CLIENT_ID_MAC_DINH`), lớp `GDDir`/`GDFile` mô phỏng File System Access API, `quetDrive()` (lưu `thuMuc`, `mocDoi`), `moFileDrive()` |
| `hoso-moi.js` | Tự quét khi kết nối (Drive: Changes API – `quetTangDrive`), mục **Văn bản → Hồ sơ mới** (`hoSoMoi`, `goiYHoSo`, `xuLyHoSo`), nhận **gói dữ liệu** từ `00. APP QLDA\goi-du-lieu\*.json` (`xuLyGoi`: khớp theo id/số QĐ/số HĐ/đường dẫn; điền ô trống; thêm dòng; báo lệch; `gpmbTongHop`, `moMaTongHop` theo ngày), báo cáo GPMB tuần (`THU_MUC_BC_GPMB`) |
| `vong-doi.js` | Tab **Toàn bộ dự án** (`veToanBo`): thư viện bước chuẩn đọc từ `00. APP QLDA\thu-vien-cong-viec.json` (biến `TV`, không có trong repo), trạng thái bước (`viec.idcv` hoặc `D.vongDoi.buoc`), thư mục hồ sơ theo nhóm thủ tục (`D.vongDoi.thuMuc`), tạo việc từ thư viện; **dời dây chuyền** có xem trước (`tinhDoiChuyen`, bọc `suaTruong`); **đường găng** (`tinhDuongGang`, bọc `veGantt`); bọc `drawerViec`, `veTongQuan`, `kiemTraSoLieu` |
| `kiem-tra-luat.js` | Tab **Kiểm tra luật** (`veKiemTraLuat`): cơ sở VBPL đọc từ `00. APP QLDA\vbpl-bds.json` (biến `VBPL`, xuất bằng `cong-cu\xuat-vbpl.py` từ repo riêng he-thong-vbpl-bds); `tachSoHieu` (tách số hiệu), `danhGiaCanCu` (đối chiếu), `ketQuaKiemTra` (gom căn cứ từ thư viện, quy trình mẫu, kiểm soát ưu đãi), `ktlChip` (chip cạnh căn cứ), tra cứu; `D.kiemTraLuat{cc, xm}` |
| `danh-muc.js` | `DM`: danh mục dùng chung mọi dự án – nhóm, loại hình (dạng, bộ mốc, phân hệ, biểu tượng), dạng, bộ mốc 2 giai đoạn (mốc gắn mã bước chuẩn), tình trạng, danh mục chỉ tiêu, thư mục `00. Thông tin dự án`, cây thư mục mẫu; `lhOf`, `boMocOf`, `doanLoaiHinh`, `tachTenThuMucDuAn` |
| `du-an.js` | Tab **Dự án** (`veThongTinDA`): đọc `00. Thông tin dự án\thong-tin-du-an.xlsx` (`docThongTin`, `chiTieuDA`: số chính = Pháp lý mới nhất, `khac` = Nội bộ/Dự kiến mới hơn mà khác), ảnh đại diện (`napAnh`, đệm IndexedDB `anh-dai-dien:<mã>`), bộ mốc (`mocDA`, `veMocDA`, đặt tay `D.duAn.mocTay`); bọc `chuanHoa` (`duAnMacDinh`), `veTongQuan` (thẻ dự án), `kiemTraSoLieu`, `ketNoiThuMuc`, `goiYHoSo`, `tuDongQuet`; `tenDA()`, `tenDAFile()` |
| `nhieu-du-an.js` | **Nhiều dự án**: thư mục Tập đoàn (`TD`, `ketNoiTapDoan`, `quetTapDoan`), Sổ dự án `00. APP QLDA - CHUNG\so-du-an.json` (`docSo`, `ghiSo`, `ghiTomTat`), ô lưu trữ theo dự án (khoá `du-lieu`, `chi-muc`, `thu-muc`, `drive`, LS `gd-link` là của dự án đang mở; dự án khác cất ở `<khoá>@<MÃ>` – `doiODuAn`), `moDuAn`, đưa dự án mới vào app (`hoiDuaVaoApp`, `duaVaoApp`: chỉ tạo thư mục thiếu theo `DM.cayMau`, file thông số mẫu, du-lieu.json khung); bọc `ketNoiThuMuc` (đổi ô khi mã thư mục khác mã dữ liệu), `ghiFileDuLieu` (chặn ghi chéo), `luu` (tóm tắt vào Sổ sau 30 giây), `render` (ô chọn dự án `#chon-du-an`), `veCaiDat` (thẻ Thư mục Tập đoàn). `FS.chung` = thư mục dùng chung (app.js `layFileApp`) |
| `cac-du-an.js` | **Các dự án (1.12.0)**: màn `cac-du-an` (`veCacDuAn`, thẻ `theDuAn`, lọc `UI.cdaNhom`), `tinhTomTat` (thay `ghiTomTat`: thêm chỉ tiêu chính, dải mốc, phân hệ), ảnh nhỏ vào Sổ (bọc `napAnh`), phân hệ (`DM.phanHeTab`, `phanHeDA`, `D.duAn.phanHe` đặt riêng; bọc `render` ẩn tab), báo cáo Excel các dự án (`xuatExcelCacDuAn`, lưu `00. APP QLDA - CHUNG\bao-cao`) |
| `moc-lien-ket.js` | **Văn bản, hợp đồng theo mốc (1.13.0)**: `DM.mocTu` (từ khoá gợi ý, mẫu văn bản kết quả theo mã/tên mốc), `lienKetMoc(k)` → {vb, hd, kq}; bọc `mocDA` (văn bản kết quả → mốc xong), thay `veMocDA`, hộp mốc `veHopMoc`, bảng "Hồ sơ theo mốc" trong tab Dự án, mục "Mốc dự án" trong `drawerVb`/`drawerHd`. Gắn tay: `D.duAn.mocLK[k] = {vb, hd, bo, kq}` |
| `sw.js` | Service worker (`BAN`, danh sách `TEP`) |
| `claude/cap-nhat-qlda.md` | Bản sao lệnh Claude `/cap-nhat-qlda` (bản dùng thật ở `%USERPROFILE%\.claude\commands\`). Mô tả **cấu trúc gói dữ liệu** |
| `tools/quet-ho-so.py` | Quét thư mục hồ sơ (NFC) |
| `GHI CHU PHIEN BAN.md`, `HUONG DAN KET NOI GOOGLE DRIVE.md`, `README.md` | Ghi chú phiên bản, hướng dẫn người dùng |

## Mô hình dữ liệu (D)
`duAn{ten, tenNgan, ma, congTy, donVi, loai, dang, boMoc, tinhTrang, mocTay{maBuoc|tênMốc:{k:done|date|na, d}}, thongSo{docLuc, tepSua, dong[{ngay, ct, gt, dv, loai, cc, gc}], chiTieu[]}}, caiDat{duongDanGoc, toiLa, thuMucApp='00. APP QLDA', mauThamKhao?{maMau:[đường dẫn]}}, nhom[], viec[] (id, tt, nhom, ten, batDau, ketThuc, pct, trangThai, phuThuoc, checklist, vanBan, nhatKy), moc[], vanBan[] (id, so, ngay, loai, chieu, coQuan, trichYeu, trangThai, duongDan tương đối, lienKet[{kieu:'dot'|'viec'|'hd'|'td', id}]), gpmb{dot[], tongHop{ngay, tongHa, thuHoiHa, congKhaiHa, pheDuyetHa(TỰ TÍNH từ QĐ), pheDuyetPA, chiTraHa, soHoChiTra, banGiaoHa, pheDuyetHaBaoCao, nguon}, keHoachChiTra[], lichSu[], moMa{…, qd[] (loai:'mo')}}, thueDat{dot[] (buoc, mg)}, hopDong[], banVe[], phieu[], lichSuTienDo[], nhatKyChung[], daBoSung[] (mã gói đã nạp), hoSoBoQua[], vongDoi{buoc{ma:{tt,ngay}}, thuMuc{nhom: đường dẫn}}, kiemTraLuat{cc{id:{xong,ngay}}, xm{id:{xong,ngay}}}`. Việc gắn thủ tục chuẩn có `idcv` (mã bước).
- QĐ đất: `id, qdSo, qdNgay, hieuLuc, soHo, soPATS, dienTich (m²), khoanMuc{dat,taiSan,hoTro,thuong}, tong, dieuChinh[{qdSo,qdNgay,tongMoi}], chiTraTu/chiTraDen, ngayChuyenTien, soTienChuyen, trangThai (TT_DOT)`.
- Đường dẫn file luôn **tương đối** từ thư mục dự án, ngăn cách `\`, so sánh sau khi chuẩn hoá **NFC** (`nfc()`); tên trên đĩa có thể ở dạng NFD.

## Quy tắc bắt buộc
1. **Repo công khai:** không đưa số tiền, danh mục QĐ hay HĐ, tên người, số tài khoản, dữ liệu dự án vào repo. Ví dụ trong tài liệu dùng số 0. Dữ liệu và script có số liệu nội bộ để trên Drive (`00. APP QLDA\cong-cu (tao du lieu goc - noi bo)`).
2. **Hỏi người dùng trước khi `git push`** (hệ thống có thể chặn push lên repo công khai). Commit: `git -c user.name=NCC1102 -c user.email=NCC1102@users.noreply.github.com commit`, dòng cuối `Co-Authored-By: Claude …`. Không commit `.claude/`.
3. **Mỗi lần sửa app:** tăng `PHIEN_BAN_APP` (app.js), `?v=` (index.html), `BAN` (sw.js); ghi `GHI CHU PHIEN BAN.md`; `node --check` mọi file .js; chạy thử bằng `python -m http.server 8765 --bind 127.0.0.1` và trình duyệt (Drive giả lập bằng cách ghi đè `window.fetch` khi cần); đợi Pages build (`gh api repos/NCC1102/app-qlda-vgip/pages/builds/latest`).
4. **Không sửa thẳng `du-lieu.json`** trừ khi người dùng đồng ý. Khi sửa: sao lưu trước, ghi `nhatKyChung`, cập nhật `capNhat`, ghi bằng LF. Cách ưu tiên là lập **gói dữ liệu** để người dùng xem trước và nạp trong app.
5. **QĐ của cơ quan nhà nước là số liệu gốc.** Báo cáo nội bộ hoặc báo cáo xã lệch với QĐ thì theo QĐ và nêu lệch.
6. **Không xoá hồ sơ:** bản trùng chuyển vào `98. Chờ xoá…`, bản cũ vào `99. Bản cũ`; di chuyển có nhật ký CSV và script hoàn tác.
7. Tab mới: đăng ký `(window.VE_THEM ||= {})['ma-tab'] = hamVe` và thêm nút trong `index.html`.
8. Khi chèn code bằng Python/heredoc, cẩn thận ký tự `\` (đã nhiều lần gây chuỗi `\0`); ưu tiên công cụ Edit.
