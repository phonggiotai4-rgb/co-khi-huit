/*
 * Quan ly ngan hang cau hoi da tach trong assets/quiz-bank/.
 * - core.js    : khoi tao CK.QUIZ / CK.PART_QUIZ + cac ham dem
 * - <slug>.js  : chi chua du lieu cua mot mon
 * - counts.js  : so cau tung mon / tung bai, dung cho trang chu
 *
 * Chay: node tools/scripts/split-quiz-bank.js
 *
 * Hai che do:
 * 1. Con file gop assets/quiz-bank.js  -> tach ra tung mon (nhu cu).
 * 2. Khong con file gop               -> doc cac file mon hien co va
 *    sinh lai core.js + counts.js. Day la che do binh thuong: sua cau hoi
 *    truc tiep trong assets/quiz-bank/<mon>.js roi chay lai script nay.
 *
 * File mon nao dang la nguon du lieu that; script khong xoa file mon.
 */
"use strict";

var fs = require("fs");
var path = require("path");

var root = path.resolve(__dirname, "..", "..");
var outDir = path.join(root, "assets", "quiz-bank");
var combinedFile = path.join(root, "assets", "quiz-bank.js");

function loadFiles(files) {
  global.window = {};
  files.forEach(function (f) { require(f); });
  return global.window.CK || {};
}

function serialize(value) {
  return JSON.stringify(value)
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function subjectFiles() {
  return fs.readdirSync(outDir)
    .filter(function (f) { return f.slice(-3) === ".js" && f !== "core.js" && f !== "counts.js"; })
    .sort()
    .map(function (f) { return path.join(outDir, f); });
}

fs.mkdirSync(outDir, { recursive: true });

var legacy = fs.existsSync(combinedFile);
var CK = legacy
  ? loadFiles([combinedFile])
  : loadFiles([path.join(outDir, "core.js")].concat(subjectFiles()));

var slugs = [];
Object.keys(CK.QUIZ).forEach(function (s) { if (slugs.indexOf(s) === -1) slugs.push(s); });
Object.keys(CK.PART_QUIZ).forEach(function (s) { if (slugs.indexOf(s) === -1) slugs.push(s); });
slugs.sort();

/* Che do 1: tach tu file gop. Che do 2: file mon da la nguon, khong ghi de. */
if (legacy) {
  slugs.forEach(function (slug) {
    var body = '(function (g) {\n  "use strict";\n' +
      '  g.CK = g.CK || {};\n' +
      '  g.CK.QUIZ = g.CK.QUIZ || {};\n' +
      '  g.CK.PART_QUIZ = g.CK.PART_QUIZ || {};\n';
    if (CK.QUIZ[slug] !== undefined) {
      body += "  g.CK.QUIZ[" + JSON.stringify(slug) + "] = " + serialize(CK.QUIZ[slug]) + ";\n";
    }
    if (CK.PART_QUIZ[slug] !== undefined) {
      body += "  g.CK.PART_QUIZ[" + JSON.stringify(slug) + "] = " + serialize(CK.PART_QUIZ[slug]) + ";\n";
    }
    body += "})(window);\n";
    fs.writeFileSync(path.join(outDir, slug + ".js"), body, "utf8");
  });
}

var core = [
  '/* Khoi tao ngan hang cau hoi + cac ham dem. Nap TRUOC file mon. */',
  '(function (g) {',
  '  "use strict";',
  '  g.CK = g.CK || {};',
  '  g.CK.QUIZ = g.CK.QUIZ || {};',
  '  g.CK.PART_QUIZ = g.CK.PART_QUIZ || {};',
  '',
  '  g.CK.partQuiz = function (slug, partId) {',
  '    var m = g.CK.PART_QUIZ[slug];',
  '    return (m && m[partId]) || [];',
  '  };',
  '',
  '  g.CK.quizCount = function (slug) {',
  '    var s = g.CK.subjectBySlug ? g.CK.subjectBySlug(slug) : null;',
  '    var parts = s && g.CK.partsOf ? g.CK.partsOf(s) : [];',
  '    if (parts.length) {',
  '      var pc = g.CK.PART_COUNTS && g.CK.PART_COUNTS[slug];',
  '      var n = 0;',
  '      parts.forEach(function (p) {',
  '        var a = g.CK.partQuiz(slug, p.id);',
  '        n += a.length || (pc && pc[p.id]) || 0;',
  '      });',
  '      return n;',
  '    }',
  '    var q = g.CK.QUIZ[slug];',
  '    if (q) return q.length;',
  '    if (g.CK.QUIZ_COUNTS && g.CK.QUIZ_COUNTS[slug] != null) return g.CK.QUIZ_COUNTS[slug];',
  '    return 0;',
  '  };',
  '',
  '  g.CK.partCount = function (slug, partId) {',
  '    var a = g.CK.partQuiz(slug, partId);',
  '    if (a.length) return a.length;',
  '    var pc = g.CK.PART_COUNTS && g.CK.PART_COUNTS[slug];',
  '    return (pc && pc[partId]) || 0;',
  '  };',
  '})(window);',
  ''
].join("\n");
fs.writeFileSync(path.join(outDir, "core.js"), core, "utf8");

var quizCounts = {};
var partCounts = {};
Object.keys(CK.QUIZ).forEach(function (k) { quizCounts[k] = CK.QUIZ[k].length; });
Object.keys(CK.PART_QUIZ).forEach(function (k) {
  partCounts[k] = {};
  Object.keys(CK.PART_QUIZ[k]).forEach(function (p) {
    partCounts[k][p] = CK.PART_QUIZ[k][p].length;
  });
});

/* Ky nang so nam o file rieng (assets/quiz-bank-ky-nang-so.js) - chi lay so cau. */
var kyFile = path.join(root, "assets", "quiz-bank-ky-nang-so.js");
if (fs.existsSync(kyFile)) {
  var ky = loadFiles([kyFile]);
  Object.keys(ky.PART_QUIZ || {}).forEach(function (k) {
    partCounts[k] = {};
    Object.keys(ky.PART_QUIZ[k]).forEach(function (p) {
      partCounts[k][p] = ky.PART_QUIZ[k][p].length;
    });
  });
}

var counts = '(function (g) {\n  "use strict";\n  g.CK = g.CK || {};\n' +
  '  g.CK.QUIZ_COUNTS = ' + serialize(quizCounts) + ';\n' +
  '  g.CK.PART_COUNTS = ' + serialize(partCounts) + ';\n' +
  '})(window);\n';
fs.writeFileSync(path.join(outDir, "counts.js"), counts, "utf8");

if (legacy) {
  console.log("Da tach " + slugs.length + " mon tu assets/quiz-bank.js");
} else {
  console.log("Da doc " + slugs.length + " file mon trong assets/quiz-bank/");
}
console.log("core.js, counts.js");
