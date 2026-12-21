/* ============================================================================
   CƠ KHÍ HUIT — TIẾN ĐỘ HỌC TẬP (dùng chung, nạp sớm ở <head> mọi trang)
   ----------------------------------------------------------------------------
   CK.progress
     touch()        ghi nhận hôm nay có học (tự chạy khi mở trang học)
     summary()      { streak, best, totalDays, today, week[] }
     exportJSON()   toàn bộ localStorage của site → chuỗi JSON để sao lưu
     download()     tải file JSON về máy
     restore(text)  khôi phục từ JSON (THAY THẾ dữ liệu hiện tại)
     reset()        xoá toàn bộ tiến độ (giữ lựa chọn giao diện)

   Khoá dữ liệu:
     ck-activity-v1  { v:1, days:{ "YYYY-MM-DD": số lượt mở }, last: ts }

   Sao lưu lấy TOÀN BỘ localStorage của origin này (lịch sử làm bài, hồ sơ,
   GPA, câu đã gặp của đề ngẫu nhiên, unit tiếng Anh…) nên khôi phục là đầy đủ.
   ========================================================================= */
(function (g) {
  "use strict";

  var CK = g.CK = g.CK || {};

  var ACTIVITY_KEY = "ck-activity-v1";
  var HISTORY_KEY = "ck-history-v1";
  /* Đặt lại tiến độ không xoá lựa chọn sáng/tối — đó là giao diện, không phải tiến độ */
  var KEEP_ON_RESET = ["ck-theme"];

  /* Trang cài đặt / pháp lý: mở chỉ để xem, KHÔNG tính vào chuỗi ngày học.
     Nhờ vậy "Đặt lại tiến độ" ở trang Cá nhân xong tải lại vẫn là 0 ngày. */
  var META_PAGES = /^(ca-nhan|dieu-khoan|bao-mat|bao-loi)\.html$/i;

  function pad(n) { return String(n).padStart(2, "0"); }
  function dayKey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function startOfDay(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  function keyToDate(k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }

  function readJSON(key, fallback) {
    try {
      var raw = g.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, value) {
    try { g.localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }

  function readActivity() {
    var a = readJSON(ACTIVITY_KEY, null);
    if (!a || typeof a !== "object" || !a.days || typeof a.days !== "object") {
      a = { v: 1, days: {}, last: 0 };
    }
    /* Bỏ khoá ngày sai định dạng (dữ liệu nhập tay / file sao lưu hỏng) */
    Object.keys(a.days).forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) delete a.days[k];
    });
    return a;
  }
  function saveActivity(a) { writeJSON(ACTIVITY_KEY, a); }

  /* Lần đầu dùng tính năng: dựng lại các ngày học từ lịch sử làm bài sẵn có,
     để chuỗi ngày không bắt đầu từ 0 dù sinh viên đã ôn tập từ trước. */
  function seed(a) {
    if (Object.keys(a.days).length) return a;
    var hist = readJSON(HISTORY_KEY, []);
    if (Array.isArray(hist)) {
      hist.forEach(function (e) {
        var ts = Number(e && e.ts);
        if (!ts) return;
        var k = dayKey(new Date(ts));
        a.days[k] = (a.days[k] || 0) + 1;
      });
    }
    return a;
  }

  function touch() {
    if (META_PAGES.test((g.location.pathname.split("/").pop() || ""))) return null;
    var a = seed(readActivity());
    var k = dayKey(new Date());
    a.days[k] = (a.days[k] || 0) + 1;
    a.last = Date.now();
    saveActivity(a);
    try { g.document.dispatchEvent(new g.CustomEvent("ck:progress", { detail: { day: k } })); } catch (e) {}
    return k;
  }

  function currentStreak(days) {
    var n = 0;
    var cur = startOfDay(new Date());
    if (!days[dayKey(cur)]) cur.setDate(cur.getDate() - 1);
    while (days[dayKey(cur)]) { n++; cur.setDate(cur.getDate() - 1); }
    return n;
  }

  function bestStreak(days) {
    var keys = Object.keys(days).sort();
    var best = 0, run = 0, prev = null;
    keys.forEach(function (k) {
      var d = keyToDate(k);
      if (prev && Math.round((d - prev) / 86400000) === 1) run++;
      else run = 1;
      prev = d;
      if (run > best) best = run;
    });
    return best;
  }

  function lastWeek(days) {
    var out = [];
    var labels = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
    var base = startOfDay(new Date());
    for (var i = 6; i >= 0; i--) {
      var d = new Date(base);
      d.setDate(d.getDate() - i);
      var k = dayKey(d);
      out.push({
        key: k,
        label: labels[d.getDay()],
        count: days[k] || 0,
        active: !!days[k],
        today: i === 0
      });
    }
    return out;
  }

  function summary() {
    var a = seed(readActivity());
    var today = dayKey(new Date());
    return {
      streak: currentStreak(a.days),
      best: bestStreak(a.days),
      totalDays: Object.keys(a.days).length,
      today: a.days[today] || 0,
      week: lastWeek(a.days)
    };
  }

  /* ── Sao lưu / khôi phục ─────────────────────────────────────────────── */
  function storageKeys() {
    var keys = [];
    try {
      for (var i = 0; i < g.localStorage.length; i++) keys.push(g.localStorage.key(i));
    } catch (e) {}
    return keys;
  }

  function snapshot() {
    var data = {};
    storageKeys().forEach(function (k) {
      try { data[k] = g.localStorage.getItem(k); } catch (e) {}
    });
    return {
      app: "co-khi-huit",
      version: 1,
      exportedAt: new Date().toISOString(),
      page: g.location.href,
      data: data
    };
  }

  function exportJSON() { return JSON.stringify(snapshot(), null, 2); }

  function download() {
    var name = "co-khi-huit-tien-do-" + dayKey(new Date()) + ".json";
    var blob = new g.Blob([exportJSON()], { type: "application/json" });
    var url = g.URL.createObjectURL(blob);
    var a = g.document.createElement("a");
    a.href = url;
    a.download = name;
    g.document.body.appendChild(a);
    a.click();
    a.remove();
    g.setTimeout(function () { g.URL.revokeObjectURL(url); }, 1500);
    return name;
  }

  function restore(text) {
    var obj;
    try { obj = JSON.parse(text); }
    catch (e) { throw new Error("Nội dung không phải JSON hợp lệ."); }
    var data = obj && obj.data && typeof obj.data === "object" ? obj.data : obj;
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("JSON không đúng định dạng sao lưu.");
    }
    if (obj && obj.app && obj.app !== "co-khi-huit") {
      throw new Error("File sao lưu không phải của CƠ KHÍ HUIT.");
    }
    var keys = Object.keys(data).filter(function (k) {
      return data[k] !== null && data[k] !== undefined;
    });
    if (!keys.length) throw new Error("File sao lưu không có dữ liệu.");

    var old = snapshot().data;
    try {
      storageKeys().forEach(function (k) { g.localStorage.removeItem(k); });
      keys.forEach(function (k) {
        g.localStorage.setItem(k, typeof data[k] === "string" ? data[k] : JSON.stringify(data[k]));
      });
    } catch (e) {
      /* Ghi dở dang thì trả lại nguyên trạng trước khi khôi phục */
      try {
        storageKeys().forEach(function (k) { g.localStorage.removeItem(k); });
        Object.keys(old).forEach(function (k) { g.localStorage.setItem(k, old[k]); });
      } catch (e2) {}
      throw new Error("Không ghi được dữ liệu khôi phục (bộ nhớ trình duyệt có thể đầy).");
    }
    return { keys: keys.length, exportedAt: (obj && obj.exportedAt) || "" };
  }

  function reset() {
    var keep = {};
    KEEP_ON_RESET.forEach(function (k) {
      var v = g.localStorage.getItem(k);
      if (v !== null) keep[k] = v;
    });
    var keys = storageKeys();
    keys.forEach(function (k) { g.localStorage.removeItem(k); });
    Object.keys(keep).forEach(function (k) { g.localStorage.setItem(k, keep[k]); });
    return keys.length - Object.keys(keep).length;
  }

  CK.progress = {
    ACTIVITY_KEY: ACTIVITY_KEY,
    touch: touch,
    summary: summary,
    exportJSON: exportJSON,
    download: download,
    restore: restore,
    reset: reset,
    keys: storageKeys
  };

  /* Mở trang học nào cũng ghi nhận một lượt cho hôm nay. */
  touch();
})(window);
