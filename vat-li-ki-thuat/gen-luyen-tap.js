/* SINH TRANG LUYỆN TẬP — VẬT LÍ KĨ THUẬT
   Mẫu: ../quan-tri-chat-luong/luyen-tap.html (một trang dùng chung, nhận ?d=chuong-N).
   Chỉ thay dữ liệu/nhãn môn; không đụng CSS, bố cục, luồng, chấm điểm.
   Dữ liệu: CK.PART_QUIZ["vat-li-ki-thuat"] trong ../assets/quiz-bank/vat-li-ki-thuat.js
   (4 chương: Chương 2–5, tổng 290 câu; chỉ số đáp án 0-based).
   Chạy: node vat-li-ki-thuat/gen-luyen-tap.js  (kết quả: vat-li-ki-thuat/luyen-tap.html) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const HERE = __dirname, SITE = path.resolve(HERE, '..');
const SLUG = 'vat-li-ki-thuat';
const SUBJECT = 'VẬT LÍ KĨ THUẬT', SUBJECT_TITLE = 'Vật lí kĩ thuật';
const CAT = 'TOÁN HỌC & KHOA HỌC', CAT_NAME = 'Toán học & Khoa học';

/* ---- nạp ngân hàng ---- */
const ctx = { window: {} }; ctx.window.window = ctx.window;
vm.createContext(ctx);
['core.js', SLUG + '.js'].forEach((f) => {
  vm.runInContext(fs.readFileSync(path.join(SITE, 'assets', 'quiz-bank', f), 'utf8'), ctx);
});
const bank = ctx.window.CK.PART_QUIZ[SLUG];
const ids = Object.keys(bank).sort((a, b) => parseInt(a.replace(/\D/g, '')) - parseInt(b.replace(/\D/g, '')));
if (ids.length !== 4) throw new Error('Cần 4 chương, thấy ' + ids.length);
const total = ids.reduce((n, k) => n + bank[k].length, 0);
if (total !== 290) throw new Error('Cần 290 câu, thấy ' + total);

function rep(s, from, to, expect) {
  const c = s.split(from).length - 1;
  if (c !== expect) throw new Error('Cần ' + expect + ' lần "' + from.slice(0, 60) + '" — thấy ' + c);
  return s.split(from).join(to);
}
const jsStr = (v) => JSON.stringify(v)
  .replace(/\u2028/g, '\\u2028')
  .replace(/\u2029/g, '\\u2029');

/* ================= luyen-tap.html ================= */
let s = fs.readFileSync(path.join(SITE, 'quan-tri-chat-luong', 'luyen-tap.html'), 'utf8');
const eol = s.includes('\r\n') ? '\r\n' : '\n';
s = s.replace(/\r\n/g, '\n');
s = rep(s, '<title>Quản trị chất lượng — Luyện tập | CƠ KHÍ HUIT</title>',
        '<title>' + SUBJECT_TITLE + ' — Luyện tập | CƠ KHÍ HUIT</title>', 1);
s = rep(s, '../index.html?m=quan-tri-chat-luong&mode=learn#lb',
        '../index.html?m=' + SLUG + '&mode=learn#lb', 1);
s = rep(s, "slug: 'quan-tri-chat-luong',", "slug: '" + SLUG + "',", 1);
s = rep(s, "subject: 'QUẢN TRỊ CHẤT LƯỢNG',", "subject: '" + SUBJECT + "',", 1);
s = rep(s, "cat: 'ĐẠI CƯƠNG LÝ LUẬN CHÍNH TRỊ & MÔN KHÁC',", "cat: '" + CAT + "',", 1);
s = rep(s, "catName: 'Đại cương lý luận chính trị & môn khác'", "catName: '" + CAT_NAME + "'", 1);
s = rep(s, "'Quản trị chất lượng — ' + PART_NAMES[partId]",
        "'" + SUBJECT_TITLE + " — ' + PART_NAMES[partId]", 1);
s = rep(s, "' — Quản trị chất lượng | CƠ KHÍ HUIT'",
        "' — " + SUBJECT_TITLE + " | CƠ KHÍ HUIT'", 1);

const names = ids.map(k => '    ' + JSON.stringify(k) + ': ' + JSON.stringify('Chương ' + parseInt(k.replace(/\D/g, '')))).join(',\n');
const bankJs = ids.map(k => '    ' + JSON.stringify(k) + ': [\n' + bank[k].map((q, i) =>
  '      { id: ' + (i + 1) + ', text: ' + jsStr(q.q) + ', options: ' + jsStr(q.o) + ', correct: ' + q.a + ' }').join(',\n') + '\n    ]').join(',\n');
if (/<\/script>/i.test(bankJs) || /<!--/.test(bankJs)) throw new Error('Dữ liệu chứa </script> hoặc <!--');

const a = s.indexOf('  /* ========================= CÂU HỎI =========================');
const b = s.indexOf('  const PART_PARAM = ');
if (a < 0 || b < 0) throw new Error('Không tìm thấy khối dữ liệu mẫu');
const block = '  /* ========================= CÂU HỎI =========================\n' +
  '     Nguồn: CK.PART_QUIZ["' + SLUG + '"] (assets/quiz-bank/' + SLUG + '.js) - ' + total + ' câu, ' + ids.length + ' chương.\n' +
  '     Chương đang làm lấy từ tham số ?d=chuong-N; thiếu hoặc sai thì mặc định chương đầu.\n' +
  '     Sinh tự động bởi vat-li-ki-thuat/gen-luyen-tap.js — không sửa tay. */\n' +
  '  const PART_NAMES = {\n' + names + '\n  };\n\n' +
  '  const BANK = {\n' + bankJs + '\n  };\n\n';
s = s.slice(0, a) + block + s.slice(b);
fs.writeFileSync(path.join(HERE, 'luyen-tap.html'), s.replace(/\n/g, eol), 'utf8');
console.log('Đã sinh vat-li-ki-thuat/luyen-tap.html (' + total + ' câu, ' + ids.length + ' chương)');
