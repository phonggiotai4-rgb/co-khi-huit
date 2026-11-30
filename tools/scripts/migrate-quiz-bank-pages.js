/*
 * Chuyen cac trang tu assets/quiz-bank.js (ca ngan hang) sang
 * assets/quiz-bank/core.js + file cua dung mon.
 *
 * Cong cu MOT LAN: ban gop assets/quiz-bank.js da bi xoa, cac trang da
 * duoc chuyen. Chi chay lai neu khoi phuc ban gop tu git.
 *
 * Chay sau tools/scripts/split-quiz-bank.js:
 *   node tools/scripts/migrate-quiz-bank-pages.js
 */
"use strict";

var fs = require("fs");
var path = require("path");

var root = path.resolve(__dirname, "..", "..");
var qbDir = path.join(root, "assets", "quiz-bank");

var slugs = fs.readdirSync(qbDir)
  .filter(function (f) { return f.slice(-3) === ".js" && f !== "core.js" && f !== "counts.js"; })
  .map(function (f) { return f.slice(0, -3); })
  .sort();

function walk(dir, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
    if (e.name === ".git" || e.name === "docs" || e.name === "TN-luyen-tap" || e.name === "assets") return;
    var p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.slice(-5) === ".html") out.push(p);
  });
}

var files = [];
walk(root, files);

var tagRe = /<script src="((?:\.\.\/)?assets\/)quiz-bank\.js(?:\?[^"]*)?"><\/script>/;
var changed = [];

files.forEach(function (file) {
  var rel = path.relative(root, file).replace(/\\/g, "/");
  var text = fs.readFileSync(file, "utf8");
  var m = text.match(tagRe);
  if (!m) return;

  var prefix = m[1];
  var list;
  if (rel === "index.html") {
    list = ["core.js", "counts.js"];
  } else if (rel === "de-cuong-trac-nghiem.html") {
    list = ["core.js"].concat(slugs.map(function (s) { return s + ".js"; }));
  } else if (rel.indexOf("qp-an/") === 0) {
    list = ["core.js", (rel.indexOf("qpan1") !== -1 ? "qpan1" : "qpan2") + ".js"];
  } else {
    var slug = rel.split("/")[0];
    if (slugs.indexOf(slug) === -1) throw new Error("Khong co file mon cho " + rel);
    list = ["core.js", slug + ".js"];
  }

  var nl = text.indexOf("\r\n") !== -1 ? "\r\n" : "\n";
  var indent = (text.slice(0, m.index).match(/([ \t]*)$/) || ["", ""])[1];
  var replacement = list.map(function (f) {
    return '<script src="' + prefix + 'quiz-bank/' + f + '"></script>';
  }).join(nl + indent);

  text = text.replace(tagRe, replacement);

  if (rel === "index.html") {
    text = text.replace(/^[ \t]*<script src="assets\/quiz-bank-ky-nang-so\.js"><\/script>\r?\n/m, "");
  }

  fs.writeFileSync(file, text, "utf8");
  changed.push(rel + " -> " + list.length + " file");
});

/* Cap nhat cac script sinh trang thi ngau nhien. */
var genFiles = [];
(function findGen(dir) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
    if (e.name === ".git" || e.name === "docs" || e.name === "TN-luyen-tap" || e.name === "assets") return;
    var p = path.join(dir, e.name);
    if (e.isDirectory()) findGen(p);
    else if (e.name === "gen-thi-ngau-nhien.js") genFiles.push(p);
  });
})(root);

genFiles.forEach(function (file) {
  var rel = path.relative(root, file).replace(/\\/g, "/");
  var slug = rel.split("/")[0];
  var text = fs.readFileSync(file, "utf8");
  var old = '<script src="../assets/quiz-bank.js"></script>\\n<script src="../assets/history.js"></script>';
  var neu = '<script src="../assets/quiz-bank/core.js"></script>\\n<script src="../assets/quiz-bank/' + slug + '.js"></script>\\n<script src="../assets/history.js"></script>';
  if (text.indexOf(old) === -1) {
    console.warn("KHONG TIM THAY mau script trong " + rel);
    return;
  }
  fs.writeFileSync(file, text.split(old).join(neu), "utf8");
  changed.push(rel + " (generator)");
});

console.log("Da sua " + changed.length + " file:");
changed.forEach(function (c) { console.log("  " + c); });
