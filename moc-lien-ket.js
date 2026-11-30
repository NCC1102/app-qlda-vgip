'use strict';
/* App QLDA – VĂN BẢN, HỢP ĐỒNG THEO MỐC DỰ ÁN (1.13.0, nạp sau cac-du-an.js)
   - Mỗi mốc (DM.boMoc) có từ khoá (DM.mocTu): app tự gợi ý văn bản trong Sổ văn bản (trích yếu, số hiệu) và hợp đồng (nội dung) liên quan.
   - Gắn thêm hoặc bỏ gợi ý bằng tay: D.duAn.mocLK[k] = { vb:[id], hd:[id], bo:[id], kq:id|'-' } (k = mã thủ tục chuẩn hoặc tên mốc).
   - Văn bản kết quả (QĐ phê duyệt, TB kết quả thẩm định, giấy phép… của cơ quan nhà nước gửi đến) → mốc "Đã xong" theo ngày văn bản.
     Thứ tự lấy trạng thái: đặt tay → văn bản kết quả → việc tiến độ có mã → tab Toàn bộ dự án.
   - Ngăn văn bản, hợp đồng (drawer) có mục "Mốc dự án": xem mốc đang gắn, gắn vào mốc khác. */

// tu: từ khoá gợi ý (không dấu, chữ thường, regex). kq: mẫu văn bản kết quả; kqLoai: loại văn bản kết quả; kqDi: nhận cả văn bản đi (VD thông báo khởi công).
DM.mocTu = {
  'QHPK-09': { tu: 'quy hoach phan khu|qhpk|1/2000', kq: 'phe duyet.*(quy hoach phan khu|1/2000|qhpk)', kqLoai: ['Quyết định'] },
  'CTĐT-05': { tu: 'chu truong dau tu|chap thuan nha dau tu|ctdt', kq: 'chap thuan chu truong|quyet dinh chu truong', kqLoai: ['Quyết định'] },
  'QHCT-08': { tu: 'quy hoach chi tiet|qhct|1/500|tong mat bang', kq: 'phe duyet.*(quy hoach chi tiet|1/500|tong mat bang)', kqLoai: ['Quyết định'] },
  'CMĐSDĐ-14': { tu: 'giao dat|thue dat|chuyen muc dich' },
  'ĐTM-03': { tu: 'tac dong moi truong|\\bdtm\\b|giay phep moi truong', kq: 'phe duyet.*(tac dong moi truong|dtm)|giay phep moi truong', kqLoai: ['Quyết định', 'Giấy phép'] },
  'BCNCKT-03': { tu: 'nghien cuu kha thi|bcnckt|thiet ke co so', kq: 'ket qua tham dinh.*(bcnckt|nghien cuu kha thi)', kqLoai: ['Thông báo', 'Công văn'] },
  'PCCC-03': { tu: 'pccc|phong chay', kq: '(tham duyet|ket qua tham dinh).*(pccc|phong chay)', kqLoai: ['Giấy chứng nhận', 'Công văn', 'Thông báo'] },
  'XPXD-04': { tu: 'giay phep xay dung|gpxd', kq: 'giay phep xay dung', kqLoai: ['Giấy phép', 'Quyết định'] },
  'XPXD-03': { tu: 'ban ve thi cong|tkbvtc|bvtc', kq: '(ket qua tham dinh|phe duyet).*(bvtc|ban ve thi cong)', kqLoai: ['Thông báo', 'Quyết định', 'Công văn'] },
  'KC-01': { tu: 'khoi cong', kq: 'thong bao khoi cong|bien ban khoi cong|le khoi cong', kqLoai: ['Thông báo', 'Biên bản', 'Công văn'], kqDi: true },
  'ĐN-01': { tu: 'dau noi', kq: 'thoa thuan dau noi', kqLoai: ['Công văn', 'Thông báo', 'Hợp đồng'] },
  'Hoàn thành hạ tầng kỹ thuật': { tu: 'hoan thanh (xay dung )?ha tang|nghiem thu.*ha tang', kq: 'chap thuan ket qua nghiem thu|ket qua kiem tra cong tac nghiem thu', kqLoai: ['Thông báo', 'Công văn'] },
  'Nghiệm thu PCCC': { tu: 'nghiem thu.*(pccc|phong chay)', kq: 'ket qua nghiem thu.*(pccc|phong chay)', kqLoai: ['Thông báo', 'Công văn'] },
  'Đủ điều kiện kinh doanh': { tu: 'du dieu kien (dua vao )?kinh doanh|du dieu kien cho thue' },
  'Nghiệm thu hoàn thành': { tu: 'nghiem thu hoan thanh' },
  'Quyết toán dự án': { tu: 'quyet toan (du an|von dau tu)', kq: 'phe duyet quyet toan', kqLoai: ['Quyết định'] },
  'Quyết toán': { tu: 'quyet toan (du an|von dau tu)', kq: 'phe duyet quyet toan', kqLoai: ['Quyết định'] },
  'Bổ sung quy hoạch điện': { tu: 'quy hoach dien' },
  'COD (vận hành thương mại)': { tu: '\\bcod\\b|van hanh thuong mai' },
  'Hướng tuyến': { tu: 'huong tuyen' },
};
const reMoc = {};
const reCua = s => s ? (reMoc[s] ||= new RegExp(s, 'i')) : null;
const lkGoc = k => (D.duAn.mocLK ||= {})[k] ||= {};
const chuVb = v => boDau(`${v.trichYeu || ''} ${v.so || ''}`);
const chuHd = x => boDau(`${x.noiDung || ''} ${x.so || ''}`);

