'use strict';
/* App QLDA – THÔNG TIN DỰ ÁN (1.10.0, nạp sau danh-muc.js và các file khác)
   - Thông số theo thời điểm: đọc "00. Thông tin dự án\thong-tin-du-an.xlsx" (sheet "Thông số": Ngày | Chỉ tiêu | Giá trị | Đơn vị | Loại số liệu | Căn cứ | Ghi chú).
     Mỗi lần thay đổi là một dòng mới; app lấy số Pháp lý mới nhất làm số chính, báo lệch khi số Nội bộ/Dự kiến mới hơn mà khác.
     Bản đọc được giữ trong D.duAn.thongSo {docLuc, tepSua, dong[], chiTieu[]} để xem khi chưa kết nối.
   - Ảnh đại diện: ảnh mới nhất trong "00. Thông tin dự án\01. Ảnh đại diện" → thu nhỏ, giữ trong IndexedDB.
   - Bộ mốc 2 giai đoạn theo loại hình (DM.boMoc): trạng thái lấy từ việc tiến độ có idcv, rồi từ tab Toàn bộ dự án, hoặc đặt tay (D.duAn.mocTay).
   - D.duAn thêm: ma, tenNgan, loai, dang, boMoc, tinhTrang, mocTay{}, thongSo{}. */

const XLSX_URL = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
const TT_DA = { dang: false, loi: '', anh: '', anhTen: '', daDoc: false };
const relThongTin = () => DM.thuMucThongTin + '\\' + DM.tepThongTin;

