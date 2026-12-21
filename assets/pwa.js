/* ============================================================================
   CƠ KHÍ HUIT — Đăng ký PWA
   ----------------------------------------------------------------------------
   Nhúng vào mọi trang:  <script src="<prefix>assets/pwa.js" defer></script>
   • Đăng ký service worker ở GỐC site (sw.js) → mọi trang dùng chung cache.
   • Chỉ chạy trên https hoặc localhost (giới hạn của trình duyệt).
   • Không bao giờ làm hỏng trang nếu trình duyệt không hỗ trợ.
   ========================================================================= */
(function () {
  "use strict";

  if (!("serviceWorker" in navigator)) return;

  var isLocal = location.hostname === "localhost" || location.hostname === "127.0.0.1";
  if (location.protocol !== "https:" && !(location.protocol === "http:" && isLocal)) return;

  // Tìm đúng vị trí file pwa.js để suy ra gốc site, dù trang nằm ở thư mục nào.
  var script = document.currentScript ||
    document.querySelector('script[src$="assets/pwa.js"]');
  if (!script || !script.src) return;

  var root;
  try {
    root = new URL("../", script.src);
  } catch (err) {
    return;
  }

  window.addEventListener("load", function () {
    navigator.serviceWorker
      .register(new URL("sw.js", root).href)
      .catch(function (err) {
        console.warn("[PWA] Không đăng ký được service worker:", err);
      });
  });
})();
