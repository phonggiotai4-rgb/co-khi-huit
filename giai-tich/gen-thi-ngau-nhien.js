/* ============================================================================
   SINH TRANG THI THỬ NGẪU NHIÊN CHO MÔN GIẢI TÍCH
   ----------------------------------------------------------------------------
   Nguồn mẫu (chuẩn tham chiếu): qp-an/thi-QPAN1-ngau-nhien.html
     — trang thi thử 40 câu / 60 phút của môn Quốc phòng 1.

   Trang sinh ra GIỮ NGUYÊN toàn bộ giao diện + logic của bản mẫu (CSS, bố cục
   2 pane, đồng hồ theo deadline thật, ưu tiên câu chưa từng làm, bộ lọc,
   lưới 2 cột, phím tắt, 2 modal nộp bài / kết quả, CK.recordHistory) và CHỈ
   thay phần nội dung của môn:
     • tiêu đề (thẻ <title> + thanh tiêu đề)
     • dòng mô tả bài thi (305 câu trong ngân hàng + 5 chương)
     • dòng "Mã thi"
     • ngân hàng câu hỏi: đọc CK.PART_QUIZ["giai-tich"] từ
       assets/quiz-bank/giai-tich.js (5 chương Chương 1–5, 305 câu)
       thay vì nhúng sẵn — luôn khớp với ngân hàng dùng cho luyện tập/đề cương
     • nhãn "Nguồn: đề N" -> "Nguồn: chương N"
     • khoá localStorage nhớ câu đã gặp: qpan1_rng_v1 -> gt_rng_v1
     • metadata ghi lịch sử làm bài (slug / môn / nhóm môn / "Chương ngẫu nhiên")
   Ngoài ra:
     • chèn MathJax để hiển thị công thức LaTeX trong ngân hàng Giải tích
     • sửa lỗi giây đồng hồ thiếu số 0 ở đầu ("01 : 00 : 0" -> "01 : 00 : 00")

   CÁCH DÙNG (chạy từ thư mục giai-tich/):
     node gen-thi-ngau-nhien.js
   Kết quả ghi ra: ./thi-giai-tich-ngau-nhien.html
   ========================================================================= */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SLUG = 'giai-tich';
const HERE = __dirname;                              /* .../giai-tich/          */
const SITE = path.resolve(HERE, '..');               /* .../  (gốc site)        */
const SRC = path.join(SITE, 'qp-an', 'thi-QPAN1-ngau-nhien.html');
const OUT = path.join(HERE, 'thi-giai-tich-ngau-nhien.html');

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
if (chapters.join(',') !== 'chuong-1,chuong-2,chuong-3,chuong-4,chuong-5') {
  throw new Error('Cần 5 chương chuong-1..chuong-5, thấy ' + chapters.join(','));
}
if (total !== 305) throw new Error('Cần 305 câu, thấy ' + total);
chapters.forEach(function (k) {
  bank[k].forEach(function (q, i) {
    if (!q || !q.q || !Array.isArray(q.o) || q.o.length !== 4 ||
        typeof q.a !== 'number' || q.a < 0 || q.a > 3) {
      throw new Error('Câu lỗi ở ' + k + ' #' + (i + 1));
    }
  });
});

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
rep('QUỐC PHÒNG 1', 'GIẢI TÍCH', 2);

/* 2) Dòng mô tả bài thi: số câu ngân hàng + cấu trúc */
rep('655 câu (đề 1–10)', total + ' câu (5 chương)', 1);

/* 3) Dòng mã thi (bỏ phòng thi riêng của Quốc phòng) */
rep('Mã thi: Kỳ kiểm tra Quốc phòng 1 — Phòng: UNA302',
    'Mã thi: Kỳ kiểm tra Giải tích', 1);

