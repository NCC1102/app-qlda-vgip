'use strict';
/* App QLDA – NHIỀU DỰ ÁN (1.11.0, nạp cuối cùng)
   - Thư mục Tập đoàn: thư mục chứa các thư mục dự án dạng "(N. MÃ) Tên". Kết nối một lần (máy: chọn thư mục; Google Drive: dán link,
     hoặc tự lấy thư mục cha của dự án đang mở). App chỉ nhận các dự án có thư mục ở đây.
   - Sổ dự án: "00. APP QLDA - CHUNG\so-du-an.json" trong thư mục Tập đoàn (đệm KHO 'so-du-an'): mã, tên, thư mục, driveId, loại hình,
     tình trạng, đã vào app chưa, tóm tắt (tiến độ, việc chậm, chỉ tiêu lệch, mốc tiếp theo). Thư viện bước chuẩn và cơ sở VBPL dùng chung
     cũng để trong thư mục này (app.js: layFileApp).
   - Ô lưu trữ: khoá trình duyệt cũ ('du-lieu', 'chi-muc', 'thu-muc', 'drive', LS 'gd-link') luôn là của dự án đang mở.
     Khi kết nối thư mục của dự án khác, app ghi xong dự án cũ, cất vào '<khoá>@<MÃ>' rồi nạp ô của dự án mới (bọc ketNoiThuMuc).
   - Chặn ghi chéo: không ghi du-lieu.json khi mã dự án trong dữ liệu khác mã của thư mục đang kết nối.
   - Đưa dự án mới vào app: chỉ TẠO các thư mục còn thiếu theo DM.cayMau, file thông số mẫu và 00. APP QLDA\du-lieu.json khung;
     không đổi tên, không di chuyển, không ghi đè. */

const THU_MUC_CHUNG = '00. APP QLDA - CHUNG', TEP_SO = 'so-du-an.json';
const KHOA_O = ['du-lieu', 'chi-muc', 'thu-muc', 'drive'];
const TD = { goc: null, chung: null, so: null, dang: false, cho: null, hen: null };
KHO.lay('so-du-an').then(x => { if (x?.duAn && !TD.so) { TD.so = x; veChonDuAn(); } }).catch(() => { });
const maMo = () => D?.duAn?.ma || '';
const maThuMuc = h => tachTenThuMucDuAn(h?.name || '')?.ma || '';
const duAnSo = ma => TD.so?.duAn?.find(x => x.ma === ma) || null;
const linkDrive = id => `https://drive.google.com/drive/folders/${id}`;

