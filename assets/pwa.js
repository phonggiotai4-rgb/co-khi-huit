/* ============================================================================
   CƠ KHÍ HUIT — Đăng ký PWA + hộp thoại "Cài đặt app"
   ----------------------------------------------------------------------------
   Nhúng vào mọi trang:  <script src="<prefix>assets/pwa.js" defer></script>
   • Đăng ký service worker ở GỐC site (sw.js) → mọi trang dùng chung cache.
   • window.HUIT_PWA: canInstall / promptInstall / isStandalone cho nút Cài đặt.
   • Chỉ đăng ký SW trên https hoặc localhost (giới hạn của trình duyệt).
   • Không bao giờ làm hỏng trang nếu trình duyệt không hỗ trợ.
   ========================================================================= */
(function () {
  "use strict";

  /* ── Hộp thoại cài đặt của trình duyệt (Chromium) ───────────────────────
     beforeinstallprompt chỉ bắn khi trình duyệt cho phép cài; giữ lại để
     nút "Cài đặt app" trên trang hướng dẫn gọi đúng lúc người dùng bấm. */
  var deferredPrompt = null;

  function fire(name) {
    try { document.dispatchEvent(new CustomEvent(name)); } catch (e) {}
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredPrompt = e;
    fire("huit:installable");
  });
  window.addEventListener("appinstalled", function () {
    deferredPrompt = null;
    fire("huit:installed");
  });

  window.HUIT_PWA = {
    canInstall: function () { return !!deferredPrompt; },
    isStandalone: function () {
      try {
        return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
          window.navigator.standalone === true;
      } catch (e) { return false; }
    },
    promptInstall: function () {
      if (!deferredPrompt) return Promise.resolve("unavailable");
      var prompt = deferredPrompt;
      deferredPrompt = null;
      prompt.prompt();
      return Promise.resolve(prompt.userChoice)
        .then(function (choice) { return choice ? choice.outcome : "dismissed"; })
        .catch(function () { return "dismissed"; });
    }
  };

  /* ── Service worker ──────────────────────────────────────────────────── */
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
