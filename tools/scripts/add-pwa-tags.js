/* ============================================================================
   GẮN THẺ PWA VÀO MỌI TRANG HTML
   ----------------------------------------------------------------------------
   Chạy:  node tools/scripts/add-pwa-tags.js
   (an toàn để chạy nhiều lần — trang đã có thẻ sẽ được bỏ qua)

   Với mỗi file .html (trừ thư mục template / test / .git):
     • thêm <link rel="manifest">, theme-color, apple-touch-icon…
     • thêm <script src="<prefix>assets/pwa.js" defer>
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
  ];
  return lines.join(eol) + eol;
}

let changed = 0;
let skipped = 0;

for (const file of pages) {
  const rel = toPosix(path.relative(ROOT, file));
  const depth = rel.split("/").length - 1;
  const prefix = "../".repeat(depth);

  const source = fs.readFileSync(file, "utf8");
  if (source.includes("assets/pwa.js")) {
    skipped++;
    continue;
  }
  if (!/<\/head\s*>/i.test(source)) {
    console.warn("Bỏ qua (không có </head>): " + rel);
    skipped++;
    continue;
  }

  const eol = source.includes("\r\n") ? "\r\n" : "\n";
  const updated = source.replace(/<\/head\s*>/i, (m) => block(prefix, eol) + m);
  fs.writeFileSync(file, updated, "utf8");
  changed++;
}

console.log("Đã gắn thẻ PWA: " + changed + " trang");
console.log("Bỏ qua        : " + skipped + " trang");