/* ---------------- mặc định cho dữ liệu cũ ---------------- */
function duAnMacDinh(d) {
  const a = d.duAn ||= {};
  if (!a.tenNgan && a.ten) a.tenNgan = a.ten.split(/\s+[–-]\s+/)[0];
  if (!a.ma) { const t = tachTenThuMucDuAn((d.caiDat?.duongDanGoc || '').split('\\').filter(Boolean).pop() || ''); if (t) a.ma = t.ma; }
  if (!a.loai) a.loai = doanLoaiHinh(a.ten || a.tenNgan || '');
  const lh = lhOf(a.loai);
  a.dang ||= lh?.dang || 'khu';
  a.boMoc ||= lh?.boMoc || 'khu';
  a.tinhTrang ||= '';
  a.mocTay ||= {};
  return d;
}
const _chuanHoaDA = chuanHoa;
chuanHoa = function (d) { return duAnMacDinh(_chuanHoaDA(d)); };
if (D) duAnMacDinh(D);
const tenDA = () => D?.duAn?.tenNgan || D?.duAn?.ten || 'dự án';
const khongDauGiuHoa = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
const tenDAFile = () => khongDauGiuHoa(tenDA()).replace(/[\\/:*?"<>|]/g, '-');

/* ---------------- đọc file thông số ---------------- */
function ngayXlsx(v) {
  if (v == null || v === '') return '';
  if (typeof v === 'number') return new Date(Math.round((v - 25569) * 864e5)).toISOString().slice(0, 10);
  if (v instanceof Date) return ngayTuMs(v.getTime());
  const s = String(v).trim();
  let m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/); if (m) return `${m[3]}-${pad(m[2])}-${pad(m[1])}`;
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return m[0];
  return '';
}
async function docThongTin(baoTin = false, ep = false) {
  if (!FS.ketNoi || TT_DA.dang) { if (baoTin && !FS.ketNoi) thongBao('Chưa kết nối thư mục dự án.', 'canh'); return; }
  TT_DA.dang = true;
  try {
    let f = null;
    try { f = await layFile(relThongTin()); } catch { TT_DA.loi = 'chua-co'; }
    if (f) {
      const cu = D.duAn.thongSo;
      if (ep || !cu || cu.tepSua !== f.lastModified) {
        await napThuVien(XLSX_URL);
        const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
        const ws = wb.Sheets['Thông số'] || wb.Sheets[wb.SheetNames[0]];
        const dong = [];
        for (const r of XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' }).slice(1)) {
          const [ngay, ct, gt, dv, loai, cc, gc] = r;
          if (!String(ct).trim() || gt === '') continue;
          dong.push({ ngay: ngayXlsx(ngay), ct: nfc(String(ct).trim()), gt: typeof gt === 'number' ? gt : String(gt).trim(), dv: String(dv || '').trim(), loai: String(loai || '').trim() || 'Nội bộ', cc: String(cc || '').trim(), gc: String(gc || '').trim() });
        }
        const wsDm = wb.Sheets['Danh mục chỉ tiêu'];
        const chiTieu = wsDm ? XLSX.utils.sheet_to_json(wsDm, { header: 1, defval: '' }).slice(1).filter(r => String(r[1]).trim()).map(r => [String(r[0]).trim(), nfc(String(r[1]).trim())]) : [];
        D.duAn.thongSo = { docLuc: new Date().toISOString(), tepSua: f.lastModified, dong, chiTieu };
        luu();
        if (baoTin) thongBao(`Đã đọc ${dong.length} dòng thông số dự án.`);
      } else if (baoTin) thongBao('File thông số chưa thay đổi từ lần đọc trước.');
      TT_DA.loi = '';
    } else if (baoTin) thongBao(`Chưa có file ${relThongTin()}.`, 'canh', 6000);
  } catch (e) { TT_DA.loi = e?.message || String(e); if (baoTin) thongBao('Không đọc được file thông số: ' + TT_DA.loi, 'loi', 6000); }
  TT_DA.dang = false; TT_DA.daDoc = true;
  await napAnh();
  render();
}

// Chỉ tiêu → {ds (theo ngày), chinh (Pháp lý mới nhất, không có thì dòng mới nhất), khac (Nội bộ/Dự kiến mới hơn mà khác số chính), tuongLai[]}
function chiTieuDA() {
  const ts = D.duAn.thongSo, kq = new Map(); if (!ts?.dong?.length) return kq;
  const t = homNay(), m = new Map();
  for (const r of ts.dong) { if (!m.has(r.ct)) m.set(r.ct, []); m.get(r.ct).push(r); }
  for (const [ct, ds] of m) {
    ds.sort((a, b) => (a.ngay || '').localeCompare(b.ngay || ''));
    const qua = ds.filter(r => !r.ngay || r.ngay <= t);
    const pl = [...qua].reverse().find(r => r.loai === 'Pháp lý'), nb = [...qua].reverse().find(r => r.loai !== 'Pháp lý');
    const chinh = pl || qua[qua.length - 1] || null;
    const khac = pl && nb && (nb.ngay || '') >= (pl.ngay || '') && String(nb.gt) !== String(pl.gt) ? nb : null;
    kq.set(ct, { ct, ds, chinh, khac, tuongLai: ds.filter(r => r.ngay > t) });
  }
  return kq;
}
const fmtGt = r => r ? (typeof r.gt === 'number' ? r.gt.toLocaleString('vi-VN', { maximumFractionDigits: 3 }) : esc(r.gt)) + (r.dv ? ' ' + esc(r.dv) : '') : '—';
const LOP_LOAI = { 'Pháp lý': 'st-xong', 'Nội bộ': 'st-lam', 'Dự kiến': 'st-canh' };
// Căn cứ "TB 123/TB-ABC ngày …" → văn bản trong sổ có số bắt đầu bằng "123/TB-ABC".
function vbTuCanCu(cc) {
  const m = String(cc || '').match(/(\d{1,5})\s*\/\s*([A-ZĐa-zđ0-9][A-ZĐa-zđ0-9.\-]*)/); if (!m) return null;
  const k = boDau(m[1] + '/' + m[2]).replace(/\s/g, '');
  return D.vanBan.find(v => v.so && boDau(v.so).replace(/\s/g, '').startsWith(k)) || null;
}
const ccHtml = cc => { const v = vbTuCanCu(cc); return v ? `<a href="#" data-act="mo-vb" data-id="${esc(v.id)}" title="Mở văn bản trong sổ">${esc(cc)}</a>` : esc(cc); };
function dsChiTieuChuan() {
  const ds = [...DM.chiTieu];
  for (const [n, c] of D.duAn.thongSo?.chiTieu || []) if (!ds.some(x => x[1] === c)) ds.push([n || 'Khác', c]);
  return ds;
}

/* ---------------- ảnh đại diện ---------------- */
const khoaAnh = () => 'anh-dai-dien:' + (D.duAn.ma || 'du-an');
async function thuNhoAnh(blob, canh = 720) {
  const bmp = await createImageBitmap(blob), k = Math.min(1, canh / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); bmp.close?.();
  return c.toDataURL('image/jpeg', 0.82);
}
async function napAnh() {
  if (!D) return;
  if (!TT_DA.anh) { const c = await KHO.lay(khoaAnh()); if (c?.url) { TT_DA.anh = c.url; TT_DA.anhTen = c.ten; } }
  if (!FS.ketNoi) return;
  try {
    let dir = FS.goc;
    for (const p of [DM.thuMucThongTin, DM.thuMucAnh.daiDien]) dir = await conTheoTen(dir, p, 'dir');
    let tot = null;
    for await (const [ten, h] of dir.entries()) {
      if (h.kind !== 'file' || !/\.(jpe?g|png|webp)$/i.test(ten)) continue;
      const f = await h.getFile(); if (!tot || f.lastModified > tot.f.lastModified) tot = { ten, f };
    }
    if (!tot) { TT_DA.anh = ''; TT_DA.anhTen = ''; await KHO.dat(khoaAnh(), null); return; }
    const c = await KHO.lay(khoaAnh());
    if (c?.url && c.ten === tot.ten && c.sua === tot.f.lastModified) { TT_DA.anh = c.url; TT_DA.anhTen = c.ten; return; }
    const url = await thuNhoAnh(tot.f.blob ? await tot.f.blob() : tot.f);
    await KHO.dat(khoaAnh(), { ten: tot.ten, sua: tot.f.lastModified, url }); TT_DA.anh = url; TT_DA.anhTen = tot.ten;
  } catch { /* chưa có thư mục ảnh */ }
}
const anhDA = (lop = '') => TT_DA.anh ? `<img class="anh-da ${lop}" src="${TT_DA.anh}" alt="Ảnh ${esc(tenDA())}">`
  : `<div class="anh-da trong ${lop}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${iconLoai(D.duAn.loai)}</svg><span>${esc(D.duAn.ma || '')}</span></div>`;

/* ---------------- bộ mốc 2 giai đoạn ---------------- */
const gdMacDinh = () => DM.tinhTrangGd2.includes(D.duAn.tinhTrang) ? 2 : 1;
function mocDA(gd) {
  const t = homNay();
  return (boMocOf(D.duAn.boMoc)['gd' + gd] || []).map(m => {
    const k = m.ma || m.t, tay = D.duAn.mocTay[k];
    let tt = '', ngay = '', nguon = '';
    if (tay) { tt = tay.k; ngay = tay.d || ''; nguon = 'Đặt tay'; }
    else if (m.ma) {
      const vs = D.viec.filter(v => v.idcv === m.ma);
      if (vs.length) { tt = vs.every(v => trangThai(v) === 'Đã xong') ? 'done' : 'date'; ngay = vs.map(v => v.ketThuc).sort().pop() || ''; nguon = `Theo ${vs.length} việc tiến độ gắn ${m.ma}`; }
      else {
        const b = D.vongDoi?.buoc?.[m.ma];
        if (b?.tt === 'Đã xong') { tt = 'done'; ngay = b.ngay || ''; nguon = `Toàn bộ dự án: ${m.ma}`; }
        else if (b?.tt === 'Không áp dụng') { tt = 'na'; nguon = `Toàn bộ dự án: ${m.ma}`; }
        else if (b?.tt === 'Đang làm') { tt = 'run'; nguon = `Toàn bộ dự án: ${m.ma}`; }
      }
    }
    const lop = tt === 'done' ? 'xong' : tt === 'na' ? 'na' : tt === 'run' ? 'lam' : tt === 'date' ? (ngay && ngay < t ? 'tre' : 'kh') : '';
    const nhan = tt === 'done' ? 'Đã xong' + (ngay ? ' ' + fmtNgay(ngay) : '') : tt === 'na' ? 'Không áp dụng' : tt === 'run' ? 'Đang làm' : tt === 'date' ? (ngay < t ? 'Quá hạn ' : 'Dự kiến ') + fmtNgay(ngay) : 'Chưa có thông tin';
    return { ...m, k, tt, ngay, nguon, lop, nhan };
  });
}
function veMocDA(gd, gon = false) {
  const ds = mocDA(gd);
  let tiep = ds.findIndex(m => !['xong', 'na'].includes(m.lop)); if (tiep < 0) tiep = ds.length;
  return `<div class="moc-da ${gon ? 'gon' : ''}" style="--n:${ds.length || 1}">${ds.map((m, i) => `<button class="moc ${m.lop} ${i === tiep ? 'tiep' : ''}" data-act="${gon ? 'den' : 'moc-da'}" data-view="du-an" data-k="${esc(m.k)}" data-gd="${gd}"
      title="${esc(m.t)} – ${esc(m.nhan)}${m.nguon ? ' (' + esc(m.nguon) + ')' : ''}${m.ma ? ' · mã ' + esc(m.ma) : ''}"><i>${m.lop === 'xong' ? '✓' : m.lop === 'na' ? '–' : i + 1}</i>${gon ? '' : `<b>${esc(m.t)}</b><span>${esc(m.nhan)}</span>`}</button>`).join('')}</div>`;
}

/* ---------------- tab THÔNG TIN DỰ ÁN ---------------- */
function veThongTinDA() {
  if (FS.ketNoi && !TT_DA.daDoc && !TT_DA.dang) setTimeout(() => docThongTin(false), 0);
  const a = D.duAn, ts = a.thongSo, ct = chiTieuDA(), gd = UI.mocGd || gdMacDinh();
  const chinh = DM.chiTieuChinh.map(c => ct.get(c)).filter(Boolean).slice(0, 3);
  const nhomCT = new Map(DM.nhomChiTieu.map(n => [n, []]));
  const daXep = new Set();
  for (const [n, c] of dsChiTieuChuan()) if (ct.has(c)) { if (!nhomCT.has(n)) nhomCT.set(n, []); nhomCT.get(n).push(ct.get(c)); daXep.add(c); }
  const ngoai = [...ct.values()].filter(x => !daXep.has(x.ct));
  if (ngoai.length) nhomCT.set('Chỉ tiêu ngoài danh mục', ngoai);
  const lech = [...ct.values()].filter(x => x.khac);
  const dong = x => {
    const mo = UI.ttMo === x.ct, r = x.chinh;
    return `<tr class="${x.khac ? 'co-lech' : ''}"><td><b>${esc(x.ct)}</b></td><td class="gt ${typeof r?.gt === 'number' ? 'num' : ''}">${fmtGt(r)}${x.khac ? `<div class="lech">${esc(x.khac.loai)} ${fmtGNgay(x.khac)}: <b>${fmtGt(x.khac)}</b></div>` : ''}${x.tuongLai.length ? `<div class="muted nho">Sắp có hiệu lực: ${fmtGt(x.tuongLai[0])} từ ${fmtNgay(x.tuongLai[0].ngay)}</div>` : ''}</td>
      <td><span class="chip ${LOP_LOAI[r?.loai] || ''}">${esc(r?.loai || '')}</span></td><td class="nowrap">${fmtNgay(r?.ngay)}</td><td>${ccHtml(r?.cc)}${r?.gc ? `<div class="muted nho">${esc(r.gc)}</div>` : ''}</td>
      <td><button class="nut nho" data-act="tt-mo" data-k="${esc(encodeURIComponent(x.ct))}">${mo ? 'Ẩn' : `Lịch sử (${x.ds.length})`}</button></td></tr>
      ${mo ? `<tr class="lich-su"><td colspan="6"><ul class="ds">${[...x.ds].reverse().map(h => `<li><span class="nowrap" style="width:86px">${fmtNgay(h.ngay) || '—'}</span><span class="chip ${LOP_LOAI[h.loai] || ''}">${esc(h.loai)}</span><b style="min-width:120px">${fmtGt(h)}</b><span class="fill">${ccHtml(h.cc)}${h.gc ? ` <span class="muted">– ${esc(h.gc)}</span>` : ''}</span></li>`).join('')}</ul></td></tr>` : ''}`;
  };
  return `<h2>Thông tin dự án</h2>
  <div class="the da-dau">${anhDA()}
    <div class="da-ten"><h3>${esc(a.ten || 'Chưa đặt tên dự án')}</h3>
      <div class="chips">${a.ma ? `<span class="chip st-lam">${esc(a.ma)}</span>` : ''}${a.loai ? `<span class="chip">${esc(a.loai)}</span>` : ''}<span class="chip">${esc(DM.dang[a.dang]?.ten || a.dang)}</span>${a.tinhTrang ? `<span class="chip st-canh">${esc(a.tinhTrang)}</span>` : ''}</div>
      <div class="luoi kpi" style="margin:10px 0 0">${chinh.map(x => `<div><span class="muted nho">${esc(x.ct)}</span><b class="kpi-so">${fmtGt(x.chinh)}</b><span class="muted nho">${esc(x.chinh?.loai || '')} · ${fmtNgay(x.chinh?.ngay)}</span></div>`).join('') || '<p class="muted nho">Chưa có thông số – xem hướng dẫn bên dưới.</p>'}</div></div></div>
  <div class="the" style="margin-top:12px"><h3>Mốc dự án <span class="nhom-nut" style="margin-left:8px">${[1, 2].map(g => `<button class="${g === gd ? 'on' : ''}" data-act="moc-gd" data-v="${g}">${g === 1 ? 'GĐ1 · Pháp lý – chuẩn bị' : 'GĐ2 · Thi công – kinh doanh'}</button>`).join('')}</span></h3>
    ${veMocDA(gd)}
    <p class="muted nho">Bộ mốc "${esc(boMocOf(a.boMoc).ten)}". Trạng thái tự lấy theo mã thủ tục chuẩn: việc tiến độ có gắn mã, hoặc tab Toàn bộ dự án. Bấm vào một mốc để đặt tay (đã xong, dự kiến, không áp dụng).</p></div>
  <div class="the" style="margin-top:12px"><h3>Thông số dự án theo thời điểm</h3>
    ${lech.length ? `<div class="canh-hop"><b>${lech.length} chỉ tiêu có số Nội bộ/Dự kiến mới hơn khác số Pháp lý:</b> ${lech.map(x => esc(x.ct)).join('; ')}. Số chính là số Pháp lý (theo văn bản cơ quan nhà nước); khi văn bản điều chỉnh được ban hành, thêm dòng Pháp lý mới vào file.</div>` : ''}
    ${ct.size ? `<div class="bang-wrap"><table class="bang da-bang"><colgroup><col style="width:21%"><col style="width:27%"><col style="width:84px"><col style="width:92px"><col><col style="width:96px"></colgroup><thead><tr><th>Chỉ tiêu</th><th>Giá trị (số chính)</th><th>Loại</th><th>Ngày</th><th>Căn cứ</th><th></th></tr></thead><tbody>
      ${[...nhomCT].filter(([, ds]) => ds.length).map(([n, ds]) => `<tr class="nhom"><th colspan="6">${esc(n)}</th></tr>${ds.map(dong).join('')}`).join('')}</tbody></table></div>`
      : `<p>Chưa có thông số. Nhập vào file <code>${esc(relThongTin())}</code> trong thư mục dự án (mỗi lần thay đổi thêm một dòng: Ngày, Chỉ tiêu, Giá trị, Đơn vị, Loại số liệu, Căn cứ).</p>`}
    <p class="muted nho" style="margin-top:8px">${ts ? `Đọc lúc ${new Date(ts.docLuc).toLocaleString('vi-VN')} · ${ts.dong.length} dòng.` : ''} ${TT_DA.loi === 'chua-co' ? `<span class="canh-pt">Chưa thấy file ${esc(relThongTin())}.</span>` : TT_DA.loi ? `<span class="canh-pt">Lỗi đọc file: ${esc(TT_DA.loi)}</span>` : ''}</p>
    <div class="cong-cu"><button class="nut" data-act="tt-doc" ${FS.ketNoi ? '' : 'disabled title="Chưa kết nối thư mục"'}>${TT_DA.dang ? 'Đang đọc…' : 'Đọc lại file'}</button><button class="nut" data-act="mo-file" data-p="${esc(relThongTin())}">Mở file</button></div></div>
  <div class="luoi hai" style="margin-top:12px">
  <div class="the"><h3>Phân loại dự án</h3><div class="form">
    <label>Mã dự án<input data-sua="duAn" data-f="ma" value="${esc(a.ma)}"></label>
    <label>Tên ngắn (dùng trong tên file, báo cáo)<input data-sua="duAn" data-f="tenNgan" value="${esc(a.tenNgan)}"></label>
    <label>Loại hình<select data-sua="da" data-f="loai"><option value="">—</option>${DM.nhom.map(n => `<optgroup label="${esc(n)}">${DM.loaiHinh.filter(l => l.nhom === n).map(l => `<option ${l.ten === a.loai ? 'selected' : ''}>${esc(l.ten)}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <label>Dạng<select data-sua="duAn" data-f="dang">${Object.entries(DM.dang).map(([k, v]) => `<option value="${k}" ${k === a.dang ? 'selected' : ''}>${esc(v.ten)}</option>`).join('')}</select></label>
    <label>Bộ mốc<select data-sua="duAn" data-f="boMoc">${Object.entries(DM.boMoc).map(([k, v]) => `<option value="${k}" ${k === a.boMoc ? 'selected' : ''}>${esc(v.ten)}</option>`).join('')}</select></label>
    <label>Tình trạng<select data-sua="duAn" data-f="tinhTrang"><option value="">—</option>${DM.tinhTrang.map(t => `<option ${t === a.tinhTrang ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label></div>
    <p class="muted nho">Đổi loại hình thì dạng và bộ mốc đổi theo mặc định của loại hình (sửa lại được).</p></div>
  <div class="the"><h3>Ảnh và thư mục thông tin</h3>
    <p class="nho">App chỉ lấy ảnh trong thư mục <code>${esc(DM.thuMucThongTin)}</code>:</p>
    <ul class="nho" style="margin:4px 0 8px 18px;padding:0"><li><code>${esc(DM.thuMucAnh.daiDien)}</code> – ảnh thẻ dự án (nhiều ảnh thì lấy ảnh mới nhất)${TT_DA.anhTen ? `: <b>${esc(TT_DA.anhTen)}</b>` : ' – <span class="canh-pt">chưa có ảnh</span>'}</li>
      <li><code>${esc(DM.thuMucAnh.tienDo)}\\YYYY.MM.DD - mô tả</code> – ảnh hiện trường theo đợt</li><li><code>${esc(DM.thuMucAnh.phoiCanh)}</code> – phối cảnh, mặt bằng</li></ul>
    <p class="muted nho">Muốn đưa ảnh từ Brochure, flycam… lên app thì chép ảnh đã chọn vào đây rồi bấm "Đọc lại file".</p></div></div>`;
}
const fmtGNgay = r => r?.ngay ? fmtNgay(r.ngay) : '';
(window.VE_THEM ||= {})['du-an'] = veThongTinDA;

/* ---------------- sửa trường ---------------- */
(window.SUA_THEM ||= {}).da = (el, id, f, gt) => {
  if (f === 'loai') { D.duAn.loai = gt; const lh = lhOf(gt); if (lh) { D.duAn.dang = lh.dang; D.duAn.boMoc = lh.boMoc; } ghiNhatKyChung(`Loại hình dự án: ${gt}`); }
};

/* ---------------- Tổng quan: thẻ dự án ở đầu trang ---------------- */
const _veTongQuanDA = veTongQuan;
veTongQuan = function () {
  const h = _veTongQuanDA(), ct = chiTieuDA();
  if (!TT_DA.anh && !TT_DA._thuAnh) { TT_DA._thuAnh = true; napAnh().then(() => { if (TT_DA.anh && UI.view === 'tong-quan') render(); }); }
  const chinh = DM.chiTieuChinh.map(c => ct.get(c)).filter(Boolean).slice(0, 3);
  const gd = gdMacDinh(), lech = [...ct.values()].filter(x => x.khac).length;
  const the = `<div class="the da-dau gon">${anhDA('nho')}<div class="da-ten"><h3><a href="#" data-act="den" data-view="du-an">${esc(D.duAn.ten || 'Thông tin dự án')}</a>${D.duAn.loai ? ` <span class="chip">${esc(D.duAn.loai)}</span>` : ''}${D.duAn.tinhTrang ? ` <span class="chip st-canh">${esc(D.duAn.tinhTrang)}</span>` : ''}</h3>
    <div class="da-so">${chinh.map(x => `<span><span class="muted nho">${esc(x.ct)}</span> <b>${fmtGt(x.chinh)}</b></span>`).join('')}${lech ? `<span class="chip st-canh" title="Số Nội bộ mới hơn khác số Pháp lý">${lech} chỉ tiêu lệch</span>` : ''}</div>
    ${veMocDA(gd, true)}</div></div>`;
  const i = h.indexOf('</h2>');
  return i < 0 ? the + h : h.slice(0, i + 5) + the + h.slice(i + 5);
};

/* ---------------- Kiểm tra số liệu ---------------- */
const _kiemTraDA = kiemTraSoLieu;
kiemTraSoLieu = function () {
  const kq = _kiemTraDA(), ct = chiTieuDA(), chuan = new Set(dsChiTieuChuan().map(x => x[1]));
  for (const x of ct.values()) {
    if (x.khac) kq.push({ muc: 'Thông tin dự án', mucDo: 'canh', nd: `${x.ct}: số ${x.khac.loai} ${fmtGt(x.khac).replace(/<[^>]+>/g, '')} (${fmtNgay(x.khac.ngay)}) khác số Pháp lý ${String(fmtGt(x.chinh)).replace(/<[^>]+>/g, '')} (${x.chinh?.cc || ''}).` });
    if (!chuan.has(x.ct)) kq.push({ muc: 'Thông tin dự án', mucDo: 'canh', nd: `Chỉ tiêu "${x.ct}" chưa có trong danh mục chỉ tiêu.` });
  }
  for (const r of D.duAn.thongSo?.dong || []) {
    if (!DM.loaiSoLieu.includes(r.loai)) kq.push({ muc: 'Thông tin dự án', mucDo: 'canh', nd: `${r.ct}: loại số liệu "${r.loai}" không thuộc Pháp lý / Nội bộ / Dự kiến.` });
    if (!r.ngay) kq.push({ muc: 'Thông tin dự án', mucDo: 'canh', nd: `${r.ct}: dòng thiếu ngày.` });
    if (r.loai === 'Pháp lý' && !r.cc) kq.push({ muc: 'Thông tin dự án', mucDo: 'loi', nd: `${r.ct}: số Pháp lý ${fmtNgay(r.ngay)} chưa ghi căn cứ.` });
  }
  return kq;
};

/* ---------------- móc vào kết nối, quét hồ sơ ---------------- */
const _ketNoiThuMucDA = ketNoiThuMuc;
ketNoiThuMuc = async function (h) {
  await _ketNoiThuMucDA(h);
  if (!D.duAn.ma) { const t = tachTenThuMucDuAn(FS.goc?.name || ''); if (t) { D.duAn.ma = t.ma; luu(); } }
  TT_DA.daDoc = false; TT_DA.anh = ''; docThongTin(false);
};
if (typeof goiYHoSo === 'function') {
  const _goiYDA = goiYHoSo;
  goiYHoSo = function (f) {
    if (nfc(f.p).startsWith(nfc(DM.thuMucThongTin) + '\\')) return { kieu: 'ghi-nhan', nhan: 'Thông tin dự án', chiTiet: 'App tự đọc file thông số và ảnh đại diện (tab Dự án).' };
    return _goiYDA(f);
  };
}
if (typeof tuDongQuet === 'function') {
  const _tuDongQuetDA = tuDongQuet;
  tuDongQuet = async function () { await _tuDongQuetDA(); if (FS.ketNoi) docThongTin(false); };
}

Object.assign(HD, {
  'tt-doc'() { TT_DA.daDoc = false; docThongTin(true, true); },
  'tt-mo'(el) { const k = decodeURIComponent(el.dataset.k); UI.ttMo = UI.ttMo === k ? null : k; render(); },
  'moc-gd'(el) { UI.mocGd = +el.dataset.v; render(); },
  'moc-da'(el) {
    const gd = +el.dataset.gd, m = mocDA(gd).find(x => x.k === el.dataset.k); if (!m) return;
    const tay = D.duAn.mocTay[m.k];
    moModal(`Mốc: ${m.t}`, `<p class="nho">${esc(m.nhan)}${m.nguon ? ` <span class="muted">(${esc(m.nguon)})</span>` : ''}${m.ma ? `<br><span class="muted">Mã thủ tục chuẩn: ${esc(m.ma)} – gắn việc tiến độ với mã này để mốc tự cập nhật.</span>` : ''}</p>
      <div class="form"><label>Đặt tay<select id="moc-k"><option value="">Theo thủ tục (không đặt tay)</option><option value="done" ${tay?.k === 'done' ? 'selected' : ''}>Đã xong</option><option value="date" ${tay?.k === 'date' ? 'selected' : ''}>Dự kiến</option><option value="na" ${tay?.k === 'na' ? 'selected' : ''}>Không áp dụng</option></select></label>
      <label>Ngày<input type="date" id="moc-d" value="${esc(tay?.d || m.ngay || '')}"></label></div>`,
      [{ nhan: 'Lưu', act: 'moc-luu', data: m.k, chinh: true }, { nhan: 'Đóng', act: 'dong-modal' }]);
  },
  'moc-luu'(el) {
    const k = el.dataset.data, v = $('#moc-k').value, d = $('#moc-d').value;
    if (v === 'date' && !hopLeNgay(d)) return thongBao('Mốc dự kiến cần ngày.', 'canh');
    if (v) D.duAn.mocTay[k] = { k: v, d: hopLeNgay(d) ? d : '' }; else delete D.duAn.mocTay[k];
    ghiNhatKyChung(`Mốc dự án "${k}": ${v ? { done: 'Đã xong', date: 'Dự kiến', na: 'Không áp dụng' }[v] + (d ? ' ' + fmtNgay(d) : '') : 'theo thủ tục'}`);
    dongModal(); luu(); render();
  },
});
napAnh().then(() => { if (TT_DA.anh && ['tong-quan', 'du-an'].includes(UI.view)) render(); }).catch(() => { });
