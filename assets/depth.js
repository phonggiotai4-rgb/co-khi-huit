/* ============================================================================
   CƠ KHÍ HUIT — HIỆU ỨNG CHIỀU SÂU DÙNG CHUNG CHO TRANG CÔNG CỤ (tools/*.html)
   ----------------------------------------------------------------------------
   - Tự tạo cảnh nền (.depth-scene: quả cầu sáng + mặt sàn) nếu trang chưa có,
     trừ trang đã có sẵn .fx-bg riêng (tinh-hoc-phi-mon-hoc).
   - Tô phần trăm đã kéo cho mọi thanh trượt: đặt --dp-fill (dùng chung), và
     --fill cho riêng .range-input/.score-range của trang tính điểm học phần
     (tránh đụng biến --fill có sẵn của trang quy-doi-diem-so).
   - Nghiêng 3D + điểm sáng theo chuột cho phần tử [data-depth-tilt] và các
     thẻ chính của trang tính điểm học phần.
   - Parallax quả cầu nền theo vị trí chuột.
   Chỉ chạy với chuột thật (pointer:fine) khi không giảm chuyển động;
   phần tô thanh trượt và cảnh nền tĩnh vẫn áp dụng cho mọi trường hợp.
   ============================================================================ */
(function () {
    'use strict';

    function paintRange(el) {
        if (!el || el.type !== 'range') return;
        var min = parseFloat(el.min || 0), max = parseFloat(el.max || 100), val = parseFloat(el.value);
        if (!isFinite(val)) return;
        var pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
        var str = Math.max(0, Math.min(100, pct)).toFixed(1) + '%';
        el.style.setProperty('--dp-fill', str);
        if (el.classList && (el.classList.contains('range-input') || el.classList.contains('score-range'))) {
            el.style.setProperty('--fill', str);
        }
    }
    function paintAllRanges() {
        document.querySelectorAll('input[type="range"]').forEach(paintRange);
    }
    /* tô lại mọi thanh trượt mỗi khi có input nào đổi (kể cả đổi bằng nút +/− hay gán từ code) */
    document.addEventListener('input', paintAllRanges, true);

    function ensureScene() {
        if (document.querySelector('.depth-scene')) return;
        if (document.querySelector('.fx-bg')) return; /* trang đã có cảnh nền riêng */
        var scene = document.createElement('div');
        scene.className = 'depth-scene';
        scene.setAttribute('aria-hidden', 'true');
        scene.innerHTML =
            '<span class="orb orb-1"><i></i></span>' +
            '<span class="orb orb-2"><i></i></span>' +
            '<span class="orb orb-3"><i></i></span>' +
            '<span class="orb orb-4"><i></i></span>' +
            '<span class="depth-floor"></span>';
        if (document.body) document.body.insertBefore(scene, document.body.firstChild);
    }

    function initDepth() {
        ensureScene();
        paintAllRanges();
        var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
        if (reduced || !finePointer) return;

        /* thẻ nghiêng nhẹ + điểm sáng chạy theo chuột (chỉ phần tử được chọn rõ ràng) */
        document.querySelectorAll('[data-depth-tilt],.config-area,.goals-area,.tips-area,.summary-card,.plan-card').forEach(function (card) {
            card.classList.add('depth-tilt');
            /* gỡ animation fade (fill forwards) sau khi nó chạy xong để transform 3D áp được */
            setTimeout(function () { card.classList.add('depth-ready'); }, 850);
            card.addEventListener('pointermove', function (e) {
                if (e.pointerType && e.pointerType !== 'mouse') return;
                var r = card.getBoundingClientRect();
                if (!r.width || !r.height) return;
                var px = (e.clientX - r.left) / r.width;
                var py = (e.clientY - r.top) / r.height;
                card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
                card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
                card.style.setProperty('--ry', ((px - 0.5) * 2.4).toFixed(2) + 'deg');
                card.style.setProperty('--rx', ((0.5 - py) * 2.0).toFixed(2) + 'deg');
            });
            card.addEventListener('pointerleave', function () {
                card.style.setProperty('--rx', '0deg');
                card.style.setProperty('--ry', '0deg');
            });
        });

        /* parallax quả cầu nền theo vị trí chuột toàn trang */
        var mx = 0, my = 0, raf = null;
        window.addEventListener('pointermove', function (e) {
            if (e.pointerType && e.pointerType !== 'mouse') return;
            mx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
            my = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
            if (raf) return;
            raf = requestAnimationFrame(function () {
                raf = null;
                var root = document.documentElement;
                root.style.setProperty('--px', mx.toFixed(3));
                root.style.setProperty('--py', my.toFixed(3));
            });
        }, { passive: true });
    }

    if (document.readyState !== 'loading') initDepth();
    else document.addEventListener('DOMContentLoaded', initDepth);
})();