// Văn bản, hợp đồng của một mốc: gắn tay + gợi ý theo từ khoá, trừ mục đã bỏ.
function lienKetMoc(k) {
  const lk = D.duAn.mocLK?.[k] || {}, bo = new Set(lk.bo || []), tu = DM.mocTu[k] || {}, re = reCua(tu.tu);
  const gan = new Set([...(lk.vb || []), ...(lk.hd || [])]);
  const vb = D.vanBan.filter(v => !bo.has(v.id) && (gan.has(v.id) || (re && re.test(chuVb(v)))))
    .map(v => ({ ...v, tay: gan.has(v.id) })).sort((a, b) => (b.ngay || '').localeCompare(a.ngay || ''));
  const hd = (D.hopDong || []).filter(x => !bo.has(x.id) && (gan.has(x.id) || (re && re.test(chuHd(x)))))
    .map(x => ({ ...x, tay: gan.has(x.id) })).sort((a, b) => (b.ngay || '').localeCompare(a.ngay || ''));
  let kq = null;
  if (lk.kq && lk.kq !== '-') kq = vb.find(v => v.id === lk.kq) || null;
  else if (!lk.kq && tu.kq) {
    const rk = reCua(tu.kq);
    kq = vb.find(v => (tu.kqLoai || []).includes(v.loai) && (v.chieu === 'Đến' || (tu.kqDi && v.chieu === 'Đi')) && rk.test(chuVb(v)) && v.ngay) || null;
  }
  return { vb, hd, kq, tuDong: !lk.kq };
}

const _mocDALK = mocDA;
mocDA = function (gd) {
  return _mocDALK(gd).map(m => {
    const lk = lienKetMoc(m.k), r = { ...m, lk };
    if (!D.duAn.mocTay[m.k] && lk.kq && m.tt !== 'done') {
      Object.assign(r, { tt: 'done', ngay: lk.kq.ngay, lop: 'xong', nhan: 'Đã xong ' + fmtNgay(lk.kq.ngay), nguon: `Theo văn bản ${lk.kq.so || lk.kq.trichYeu}` });
    }
    return r;
  });
};
veMocDA = function (gd, gon = false) {
  const ds = mocDA(gd);
  let tiep = ds.findIndex(m => !['xong', 'na'].includes(m.lop)); if (tiep < 0) tiep = ds.length;
  return `<div class="moc-da ${gon ? 'gon' : ''}" style="--n:${ds.length || 1}">${ds.map((m, i) => `<button class="moc ${m.lop} ${i === tiep ? 'tiep' : ''}" data-act="${gon ? 'den' : 'moc-da'}" data-view="du-an" data-k="${esc(m.k)}" data-gd="${gd}"
      title="${esc(m.t)} – ${esc(m.nhan)}${m.nguon ? ' (' + esc(m.nguon) + ')' : ''}${m.ma ? ' · mã ' + esc(m.ma) : ''}${m.lk.vb.length + m.lk.hd.length ? ` · ${m.lk.vb.length} văn bản, ${m.lk.hd.length} hợp đồng` : ''}"><i>${m.lop === 'xong' ? '✓' : m.lop === 'na' ? '–' : i + 1}</i>${gon ? '' : `<b>${esc(m.t)}</b><span>${esc(m.nhan)}</span>${m.lk.vb.length + m.lk.hd.length ? `<em class="moc-lk">${m.lk.vb.length ? m.lk.vb.length + ' VB' : ''}${m.lk.vb.length && m.lk.hd.length ? ' · ' : ''}${m.lk.hd.length ? m.lk.hd.length + ' HĐ' : ''}</em>` : ''}`}</button>`).join('')}</div>`;
};