/* ---------------- ô lưu trữ theo dự án ---------------- */
async function doiODuAn(cu, moi) {
  clearTimeout(henGhi);
  if (FS.ketNoi && !FS.xungDot) { try { await ghiFileDuLieu(); } catch { } }
  ghiTomTat();
  for (const k of KHOA_O) await KHO.dat(`${k}@${cu}`, k === 'du-lieu' ? D : k === 'chi-muc' ? CHI_MUC : await KHO.lay(k));
  LS.dat('gd-link@' + cu, LS.lay('gd-link', ''));
  const d = await KHO.lay('du-lieu@' + moi);
  D = chuanHoa(d?.viec ? d : structuredClone(window.DU_LIEU_GOC));
  D.duAn.ma ||= moi;
  CHI_MUC = (await KHO.lay('chi-muc@' + moi)) || null;
  await KHO.dat('du-lieu', D); await KHO.dat('chi-muc', CHI_MUC);
  await KHO.dat('thu-muc', (await KHO.lay('thu-muc@' + moi)) || null); await KHO.dat('drive', (await KHO.lay('drive@' + moi)) || null);
  const x = duAnSo(moi); LS.dat('gd-link', LS.lay('gd-link@' + moi, '') || (x?.driveId ? linkDrive(x.driveId) : ''));
  Object.assign(FS, { goc: null, app: null, ketNoi: false, canKetNoiLai: false, xungDot: false, lanSuaFile: 0, lanGhi: null, driveCho: null });
  UI.drawer = null; UI.goiCho = []; UI.ttMo = null; UI.mocGd = null;
  Object.assign(TT_DA, { anh: '', anhTen: '', daDoc: false, _thuAnh: false, loi: '' });
  if (TV) TV._daDoc = false; TV_LOI = '';
  if (VBPL) VBPL._daDoc = false; VBPL_LOI = ''; _ktlCache = null;
  LS.dat('qlda-du-an-hien', moi);
  ghiNhatKyChung(`Mở dự án ${moi} (trước đó ${cu})`);
}
const _ketNoiThuMucND = ketNoiThuMuc;
ketNoiThuMuc = async function (h) {
  const moi = maThuMuc(h), cu = maMo();
  if (moi && cu && moi !== cu) await doiODuAn(cu, moi);
  else if (moi && !cu) D.duAn.ma = moi;
  await _ketNoiThuMucND(h);
  if (h.isDrive) { await KHO.dat('drive', { id: h.id, name: h.name }); await KHO.dat('thu-muc', null); LS.dat('gd-link', linkDrive(h.id)); }
  LS.dat('qlda-du-an-hien', maMo());
  // Drive: có token rồi thì nối luôn thư mục Tập đoàn đã lưu (không hỏi lại).
  if (!TD.goc && h.isDrive) {
    const tg = await KHO.lay('tap-doan-drive');
    if (tg?.id) ketNoiTapDoan(new GDDir(tg.id, tg.name), false).catch(() => { });
  }
  if (TD.so) { ghiTomTat(); ghiSo().catch(() => { }); }
  veChonDuAn();
};
const _ghiFileND = ghiFileDuLieu;
ghiFileDuLieu = async function () {
  const mt = maThuMuc(FS.goc), md = maMo();
  if (FS.ketNoi && mt && md && mt !== md) {
    FS.xungDot = true; veDongBo();
    thongBao(`Dừng ghi: dữ liệu đang mở là dự án ${md} nhưng thư mục đang kết nối là "${FS.goc.name}". Chọn lại dự án ở ô chọn dự án.`, 'loi', 10000);
    return;
  }
  return _ghiFileND();
};
// Sau khi sửa, 30 giây không sửa nữa thì cập nhật tóm tắt dự án vào Sổ.
const _luuND = luu;
luu = function () { _luuND(); clearTimeout(TD.hen); if (TD.so) TD.hen = setTimeout(() => { ghiTomTat(); ghiSo().catch(() => { }); }, 30000); };

/* ---------------- Sổ dự án ---------------- */
function ghiTomTat() {
  const x = duAnSo(maMo()); if (!x || !D?.viec || D.tuGoc) return;
  try {
    const tk = thongKe(), ct = chiTieuDA(), moc = mocDA(gdMacDinh()).find(m => !['xong', 'na'].includes(m.lop));
    const tm = DM.chiTieuChinh.map(c => ct.get(c)).find(c => c && /tổng mức/i.test(c.ct));
    Object.assign(x, { tenDayDu: D.duAn.ten || x.ten, loai: D.duAn.loai, dang: D.duAn.dang, tinhTrang: D.duAn.tinhTrang });
    x.tomTat = {
      capNhat: D.capNhat || '', pct: Math.round(tk.thucTe || 0), keHoach: Math.round(tk.keHoach || 0), soViec: D.viec.length, cham: tk.cham.length,
      lech: [...ct.values()].filter(c => c.khac).length, tmdt: tm?.chinh ? { gt: tm.chinh.gt, dv: tm.chinh.dv, ct: tm.ct } : null,
      mocTiep: moc ? { t: moc.t, nhan: moc.nhan } : null,
    };
  } catch (e) { console.warn('Tóm tắt dự án', e); }
}
async function docSo() {
  if (!TD.chung) return;
  const f = await docJson(TD.chung, TEP_SO);
  if (f?.data?.duAn) { TD.so = f.data; await KHO.dat('so-du-an', TD.so); }
}
async function ghiSo() {
  if (!TD.so) return;
  TD.so.capNhat = new Date().toISOString(); await KHO.dat('so-du-an', TD.so);
  if (!TD.goc) return;
  try {
    if (!TD.chung) { TD.chung = await TD.goc.getDirectoryHandle(THU_MUC_CHUNG, { create: true }); FS.chung = TD.chung; }
    await ghiJson(TD.chung, TEP_SO, TD.so);
  } catch (e) { thongBao('Không ghi được Sổ dự án: ' + e.message, 'canh', 6000); }
}
async function ketNoiTapDoan(h, baoTin = true) {
  TD.goc = h; TD.cho = null;
  try { TD.chung = await conTheoTen(h, THU_MUC_CHUNG, 'dir'); } catch { TD.chung = null; }
  FS.chung = TD.chung;
  if (h.isDrive) await KHO.dat('tap-doan-drive', { id: h.id, name: h.name }); else await KHO.dat('tap-doan', h);
  await docSo();
  await quetTapDoan(baoTin);
}
async function quetTapDoan(baoTin = true) {
  if (!TD.goc || TD.dang) return;
  TD.dang = true; if (UI.view === 'cai-dat') render();
  try {
    const so = TD.so ||= { loai: 'so-du-an', phienBan: 1, duAn: [] }, thay = new Set();
    for await (const [ten, h] of TD.goc.entries()) {
      if (h.kind !== 'directory') continue;
      const t = tachTenThuMucDuAn(ten); if (!t) continue;
      let coApp = false;
      try { const a = await conTheoTen(h, '00. APP QLDA', 'dir'); await conTheoTen(a, 'du-lieu.json', 'file'); coApp = true; } catch { }
      let x = so.duAn.find(d => (h.id && d.driveId === h.id) || d.ma === t.ma);
      if (!x) { x = { ma: t.ma, phatHien: new Date().toISOString() }; so.duAn.push(x); }
      Object.assign(x, { ma: t.ma, ten: t.ten, thuTu: t.thuTu, thuMuc: nfc(ten), driveId: h.id || x.driveId || '', daVaoApp: coApp, khongThay: false });
      if (!x.loai) x.loai = doanLoaiHinh(t.ten);
      thay.add(x);
    }
    for (const x of so.duAn) if (!thay.has(x)) x.khongThay = true;
    so.duAn.sort((a, b) => (a.thuTu || 99) - (b.thuTu || 99));
    so.ngayQuet = new Date().toISOString(); so.thuMucTapDoan = TD.goc.name;
    ghiTomTat(); await ghiSo();
    const moi = so.duAn.filter(x => !x.daVaoApp && !x.khongThay).length;
    if (baoTin) thongBao(`Thư mục Tập đoàn: ${thay.size} dự án${moi ? `, ${moi} dự án chưa đưa vào app` : ''}.`, '', 6000);
  } catch (e) { thongBao('Không quét được thư mục Tập đoàn: ' + e.message, 'loi', 8000); }
  TD.dang = false; render();
}

