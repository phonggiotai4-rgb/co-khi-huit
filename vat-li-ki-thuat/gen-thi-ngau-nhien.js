/* ============================================================================
   SINH TRANG THI THỬ NGẪU NHIÊN CHO MÔN VẬT LÍ KĨ THUẬT
   ----------------------------------------------------------------------------
   Nguồn mẫu (chuẩn tham chiếu): qp-an/thi-QPAN1-ngau-nhien.html
     — trang thi thử 40 câu / 60 phút của môn Quốc phòng 1.

   Trang sinh ra GIỮ NGUYÊN giao diện + logic của bản mẫu (CSS, bố cục 2 pane,
   đồng hồ theo deadline thật, ưu tiên câu chưa từng làm, bộ lọc, lưới 2 cột,
   phím tắt, 2 modal nộp bài / kết quả, CK.recordHistory) và CHỈ thay phần
   nội dung của môn:
     • tiêu đề (thẻ <title> + thanh tiêu đề)
     • dòng mô tả bài thi (số câu trong ngân hàng + cấu trúc chương)
     • dòng "Mã thi"
     • ngân hàng câu hỏi: đọc CK.PART_QUIZ["vat-li-ki-thuat"] từ
       assets/quiz-bank/vat-li-ki-thuat.js (4 chương Chương 2–5, 290 câu)
       thay vì nhúng sẵn — luôn khớp với ngân hàng dùng cho luyện tập
     • nhãn "Nguồn: đề N" -> "Nguồn: chương N"
     • khoá localStorage nhớ câu đã gặp: qpan1_rng_v1 -> vlkt_rng_v1
     • metadata ghi lịch sử làm bài (slug / môn / nhóm môn / "Chương ngẫu nhiên")

   Ngoài ra sửa các lỗi hiển thị của bản mẫu:
     • giây của đồng hồ thiếu số 0 ở đầu ("01 : 00 : 0" -> "01 : 00 : 00")
     • ngân hàng Vật lí kĩ thuật có câu 2–5 phương án (không chỉ 4): lưới bên
       phải tự nới thành 5 cột A–E khi đề có câu 5 phương án, bảng đáp án và
       phím 1–5 / pick() chấp nhận đúng số phương án thực tế của từng câu.

   CÁCH DÙNG (chạy từ gốc site hoặc từ vat-li-ki-thuat/ đều được):
     node vat-li-ki-thuat/gen-thi-ngau-nhien.js
   Kết quả ghi ra: vat-li-ki-thuat/thi-vat-li-ki-thuat-ngau-nhien.html
   ========================================================================= */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SLUG = 'vat-li-ki-thuat';
const HERE = __dirname;                              /* .../vat-li-ki-thuat/ */
const SITE = path.resolve(HERE, '..');               /* .../  (gốc site)     */
const SRC = path.join(SITE, 'qp-an', 'thi-QPAN1-ngau-nhien.html');
const OUT = path.join(HERE, 'thi-vat-li-ki-thuat-ngau-nhien.html');

/* ---- kiểm tra nhanh ngân hàng luyện tập trước khi sinh ---- */
const ctx = { window: {} };
ctx.window.window = ctx.window;
vm.createContext(ctx);
['core.js', SLUG + '.js'].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(SITE, 'assets', 'quiz-bank', f), 'utf8'), ctx);
});
const bank = ctx.window.CK.PART_QUIZ[SLUG];
const chapters = Object.keys(bank).sort(function (a, b) {
  return parseInt(a.replace(/\D/g, ''), 10) - parseInt(b.replace(/\D/g, ''), 10);
});
const total = chapters.reduce(function (n, k) { return n + bank[k].length; }, 0);
if (chapters.join(',') !== 'chuong-2,chuong-3,chuong-4,chuong-5') {
  throw new Error('Cần 4 chương chuong-2..chuong-5, thấy ' + chapters.join(','));
}
if (total !== 290) throw new Error('Cần 290 câu, thấy ' + total);

let s = fs.readFileSync(SRC, 'utf8');
const eol = s.indexOf('\r\n') !== -1 ? '\r\n' : '\n';

/* Thay chuỗi và ĐẢM BẢO số lần xuất hiện đúng — lệch số lần thì báo lỗi
   (tránh âm thầm sửa nhầm chỗ khác trong bản mẫu). */
function rep(from, to, expect) {
  const c = s.split(from).length - 1;
  if (expect != null && c !== expect) {
    throw new Error('Cần ' + expect + ' lần xuất hiện của "' + from.slice(0, 70) + '" — tìm thấy ' + c);
  }
  s = s.split(from).join(to);
}