/* ---------------- hiển thị ---------------- */
const nhanVb = v => `${v.so ? esc(v.so) + ' – ' : ''}${esc(v.trichYeu || '(chưa có trích yếu)')}`;
const linkVb = (v, kq) => `<a href="#" data-act="moc-mo" data-kieu="vb" data-id="${esc(v.id)}" class="${kq ? 'moc-kq' : ''}" title="${esc(v.loai || '')} ${esc(v.chieu || '')} · ${fmtNgay(v.ngay)}">${nhanVb(v)}</a>`;
const linkHd = x => `<a href="#" data-act="moc-mo" data-kieu="hd" data-id="${esc(x.id)}" title="${esc(x.doiTac || '')}">${x.so ? esc(x.so) + ' – ' : ''}${esc(x.noiDung || '')}</a>`;

// Bảng "Hồ sơ theo mốc" trong tab Dự án (giai đoạn đang chọn).
function veHoSoMoc(gd) {
  const ds = mocDA(gd);
  return `<div class="the" style="margin-top:12px"><h3>Hồ sơ theo mốc – GĐ${gd}</h3>
    <div class="bang-wrap"><table class="moc-bang"><colgroup><col style="width:22%"><col style="width:120px"><col><col style="width:30%"></colgroup>
    <thead><tr><th>Mốc</th><th>Trạng thái</th><th>Văn bản</th><th>Hợp đồng</th></tr></thead><tbody>
    ${ds.map(m => `<tr><td><a href="#" data-act="moc-da" data-k="${esc(m.k)}" data-gd="${gd}"><b>${esc(m.t)}</b></a></td><td><span class="chip ${{ xong: 'st-xong', tre: 'st-cham', lam: 'st-lam', kh: 'st-lam' }[m.lop] || ''}">${esc(m.nhan)}</span></td>
      <td class="nho">${m.lk.vb.slice(0, 4).map(v => `<div>${v.id === m.lk.kq?.id ? '★ ' : ''}${linkVb(v, v.id === m.lk.kq?.id)} <span class="muted">${fmtNgay(v.ngay)}</span></div>`).join('')}${m.lk.vb.length > 4 ? `<a href="#" class="muted" data-act="moc-da" data-k="${esc(m.k)}" data-gd="${gd}">+${m.lk.vb.length - 4} văn bản khác</a>` : ''}${m.lk.vb.length ? '' : '<span class="muted">—</span>'}</td>
      <td class="nho">${m.lk.hd.map(x => `<div>${linkHd(x)}</div>`).join('') || '<span class="muted">—</span>'}</td></tr>`).join('')}</tbody></table></div>
    <p class="muted nho" style="margin-top:6px">App tự gợi ý theo trích yếu văn bản và nội dung hợp đồng; ★ là văn bản kết quả (mốc tính đã xong theo ngày văn bản). Bấm tên mốc để gắn thêm, bỏ gợi ý sai hoặc chọn văn bản kết quả. Trong ngăn văn bản, hợp đồng cũng gắn được vào mốc.</p></div>`;
}
const _veDuAnLK = VE_THEM['du-an'];
VE_THEM['du-an'] = function () {
  const h = _veDuAnLK(), dau = '<div class="the" style="margin-top:12px"><h3>Thông số dự án theo thời điểm', i = h.indexOf(dau);
  const bang = veHoSoMoc(UI.mocGd || gdMacDinh());
  return i < 0 ? h + bang : h.slice(0, i) + bang + h.slice(i);
};