/* 4) Chèn MathJax sau meta viewport để hiển thị công thức LaTeX */
const MATHJAX = `<!-- MathJax for rendering mathematical notation -->
<script>
  window.MathJax = {
    tex: {
      inlineMath: [['$', '$'], ['\\\\(', '\\\\)']],
      displayMath: [['$$', '$$'], ['\\\\[', '\\\\]']],
      tags: 'ams',
      tagSide: 'right'
    },
    svg: { fontCache: 'global' }
  };
</script>
<script src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"></script>
`;
const VIEWPORT = '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>';
rep(VIEWPORT, VIEWPORT.replace('\n<title>', '\n' + MATHJAX + '<title>'), 1);

/* 4b) Gọi lại MathJax sau mỗi lần đổi câu / đồng bộ đáp án */
rep('  elOpts.innerHTML = optionsHtml();\n  elTotal.innerHTML = TOTAL;',
    '  elOpts.innerHTML = optionsHtml();\n' +
    '  if (window.MathJax && MathJax.typesetPromise) {\n' +
    '    MathJax.typesetPromise().catch(function(err){ console.log(err); });\n' +
    '  }\n' +
    '  elTotal.innerHTML = TOTAL;', 1);
rep('  elOpts.innerHTML = optionsHtml();\n  applyFilter();',
    '  elOpts.innerHTML = optionsHtml();\n' +
    '  if (window.MathJax && MathJax.typesetPromise) {\n' +
    '    MathJax.typesetPromise().catch(function(err){ console.log(err); });\n' +
    '  }\n' +
    '  applyFilter();', 1);

/* 5) Đồng hồ: giây phải đủ 2 chữ số */
rep("  return p(h) + ' : ' + p(m) + ' : ' + q;",
    "  return p(h) + ' : ' + p(m) + ' : ' + p(q);", 1);

/* 6) Khoá localStorage nhớ câu đã gặp — riêng của môn */
rep("var STORAGE_KEY = 'qpan1_rng_v1';", "var STORAGE_KEY = 'gt_rng_v1';", 1);

/* 7) Nguồn câu hỏi là chương, không phải đề */
rep("'Nguồn: đề ' + QUESTIONS[cur].s", "'Nguồn: chương ' + QUESTIONS[cur].s", 1);
rep('/* hiện "nguồn: đề N" dưới mỗi câu */', '/* hiện "nguồn: chương N" dưới mỗi câu */', 1);

/* 8) Ngân hàng câu hỏi — đọc CK.PART_QUIZ["giai-tich"] lúc chạy */
const bankBlock = `/* ============================================================
   NGÂN HÀNG CÂU HỎI — nạp từ assets/quiz-bank/giai-tich.js (CK.PART_QUIZ["giai-tich"])
   ${total} câu / ${chapters.length} chương (Chương 1–5). Mỗi câu trong ngân hàng: { q, o:[4 phương án], a: chỉ số đáp án đúng }
   -> đổi sang dạng của trang này: { t: nội dung, o: [phương án], c: đáp án đúng, s: số chương }
   ============================================================ */
var BANK = (function () {
  var src = (window.CK && CK.PART_QUIZ && CK.PART_QUIZ['giai-tich']) || {};
  var out = [];
  Object.keys(src).forEach(function (pid, k) {
    var ch = parseInt(String(pid).replace(/^.*-(\\d+)$/, '$1'), 10);
    if (!isFinite(ch)) ch = k + 1;
    (src[pid] || []).forEach(function (q) {
      if (q && q.q && q.o && q.o.length === 4 && typeof q.a === 'number' && q.a >= 0 && q.a <= 3) {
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

/* 9) Nạp quiz-bank/giai-tich.js (CK.PART_QUIZ) trước history.js */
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
    slug: 'giai-tich',
    subject: 'GIẢI TÍCH',
    cat: 'TOÁN HỌC & KHOA HỌC',
    catName: 'Toán học & Khoa học',
    part: 'chuong-ngau-nhien',
    partName: 'Chương ngẫu nhiên'
  });`, 1);

if (eol === '\r\n') s = s.replace(/\r?\n/g, '\r\n');

fs.writeFileSync(OUT, s, 'utf8');
console.log('Đã sinh: ' + OUT + ' (' + fs.statSync(OUT).size + ' bytes, ngân hàng ' + total + ' câu / ' + chapters.length + ' chương)');