/* 1) Tiêu đề trang + thanh tiêu đề */
rep('QUỐC PHÒNG 1', 'VẬT LÍ KĨ THUẬT', 2);

/* 2) Dòng mô tả bài thi: số câu ngân hàng + cấu trúc */
rep('655 câu (đề 1–10)', total + ' câu (Chương 2–5)', 1);

/* 3) Dòng mã thi (bỏ phòng thi riêng của Quốc phòng) */
rep('Mã thi: Kỳ kiểm tra Quốc phòng 1 — Phòng: UNA302',
    'Mã thi: Kỳ kiểm tra Vật lí kĩ thuật', 1);

/* 4) Đồng hồ: giây phải đủ 2 chữ số */
rep("  return p(h) + ' : ' + p(m) + ' : ' + q;",
    "  return p(h) + ' : ' + p(m) + ' : ' + p(q);", 1);

/* 5) Khoá localStorage nhớ câu đã gặp — riêng của môn */
rep("var STORAGE_KEY = 'qpan1_rng_v1';", "var STORAGE_KEY = 'vlkt_rng_v1';", 1);

/* 6) Nguồn câu hỏi là chương, không phải đề */
rep("'Nguồn: đề ' + QUESTIONS[cur].s", "'Nguồn: chương ' + QUESTIONS[cur].s", 1);
rep('/* hiện "nguồn: đề N" dưới mỗi câu */', '/* hiện "nguồn: chương N" dưới mỗi câu */', 1);

/* 7) LETTERS: câu có nhiều hơn 4 phương án trong ngân hàng (tối đa 5) */
rep("var LETTERS = ['A','B','C','D'];", "var LETTERS = ['A','B','C','D','E'];", 1);

/* 8) Ngân hàng câu hỏi — đọc CK.PART_QUIZ["vat-li-ki-thuat"] lúc chạy */
const bankBlock = `/* ============================================================
   NGÂN HÀNG CÂU HỎI — nạp từ assets/quiz-bank/vat-li-ki-thuat.js (CK.PART_QUIZ["vat-li-ki-thuat"])
   ${total} câu / ${chapters.length} chương (Chương 2–5). Mỗi câu trong ngân hàng: { q, o:[2–5 phương án], a: chỉ số đáp án đúng, e }
   -> đổi sang dạng của trang này: { t: nội dung, o: [phương án], c: đáp án đúng, s: số chương }
   ============================================================ */
var BANK = (function () {
  var src = (window.CK && CK.PART_QUIZ && CK.PART_QUIZ['vat-li-ki-thuat']) || {};
  var out = [];
  Object.keys(src).forEach(function (pid, k) {
    var ch = parseInt(String(pid).replace(/^.*-(\\d+)$/, '$1'), 10);
    if (!isFinite(ch)) ch = k + 1;
    (src[pid] || []).forEach(function (q) {
      if (q && q.q && q.o && q.o.length >= 2 && q.o.length <= 5 && typeof q.a === 'number' && q.a >= 0 && q.a < q.o.length) {
        out.push({ t: q.q, o: q.o, c: q.a, s: ch });
      }
    });
  });
  return out;
})();`;

const bankStart = s.indexOf('/* ============================================================\n   NGÂN HÀNG CÂU HỎI');
const bankLineEnd = s.indexOf('\n', s.indexOf('var BANK = ['));
if (bankStart === -1 || bankLineEnd === -1) throw new Error('Không tìm thấy khối BANK trong bản mẫu');
s = s.slice(0, bankStart) + bankBlock + s.slice(bankLineEnd + 1);

/* 9) Nạp quiz-bank/vat-li-ki-thuat.js (CK.PART_QUIZ) trước history.js */
rep('<script src="../assets/history.js"></script>',
    '<script src="../assets/quiz-bank/core.js"></script>\n<script src="../assets/quiz-bank/' + SLUG + '.js"></script>\n<script src="../assets/history.js"></script>', 1);

/* 10) Ghi lịch sử làm bài: khai rõ môn + nhóm môn (trang này không nằm trong qp-an-*) */
rep(`  CK.recordHistory({
    total: TOTAL,
    correct: c,
    ratio: TOTAL ? Math.round((c / TOTAL) * 100) : 0,
    seconds: Math.max(0, EXAM_SECONDS - remain)
  });`,
`  CK.recordHistory({
    total: TOTAL,
    correct: c,
    ratio: TOTAL ? Math.round((c / TOTAL) * 100) : 0,
    seconds: Math.max(0, EXAM_SECONDS - remain)
  }, {
    slug: 'vat-li-ki-thuat',
    subject: 'VẬT LÍ KĨ THUẬT',
    cat: 'TOÁN HỌC & KHOA HỌC',
    catName: 'Toán học & Khoa học',
    part: 'chuong-ngau-nhien',
    partName: 'Chương ngẫu nhiên'
  });`, 1);

