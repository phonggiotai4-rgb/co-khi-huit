/* Server tinh de test local: node tools/scripts/serve.js [port] */
"use strict";
var http = require("http");
var fs = require("fs");
var path = require("path");

var root = path.resolve(__dirname, "..", "..");
var port = Number(process.argv[2] || 8080);
var mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4"
};

http.createServer(function (req, res) {
  var urlPath = decodeURIComponent(req.url.split("?")[0]);
  if (urlPath === "/") urlPath = "/index.html";
  var file = path.resolve(root, "." + urlPath);
  if (file.indexOf(root) !== 0) {
    res.writeHead(403); res.end("Forbidden"); return;
  }
  fs.readFile(file, function (err, buf) {
    if (err) { res.writeHead(404); res.end("Not found: " + urlPath); return; }
    res.writeHead(200, { "Content-Type": mime[path.extname(file).toLowerCase()] || "application/octet-stream" });
    res.end(buf);
  });
}).listen(port, "127.0.0.1", function () {
  console.log("Serving " + root + " at http://127.0.0.1:" + port);
});
