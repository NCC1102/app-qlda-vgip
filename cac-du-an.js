'use strict';
/* App QLDA – CÁC DỰ ÁN (1.12.0, nạp sau nhieu-du-an.js)
   - Màn "Các dự án": thẻ từng dự án trong Sổ dự án (ảnh, loại hình, tình trạng, chỉ tiêu chính, tiến độ, cảnh báo, dải mốc),
     thống kê theo nhóm loại hình, lọc theo nhóm. Chỉ đọc Sổ dự án (tóm tắt do từng dự án ghi khi mở) – không mở file của dự án khác.
   - Ảnh nhỏ (320px) của ảnh đại diện được ghi vào Sổ để máy khác cũng thấy.
   - Phân hệ: tab chuyên ngành bật theo loại hình (DM.loaiHinh[].phanHe), sửa được cho từng dự án (D.duAn.phanHe).
   - Báo cáo gộp: Excel các dự án từ Sổ, lưu vào "00. APP QLDA - CHUNG\bao-cao" (hoặc tải về). */

DM.phanHeTab = { gpmb: { ten: 'GPMB', view: 'gpmb', mo: 'Bồi thường, giải phóng mặt bằng, di chuyển mộ' } };
DM.phanHeKhac = { thueDat: 'Thuê đất, miễn giảm', ppa: 'Hợp đồng mua bán điện (PPA)' };
const phanHeDA = (a = D?.duAn) => Array.isArray(a?.phanHe) ? a.phanHe : (lhOf(a?.loai)?.phanHe || Object.keys(DM.phanHeTab));
const viewTat = () => { const on = new Set(phanHeDA()); return new Set(Object.entries(DM.phanHeTab).filter(([k]) => !on.has(k)).map(([, v]) => v.view)); };
const soTy = v => typeof v === 'number' ? v.toLocaleString('vi-VN', { maximumFractionDigits: 3 }) : esc(v ?? '');

/* ---------------- tóm tắt dự án đang mở ---------------- */
function tinhTomTat() {
  const tk = thongKe(), ct = chiTieuDA(), gd = gdMacDinh(), mocs = mocDA(gd);
  const moc = mocs.find(m => !['xong', 'na'].includes(m.lop));
  const gt = c => c?.chinh ? { ct: c.ct, gt: c.chinh.gt, dv: c.chinh.dv || '', loai: c.chinh.loai || '', ngay: c.chinh.ngay || '' } : null;
  const tm = DM.chiTieuChinh.map(c => ct.get(c)).find(c => c && /tổng mức/i.test(c.ct));
  return {
    tenDayDu: D.duAn.ten || D.duAn.tenNgan || '', loai: D.duAn.loai, dang: D.duAn.dang, tinhTrang: D.duAn.tinhTrang, phanHe: phanHeDA(),
    tomTat: {
      capNhat: D.capNhat || '', pct: Math.round(tk.thucTe || 0), keHoach: Math.round(tk.keHoach || 0), soViec: D.viec.length, cham: tk.cham.length,
      lech: [...ct.values()].filter(c => c.khac).length, tmdt: gt(tm),
      chinh: DM.chiTieuChinh.map(c => ct.get(c)).filter(Boolean).slice(0, 3).map(gt).filter(Boolean),
      gd, moc: mocs.map(m => ({ t: m.t, lop: m.lop, nhan: m.nhan })), mocTiep: moc ? { t: moc.t, nhan: moc.nhan } : null,
    },
  };
}
ghiTomTat = function () {
  const x = duAnSo(maMo()); if (!x || !D?.viec || D.tuGoc) return;
  try { Object.assign(x, tinhTomTat()); } catch (e) { console.warn('Tóm tắt dự án', e); }
};