/* ---------------- mở dự án, đưa dự án mới vào app ---------------- */
async function thuMucDuAn(x) {
  if (TD.goc) { try { return await conTheoTen(TD.goc, x.thuMuc, 'dir'); } catch { } }
  if (x.driveId && typeof GDDir === 'function' && (FS.goc?.isDrive || (await KHO.lay('tap-doan-drive')))) return new GDDir(x.driveId, x.thuMuc);
  return null;
}
async function moDuAn(ma) {
  const x = duAnSo(ma); if (!x) return;
  if (ma === maMo() && FS.ketNoi) return;
  if (!x.daVaoApp) return hoiDuaVaoApp(ma);
  thongBao(`Đang mở ${x.thuMuc}…`, '', 2500);
  const h = await thuMucDuAn(x);
  if (h) { try { await ketNoiThuMuc(h); return; } catch (e) { thongBao('Không mở được thư mục dự án: ' + e.message, 'loi', 8000); } }
  // Chưa kết nối được thư mục: mở bản đã lưu trong trình duyệt (xem, sửa; lưu vào thư mục khi kết nối lại).
  if (await KHO.lay('du-lieu@' + ma)) { await doiODuAn(maMo(), ma); FS.canKetNoiLai = !!((await KHO.lay('thu-muc')) || (await KHO.lay('drive'))); render(); thongBao(`Đang xem bản lưu trên trình duyệt của ${x.ten}. Kết nối thư mục để cập nhật.`, 'canh', 6000); }
  else thongBao('Chưa kết nối thư mục Tập đoàn – vào Cài đặt → Thư mục Tập đoàn.', 'canh', 6000);
}
async function thuMucThieu(h) {
  const thieu = [];
  for (const p of DM.cayMau) {
    let dir = h, co = true;
    for (const s of p.split('\\')) { try { dir = await conTheoTen(dir, s, 'dir'); } catch { co = false; break; } }
    if (!co) thieu.push(p);
  }
  return thieu;
}
async function hoiDuaVaoApp(ma) {
  const x = duAnSo(ma), h = x && await thuMucDuAn(x);
  if (!h) return thongBao('Chưa kết nối thư mục Tập đoàn.', 'canh');
  const thieu = await thuMucThieu(h); UI.thieuDA = { ma, thieu };
  moModal(`Đưa dự án vào app: ${x.thuMuc}`, `<p>App sẽ <b>chỉ tạo mới</b> (không đổi tên, không di chuyển, không ghi đè):</p>
    <ul class="nho" style="margin:4px 0 8px 18px;padding:0"><li><code>00. APP QLDA\\du-lieu.json</code> – dữ liệu app của dự án (khung trống)</li>
      <li><code>${esc(DM.thuMucThongTin)}\\${esc(DM.tepThongTin)}</code> – bảng thông số mẫu (nếu chưa có)</li>
      ${thieu.map(p => `<li>Thư mục <code>${esc(p)}</code></li>`).join('')}</ul>
    ${thieu.length ? '' : '<p class="muted nho">Thư mục dự án đã đủ cây thư mục mẫu.</p>'}
    <div class="form"><label>Loại hình<select id="dva-loai">${DM.loaiHinh.map(l => `<option ${l.ten === (x.loai || doanLoaiHinh(x.ten)) ? 'selected' : ''}>${esc(l.ten)}</option>`).join('')}</select></label></div>`,
    [{ nhan: `Tạo và mở dự án`, act: 'dva-tao', data: ma, chinh: true }, { nhan: 'Huỷ', act: 'dong-modal' }]);
}
async function taoMauThongTin(dir) {
  try { await conTheoTen(dir, DM.tepThongTin, 'file'); return false; } catch { }
  await napThuVien(XLSX_URL);
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([['Ngày', 'Chỉ tiêu', 'Giá trị', 'Đơn vị', 'Loại số liệu', 'Căn cứ', 'Ghi chú']]);
  ws['!cols'] = [{ wch: 12 }, { wch: 30 }, { wch: 40 }, { wch: 10 }, { wch: 13 }, { wch: 44 }, { wch: 40 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Thông số');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Nhóm', 'Chỉ tiêu'], ...DM.chiTieu]), 'Danh mục chỉ tiêu');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Mỗi lần một chỉ tiêu thay đổi: thêm một dòng mới ở sheet "Thông số", không sửa dòng cũ.'],
    ['Loại số liệu: Pháp lý (văn bản cơ quan nhà nước – số chính thức), Nội bộ (FS, nghị quyết, tờ trình), Dự kiến.'],
    ['Căn cứ: số hiệu và ngày văn bản. Ngày: dd/mm/yyyy. Tiền ghi theo tỷ đồng. Giữ định dạng .xlsx.']]), 'Hướng dẫn');
  const fh = await dir.getFileHandle(DM.tepThongTin, { create: true }), w = await fh.createWritable();
  await w.write(new Blob([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })])); await w.close();
  return true;
}
async function duaVaoApp(ma, loai) {
  const x = duAnSo(ma), h = x && await thuMucDuAn(x); if (!h) return thongBao('Chưa kết nối thư mục Tập đoàn.', 'canh');
  try {
    let appDir = null;
    try { appDir = await conTheoTen(h, '00. APP QLDA', 'dir'); await conTheoTen(appDir, 'du-lieu.json', 'file'); x.daVaoApp = true; await ghiSo(); return moDuAn(ma); } catch { }
    let tao = 0;
    for (const p of await thuMucThieu(h)) { let dir = h; for (const s of p.split('\\')) { try { dir = await conTheoTen(dir, s, 'dir'); } catch { dir = await dir.getDirectoryHandle(s, { create: true }); tao++; } } }
    const tt = await conTheoTen(h, DM.thuMucThongTin, 'dir');
    const coMau = await taoMauThongTin(tt).catch(e => { thongBao('Không tạo được file thông số mẫu: ' + e.message, 'canh', 6000); return false; });
    appDir ||= await h.getDirectoryHandle('00. APP QLDA', { create: true });
    const luc = new Date().toISOString(), goc = (D.caiDat.duongDanGoc || '').replace(/[\\/][^\\/]+[\\/]?$/, '');
    const d0 = chuanHoa(structuredClone(window.DU_LIEU_GOC));
    d0.tuGoc = false; d0.capNhat = luc;
    d0.duAn = { ma, ten: x.ten, tenNgan: x.ten, congTy: '', donVi: D.duAn.donVi || '', kyHieu: '', loai: loai || x.loai || '' };
    duAnMacDinh(d0);
    d0.caiDat.duongDanGoc = goc ? goc + '\\' + x.thuMuc : '';
    d0.caiDat.toiLa = '';
    d0.nguon = { tienDo: 'Tạo khi đưa dự án vào app', taoLuc: luc };
    d0.nhatKyChung = [{ luc, noiDung: `Đưa dự án vào app: tạo ${tao} thư mục còn thiếu${coMau ? ', file thông số mẫu' : ''} và du-lieu.json khung` }];
    await ghiJson(appDir, 'du-lieu.json', d0);
    Object.assign(x, { daVaoApp: true, loai: d0.duAn.loai }); await ghiSo();
    thongBao(`Đã đưa ${x.ten} vào app (tạo ${tao} thư mục${coMau ? ', file thông số mẫu' : ''}).`, '', 6000);
    await ketNoiThuMuc(h);
  } catch (e) { thongBao('Không đưa được dự án vào app: ' + e.message, 'loi', 8000); }
}

