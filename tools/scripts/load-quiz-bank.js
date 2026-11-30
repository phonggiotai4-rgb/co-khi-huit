/* ============================================================================
   NAP TOAN BO NGAN HANG CAU HOI DA TACH
   ----------------------------------------------------------------------------
   Dung thay cho: require(path.join(ROOT, "assets", "quiz-bank.js"))
   trong cac script kiem tra (sau khi ban gop assets/quiz-bank.js da bi xoa).

   Chay trong script khac:
     require(path.join(__dirname, "load-quiz-bank.js"));
   ========================================================================= */
"use strict";

var fs = require("fs");
var path = require("path");

var ROOT = path.join(__dirname, "..", "..");
var DIR = path.join(ROOT, "assets", "quiz-bank");

global.window = global;
global.CK = global.CK || {};

require(path.join(DIR, "core.js"));
fs.readdirSync(DIR)
  .filter(function (f) { return f.slice(-3) === ".js" && f !== "core.js" && f !== "counts.js"; })
  .sort()
  .forEach(function (f) { require(path.join(DIR, f)); });

module.exports = global.CK;
