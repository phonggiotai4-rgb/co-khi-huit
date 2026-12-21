/* ============================================================================
   GẮN THẺ PWA + SCRIPT DÙNG CHUNG VÀO MỌI TRANG HTML
   ----------------------------------------------------------------------------
   Chạy:  node tools/scripts/add-pwa-tags.js
   (an toàn để chạy nhiều lần — trang đã có thẻ sẽ được bỏ qua)

   Với mỗi file .html (trừ thư mục template / test / .git):
     • thêm <link rel="manifest">, theme-color, apple-touch-icon…
     • thêm <script src="<prefix>assets/pwa.js" defer>
     • thêm <script src="<prefix>assets/progress.js"> (CỐ Ý chặn: phải chạy
       trước script trong thân trang để trang dùng được CK.progress ngay)
   <prefix> = "../" theo đúng độ sâu thư mục của trang.
   ========================================================================= */
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const SKIP_DIRS = new Set([".git", ".vercel", "node_modules", "TN-luyen-tap", "tests"]);

const toPosix = (p) => p.split(path.sep).join("/");
const pages = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(full);
    } else if (entry.isFile() && path.extname(entry.name).toLowerCase() === ".html") {
      pages.push(full);
    }
  }
}
walk(ROOT);

function block(prefix, eol) {
  const lines = [
    "<!-- PWA: cài trang như app + học offline -->",
    '<link rel="manifest" href="' + prefix + 'manifest.json">',
    '<meta name="theme-color" content="#034EA2">',
    '<meta name="application-name" content="CƠ KHÍ HUIT">',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="default">',
    '<meta name="apple-mobile-web-app-title" content="CƠ KHÍ HUIT">',
    '<link rel="apple-touch-icon" href="' + prefix + 'assets/icons/apple-touch-icon.png">',
    '<script src="' + prefix + 'assets/pwa.js" defer></script>',
    '<script src="' + prefix + 'assets/progress.js"></script>',
  ];
  return lines.join(eol) + eol;
}

let changed = 0;
let skipped = 0;

for (const file of pages) {
  const rel = toPosix(path.relative(ROOT, file));
  const depth = rel.split("/").length - 1;
  const prefix = "../".repeat(depth);
  const eol = fs.readFileSync(file, "utf8").includes("\r\n") ? "\r\n" : "\n";

  let source = fs.readFileSync(file, "utf8");
  if (source.includes("assets/progress.js")) {
    skipped++;
    continue;
  }

  /* Trang đã gắn PWA từ trước: chỉ bổ sung progress.js ngay sau pwa.js */
  if (source.includes("assets/pwa.js")) {
    const tag = /<script src="[^"]*assets\/pwa\.js"[^>]*><\/script>/i;
    if (!tag.test(source)) {
      console.warn("Bỏ qua (không tìm thấy thẻ pwa.js): " + rel);
      skipped++;
      continue;
    }
    source = source.replace(tag, (m) => m + eol + '<script src="' + prefix + 'assets/progress.js"></script>');
    fs.writeFileSync(file, source, "utf8");
    changed++;
    continue;
  }

  if (!/<\/head\s*>/i.test(source)) {
    console.warn("Bỏ qua (không có </head>): " + rel);
    skipped++;
    continue;
  }

  const updated = source.replace(/<\/head\s*>/i, (m) => block(prefix, eol) + m);
  fs.writeFileSync(file, updated, "utf8");
  changed++;
}

console.log("Đã gắn thẻ dùng chung: " + changed + " trang");
console.log("Bỏ qua              : " + skipped + " trang");
