/*
 * Kiem tra ngan hang cau hoi da tach (assets/quiz-bank/):
 *  - moi <script src=".../assets/quiz-bank/*.js"> deu ton tai
 *  - du lieu tung mon khop voi ban day du trong assets/quiz-bank/
 *  - so cau hien thi (quizCount / partCount) khop
 *  - counts.js khop so cau thuc te
 *
 * Chay: node tools/scripts/verify-quiz-bank-split.js
 */
"use strict";

var fs = require("fs");
var path = require("path");
var vm = require("vm");

var root = path.resolve(__dirname, "..", "..");
var qbDir = path.join(root, "assets", "quiz-bank");

function newCtx() {
  var ctx = { window: {}, console: console };
  vm.createContext(ctx);
  return ctx;
}
function run(ctx, file) {
  vm.runInContext(fs.readFileSync(file, "utf8"), ctx, { filename: file });
  return ctx.window.CK || {};
}

function subjectFiles() {
  return fs.readdirSync(qbDir)
    .filter(function (f) { return f.slice(-3) === ".js" && f !== "core.js" && f !== "counts.js"; })
    .sort();
}

/* Ban day du: data.js + core + tat ca mon + ky nang so + counts */
var FULL_CTX = newCtx();
run(FULL_CTX, path.join(root, "assets", "data.js"));
run(FULL_CTX, path.join(qbDir, "core.js"));
subjectFiles().forEach(function (f) { run(FULL_CTX, path.join(qbDir, f)); });
run(FULL_CTX, path.join(root, "assets", "quiz-bank-ky-nang-so.js"));
run(FULL_CTX, path.join(qbDir, "counts.js"));
var FULL = FULL_CTX.window.CK;
var DATA = run(newCtx(), path.join(root, "assets", "data.js"));

function eq(a, b, p) {
  if (a === b) return null;
  if (typeof a !== typeof b) return p + ": type";
  if (a && b && typeof a === "object") {
    var ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return p + ": " + ka.length + " vs " + kb.length;
    for (var i = 0; i < ka.length; i++) {
      if (!(ka[i] in b)) return p + ": missing " + ka[i];
      var e = eq(a[ka[i]], b[ka[i]], p + "/" + ka[i]);
      if (e) return e;
    }
    return null;
  }
  return p + ": diff";
}

function walk(dir, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
    if (e.name === ".git" || e.name === "docs" || e.name === "TN-luyen-tap" || e.name === "assets") return;
    var p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.slice(-5) === ".html") out.push(p);
  });
}

var errors = [];

/* counts.js phai khop du lieu thuc te */
Object.keys(FULL.QUIZ).forEach(function (k) {
  if (FULL.QUIZ_COUNTS[k] !== FULL.QUIZ[k].length) {
    errors.push("counts.js: QUIZ " + k + " = " + FULL.QUIZ_COUNTS[k] + ", thuc te " + FULL.QUIZ[k].length);
  }
});
Object.keys(FULL.PART_QUIZ).forEach(function (k) {
  Object.keys(FULL.PART_QUIZ[k]).forEach(function (p) {
    if (!FULL.PART_COUNTS[k] || FULL.PART_COUNTS[k][p] !== FULL.PART_QUIZ[k][p].length) {
      errors.push("counts.js: PART " + k + "/" + p + " sai");
    }
  });
});

/* Ham dem phai ton tai */
["partQuiz", "quizCount", "partCount"].forEach(function (fn) {
  if (typeof FULL[fn] !== "function") errors.push("core.js: thieu CK." + fn);
});

var pages = [];
walk(root, pages);
var checked = 0;

pages.forEach(function (file) {
  var rel = path.relative(root, file).replace(/\\/g, "/");
  var text = fs.readFileSync(file, "utf8");
  var srcs = [];
  var re = /<script src="([^"]+)"><\/script>/g, m;
  while ((m = re.exec(text))) srcs.push(m[1]);

  var qb = srcs.filter(function (s) { return s.indexOf("assets/quiz-bank/") !== -1; });
  if (!qb.length) return;
  checked++;

  var base = path.dirname(file);
  qb.forEach(function (s) {
    if (!fs.existsSync(path.resolve(base, s))) errors.push(rel + ": thieu file " + s);
  });

  var ctx = newCtx();
  run(ctx, path.join(root, "assets", "data.js"));
  qb.forEach(function (s) { run(ctx, path.resolve(base, s)); });
  var CK = ctx.window.CK;

  /* Du lieu tung mon phai khop ban day du */
  Object.keys(CK.QUIZ).forEach(function (k) {
    var e = eq(FULL.QUIZ[k], CK.QUIZ[k], "QUIZ/" + k);
    if (e) errors.push(rel + ": " + e);
  });
  Object.keys(CK.PART_QUIZ).forEach(function (k) {
    var e = eq(FULL.PART_QUIZ[k], CK.PART_QUIZ[k], "PART/" + k);
    if (e) errors.push(rel + ": " + e);
  });

  /* So cau phai khop ban day du */
  var isIndex = rel === "index.html";
  var subjects = isIndex ? DATA.SUBJECTS : DATA.SUBJECTS.filter(function (s) {
    return CK.QUIZ[s.slug] !== undefined || CK.PART_QUIZ[s.slug] !== undefined;
  });
  subjects.forEach(function (s) {
    var got = CK.quizCount(s.slug);
    var want = FULL.quizCount(s.slug);
    if (got !== want) errors.push(rel + ": " + s.slug + " hien " + got + " cau, phai la " + want);
    CK.partsOf(s).forEach(function (p) {
      var g2 = CK.partCount(s.slug, p.id);
      var w2 = FULL.partCount(s.slug, p.id);
      if (g2 !== w2) errors.push(rel + ": " + s.slug + "/" + p.id + " hien " + g2 + ", phai la " + w2);
    });
  });
});

console.log("Da kiem tra " + checked + " trang co nap quiz-bank.");
if (errors.length) {
  console.log("LOI (" + errors.length + "):");
  errors.forEach(function (e) { console.log("  " + e); });
  process.exit(1);
}
console.log("OK - tat ca du lieu va so cau deu khop.");