// Ảnh nhỏ vào Sổ dự án (máy khác chưa mở dự án vẫn thấy ảnh trên thẻ).
const _napAnhCDA = napAnh;
napAnh = async function () {
  await _napAnhCDA();
  const x = duAnSo(maMo()); if (!x || !TT_DA.anh) return;
  const c = await KHO.lay(khoaAnh()), nguon = `${TT_DA.anhTen}|${c?.sua || ''}`;
  if (x.anh && x.anhNguon === nguon) return;
  try { x.anh = await thuNhoAnh(await (await fetch(TT_DA.anh)).blob(), 320); x.anhNguon = nguon; await ghiSo(); if (UI.view === 'cac-du-an') render(); } catch { }
};

/* ---------------- phân hệ: ẩn tab chuyên ngành không dùng ---------------- */
const _renderCDA = render;
render = function () {
  const tat = viewTat();
  if (tat.has(UI.view)) UI.view = 'tong-quan';
  _renderCDA();
  $$('#nav button').forEach(b => { b.hidden = tat.has(b.dataset.view) || (b.dataset.view === 'cac-du-an' && !(TD.so?.duAn?.length > 1)); });
};
const _suaDaCDA = SUA_THEM.da;
SUA_THEM.da = (el, id, f, gt) => { if (f === 'loai') delete D.duAn.phanHe; _suaDaCDA(el, id, f, gt); };

const _veThongTinCDA = VE_THEM['du-an'];
VE_THEM['du-an'] = function () {
  const on = new Set(phanHeDA()), rieng = Array.isArray(D.duAn.phanHe);
  return _veThongTinCDA() + `<div class="the" style="margin-top:12px"><h3>Phân hệ (tab chuyên ngành)</h3>
    <div class="cong-cu">${Object.entries(DM.phanHeTab).map(([k, v]) => `<button class="nut ${on.has(k) ? 'chinh' : ''}" data-act="ph-doi" data-k="${k}" title="${esc(v.mo)}">${on.has(k) ? '✓ ' : ''}Tab ${esc(v.ten)}</button>`).join('')}
      ${rieng ? '<button class="nut" data-act="ph-mac">Theo loại hình</button>' : ''}</div>
    <p class="muted nho">${rieng ? 'Đang đặt riêng cho dự án này.' : `Theo loại hình "${esc(D.duAn.loai || '—')}".`} Tắt tab thì dữ liệu vẫn giữ nguyên, chỉ ẩn khỏi thanh trên.
      Loại hình này còn gồm: ${(lhOf(D.duAn.loai)?.phanHe || []).filter(k => DM.phanHeKhac[k]).map(k => esc(DM.phanHeKhac[k])).join(', ') || 'không có phân hệ khác'} (chưa có tab riêng).</p></div>`;
};

/* ---------------- màn CÁC DỰ ÁN ---------------- */
function dsCacDuAn() {
  const ma = maMo();
  let ds = (TD.so?.duAn || []).filter(x => !x.khongThay);
  if (D?.viec && !D.tuGoc) {
    const mo = ds.find(x => x.ma === ma);
    if (mo) Object.assign(mo, tinhTomTat());
    else if (ma) ds = [{ ma, ten: D.duAn.tenNgan || D.duAn.ten || ma, daVaoApp: true, ...tinhTomTat() }, ...ds];
  }
  return ds.map(x => ({ ...x, nhom: lhOf(x.loai)?.nhom || 'Khác', dangMo: x.ma === ma }));
}
const tongTy = ds => ds.reduce((s, x) => s + (x.tomTat?.tmdt && /tỷ/i.test(x.tomTat.tmdt.dv) && typeof x.tomTat.tmdt.gt === 'number' ? x.tomTat.tmdt.gt : 0), 0);

