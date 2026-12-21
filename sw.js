/* ============================================================================
   CƠ KHÍ HUIT — Service Worker (PWA · học offline)
   ----------------------------------------------------------------------------
   • Precache TOÀN BỘ trang web: danh sách PRECACHE bên dưới được sinh tự động.
   • Cache-first cho tài nguyên cùng nguồn  → mở trang không cần mạng.
   • Google Fonts: stale-while-revalidate   → đã tải lần nào thì offline dùng lại.
   • Cập nhật: thêm/sửa file bất kỳ rồi chạy lại
       node tools/scripts/gen-sw-precache.js
     CACHE_VERSION đổi → service worker mới tải lại toàn bộ và xoá cache cũ.
   Lưu ý: service worker chỉ chạy khi trang được phục vụ qua http(s)
   (https hoặc localhost) — mở thẳng file:// sẽ không đăng ký được.
   ========================================================================= */
"use strict";

/* ── VÙNG TỰ SINH ────────────────────────────────────────────────────────────
   Không sửa tay khối giữa hai marker: gen-sw-precache.js sẽ ghi đè.
   ─────────────────────────────────────────────────────────────────────────── */
// BEGIN GENERATED
const CACHE_VERSION = "huit-0a62c58002";
const PRECACHE = [
  "anh-van-2/Luyentap-Extra-Activities-Unit_07.html",
  "anh-van-2/Luyentap-Extra-Activities-Unit_08.html",
  "anh-van-2/Luyentap-Extra-Activities-Unit_09.html",
  "anh-van-2/Luyentap-Extra-Activities-Unit_10.html",
  "anh-van-2/Luyentap-Extra-Activities-Unit_11.html",
  "anh-van-2/Luyentap-Extra-Activities-Unit_12.html",
  "anh-van-2/Luyentap-Mid-term-Units10-12.html",
  "anh-van-2/Luyentap-Mid-term-Units7-9.html",
  "anh-van-2/Luyentap-Unit 07.html",
  "anh-van-2/Luyentap-Unit_10.html",
  "anh-van-2/Luyentap-Unit_11.html",
  "anh-van-2/Luyentap-Unit_12.html",
  "anh-van-2/Luyentap-Unit_8.html",
  "anh-van-2/Luyentap-Unit_9.html",
  "anh-van-2/UNIT 10 MONEY AND SHOPPING.html",
  "anh-van-2/UNIT 11 A GLOBAL MARKET.html",
  "anh-van-2/UNIT 12 ENTERTAIN ME!.html",
  "anh-van-2/UNIT 7 HOMELIFE.html",
  "anh-van-2/UNIT 8 TECHNOLOGY.html",
  "anh-van-2/UNIT 9 HEALTHY LIFESTYLES.html",
  "anh-van-2/index.html",
  "assets/app.css",
  "assets/app.js",
  "assets/data.js",
  "assets/depth.css",
  "assets/depth.js",
  "assets/exam-card.js",
  "assets/hero-campus.webp",
  "assets/history.js",
  "assets/icons/apple-touch-icon.png",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/icons/icon-maskable-512.png",
  "assets/logo.png",
  "assets/progress.js",
  "assets/pwa.js",
  "assets/qpan1-explanations.js",
  "assets/qpan2-explanations.js",
  "assets/quiz-bank-ky-nang-so.js",
  "assets/quiz-bank/cam-bien-co-cau-chap-hanh.js",
  "assets/quiz-bank/chi-tiet-may.js",
  "assets/quiz-bank/chu-nghia-xa-hoi-khoa-hoc.js",
  "assets/quiz-bank/co-ky-thuat.js",
  "assets/quiz-bank/co-luu-chat.js",
  "assets/quiz-bank/cong-nghe-cnc.js",
  "assets/quiz-bank/core.js",
  "assets/quiz-bank/counts.js",
  "assets/quiz-bank/dai-so-tuyen-tinh.js",
  "assets/quiz-bank/dien-tu-cong-suat.js",
  "assets/quiz-bank/dieu-khien-logic-kha-trinh-plc.js",
  "assets/quiz-bank/dung-sai-lap-gap.js",
  "assets/quiz-bank/giai-tich.js",
  "assets/quiz-bank/he-dieu-hanh.js",
  "assets/quiz-bank/kinh-te-chinh-tri-mac-lenin.js",
  "assets/quiz-bank/ky-nang-giao-tiep.js",
  "assets/quiz-bank/ky-thuat-dien-tu.js",
  "assets/quiz-bank/ky-thuat-dien.js",
  "assets/quiz-bank/ky-thuat-nhiet.js",
  "assets/quiz-bank/ky-thuat-so.js",
  "assets/quiz-bank/lap-trinh-matlab.js",
  "assets/quiz-bank/lich-su-dang-cong-san-viet-nam.js",
  "assets/quiz-bank/logic-hoc-dai-cuong.js",
  "assets/quiz-bank/marketing-can-ban.js",
  "assets/quiz-bank/nguyen-ly-may.js",
  "assets/quiz-bank/phuong-phap-nghien-cuu-khoa-hoc.js",
  "assets/quiz-bank/phuong-phap-tinh.js",
  "assets/quiz-bank/qpan1.js",
  "assets/quiz-bank/qpan2.js",
  "assets/quiz-bank/quan-tri-chat-luong.js",
  "assets/quiz-bank/quan-tri-chuoi-cung-ung.js",
  "assets/quiz-bank/quan-tri-he-thong-mang-k14.js",
  "assets/quiz-bank/quan-tri-hoc.js",
  "assets/quiz-bank/robot-cong-nghiep.js",
  "assets/quiz-bank/suc-ben-vat-lieu.js",
  "assets/quiz-bank/thong-ke-cho-khoa-hoc-xa-hoi.js",
  "assets/quiz-bank/toan-ky-thuat.js",
  "assets/quiz-bank/triet-hoc-mac-lenin.js",
  "assets/quiz-bank/truyen-dong-thuy-luc-va-khi-nen.js",
  "assets/quiz-bank/tu-tuong-ho-chi-minh.js",
  "assets/quiz-bank/vat-li-dai-cuong.js",
  "assets/quiz-bank/vat-li-ki-thuat.js",
  "assets/quiz-bank/vat-lieu-ky-thuat.js",
  "assets/quiz-bank/vi-dieu-khien.js",
  "assets/quiz-bank/xac-suat-va-thong-ke.js",
  "assets/timetable.css",
  "assets/timetable.js",
  "bao-loi.html",
  "bao-mat.html",
  "ca-nhan.html",
  "chu-nghia-xa-hoi-khoa-hoc/luyen-tap.html",
  "chu-nghia-xa-hoi-khoa-hoc/quiz.html",
  "chu-nghia-xa-hoi-khoa-hoc/thi-chu-nghia-xa-hoi-khoa-hoc-ngau-nhien.html",
  "dai-so-tuyen-tinh/CHƯƠNG 1. MA TRẬN - ĐỊNH THỨC.html",
  "dai-so-tuyen-tinh/CHƯƠNG 4. ÁNH XẠ TUYẾN TÍNH.html",
  "dai-so-tuyen-tinh/CHƯƠNG 5. DẠNG TOÀN PHƯƠNG.html",
  "dai-so-tuyen-tinh/CHƯƠNG_2_HỆ_PHƯƠNG_TRÌNH_TUYẾN_TÍNH.html",
  "dai-so-tuyen-tinh/CHƯƠNG_3__KHÔNG_GIAN_VECTOR.html",
  "dai-so-tuyen-tinh/luyen-tap.html",
  "dai-so-tuyen-tinh/quiz.html",
  "dai-so-tuyen-tinh/thi-dai-so-tuyen-tinh-ngau-nhien.html",
  "de-cuong-trac-nghiem.html",
  "dieu-khoan.html",
  "giai-tich/luyen-tap.html",
  "giai-tich/quiz.html",
  "giai-tich/thi-giai-tich-ngau-nhien.html",
  "he-dieu-hanh/luyen-tap.html",
  "he-dieu-hanh/quiz.html",
  "he-dieu-hanh/thi-he-dieu-hanh-ngau-nhien.html",
  "huong-dan-app.html",
  "index.html",
  "kinh-te-chinh-tri-mac-lenin/luyen-tap.html",
  "kinh-te-chinh-tri-mac-lenin/quiz.html",
  "kinh-te-chinh-tri-mac-lenin/thi-kinh-te-chinh-tri-mac-lenin-ngau-nhien.html",
  "ky-nang-giao-tiep/luyen-tap.html",
  "ky-nang-giao-tiep/quiz.html",
  "ky-nang-giao-tiep/thi-ky-nang-giao-tiep-ngau-nhien.html",
  "ky-nang-so/MODULE_1_KHAI_THÁC_DỮ_LIỆU_VÀ_THÔNG_TIN.html",
  "ky-nang-so/MODULE_2_GIAO_TIẾP_VÀ_HỢP_TÁC_TRONG_MÔI_TRƯỜNG_SỐ.html",
  "ky-nang-so/MODULE_3_SÁNG_TẠO_NỘI_DUNG_SỐ.html",
  "ky-nang-so/MODULE_4_AN TOÀN.html",
  "ky-nang-so/MODULE_5_GIẢI_QUYẾT_VẤN_ĐỀ.html",
  "ky-nang-so/MODULE_6_ỨNG_DỤNG_TRÍ_TUỆ_NHÂN_TẠO.html",
  "ky-nang-so/de-thi-thu-1-quiz.html",
  "ky-nang-so/de-thi-thu-2-quiz.html",
  "ky-nang-so/luyen-tap.html",
  "ky-nang-so/thi-chung-chi-ky-nang-so-ngau-nhien.html",
  "ky-thuat-dien-tu/Chuong_4_Linh_kien_dien_tu_vid.html",
  "ky-thuat-dien-tu/Chuong_5_Mach_nguon_on_ap_vid.html",
  "ky-thuat-dien-tu/Chuong_6_Mach_khuech_dai_dung_BJT_vid.html",
  "ky-thuat-dien-tu/Chuong_7_cac_mach_Op-Amp_vid.html",
  "ky-thuat-so/10-cau-on-tap-KTS/Câu 1 – Kỹ thuật số_ giải từng bước.html",
  "ky-thuat-so/10-cau-on-tap-KTS/Câu 10 – Kỹ thuật số_ JK-FF, 8 cạnh lên và chọn ngõ ra.html",
  "ky-thuat-so/10-cau-on-tap-KTS/Câu 2 – Kỹ thuật số_ lập bảng chân trị F1, F2.html",
  "ky-thuat-so/10-cau-on-tap-KTS/Câu 3 – Kỹ thuật số_ dạng chuẩn 1, rút gọn, sơ đồ mạch.html",
  "ky-thuat-so/10-cau-on-tap-KTS/Câu 4 – Kỹ thuật số_ chứng minh bằng bảng chân trị.html",
  "ky-thuat-so/10-cau-on-tap-KTS/Câu 5 – Kỹ thuật số_ chứng minh bằng đại số Boole.html",
  "ky-thuat-so/10-cau-on-tap-KTS/Câu 6 – Kỹ thuật số_ JK-FF và giản đồ xung.html",
  "ky-thuat-so/10-cau-on-tap-KTS/Câu 7 – Kỹ thuật số_ chứng minh bằng bảng chân trị 4 biến.html",
  "ky-thuat-so/10-cau-on-tap-KTS/Câu 8 – Kỹ thuật số_ biến đổi đại số Boole.html",
  "ky-thuat-so/10-cau-on-tap-KTS/Câu 9 – Kỹ thuật số_ chuẩn 2, bìa Karnaugh, sơ đồ mạch.html",
  "ky-thuat-so/bai-tap-on-tap/kts-ch0-quiz.html",
  "ky-thuat-so/bai-tap-on-tap/kts-ch1-quiz.html",
  "ky-thuat-so/bai-tap-on-tap/kts-ch2-quiz.html",
  "ky-thuat-so/bai-tap-on-tap/kts-ch3-quiz.html",
  "ky-thuat-so/bai-tap-on-tap/kts-ch4-quiz.html",
  "ky-thuat-so/bai-tap-on-tap/kts-ch5-quiz.html",
  "ky-thuat-so/ebook/Chuong0-khai-niem-ve-ky-thuat-so.html",
  "ky-thuat-so/ebook/Chuong1-cac-he-thong-so-dem.html",
  "ky-thuat-so/ebook/Chuong2-dai-so-boole-va-cac-cong-locgic-phan1.html",
  "ky-thuat-so/ebook/Chuong2-dai-so-boole-va-cac-cong-locgic-phan2.html",
  "ky-thuat-so/ebook/Chuong3-he-to-hop.html",
  "ky-thuat-so/ebook/Chuong4-he-tuan-tu-&-fipl-flop-phan1.html",
  "ky-thuat-so/ebook/Chuong4-he-tuan-tu-&-fipl-flop-phan2.html",
  "ky-thuat-so/ebook/Chuong5-giao-tiep-giua-cac-ho-vi-mach-so.html",
  "ky-thuat-so/index.html",
  "ky-thuat-so/sim/mophong_Ch0.html",
  "ky-thuat-so/sim/mophong_Ch1.html",
  "ky-thuat-so/sim/mophong_Ch2.html",
  "ky-thuat-so/sim/mophong_Ch3.html",
  "ky-thuat-so/sim/mophong_Ch4.html",
  "ky-thuat-so/sim/mophong_Ch5.html",
  "lich-su-dang-cong-san-viet-nam/luyen-tap.html",
  "lich-su-dang-cong-san-viet-nam/quiz.html",
  "lich-su-dang-cong-san-viet-nam/thi-lich-su-dang-cong-san-viet-nam-ngau-nhien.html",
  "lich-su-lam-bai.html",
  "logic-hoc-dai-cuong/luyen-tap.html",
  "logic-hoc-dai-cuong/quiz.html",
  "logic-hoc-dai-cuong/thi-logic-hoc-dai-cuong-ngau-nhien.html",
  "ly-thuyet-dieu-khien-tu-dong/Chương_2_Mô_hình_toán_học_hệ_thống_điều_khiển_liên_tục.html",
  "manifest.json",
  "marketing-can-ban/luyen-tap.html",
  "marketing-can-ban/quiz.html",
  "marketing-can-ban/thi-marketing-can-ban-ngau-nhien.html",
  "nguyen-ly-may/Chuong_2_cau_1.html",
  "nguyen-ly-may/Chuong_2_cau_2.html",
  "nguyen-ly-may/Chuong_2_cau_3.html",
  "nguyen-ly-may/Chuong_2_cau_4.html",
  "nguyen-ly-may/Chuong_2_cau_5.html",
  "nguyen-ly-may/Chuong_2_cau_6.html",
  "nguyen-ly-may/Chương 2 – Động học cơ cấu phẳng (video giảng giải).html",
  "nguyen-ly-may/Chương_1_Cấu_trúc_cơ_cấu_và_bậc_tự_do__video_giảng_giải.html",
  "nguyen-ly-may/Nguyên lý máy – Giải đề cuối kỳ 2 (2024–2025).html",
  "nguyen-ly-may/Nguyên lý máy – Đề 2 (đề luyện tập).html",
  "nguyen-ly-may/Nguyên lý máy – Đề 3 (đề luyện tập nâng cao).html",
  "phuong-phap-nghien-cuu-khoa-hoc/luyen-tap.html",
  "phuong-phap-nghien-cuu-khoa-hoc/quiz.html",
  "phuong-phap-nghien-cuu-khoa-hoc/thi-phuong-phap-nghien-cuu-khoa-hoc-ngau-nhien.html",
  "pmt-ems/avatar.webp",
  "pmt-ems/bg-omr.webp",
  "pmt-ems/hand.webp",
  "pmt-ems/pmt-ems.html",
  "qp-an/qpan1-de-1-quiz.html",
  "qp-an/qpan1-de-10-quiz.html",
  "qp-an/qpan1-de-2-quiz.html",
  "qp-an/qpan1-de-3-quiz.html",
  "qp-an/qpan1-de-4-quiz.html",
  "qp-an/qpan1-de-5-quiz.html",
  "qp-an/qpan1-de-6-quiz.html",
  "qp-an/qpan1-de-7-quiz.html",
  "qp-an/qpan1-de-8-quiz.html",
  "qp-an/qpan1-de-9-quiz.html",
  "qp-an/qpan1-de-cuong.html",
  "qp-an/qpan2-de-1-quiz.html",
  "qp-an/qpan2-de-2-quiz.html",
  "qp-an/qpan2-de-3-quiz.html",
  "qp-an/qpan2-de-4-quiz.html",
  "qp-an/qpan2-de-5-quiz.html",
  "qp-an/qpan2-de-6-quiz.html",
  "qp-an/qpan2-de-7-quiz.html",
  "qp-an/qpan2-de-cuong.html",
  "qp-an/thi-QPAN1-ngau-nhien.html",
  "qp-an/thi-QPAN2-ngau-nhien.html",
  "quan-tri-chat-luong/luyen-tap.html",
  "quan-tri-chat-luong/quiz.html",
  "quan-tri-chat-luong/thi-quan-tri-chat-luong-ngau-nhien.html",
  "quan-tri-chuoi-cung-ung/luyen-tap.html",
  "quan-tri-chuoi-cung-ung/quiz.html",
  "quan-tri-chuoi-cung-ung/thi-quan-tri-chuoi-cung-ung-ngau-nhien.html",
  "quan-tri-he-thong-mang-k14/luyen-tap.html",
  "quan-tri-he-thong-mang-k14/quiz.html",
  "quan-tri-he-thong-mang-k14/thi-quan-tri-he-thong-mang-k14-ngau-nhien.html",
  "quan-tri-hoc/luyen-tap.html",
  "quan-tri-hoc/quiz.html",
  "quan-tri-hoc/thi-quan-tri-hoc-ngau-nhien.html",
  "thi-thu.html",
  "tinh-nang.html",
  "tools/danh-sach-giang-vien.html",
  "tools/mo-phong-dang-ky-hoc-phan.html",
  "tools/quy-doi-diem-so.html",
  "tools/tinh-diem-hoc-phan.html",
  "tools/tinh-diem-trung-binh.html",
  "tools/tinh-hoc-phi-mon-hoc.html",
  "triet-hoc-mac-lenin/luyen-tap.html",
  "triet-hoc-mac-lenin/quiz.html",
  "triet-hoc-mac-lenin/thi-triet-hoc-mac-lenin-ngau-nhien.html",
  "tu-tuong-ho-chi-minh/luyen-tap.html",
  "tu-tuong-ho-chi-minh/quiz.html",
  "tu-tuong-ho-chi-minh/thi-tu-tuong-ho-chi-minh-ngau-nhien.html",
  "vat-li-ki-thuat/luyen-tap.html",
  "vat-li-ki-thuat/thi-vat-li-ki-thuat-ngau-nhien.html",
];
// END GENERATED

