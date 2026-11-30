'use strict';
/* App QLDA – DANH MỤC DÙNG CHUNG cho mọi dự án (1.10.0)
   Chỉ là cấu hình phân loại, không chứa số liệu dự án.
   - Nhóm → Loại hình → Dạng (khu / cao tầng / tuyến) → Bộ mốc 2 giai đoạn (mỗi mốc gắn mã bước chuẩn của thư viện công việc).
   - Danh mục chỉ tiêu thông số dự án (khớp sheet "Danh mục chỉ tiêu" của file 00. Thông tin dự án\thong-tin-du-an.xlsx).
   - Cây thư mục mẫu: thư mục app cần đọc đúng tên (dùng khi đưa dự án mới vào app – chỉ tạo thư mục còn thiếu). */

const DM = {
  nhom: ['Nhà ở', 'Công nghiệp', 'TM-DV', 'Tiện ích xã hội', 'Năng lượng', 'Hạ tầng hỗ trợ', 'Nông nghiệp', 'Khác'],

  // phanHe: tab chuyên ngành bật cho loại hình (GĐ C). icon: nội dung SVG viewBox 0 0 24 24, nét theo currentColor.
  loaiHinh: [
    { ten: 'Khu CN', nhom: 'Công nghiệp', dang: 'khu', boMoc: 'khu', phanHe: ['gpmb', 'thueDat'], icon: '<path d="M3 21V10l6 4V10l6 4V6l6-3v18zM2 21h20"/>' },
    { ten: 'Cụm CN', nhom: 'Công nghiệp', dang: 'khu', boMoc: 'khu', phanHe: ['gpmb', 'thueDat'], icon: '<path d="M4 21V12l5 3v-3l5 3V9h6v12zM2 21h20M16 9V5h2v4"/>' },
    { ten: 'Khu đô thị', nhom: 'Nhà ở', dang: 'khu', boMoc: 'khu', phanHe: ['gpmb'], icon: '<path d="M3 21V9l5-3v15M8 21V4l8 4v13M16 21v-9l5 2v7M2 21h20"/>' },
    { ten: 'NOXH', nhom: 'Nhà ở', dang: 'caotang', boMoc: 'khu', phanHe: [], icon: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/>' },
    { ten: 'Nhà ở TM', nhom: 'Nhà ở', dang: 'caotang', boMoc: 'khu', phanHe: [], icon: '<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/>' },
    { ten: 'Văn phòng', nhom: 'TM-DV', dang: 'caotang', boMoc: 'khu', phanHe: [], icon: '<rect x="6" y="3" width="12" height="18" rx="1"/><path d="M9 7h6M9 11h6M9 15h6M3 21h18"/>' },
    { ten: 'Khách sạn', nhom: 'TM-DV', dang: 'caotang', boMoc: 'khu', phanHe: [], icon: '<path d="M3 20V6M3 15h18v5M3 11h7a3 3 0 0 1 3 3v1M17 11h1a3 3 0 0 1 3 3v1"/>' },
    { ten: 'Trung tâm TM', nhom: 'TM-DV', dang: 'caotang', boMoc: 'khu', phanHe: [], icon: '<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>' },
    { ten: 'Khu du lịch', nhom: 'TM-DV', dang: 'khu', boMoc: 'khu', phanHe: ['gpmb', 'thueDat'], icon: '<path d="M12 21V10M12 10c-4 0-7 2-8 5 3-2 6-2 8-1 2-1 5-1 8 1-1-3-4-5-8-5zM5 21h14"/>' },
    { ten: 'Sân golf', nhom: 'TM-DV', dang: 'khu', boMoc: 'khu', phanHe: ['gpmb', 'thueDat'], icon: '<path d="M7 20V3l10 4-10 4"/><ellipse cx="12" cy="20.5" rx="9" ry="1.5"/>' },
    { ten: 'Bệnh viện', nhom: 'Tiện ích xã hội', dang: 'caotang', boMoc: 'khu', phanHe: [], icon: '<rect x="4" y="4" width="16" height="17" rx="1"/><path d="M12 8v6M9 11h6M9 21v-3h6v3"/>' },
    { ten: 'Trường học', nhom: 'Tiện ích xã hội', dang: 'caotang', boMoc: 'khu', phanHe: [], icon: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5M22 9v6"/>' },
    { ten: 'Điện mặt trời', nhom: 'Năng lượng', dang: 'khu', boMoc: 'nangluong', phanHe: ['gpmb', 'thueDat', 'ppa'], icon: '<circle cx="12" cy="7" r="3"/><path d="M4 21l2-7h12l2 7zM10 14l-.7 7M14 14l.7 7M5 17.5h14"/>' },
    { ten: 'Điện gió', nhom: 'Năng lượng', dang: 'khu', boMoc: 'nangluong', phanHe: ['gpmb', 'thueDat', 'ppa'], icon: '<path d="M12 10v11M9 21h6M12 10l1-7M12 10l6 4M12 10l-7 3"/><circle cx="12" cy="10" r="1"/>' },
    { ten: 'HTGT', nhom: 'Hạ tầng hỗ trợ', dang: 'tuyen', boMoc: 'tuyen', phanHe: ['gpmb'], icon: '<path d="M8 21L11 3M16 21L13 3M12 6v2M12 11v2M12 16v2"/>' },
    { ten: 'Hạ tầng logistics', nhom: 'Hạ tầng hỗ trợ', dang: 'khu', boMoc: 'khu', phanHe: ['gpmb', 'thueDat'], icon: '<rect x="2" y="9" width="13" height="9" rx="1"/><path d="M15 12h4l3 3v3h-7M6 21a2 2 0 1 0 0-.01M18 21a2 2 0 1 0 0-.01"/>' },
    { ten: 'Nông nghiệp', nhom: 'Nông nghiệp', dang: 'khu', boMoc: 'khu', phanHe: ['thueDat'], icon: '<path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14zM5 19l7-7"/>' },
    { ten: 'Khác', nhom: 'Khác', dang: 'khu', boMoc: 'khu', phanHe: [], icon: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/>' },
  ],

  dang: {
    khu: { ten: 'Theo khu đất', moTa: 'Khu công nghiệp, đô thị, du lịch, năng lượng…' },
    caotang: { ten: 'Cao tầng', moTa: 'Công trình trên một khu đất: tòa nhà, chung cư, khách sạn, văn phòng' },
    tuyen: { ten: 'Theo tuyến', moTa: 'Đường, kênh, đường dây' },
  },

  // Bộ mốc: t = tên mốc, ma = mã bước chuẩn (thu-vien-cong-viec.json) để tự lấy trạng thái, ngày.
  boMoc: {
    khu: {
      ten: 'Dự án theo khu đất',
      gd1: [{ t: 'QHPK 1/2000', ma: 'QHPK-09' }, { t: 'Chủ trương đầu tư, chấp thuận NĐT', ma: 'CTĐT-05' }, { t: 'QHCT 1/500', ma: 'QHCT-08' },
        { t: 'Giao, thuê đất', ma: 'CMĐSDĐ-14' }, { t: 'ĐTM / GPMT', ma: 'ĐTM-03' }, { t: 'Thẩm định BCNCKT', ma: 'BCNCKT-03' },
        { t: 'Thẩm định PCCC', ma: 'PCCC-03' }, { t: 'Giấy phép xây dựng', ma: 'XPXD-04' }],
      gd2: [{ t: 'Khởi công', ma: 'KC-01' }, { t: 'Hoàn thành hạ tầng kỹ thuật' }, { t: 'Đủ điều kiện kinh doanh' }, { t: 'Nghiệm thu PCCC' },
        { t: 'Nghiệm thu hoàn thành' }, { t: 'Bàn giao cho khách hàng' }, { t: 'Quyết toán dự án' }],
    },
    nangluong: {
      ten: 'Năng lượng',
      gd1: [{ t: 'Bổ sung quy hoạch điện' }, { t: 'Chủ trương đầu tư', ma: 'CTĐT-05' }, { t: 'Thỏa thuận đấu nối', ma: 'ĐN-01' }, { t: 'Thuê đất', ma: 'CMĐSDĐ-14' },
        { t: 'ĐTM / GPMT', ma: 'ĐTM-03' }, { t: 'Giấy phép xây dựng', ma: 'XPXD-04' }, { t: 'Ký PPA' }],
      gd2: [{ t: 'Khởi công', ma: 'KC-01' }, { t: 'Đóng điện' }, { t: 'COD (vận hành thương mại)' }, { t: 'Nghiệm thu, bàn giao' }, { t: 'Quyết toán' }],
    },
    tuyen: {
      ten: 'Hạ tầng tuyến',
      gd1: [{ t: 'Chủ trương đầu tư', ma: 'CTĐT-05' }, { t: 'Hướng tuyến' }, { t: 'Thẩm định BCNCKT', ma: 'BCNCKT-03' }, { t: 'GPMB' }, { t: 'TKBVTC', ma: 'XPXD-03' }],
      gd2: [{ t: 'Khởi công', ma: 'KC-01' }, { t: 'Thông tuyến' }, { t: 'Hoàn thành' }, { t: 'Nghiệm thu, bàn giao đưa vào sử dụng' }, { t: 'Quyết toán' }],
    },
  },

  tinhTrang: ['Đang theo dõi nghiên cứu', 'Đang nghiên cứu đầu tư', 'Đang thực hiện PL-TK', 'Đang thi công xây dựng', 'Đang khai thác', 'M&A'],
  // Giai đoạn mốc hiện mặc định theo tình trạng.
  tinhTrangGd2: ['Đang thi công xây dựng', 'Đang khai thác'],

  // Danh mục chỉ tiêu (giống sheet "Danh mục chỉ tiêu" trong file xlsx; file có thể thêm chỉ tiêu – app vẫn đọc).
  chiTieu: [
    ['Chung', 'Tên dự án'], ['Chung', 'Tên thương mại'], ['Chung', 'Mã số dự án'], ['Chung', 'Chủ đầu tư'], ['Chung', 'Nhà đầu tư, liên danh (tỷ lệ)'],
    ['Chung', 'Loại hình'], ['Chung', 'Mục tiêu dự án'], ['Chung', 'Địa điểm'], ['Chung', 'Tình trạng'], ['Chung', 'Nhóm dự án'], ['Chung', 'Loại, cấp công trình'], ['Chung', 'Mã định danh dự án xây dựng'],
    ['Quy mô', 'Diện tích'], ['Quy mô', 'Diện tích giai đoạn 1'], ['Quy mô', 'Diện tích giai đoạn 2'], ['Quy mô', 'Đất công nghiệp cho thuê'], ['Quy mô', 'Mật độ xây dựng'],
    ['Vốn', 'Tổng mức đầu tư'], ['Vốn', 'Tổng mức đầu tư giai đoạn 1'], ['Vốn', 'Tổng mức đầu tư giai đoạn 2'], ['Vốn', 'Vốn chủ sở hữu'], ['Vốn', 'Tỷ lệ vốn chủ sở hữu'],
    ['Vốn', 'Vốn vay, huy động'], ['Vốn', 'Tỷ lệ vốn vay, huy động'], ['Vốn', 'Đã giải ngân'],
    ['Tiến độ', 'Tiến độ góp vốn'], ['Tiến độ', 'Thời hạn hoạt động'], ['Tiến độ', 'Hoàn thành hạ tầng'], ['Tiến độ', 'Đưa vào hoạt động'],
    ['Kinh doanh', 'Giá thuê'], ['Kinh doanh', 'Tỷ lệ lấp đầy'], ['Kinh doanh', 'Doanh thu dự kiến'],
  ],
  nhomChiTieu: ['Chung', 'Quy mô', 'Vốn', 'Tiến độ', 'Kinh doanh'],
  // Chỉ tiêu hiện ở đầu trang Tổng quan (lấy cái nào có).
  chiTieuChinh: ['Tổng mức đầu tư giai đoạn 1', 'Tổng mức đầu tư', 'Vốn chủ sở hữu', 'Diện tích giai đoạn 1', 'Diện tích'],
  loaiSoLieu: ['Pháp lý', 'Nội bộ', 'Dự kiến'],

  // Thư mục thông tin dự án (người dùng đưa ảnh, thông số lên app) và tên file thông số.
  thuMucThongTin: '00. Thông tin dự án',
  tepThongTin: 'thong-tin-du-an.xlsx',
  thuMucAnh: { daiDien: '01. Ảnh đại diện', tienDo: '02. Ảnh tiến độ', phoiCanh: '03. Phối cảnh - mặt bằng' },

  // Cây thư mục mẫu: chỉ các thư mục app cần (đưa dự án mới vào app thì tạo cái còn thiếu, không đổi tên gì).
  cayMau: [
    '00. Thông tin dự án', '00. Thông tin dự án\\01. Ảnh đại diện', '00. Thông tin dự án\\02. Ảnh tiến độ', '00. Thông tin dự án\\03. Phối cảnh - mặt bằng',
    '00. Chờ phân loại', '01. Thành lập công ty dự án',
    '02. Hồ sơ thực hiện dự án', '02. Hồ sơ thực hiện dự án\\01. Quy hoạch', '02. Hồ sơ thực hiện dự án\\02. Tiến độ triển khai',
    '02. Hồ sơ thực hiện dự án\\03. Hồ sơ đề xuất ctđt', '02. Hồ sơ thực hiện dự án\\04. Sau Chủ trương đầu tư', '02. Hồ sơ thực hiện dự án\\06. Báo cáo',
    '03. Các văn bản', '03. Các văn bản\\01. CV đi', '03. Các văn bản\\02. CV đến', '03. Các văn bản\\03. Tờ trình',
    '04. Hồ sơ FS dự án', '05. Hợp đồng', '06. Nhà thầu', '07. Brochure', '10. Xúc tiến',
  ],
};

const lhOf = ten => DM.loaiHinh.find(x => x.ten === ten) || null;
const iconLoai = ten => (lhOf(ten) || lhOf('Khác')).icon;
const boMocOf = ma => DM.boMoc[ma] || DM.boMoc.khu;
// Gợi ý loại hình từ tên dự án (dữ liệu cũ chưa chọn).
function doanLoaiHinh(ten) {
  const t = boDau(ten);
  if (/\bccn\b|cum cong nghiep/.test(t)) return 'Cụm CN';
  if (/\bkcn\b|khu cong nghiep/.test(t)) return 'Khu CN';
  if (/khu do thi|\bkdt\b/.test(t)) return 'Khu đô thị';
  if (/\bicd\b|logistics|cang can/.test(t)) return 'Hạ tầng logistics';
  if (/dien mat troi/.test(t)) return 'Điện mặt trời';
  if (/dien gio/.test(t)) return 'Điện gió';
  return '';
}
// Tên thư mục dự án dạng "(1. VGIP) KCN Văn Giang" → {thuTu, ma, ten}.
function tachTenThuMucDuAn(ten) {
  const m = nfc(ten).match(/^\((\d+)\.\s*([^)]+)\)\s*(.+)$/);
  return m ? { thuTu: +m[1], ma: m[2].trim(), ten: m[3].trim() } : null;
}