function theDuAn(x) {
  const t = x.tomTat || {}, anh = x.dangMo && TT_DA.anh ? TT_DA.anh : x.anh;
  const n = (t.moc || []).length, tiep = (t.moc || []).findIndex(m => !['xong', 'na'].includes(m.lop));
  const canh = [t.cham ? `<span class="chip st-cham">${t.cham} việc chậm</span>` : '', t.lech ? `<span class="chip st-canh" title="Số Nội bộ/Dự kiến mới hơn khác số Pháp lý">${t.lech} chỉ tiêu lệch</span>` : '', !x.daVaoApp ? '<span class="chip st-canh">Chưa vào app</span>' : ''].join('');
  const nut = x.dangMo ? '<button class="nut nho" data-act="den" data-view="du-an">Xem dự án</button>'
    : x.daVaoApp ? `<button class="nut nho chinh" data-act="td-mo" data-ma="${esc(x.ma)}">Mở dự án</button>` : `<button class="nut nho chinh" data-act="td-dua" data-ma="${esc(x.ma)}">Đưa vào app…</button>`;
  return `<div class="the cda-the ${x.dangMo ? 'dang-mo' : ''}">
    ${anh ? `<img class="cda-anh" src="${anh}" alt="Ảnh ${esc(x.ten)}">` : `<div class="cda-anh trong"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${iconLoai(x.loai)}</svg></div>`}
    <div class="cda-than">
      <h3><span class="chip st-lam">${esc(x.ma)}</span> ${esc(x.tenDayDu || x.ten)}</h3>
      <div class="chips">${x.loai ? `<span class="chip">${esc(x.loai)}</span>` : ''}${x.tinhTrang ? `<span class="chip st-canh">${esc(x.tinhTrang)}</span>` : ''}${x.dangMo ? '<span class="chip st-xong">Đang mở</span>' : ''}</div>
      ${(t.chinh || []).length ? `<dl class="cda-so">${t.chinh.map(c => `<div><dt>${esc(c.ct)}</dt><dd>${soTy(c.gt)} ${esc(c.dv)}${c.loai && c.loai !== 'Pháp lý' ? ` <span class="muted nho">(${esc(c.loai)})</span>` : ''}</dd></div>`).join('')}</dl>` : x.daVaoApp ? '<p class="muted nho">Chưa có thông số.</p>' : ''}
      ${t.soViec ? `<div class="nho">Tiến độ <b>${t.pct}%</b> · kế hoạch ${t.keHoach}% · ${t.soViec} việc</div><div class="thanh"><i style="width:${Math.min(100, t.pct)}%"></i><i class="kh" style="width:${Math.min(100, t.keHoach)}%"></i></div>` : ''}
      ${n ? `<div class="moc-da gon" style="--n:${n};margin-top:8px">${t.moc.map((m, i) => `<span class="moc ${m.lop} ${i === tiep ? 'tiep' : ''}" title="${esc(m.t)} – ${esc(m.nhan)}"><i>${m.lop === 'xong' ? '✓' : m.lop === 'na' ? '–' : i + 1}</i></span>`).join('')}</div>
        <div class="nho muted">GĐ${t.gd || 1}${t.mocTiep ? ` · mốc tiếp: <b>${esc(t.mocTiep.t)}</b> – ${esc(t.mocTiep.nhan)}` : ' · đã qua hết mốc'}</div>` : ''}
      ${canh ? `<div class="chips" style="margin-top:8px">${canh}</div>` : ''}
      <div class="cda-chan"><span class="muted nho">${t.capNhat ? 'Số liệu ' + new Date(t.capNhat).toLocaleDateString('vi-VN') : ''}</span>${nut}</div>
    </div></div>`;
}