// Hộp mốc: trạng thái, đặt tay, danh sách văn bản / hợp đồng, gắn thêm.
function veHopMoc(gd, k) {
  const m = mocDA(gd).find(x => x.k === k); if (!m) return;
  const tay = D.duAn.mocTay[m.k], lk = m.lk, kqId = lk.kq?.id, goc = D.duAn.mocLK?.[k] || {};
  const dsVb = [...D.vanBan].filter(v => !lk.vb.some(x => x.id === v.id)).sort((a, b) => (b.ngay || '').localeCompare(a.ngay || ''));
  const dsHd = (D.hopDong || []).filter(x => !lk.hd.some(y => y.id === x.id));
  const dongVb = v => `<li>${v.id === kqId ? '★ ' : ''}${linkVb(v, v.id === kqId)} <span class="muted">${esc(v.loai || '')} · ${fmtNgay(v.ngay)}${v.tay ? '' : ' · gợi ý'}</span>
    <span class="moc-nut">${v.id === kqId ? '' : `<button class="nut nho" data-act="moc-kq" data-k="${esc(k)}" data-gd="${gd}" data-id="${esc(v.id)}" title="Mốc tính đã xong theo ngày văn bản này">Là kết quả</button>`}<button class="nut nho xoa" data-act="moc-bo" data-k="${esc(k)}" data-gd="${gd}" data-id="${esc(v.id)}">Bỏ</button></span></li>`;
  moModal(`Mốc: ${m.t}`, `<p class="nho">${esc(m.nhan)}${m.nguon ? ` <span class="muted">(${esc(m.nguon)})</span>` : ''}${m.ma ? `<br><span class="muted">Mã thủ tục chuẩn: ${esc(m.ma)} – gắn việc tiến độ với mã này để mốc tự cập nhật.</span>` : ''}</p>
    <div class="form"><label>Đặt tay<select id="moc-k"><option value="">Theo hồ sơ, thủ tục (không đặt tay)</option><option value="done" ${tay?.k === 'done' ? 'selected' : ''}>Đã xong</option><option value="date" ${tay?.k === 'date' ? 'selected' : ''}>Dự kiến</option><option value="na" ${tay?.k === 'na' ? 'selected' : ''}>Không áp dụng</option></select></label>
      <label>Ngày<input type="date" id="moc-d" value="${esc(tay?.d || m.ngay || '')}"></label></div>
    <h4 class="moc-h">Văn bản (${lk.vb.length})</h4>
    ${lk.vb.length ? `<ul class="moc-ds">${lk.vb.map(dongVb).join('')}</ul>` : '<p class="muted nho">Chưa có văn bản.</p>'}
    <p class="muted nho">${kqId ? `Văn bản kết quả: <b>${esc(lk.kq.so || lk.kq.trichYeu)}</b>${lk.tuDong ? ' (tự nhận)' : ''}. <a href="#" data-act="moc-kq" data-k="${esc(k)}" data-gd="${gd}" data-id="-">Không lấy văn bản làm kết quả</a>` : goc.kq === '-' ? `Không lấy văn bản làm kết quả. <a href="#" data-act="moc-kq" data-k="${esc(k)}" data-gd="${gd}" data-id="">Để app tự nhận</a>` : 'Chưa có văn bản kết quả (QĐ phê duyệt, TB kết quả thẩm định, giấy phép…).'}</p>
    <h4 class="moc-h">Hợp đồng (${lk.hd.length})</h4>
    ${lk.hd.length ? `<ul class="moc-ds">${lk.hd.map(x => `<li>${linkHd(x)} <span class="muted">${esc(x.trangThai || '')}${x.tay ? '' : ' · gợi ý'}</span><span class="moc-nut"><button class="nut nho xoa" data-act="moc-bo" data-k="${esc(k)}" data-gd="${gd}" data-id="${esc(x.id)}">Bỏ</button></span></li>`).join('')}</ul>` : '<p class="muted nho">Chưa có hợp đồng.</p>'}
    <div class="form" style="margin-top:8px"><label class="rong">Gắn thêm văn bản<select id="moc-vb"><option value="">—</option>${dsVb.map(v => `<option value="${esc(v.id)}">${fmtNgay(v.ngay)} · ${v.so ? esc(v.so) + ' – ' : ''}${esc((v.trichYeu || '').slice(0, 90))}</option>`).join('')}</select></label>
      <label class="rong">Gắn thêm hợp đồng<select id="moc-hd"><option value="">—</option>${dsHd.map(x => `<option value="${esc(x.id)}">${esc(x.so || '')} – ${esc((x.noiDung || '').slice(0, 90))}</option>`).join('')}</select></label></div>
    ${(goc.bo || []).length ? `<p class="muted nho">Đã bỏ ${goc.bo.length} gợi ý. <a href="#" data-act="moc-hoan" data-k="${esc(k)}" data-gd="${gd}">Hiện lại</a></p>` : ''}`,
    [{ nhan: 'Lưu', act: 'moc-luu', data: m.k, chinh: true }, { nhan: 'Gắn', act: 'moc-them', data: `${gd}|${m.k}` }, { nhan: 'Đóng', act: 'dong-modal' }]);
}
const moLaiHop = el => { luu(); veHopMoc(+el.dataset.gd, el.dataset.k); render(); };