/* ---------------- giao diện: ô chọn dự án, Cài đặt ---------------- */
function veChonDuAn() {
  const s = $('#chon-du-an'); if (!s || !D) return;
  const ds = (TD.so?.duAn || []).filter(x => !x.khongThay);
  const ma = maMo();
  s.hidden = ds.length < 2 && !ds.some(x => !x.daVaoApp);
  const opt = ds.map(x => `<option value="${esc(x.ma)}" ${x.ma === ma ? 'selected' : ''}>${esc(x.ma)} · ${esc(x.ten)}${x.daVaoApp ? '' : ' (chưa vào app)'}</option>`).join('');
  const html = (ds.some(x => x.ma === ma) ? '' : `<option value="" selected>${esc(ma || 'Dự án')}</option>`) + opt;
  if (s.dataset.html !== html) { s.innerHTML = html; s.dataset.html = html; }
}
const _renderND = render;
render = function () { _renderND(); veChonDuAn(); };
document.addEventListener('change', e => {
  if (e.target.id !== 'chon-du-an') return;
  const ma = e.target.value; e.target.value = maMo(); if (ma && ma !== maMo()) moDuAn(ma);
});

function veTapDoan() {
  const ds = TD.so?.duAn || [], ma = maMo(), ho = !!window.showDirectoryPicker;
  const tt = x => x.khongThay ? '<span class="chip st-cham">Không thấy thư mục</span>' : x.ma === ma ? '<span class="chip st-xong">Đang mở</span>' : x.daVaoApp ? '<span class="chip st-lam">Đã vào app</span>' : '<span class="chip st-canh">Chưa vào app</span>';
  const tom = x => { const t = x.tomTat; if (!t) return ''; return [t.tmdt ? `${esc(t.tmdt.ct)}: ${typeof t.tmdt.gt === 'number' ? t.tmdt.gt.toLocaleString('vi-VN', { maximumFractionDigits: 3 }) : esc(t.tmdt.gt)} ${esc(t.tmdt.dv || '')}` : '', t.soViec ? `tiến độ ${t.pct}%/${t.keHoach}% KH` : '', t.cham ? `${t.cham} việc chậm` : '', t.lech ? `${t.lech} chỉ tiêu lệch` : '', t.mocTiep ? `mốc tiếp: ${esc(t.mocTiep.t)}` : ''].filter(Boolean).join(' · '); };
  return `<div class="the" style="grid-column:1/-1"><h3>Thư mục Tập đoàn và các dự án</h3>
    <p class="nho">${TD.goc ? `<span class="chip st-xong">Đã kết nối</span> <b>${esc(TD.goc.name)}</b>${TD.goc.isDrive ? ' (Google Drive)' : ''}${TD.so?.ngayQuet ? ` · quét lúc ${new Date(TD.so.ngayQuet).toLocaleString('vi-VN')}` : ''}`
      : TD.so ? '<span class="chip st-canh">Chưa kết nối</span> Đang dùng Sổ dự án lưu trên trình duyệt.' : '<span class="chip st-canh">Chưa kết nối</span> Kết nối thư mục chứa các thư mục dự án dạng <b>(N. MÃ) Tên dự án</b>.'}</p>
    <div class="cong-cu">${ho ? '<button class="nut" data-act="td-chon">Chọn thư mục Tập đoàn trên máy…</button>' : ''}
      <button class="nut ${TD.goc ? '' : 'chinh'}" data-act="td-drive">Kết nối Tập đoàn trên Google Drive</button>
      ${TD.goc ? `<button class="nut" data-act="td-quet">${TD.dang ? 'Đang quét…' : 'Quét lại'}</button>` : ''}</div>
    <div class="form"><label class="rong">Link thư mục Tập đoàn trên Drive (để trống: lấy thư mục cha của dự án đang mở trên Drive)<input id="td-link" value="${esc(LS.lay('td-link', ''))}" placeholder="https://drive.google.com/drive/folders/…"></label></div>
    ${ds.length ? `<div class="bang-wrap" style="margin-top:8px"><table class="td-bang"><thead><tr><th>Mã</th><th>Dự án</th><th>Loại hình</th><th>Trạng thái</th><th>Tóm tắt</th><th></th></tr></thead><tbody>
      ${ds.map(x => `<tr><td><b>${esc(x.ma)}</b></td><td>${esc(x.tenDayDu || x.ten)}<div class="muted nho">${esc(x.thuMuc)}</div></td><td>${esc(x.loai || '')}</td><td>${tt(x)}</td><td class="nho">${tom(x)}</td>
        <td>${x.khongThay || x.ma === ma ? '' : x.daVaoApp ? `<button class="nut nho" data-act="td-mo" data-ma="${esc(x.ma)}">Mở</button>` : `<button class="nut nho chinh" data-act="td-dua" data-ma="${esc(x.ma)}">Đưa vào app…</button>`}</td></tr>`).join('')}</tbody></table></div>` : ''}
    <p class="muted nho" style="margin-top:6px">App chỉ nhận dự án có thư mục trong thư mục Tập đoàn. Có thư mục dự án mới thì bấm "Quét lại" rồi "Đưa vào app". Sổ dự án, thư viện bước chuẩn và cơ sở VBPL dùng chung để trong <code>${esc(THU_MUC_CHUNG)}</code>.</p></div>`;
}
const _veCaiDatND = veCaiDat;
veCaiDat = function () {
  const h = _veCaiDatND(), i = h.indexOf('<div class="luoi hai">');
  return i < 0 ? h + veTapDoan() : h.slice(0, i + 22) + veTapDoan() + h.slice(i + 22);
};

