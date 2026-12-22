// Trang "Danh sách user": đọc và duyệt tài khoản trực tiếp trên Firestore (collection "users").
// Thay cho danh bạ Apps Script cũ, không cần sửa js/quan-ly-admin.js.
import * as fb from "./fb.js";

const $ = (id) => document.getElementById(id);
const STATUS = { pending: "⏳ Chờ duyệt", approved: "✅ Đã duyệt", rejected: "⛔ Từ chối", disabled: "🔒 Đã khoá" };
const isLink = (l) => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(l);
let users = [], filter = "all", stop = null, saving = false;
const picked = new Set(); // tài khoản chờ duyệt đang được tích chọn
const COLOR = { pending: "#d97706", approved: "#16a34a", rejected: "#dc2626", disabled: "#6b7280" };

const log = (text) => {
  const el = $("userListLog");
  el.textContent = text;
  el.className = text ? "log show err" : "log";
};

async function save(u, data) {
  try {
    await fb.F.updateDoc(fb.F.doc(fb.db, "users", u.id), data);
    Object.assign(u, data);
    log("");
    render();
  } catch (e) {
    log("Không lưu được: " + fb.errText(e));
  }
}

function button(cell, label, onClick, color) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn btn-ghost btn-sm";
  b.textContent = label;
  b.onclick = onClick;
  if (color) b.style.cssText = `background:${color};color:#fff;border-color:${color};margin:2px;`;
  cell.append(b, " ");
}

// Duyệt nhiều tài khoản chờ một lượt
async function approveMany(list) {
  if (saving || !list.length) return;
  const noLink = list.filter((u) => u.role !== "admin" && !u.link).length;
  const warn = noLink ? `\n\n⚠️ ${noLink} tài khoản chưa có link app: duyệt xong vẫn chưa vào được, cần bấm "Sửa link".` : "";
  if (!confirm(`Duyệt ${list.length} tài khoản?\n` + list.map((u) => u.email).join("\n") + warn)) return;
  saving = true;
  const failed = [];
  for (const u of list) {
    try {
      await fb.F.updateDoc(fb.F.doc(fb.db, "users", u.id), { status: "approved" });
      u.status = "approved";
      picked.delete(u.id);
    } catch (e) {
      failed.push(`${u.email} (${fb.errText(e)})`);
    }
  }
  saving = false;
  render();
  log(failed.length ? "Không duyệt được: " + failed.join("; ") : "");
}

// Hàng thẻ lọc có đếm số, nằm ngay trên bảng
function renderChips() {
  let bar = $("userChips");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "userChips";
    bar.className = "actions";
    $("userListLog").before(bar);
  }
  bar.textContent = "";
  [["all", "👥 Tất cả"], ...Object.entries(STATUS)].forEach(([key, label]) => {
    const n = key === "all" ? users.length : users.filter((u) => u.status === key).length;
    button(bar, `${label}: ${n}`, () => { filter = key; render(); }, filter === key ? "#4f46e5" : "");
  });
  const waiting = users.filter((u) => u.status === "pending");
  if (waiting.length) {
    const chosen = waiting.filter((u) => picked.has(u.id));
    if (chosen.length) button(bar, `✔ Duyệt đã chọn (${chosen.length})`, () => approveMany(chosen), COLOR.approved);
    button(bar, `✔ Duyệt tất cả đang chờ (${waiting.length})`, () => approveMany(waiting), COLOR.approved);
  }
}

function badge() {
  const nav = document.querySelector('.shell-nav-item[data-page="pageUsers"]');
  if (!nav) return;
  let el = $("pendingBadge");
  if (!el) {
    el = document.createElement("span");
    el.id = "pendingBadge";
    el.style.cssText = "margin-left:8px;background:#dc2626;color:#fff;border-radius:999px;padding:0 8px;font-size:12px;";
    nav.append(el);
  }
  const n = users.filter((u) => u.status === "pending").length;
  el.textContent = n;
  el.style.display = n ? "" : "none";
}