/* ---------------- ngăn văn bản, hợp đồng: mục Mốc dự án ---------------- */
function tatCaMoc() { return [1, 2].flatMap(gd => mocDA(gd).map(m => ({ ...m, gd }))); }
function veMocTrongNgan(kieu, id) {
  const ds = tatCaMoc(), co = ds.filter(m => m.lk[kieu].some(x => x.id === id));
  return `<div class="moc-ngan"><h4 class="moc-h">Mốc dự án</h4>
    ${co.length ? `<div class="chips">${co.map(m => `<span class="chip ${m.lk.kq?.id === id ? 'st-xong' : 'st-lam'}"><a href="#" data-act="moc-mo-moc" data-k="${esc(m.k)}" data-gd="${m.gd}">${m.lk.kq?.id === id ? '★ ' : ''}GĐ${m.gd} · ${esc(m.t)}</a> <a href="#" data-act="moc-bo" data-k="${esc(m.k)}" data-gd="${m.gd}" data-id="${esc(id)}" data-ngan="1" title="Bỏ khỏi mốc">✕</a></span>`).join('')}</div>` : '<p class="muted nho">Chưa gắn mốc nào.</p>'}
    <div class="form"><label class="rong">Gắn vào mốc<select data-sua="mocLK" data-id="${esc(id)}" data-f="${kieu}"><option value="">—</option>${ds.filter(m => !co.includes(m)).map(m => `<option value="${esc(m.k)}">GĐ${m.gd} · ${esc(m.t)}</option>`).join('')}</select></label></div></div>`;
}
const _drawerVbLK = drawerVb;
drawerVb = function (id) { const h = _drawerVbLK(id); return h ? h + veMocTrongNgan('vb', id) : h; };
const _drawerHdLK = drawerHd;
drawerHd = function (id) { const h = _drawerHdLK(id); return h ? h + veMocTrongNgan('hd', id) : h; };

function ganMoc(k, kieu, id) {
  const g = lkGoc(k); g[kieu] ||= [];
  if (!g[kieu].includes(id)) g[kieu].push(id);
  g.bo = (g.bo || []).filter(x => x !== id);
  ghiNhatKyChung(`Gắn ${kieu === 'vb' ? 'văn bản' : 'hợp đồng'} ${(kieu === 'vb' ? vb(id)?.so : hd(id)?.so) || id} vào mốc "${k}"`);
}
SUA_THEM.mocLK = (el, id, f, gt) => { if (gt) ganMoc(gt, f, id); };

Object.assign(HD, {
  'moc-da'(el) { veHopMoc(+el.dataset.gd || UI.mocGd || gdMacDinh(), el.dataset.k); },
  'moc-mo'(el) { dongModal(); UI.drawer = { kieu: el.dataset.kieu, id: el.dataset.id }; veDrawer(); },
  'moc-mo-moc'(el) { UI.drawer = null; veDrawer(); UI.view = 'du-an'; UI.mocGd = +el.dataset.gd; render(); veHopMoc(+el.dataset.gd, el.dataset.k); },
  'moc-bo'(el) {
    const g = lkGoc(el.dataset.k), id = el.dataset.id;
    g.vb = (g.vb || []).filter(x => x !== id); g.hd = (g.hd || []).filter(x => x !== id);
    if (!(g.bo ||= []).includes(id)) g.bo.push(id);
    if (g.kq === id) delete g.kq;
    ghiNhatKyChung(`Bỏ ${id} khỏi mốc "${el.dataset.k}"`);
    if (el.dataset.ngan) { luu(); render(); } else moLaiHop(el);
  },
  'moc-kq'(el) {
    const g = lkGoc(el.dataset.k), id = el.dataset.id;
    if (id) g.kq = id; else delete g.kq;
    if (id && id !== '-' && !(g.vb ||= []).includes(id)) g.vb.push(id);
    ghiNhatKyChung(`Mốc "${el.dataset.k}": ${id === '-' ? 'không lấy văn bản làm kết quả' : id ? 'văn bản kết quả ' + (vb(id)?.so || id) : 'tự nhận văn bản kết quả'}`);
    moLaiHop(el);
  },
  'moc-hoan'(el) { lkGoc(el.dataset.k).bo = []; moLaiHop(el); },
  'moc-them'(el) {
    const [gd, k] = el.dataset.data.split('|'), v = $('#moc-vb')?.value, h = $('#moc-hd')?.value;
    if (!v && !h) return thongBao('Chọn văn bản hoặc hợp đồng để gắn.', 'canh');
    if (v) ganMoc(k, 'vb', v); if (h) ganMoc(k, 'hd', h);
    moLaiHop({ dataset: { gd, k } });
  },
});