Object.assign(HD, {
  async 'td-chon'() {
    try { const h = await window.showDirectoryPicker({ id: 'qlda-tap-doan', mode: 'readwrite' }); await ketNoiTapDoan(h); }
    catch (e) { if (e.name !== 'AbortError') thongBao('Không mở được thư mục: ' + e.message, 'loi'); }
  },
  async 'td-drive'() {
    const link = ($('#td-link')?.value || '').trim(); if (link) LS.dat('td-link', link);
    try {
      if (!GD.token || Date.now() > GD.het - 60000) await gdLayToken();
      let id = gdIdTuLink(link);
      if (!id && FS.goc?.isDrive) id = (await gdJson(`${GD_API}/${FS.goc.id}?fields=parents&supportsAllDrives=true`)).parents?.[0] || '';
      if (!id) return thongBao('Dán link thư mục Tập đoàn, hoặc mở một dự án trên Google Drive trước.', 'canh', 7000);
      const m = await gdJson(`${GD_API}/${id}?fields=id,name,mimeType&supportsAllDrives=true`);
      if (m.mimeType !== GD_FOLDER) return thongBao('Link này không phải thư mục.', 'loi');
      await ketNoiTapDoan(new GDDir(m.id, m.name));
    } catch (e) { thongBao('Không kết nối được thư mục Tập đoàn: ' + e.message, 'loi', 8000); }
  },
  'td-quet'() { quetTapDoan(true); },
  'td-mo'(el) { moDuAn(el.dataset.ma); },
  'td-dua'(el) { hoiDuaVaoApp(el.dataset.ma); },
  'dva-tao'(el) { const loai = $('#dva-loai')?.value || ''; dongModal(); duaVaoApp(el.dataset.data, loai); },
});

/* ---------------- khởi động: nối lại thư mục Tập đoàn trên máy (nếu trình duyệt còn quyền) ---------------- */
(async () => {
  if (document.readyState === 'loading') await new Promise(ok => document.addEventListener('DOMContentLoaded', ok, { once: true }));
  const h = await KHO.lay('tap-doan');
  if (h?.queryPermission) { try { if ((await h.queryPermission({ mode: 'readwrite' })) === 'granted') await ketNoiTapDoan(h, false); } catch { } }
  else { const tg = await KHO.lay('tap-doan-drive'); if (tg?.id) TD.cho = tg; }
  veChonDuAn();
})();