function veCacDuAn() {
  const tatCa = dsCacDuAn(), nhoms = [...new Set(tatCa.map(x => x.nhom))];
  if (UI.cdaNhom && !nhoms.includes(UI.cdaNhom)) UI.cdaNhom = '';
  const ds = UI.cdaNhom ? tatCa.filter(x => x.nhom === UI.cdaNhom) : tatCa;
  const vao = tatCa.filter(x => x.daVaoApp), ty = tongTy(tatCa), coTy = tatCa.filter(x => x.tomTat?.tmdt).length;
  const theoNhom = nhoms.map(n => { const d = tatCa.filter(x => x.nhom === n); return { n, d, ty: tongTy(d), cham: d.reduce((s, x) => s + (x.tomTat?.cham || 0), 0) }; });
  return `<h2>Các dự án</h2>
  ${TD.goc ? '' : `<div class="canh-hop">${TD.so ? 'Đang dùng Sổ dự án lưu trên trình duyệt (chưa kết nối thư mục Tập đoàn).' : 'Chưa kết nối thư mục Tập đoàn nên chỉ thấy dự án đang mở.'} <a href="#" data-act="den" data-view="cai-dat">Cài đặt → Thư mục Tập đoàn</a>.</div>`}
  <div class="luoi kpi">
    <div class="the"><span>Dự án</span><b>${tatCa.length}</b><span>${vao.length} đã vào app${tatCa.length > vao.length ? ` · ${tatCa.length - vao.length} chưa vào` : ''}</span></div>
    <div class="the"><span>Tổng mức đầu tư hiện hành</span><b>${ty ? soTy(ty) : '—'}</b><span>tỷ đồng · ${coTy}/${tatCa.length} dự án có số</span></div>
    <div class="the"><span>Việc chậm</span><b>${tatCa.reduce((s, x) => s + (x.tomTat?.cham || 0), 0)}</b><span>cộng các dự án</span></div>
    <div class="the"><span>Chỉ tiêu lệch</span><b>${tatCa.reduce((s, x) => s + (x.tomTat?.lech || 0), 0)}</b><span>Nội bộ khác Pháp lý</span></div></div>
  <div class="cong-cu" style="margin-bottom:12px">${nhoms.length > 1 ? `<span class="nhom-nut"><button class="${UI.cdaNhom ? '' : 'on'}" data-act="cda-nhom" data-v="">Tất cả (${tatCa.length})</button>${theoNhom.map(g => `<button class="${UI.cdaNhom === g.n ? 'on' : ''}" data-act="cda-nhom" data-v="${esc(g.n)}">${esc(g.n)} (${g.d.length})</button>`).join('')}</span>` : ''}
    <button class="nut" data-act="cda-excel">Xuất Excel các dự án</button>${TD.goc ? `<button class="nut" data-act="td-quet">${TD.dang ? 'Đang quét…' : 'Quét lại thư mục'}</button>` : ''}</div>
  <div class="cda-luoi">${ds.map(theDuAn).join('')}</div>
  ${theoNhom.length ? `<div class="the" style="margin-top:12px"><h3>Theo nhóm loại hình</h3><div class="bang-wrap"><table class="cda-bang"><thead><tr><th>Nhóm</th><th>Dự án</th><th>Loại hình</th><th class="num">TMĐT (tỷ đồng)</th><th class="num">Việc chậm</th></tr></thead><tbody>
    ${theoNhom.map(g => `<tr><td><b>${esc(g.n)}</b></td><td>${g.d.length}</td><td>${esc([...new Set(g.d.map(x => x.loai || '—'))].join(', '))}</td><td class="num">${g.ty ? soTy(g.ty) : '—'}</td><td class="num">${g.cham}</td></tr>`).join('')}</tbody></table></div>
    <p class="muted nho" style="margin-top:6px">Số liệu lấy từ Sổ dự án: mỗi dự án tự cập nhật tóm tắt khi được mở và sửa trong app. TMĐT là số chính hiện hành (Pháp lý mới nhất) trong file thông số của từng dự án.</p></div>` : ''}`;
}
VE_THEM['cac-du-an'] = veCacDuAn;