/* 11) Hỗ trợ câu 2–5 phương án (ngân hàng Vật lí kĩ thuật có 1 câu 5 phương án
       A–E, 1 câu 2 phương án, 1 câu 3 phương án thay vì luôn đủ 4) */

/* 11a) Lưới danh sách bên phải: vẽ đúng số nút đáp án của từng câu */
rep(`  for (var j = 0; j < 4; j++) {
    h += '<button type="button" class="qb' + (answers[i] === j ? ' on' : '') + '"'`,
`  var no = QUESTIONS[i].o.length;
  for (var j = 0; j < no; j++) {
    h += '<button type="button" class="qb' + (answers[i] === j ? ' on' : '') + '"'`, 1);

/* 11b) buildList(): thêm cột tiêu đề E (ẩn nếu đề không có câu 5 phương án) và
        bật class has-five trên lưới khi đề có câu >4 phương án */
rep(`function buildList() {
  var half = Math.ceil(TOTAL / 2);
  var html = '';
  for (var c = 0; c < 2; c++) {
    var from = c * half, to = Math.min(from + half, TOTAL);
    html += '<div class="qcol"><div class="colhd"><span>Câu</span><span>A</span>' +
            '<span>B</span><span>C</span><span>D</span></div>';
    for (var i = from; i < to; i++) html += rowHtml(i);
    html += '</div>';
  }
  elList.innerHTML = html;
}`,
`function buildList() {
  var half = Math.ceil(TOTAL / 2);
  var html = '';
  for (var c = 0; c < 2; c++) {
    var from = c * half, to = Math.min(from + half, TOTAL);
    html += '<div class="qcol"><div class="colhd"><span>Câu</span><span>A</span>' +
            '<span>B</span><span>C</span><span>D</span><span class="xe">E</span></div>';
    for (var i = from; i < to; i++) html += rowHtml(i);
    html += '</div>';
  }
  elList.innerHTML = html;
  elList.classList.toggle('has-five', QUESTIONS.some(function (q) { return q.o.length > 4; }));
}`, 1);

/* 11c) Phím tắt 1–5 và dòng hướng dẫn */
rep("else if (!submitted && e.key >= '1' && e.key <= '4') { pick(cur, +e.key - 1); }",
    "else if (!submitted && e.key >= '1' && e.key <= '5') { pick(cur, +e.key - 1); }", 1);
rep('1&ndash;4 chọn đáp án', '1&ndash;5 chọn đáp án', 1);

/* 11d) Bảng đáp án chính: vẽ đủ số phương án thực tế */
rep(`  var key = QUESTIONS[cur].c;
  for (var j = 0; j < 4; j++) {`,
`  var key = QUESTIONS[cur].c;
  var no = QUESTIONS[cur].o.length;
  for (var j = 0; j < no; j++) {`, 1);

/* 11e) pick(): nhận đáp án tới phương án cuối của câu hiện tại */
rep('  if (!isFinite(ai) || ai < 0 || ai > 3) return;',
    '  if (!isFinite(ai) || ai < 0 || ai >= QUESTIONS[qi].o.length) return;', 1);

/* 11f) CSS cho lưới 5 cột khi đề có câu 5 phương án */
rep(`  .qb.ans  { border-color: var(--ok); color: var(--ok); background: var(--ok-10); font-weight: 700; }`,
`  .qb.ans  { border-color: var(--ok); color: var(--ok); background: var(--ok-10); font-weight: 700; }

  /* Câu có 5 phương án (A–E): lưới danh sách nới thành 5 cột, nút nhỏ lại cho vừa */
  .colhd .xe { display: none; }
  .qgrid.has-five .colhd, .qgrid.has-five .qrow { grid-template-columns: 62px repeat(5, 1fr); }
  .qgrid.has-five .colhd .xe { display: block; }
  .qgrid.has-five .qb { width: 22px; height: 22px; font-size: 10.5px; }`, 1);

if (eol === '\r\n') s = s.replace(/\r?\n/g, '\r\n');

fs.writeFileSync(OUT, s, 'utf8');
console.log('Đã sinh: ' + OUT + ' (' + fs.statSync(OUT).size + ' bytes, ngân hàng ' + total + ' câu / ' + chapters.length + ' chương)');
