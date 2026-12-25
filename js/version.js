/* version.js — NGUỒN SỐ PHIÊN BẢN DUY NHẤT của site (hệ thống / ôn tập / kiểm tra).
 * Mỗi lần cập nhật một phần nào, chỉ cần sửa số tương ứng ở đây.
 * Quy ước: MAJOR.MINOR  (MAJOR: đổi lớn/giao diện/dữ liệu; MINOR: sửa lỗi, chỉnh nhỏ).
 *
 * Hiển thị:
 *  - Trang quản lý (heThong): chip "vX.Y" cạnh tên hệ thống, bảng "Phiên bản" cuối thanh menu
 *    (đủ 3 phần), chip trên thanh trên ở điện thoại, và dòng phiên bản trong ô đăng nhập.
 *  - Trang thông tin học sinh (#startScreen "Thông tin của bạn", onTap / kiemTra): dòng "Phiên bản …  vX.Y" ở cuối thẻ.
 *  - Trong bài làm: không hiển thị số phiên bản.
 */
window.IC3_VERSION = {
  heThong: "1.15",  // Hệ thống: quan-ly-admin.html (+ shell.js, Functions)
  onTap:   "1.4",  // Ôn tập:   quiz.html / bài ôn luyện học sinh
  kiemTra: "1.4"   // Kiểm tra: bai-kiem-tra.html / bài kiểm tra học sinh
};
(function () {
  var LABEL = { heThong: "Hệ thống", onTap: "Ôn tập", kiemTra: "Kiểm tra" };
  var cs = document.currentScript;
  var page = (cs && cs.getAttribute("data-page")) || "heThong";
  var V = window.IC3_VERSION || {};
  var ver = V[page];
  if (!ver) return;

  var CSS =
    "#ic3VersionBadge{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:10px;padding-top:9px;" +
    "border-top:1px dashed var(--border,#c5cddb);font:600 13px/1.2 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;" +
    "color:var(--text-mute,#6b7688);user-select:none}" +
    "#startScreen .ic3v-start{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:16px;padding-top:12px;" +
    "border-top:1px dashed var(--border,#c5cddb);font:600 13px/1.2 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;" +
    "color:var(--text-mute,#6b7688);user-select:none}" +
    "#startScreen .ic3v-start .ic3v-num{background:var(--blue-pale,#eaf1ff);color:var(--blue-dark,#1f4fc4);border-radius:999px;" +
    "padding:2px 10px;font-weight:800;letter-spacing:.2px}" +
    "#ic3VersionBadge .ic3v-num{background:var(--blue-pale,#eaf1ff);color:var(--blue-dark,#1f4fc4);border-radius:999px;" +
    "padding:2px 10px;font-weight:800;letter-spacing:.2px}" +
    /* --- trang quản lý --- */
    ".ic3v-chip{display:inline-block;margin-left:8px;padding:2px 9px;border-radius:999px;vertical-align:middle;" +
    "background:rgba(255,255,255,.24);border:1px solid rgba(255,255,255,.55);color:#fff;font:800 12px/1.35 system-ui,sans-serif;" +
    "letter-spacing:.2px;text-shadow:none}" +
    ".ic3v-panel{margin:0 0 14px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.12);" +
    "border:1px solid rgba(255,255,255,.28);color:#fff;font:600 12.5px/1.3 system-ui,sans-serif}" +
    ".ic3v-panel .ic3v-title{margin:0 0 6px;font-size:11px;font-weight:800;letter-spacing:.8px;text-transform:uppercase;opacity:.85}" +
    ".ic3v-panel .ic3v-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:3px 0}" +
    ".ic3v-panel .ic3v-row b{background:rgba(255,255,255,.22);border-radius:999px;padding:1px 9px;font-weight:800}" +
    ".ic3v-panel .ic3v-row.me{font-weight:800}" +
    ".ic3v-panel .ic3v-row.me b{background:#fff;color:#2d2aa8}" +
    ".ic3v-float{display:none;position:fixed;top:17px;left:60px;z-index:949;padding:3px 10px;border-radius:999px;" +
    "background:#2d2aa8;color:#fff;border:1px solid rgba(255,255,255,.55);font:800 12px/1.35 system-ui,sans-serif;" +
    "box-shadow:0 2px 8px rgba(16,24,40,.3);pointer-events:none}" +
    "@media (max-width:900px){.ic3v-float{display:block}body.sidebar-open .ic3v-float{display:none}}" +
    ".ic3v-login{margin-top:14px;padding-top:12px;border-top:1px solid var(--border,#e2e8f0);text-align:center;" +
    "font:600 12.5px/1.3 system-ui,sans-serif;color:var(--text-mute,#6b7688)}" +
    ".ic3v-login b{display:inline-block;margin-left:4px;padding:2px 9px;border-radius:999px;background:var(--blue-pale,#eaf1ff);" +
    "color:var(--blue-dark,#1f4fc4);font-weight:800}";

  function addStyle() {
    if (document.getElementById("ic3VersionStyle")) return;
    var st = document.createElement("style");
    st.id = "ic3VersionStyle";
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- Trang học sinh: dòng phiên bản nằm TRONG ô thông tin (ô "Số lần kiểm tra / Lần làm") ---------- */
  function startScreenBadge() {
    var sc = document.getElementById("startScreen"); // trang "Thông tin của bạn" (trước khi làm bài)
    if (!sc || sc.querySelector(".ic3v-start")) return;
    var head = sc.querySelector(".start-head");
    if (head) {
      if (!head.querySelector(".ic3v-start-num")) {
        var n = document.createElement("span");
        n.className = "ic3v-start-num";
        n.textContent = "v" + ver;
        head.appendChild(n);
      }
      return;
    }
    var el = document.createElement("div");
    el.className = "ic3v-start";
    el.setAttribute("role", "note");
    el.setAttribute("aria-label", "Phiên bản " + (LABEL[page] || page) + " " + ver);
    var a = document.createElement("span");
    a.textContent = "Phiên bản " + (LABEL[page] || page).toLowerCase();
    var b = document.createElement("b");
    b.className = "ic3v-num";
    b.textContent = "v" + ver;
    el.appendChild(a);
    el.appendChild(b);
    sc.appendChild(el);
  }
  function studentBadge() {
    startScreenBadge(); // chỉ hiện ở trang thông tin, không hiện trong bài làm
  }

  /* ---------- Trang quản lý: chip + bảng phiên bản + ô đăng nhập ---------- */
  function chip(text) {
    var c = document.createElement("span");
    c.className = "ic3v-chip";
    c.setAttribute("data-ic3v", "1");
    c.textContent = text;
    return c;
  }
  function adminDecorate() {
    var foot = document.querySelector(".shell-sidebar-foot");
    var brand = document.querySelector(".shell-brand");
    var topbarTitle = document.querySelector(".shell-topbar > span");
    var loginBox = document.querySelector(".login-box");
    var txt = "v" + ver;

    var lv = document.getElementById("loginVer");
    if (lv && !lv.textContent) lv.textContent = txt;
    else if (!lv && loginBox && !loginBox.querySelector(".ic3v-login")) {
      var l = document.createElement("div");
      l.className = "ic3v-login";
      l.appendChild(document.createTextNode("Phiên bản hệ thống"));
      var lb = document.createElement("b");
      lb.textContent = txt;
      l.appendChild(lb);
      loginBox.appendChild(l);
    }
    if (topbarTitle && !topbarTitle.querySelector(".ic3v-chip")) topbarTitle.appendChild(chip(txt));
    if (!topbarTitle && document.querySelector(".shell-burger") && !document.querySelector(".ic3v-float")) {
      var f = chip(txt);
      f.className = "ic3v-float";
      document.body.appendChild(f);
    }
    if (brand && !brand.querySelector(".ic3v-chip")) {
      brand.insertBefore(chip(txt), brand.querySelector("small"));
    }
    if (foot && !foot.querySelector(".ic3v-panel")) {
      var p = document.createElement("div");
      p.className = "ic3v-panel";
      var t = document.createElement("div");
      t.className = "ic3v-title";
      t.textContent = "Phiên bản";
      p.appendChild(t);
      ["heThong", "onTap", "kiemTra"].forEach(function (k) {
        if (!V[k]) return;
        var r = document.createElement("div");
        r.className = "ic3v-row" + (k === page ? " me" : "");
        var n = document.createElement("span");
        n.textContent = LABEL[k];
        var v = document.createElement("b");
        v.textContent = "v" + V[k];
        r.appendChild(n);
        r.appendChild(v);
        p.appendChild(r);
      });
      foot.insertBefore(p, foot.firstChild);
    }
    return !!foot;
  }

  function run() {
    addStyle();
    if (page === "heThong") {
      // shell.js (bản Netlify) dựng thanh menu muộn hơn -> thử lại trong tối đa ~10 giây.
      var tries = 0;
      (function tick() {
        if (adminDecorate() || ++tries > 40) return;
        setTimeout(tick, 250);
      })();
    } else {
      studentBadge();
    }
  }
  if (document.body) run(); else document.addEventListener("DOMContentLoaded", run);
})();