/* ---------------- báo cáo gộp ---------------- */
async function xuatExcelCacDuAn() {
  await napThuVien(XLSX_URL);
  const ds = dsCacDuAn(), wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([['Mã', 'Dự án', 'Nhóm', 'Loại hình', 'Tình trạng', 'TMĐT', 'Đơn vị', 'Loại số liệu', 'Tiến độ thực tế (%)', 'Kế hoạch (%)', 'Số việc', 'Việc chậm', 'Chỉ tiêu lệch', 'Mốc tiếp theo', 'Trạng thái mốc', 'Số liệu ngày', 'Trong app'],
    ...ds.map(x => { const t = x.tomTat || {}; return [x.ma, x.tenDayDu || x.ten, x.nhom, x.loai || '', x.tinhTrang || '', t.tmdt?.gt ?? '', t.tmdt?.dv || '', t.tmdt?.loai || '', t.soViec ? t.pct : '', t.soViec ? t.keHoach : '', t.soViec || 0, t.cham || 0, t.lech || 0, t.mocTiep?.t || '', t.mocTiep?.nhan || '', t.capNhat ? new Date(t.capNhat).toLocaleDateString('vi-VN') : '', x.daVaoApp ? 'Đã vào app' : 'Chưa vào app']; })]);
  ws['!cols'] = [8, 40, 16, 16, 24, 12, 10, 12, 10, 10, 8, 9, 9, 30, 24, 12, 13].map(wch => ({ wch }));
  XLSX.utils.book_append_sheet(wb, ws, 'Các dự án');
  const nhoms = [...new Set(ds.map(x => x.nhom))];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Nhóm', 'Số dự án', 'TMĐT (tỷ đồng)', 'Việc chậm'],
    ...nhoms.map(n => { const d = ds.filter(x => x.nhom === n); return [n, d.length, tongTy(d) || '', d.reduce((s, x) => s + (x.tomTat?.cham || 0), 0)]; })]), 'Theo nhóm');
  const ten = `${tenNgayFile()}. Bao cao cac du an.xlsx`, du = new Blob([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })]);
  if (TD.chung) {
    try { const dir = await TD.chung.getDirectoryHandle('bao-cao', { create: true }), w = await (await dir.getFileHandle(ten, { create: true })).createWritable(); await w.write(du); await w.close(); return thongBao(`Đã lưu ${THU_MUC_CHUNG}\\bao-cao\\${ten}`); }
    catch (e) { thongBao('Không ghi vào thư mục chung, tải về máy: ' + e.message, 'canh'); }
  }
  taiVe(ten, du, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}
const _veBaoCaoCDA = veBaoCao;
veBaoCao = function () {
  const h = _veBaoCaoCDA();
  if (!(TD.so?.duAn?.length > 1)) return h;
  return h + `<div class="the" style="margin-top:12px"><h3>Báo cáo các dự án</h3><ul class="ds">
    <li><span class="fill"><b>Excel các dự án</b><br><span class="muted nho">Mỗi dự án một dòng (TMĐT hiện hành, tiến độ, việc chậm, chỉ tiêu lệch, mốc tiếp theo) và sheet theo nhóm loại hình, lấy từ Sổ dự án. Lưu vào ${esc(THU_MUC_CHUNG)}\\bao-cao (hoặc tải về).</span></span><button class="nut" data-act="cda-excel">Xuất Excel</button></li>
    <li><span class="fill"><b>Màn Các dự án</b><br><span class="muted nho">Thẻ từng dự án và thống kê theo nhóm.</span></span><button class="nut" data-act="den" data-view="cac-du-an">Mở</button></li></ul></div>`;
};

Object.assign(HD, {
  'cda-nhom'(el) { UI.cdaNhom = el.dataset.v || ''; render(); },
  'cda-excel'() { xuatExcelCacDuAn().catch(e => thongBao('Không xuất được Excel: ' + e.message, 'loi', 8000)); },
  'ph-doi'(el) {
    const k = el.dataset.k, on = new Set(phanHeDA());
    on.has(k) ? on.delete(k) : on.add(k);
    D.duAn.phanHe = [...on]; ghiNhatKyChung(`Phân hệ ${DM.phanHeTab[k]?.ten || k}: ${on.has(k) ? 'bật' : 'tắt'}`); luu(); render();
  },
  'ph-mac'() { delete D.duAn.phanHe; ghiNhatKyChung('Phân hệ: theo loại hình'); luu(); render(); },
});