const PRECACHE_CACHE = "huit-precache-" + CACHE_VERSION;
const RUNTIME_CACHE = "huit-runtime-v1";
const PRECACHE_BATCH = 8;

/* ── Cài đặt: tải toàn bộ danh sách vào cache ─────────────────────────────── */
self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(PRECACHE_CACHE);
    const scope = self.registration.scope;
    const failed = [];

    for (let i = 0; i < PRECACHE.length; i += PRECACHE_BATCH) {
      const batch = PRECACHE.slice(i, i + PRECACHE_BATCH);
      await Promise.all(batch.map(async (path) => {
        const url = new URL(encodeURI(path), scope).href;
        try {
          // cache: "reload" → bỏ qua HTTP cache, luôn lấy bản mới từ mạng
          const res = await fetch(url, { cache: "reload" });
          if (!res.ok) throw new Error("HTTP " + res.status);
          await cache.put(url, res);
        } catch (err) {
          failed.push(path + " (" + err.message + ")");
        }
      }));
    }

    if (failed.length) {
      console.warn("[SW] Không precache được " + failed.length + " file:", failed);
    }
    await self.skipWaiting();
  })());
});

/* ── Kích hoạt: xoá cache phiên bản cũ, nắm toàn bộ tab ───────────────────── */
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith("huit-precache-") && key !== PRECACHE_CACHE)
        .map((key) => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

/* ── Điều hướng trang: cache trước, mạng sau, cuối cùng là trang chủ ──────── */
async function handleNavigate(request, url) {
  const cache = await caches.open(PRECACHE_CACHE);
  const key = new URL(url.href);
  if (key.pathname.endsWith("/")) key.pathname += "index.html";

  const hit = await cache.match(key.href, { ignoreSearch: true });
  if (hit) return hit;

  try {
    return await fetch(request);
  } catch (err) {
    const home = await cache.match(new URL("index.html", self.registration.scope).href);
    if (home) return home;
    return new Response(
      "<!doctype html><meta charset=\"utf-8\"><title>Ngoại tuyến</title>" +
      "<p>Trang này chưa được lưu để học offline. Hãy mở lại khi có mạng.</p>",
      { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }
}

/* ── Tài nguyên cùng nguồn: cache-first (precache → runtime → mạng) ──────── */
async function cacheFirst(request) {
  const cache = await caches.open(PRECACHE_CACHE);
  const hit = await cache.match(request, { ignoreSearch: true });
  if (hit) return hit;

  const runtime = await caches.open(RUNTIME_CACHE);
  const runtimeHit = await runtime.match(request, { ignoreSearch: true });
  if (runtimeHit) return runtimeHit;

  const res = await fetch(request);
  if (res && res.ok) runtime.put(request, res.clone());
  return res;
}

/* ── Nguồn ngoài (font): trả bản đã lưu, đồng thời cập nhật ngầm ──────────── */
async function staleWhileRevalidate(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  const hit = await cache.match(request);
  const network = fetch(request)
    .then((res) => {
      if (res && (res.ok || res.type === "opaque")) cache.put(request, res.clone());
      return res;
    })
    .catch(() => null);
  return hit || (await network) || Response.error();
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  let url;
  try { url = new URL(request.url); } catch (err) { return; }
  if (url.protocol !== "http:" && url.protocol !== "https:") return;

  // Font Google (khác nguồn) — trước khi kiểm tra phạm vi
  if (/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  const scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;

  if (request.mode === "navigate") {
    event.respondWith(handleNavigate(request, url));
    return;
  }

  event.respondWith(cacheFirst(request));
});