function render() {
  renderChips();
  badge();
  const q = $("userSearchInput").value.trim().toLowerCase();
  const rows = users.filter((u) => (filter === "all" || u.status === filter) && `${u.ten} ${u.email}`.toLowerCase().includes(q));
  $("userCount").textContent = rows.length + "/" + users.length + " user";
  const body = $("userTbody");
  body.textContent = "";
  rows.forEach((u, i) => {
    const tr = body.insertRow();
    [i + 1, u.ten || "—", u.email || "—", STATUS[u.status] || u.status, u.role === "admin" ? "👑 Admin" : "Người dùng"]
      .forEach((v) => (tr.insertCell().textContent = v));
    tr.cells[3].style.cssText = `color:${COLOR[u.status] || ""};font-weight:700;`;
    if (u.status === "pending") {
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = picked.has(u.id);
      box.title = "Chọn để duyệt";
      box.onchange = () => { box.checked ? picked.add(u.id) : picked.delete(u.id); renderChips(); };
      tr.cells[0].prepend(box, " ");
    }
    const linkCell = tr.insertCell();
    linkCell.append(u.link ? "✅ " : "⚠️ Chưa có ");
    button(linkCell, "🔗 Sửa link", () => {
      const link = prompt("Link app (dạng https://script.google.com/macros/s/.../exec):", u.link || "");
      if (link === null) return;
      if (link.trim() && !isLink(link.trim())) return log("Link không đúng dạng /exec.");
      save(u, { link: link.trim() });
    });
    const actions = tr.insertCell();
    if (fb.auth.currentUser && u.id === fb.auth.currentUser.uid) return actions.append("(bạn)");
    const ask = (text, data) => () => confirm(text + " " + u.email + "?") && save(u, data);
    if (u.status !== "approved") button(actions, "✔ Duyệt", () => save(u, { status: "approved" }), COLOR.approved);
    if (u.status === "pending") button(actions, "✖ Từ chối", ask("Từ chối", { status: "rejected" }), COLOR.rejected);
    if (u.status === "approved") {
      button(actions, "🔒 Khoá", ask("Khoá tài khoản", { status: "disabled" }), COLOR.disabled);
      if (u.role === "admin") button(actions, "Bỏ Admin", ask("Bỏ quyền Admin của", { role: "user" }));
      else button(actions, "👑 Cấp Admin", ask("Cấp TOÀN QUYỀN Admin cho", { role: "admin" }));
    }
  });
  if (!rows.length) body.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:14px;">Không có user nào.</td></tr>';
}

// Nghe thay đổi trực tiếp: có người đăng ký mới là bảng và số đỏ tự cập nhật
function watch() {
  if (stop) stop();
  stop = fb.F.onSnapshot(
    fb.F.collection(fb.db, "users"),
    (snap) => {
      users = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      users.sort((a, b) => (b.status === "pending") - (a.status === "pending"));
      log("");
      render();
    },
    (e) => log("Không tải được danh sách: " + fb.errText(e)),
  );
}

fb.A.onAuthStateChanged(fb.auth, async (me) => {
  if (stop) { stop(); stop = null; }
  if (!me || !me.emailVerified) return;
  try {
    const d = (await fb.F.getDoc(fb.F.doc(fb.db, "users", me.uid))).data();
    if (d && d.role === "admin" && d.status === "approved") watch();
  } catch (e) {
    console.warn("Không kiểm tra được quyền admin:", e);
  }
});

// Ghi đè 2 hàm cũ của js/quan-ly-admin.js
window.loadUserListPage = () => { if (fb.auth.currentUser) watch(); };
window.renderUserTable = render;
// Ô tìm kiếm cũ đã gắn sẵn hàm cũ, nên thay bằng bản sao rồi gắn lại
const oldSearch = $("userSearchInput");
const search = oldSearch.cloneNode(true);
oldSearch.replaceWith(search);
search.addEventListener("input", render);
