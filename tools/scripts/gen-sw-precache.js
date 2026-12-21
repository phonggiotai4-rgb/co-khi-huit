/* ============================================================================
   SINH DANH SÁCH PRECACHE CHO SERVICE WORKER
   ----------------------------------------------------------------------------
   Chạy:  node tools/scripts/gen-sw-precache.js
   (không cần cài gì, chạy ngay trong thư mục dự án)

   Quét toàn bộ file web tĩnh (bám theo .vercelignore: bỏ tài liệu, script nội
   bộ, thư mục template…), rồi ghi vào sw.js:
     • CACHE_VERSION  = hash nội dung tất cả file → đổi khi bất kỳ file nào đổi
     • PRECACHE        = danh sách đường dẫn tương đối cần lưu để học offline

   Chạy lại script này sau mỗi lần thêm/sửa/xoá trang hoặc tài nguyên.
   ========================================================================= */
"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.join(__dirname, "..", "..");
const SW_FILE = path.join(ROOT, "sw.js");

/* Thư mục không phục vụ website (khớp .vercelignore) */
const SKIP_DIRS = new Set([".git", ".vercel", "node_modules", "docs", "TN-luyen-tap", "tests"]);
const SKIP_PATHS = new Set(["tools/scripts"]);

/* File không cần precache dù đúng phần mở rộng */
const SKIP_FILES = new Set([
  "sw.js",              // trình duyệt tự quản lý service worker
  "vercel.json",        // cấu hình deploy, không phải nội dung học
  "he-dieu-hanh-200.json",
  "he-dieu-hanh-questions.json",
  "ppnckh-questions.json",
  "latex-convert.js",
  "nap-latex.js",
]);

const EXTENSIONS = new Set([
  ".html", ".css", ".js", ".json",
  ".webp", ".png", ".svg", ".ico",
  ".woff", ".woff2", ".ttf", ".otf",
]);

const toPosix = (p) => p.split(path.sep).join("/");
const files = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = toPosix(path.relative(ROOT, full));

    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name) || SKIP_PATHS.has(rel)) continue;
      walk(full);
      continue;
    }
    if (!entry.isFile()) continue;
    if (SKIP_FILES.has(entry.name) || /^gen-.*\.js$/.test(entry.name)) continue;
    if (!EXTENSIONS.has(path.extname(entry.name).toLowerCase())) continue;

    files.push(rel);
  }
}

walk(ROOT);
files.sort();

if (!files.length) {
  console.error("Không tìm thấy file nào để precache.");
  process.exit(1);
}

/* Hash nội dung: đổi một byte trong bất kỳ file nào → đổi CACHE_VERSION */
const hash = crypto.createHash("sha1");
let totalBytes = 0;
for (const rel of files) {
  const buf = fs.readFileSync(path.join(ROOT, rel));
  totalBytes += buf.length;
  hash.update(rel);
  hash.update("\0");
  hash.update(crypto.createHash("sha1").update(buf).digest());
}
const version = hash.digest("hex").slice(0, 10);

const block = [
  "// BEGIN GENERATED",
  'const CACHE_VERSION = ' + JSON.stringify("huit-" + version) + ";",
  "const PRECACHE = [",
  ...files.map((rel) => "  " + JSON.stringify(rel) + ","),
  "];",
  "// END GENERATED",
].join("\n");

const source = fs.readFileSync(SW_FILE, "utf8");
const marker = /\/\/ BEGIN GENERATED[\s\S]*?\/\/ END GENERATED/;
if (!marker.test(source)) {
  console.error("sw.js thiếu marker BEGIN/END GENERATED.");
  process.exit(1);
}
fs.writeFileSync(SW_FILE, source.replace(marker, block), "utf8");

console.log("Đã ghi sw.js");
console.log("  Phiên bản : huit-" + version);
console.log("  Số file   : " + files.length);
console.log("  Dung lượng: " + (totalBytes / 1024 / 1024).toFixed(1) + " MB");
