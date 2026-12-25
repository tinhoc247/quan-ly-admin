// Đăng nhập dùng chung với web "Quản lý học tập" (cùng dự án Firebase, cùng tài khoản, cùng duyệt ở trang Quản trị của web đó).
const $ = (id) => document.getElementById(id);
const say = (t, ok) => { const m = $("fbMsg"); if (!m) return; m.textContent = t || ""; m.style.display = t ? "block" : "none"; m.className = ok ? "login-status" : "login-error"; };
const STATE = { pending: "Tài khoản đang chờ quản trị duyệt.", rejected: "Tài khoản đã bị từ chối.", disabled: "Tài khoản đã bị khoá." };
const isLink = (l) => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(l || "");
const strong = (p) => p.length >= 8 && /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p) && /[^A-Za-z0-9]/.test(p);

let fb = null, profileCred = null, unwatch = null, busy = false, screen = "login";

// Ẩn/hiện mật khẩu; đổi màn hình thì tự ẩn lại.
function showPass(on) {
  const eye = $("fbEye"), label = on ? "Ẩn mật khẩu" : "Hiện mật khẩu";
  $("fbPass").type = on ? "text" : "password";
  eye.setAttribute("aria-pressed", String(on));
  eye.setAttribute("aria-label", label);
  eye.title = label;
}

function view(v) {
  const show = {
    login: ["fbEmail", "fbPass", "fbForgot", "fbLogin", "fbOr", "fbGoogle", "fbRegister"],
    register: ["fbGoogle", "fbOr", "fbEmail", "fbPass", "fbRegister", "fbBack"],
    profile: ["fbName", "fbLink", "fbRegister", "fbBack"],
    pending: ["fbBack"],
  }[v];
  ["fbName", "fbLink", "fbEmail", "fbPass", "fbForgot", "fbLogin", "fbOr", "fbGoogle", "fbRegister", "fbBack"].forEach((id) => {
    $(id).style.display = show.includes(id) ? "" : "none";
  });
  screen = v;
  $("fbPassWrap").style.display = show.includes("fbPass") ? "" : "none";
  showPass(false);
  const [title, hint] = {
    login: ["Đăng nhập", ""],
    register: ["Đăng ký", "Chỉ dành cho người <b>chưa từng có</b> tài khoản. Nếu dùng email, mật khẩu từ 8 ký tự, có chữ hoa, chữ thường, số và ký tự đặc biệt."],
    profile: ["Hoàn tất đăng ký", "Đã có tài khoản rồi? Bấm <b>Quay lại</b> và đăng nhập đúng email đã được duyệt."],
    pending: ["Tài khoản", ""],
  }[v];
  const h = document.querySelector(".login-head h2");
  if (h) h.textContent = title;
  $("fbHint").innerHTML = hint;
  $("fbHint").style.display = hint ? "block" : "none"; // nằm trong icon i ở chân trang
  $("fbGoogle").querySelector("span").textContent = (v === "register" ? "Đăng ký" : "Đăng nhập") + " bằng Google";
  $("fbPass").autocomplete = v === "register" ? "new-password" : "current-password";
  const reg = $("fbRegister");
  reg.className = v === "login" ? "login-link" : "btn btn-primary";
  reg.innerHTML = v === "login" ? "Chưa có tài khoản? <b>Đăng ký mới</b>" : v === "register" ? "Tạo tài khoản mới" : "Gửi đăng ký";
}
function stopWatch() { if (unwatch) { unwatch(); unwatch = null; } }

async function backToLogin(msg, ok) {
  stopWatch();
  profileCred = null;
  try { await fb.A.signOut(fb.auth); } catch (e) {}
  $("fbPass").value = ""; $("fbName").value = ""; $("fbLink").value = "";
  view("login");
  say(msg, ok);
}

async function enter(cred, u) {
  stopWatch();
  const ten = String(u.ten || "").trim();
  const link = String(u.link || "").trim();
  if (!ten) return backToLogin("Hồ sơ của bạn chưa có họ tên. Nhờ quản trị sửa tên rồi đăng nhập lại.");
  say("⏳ Đang vào hệ thống...", true);
  const res = await window.enterWithAccount({ ten, link, links: u.links || [], role: u.role, email: cred.user.email });
  if (res && res.error) return backToLogin(res.error);
}

function pending(cred, ref, status) {
  stopWatch();
  view("pending");
  say((STATE[status] || STATE.pending) + (status === "pending" ? " Trang sẽ tự báo khi được duyệt." : ""), status === "pending");
  let last = status;
  unwatch = fb.F.onSnapshot(ref, (s) => {
    const u = s.data();
    if (!u || u.status === last) return;
    last = u.status;
    if (u.status === "approved") backToLogin("🎉 Tài khoản đã được duyệt. Hãy đăng nhập.", true);
    else say(STATE[u.status] || STATE.pending);
  }, (e) => say(fb.errText(e)));
}

function profile(cred, msg) {
  profileCred = cred;
  $("fbName").value = $("fbName").value || cred.user.displayName || "";
  view("profile");
  say(msg, true);
}

async function after(cred) {
  if (!cred.user.emailVerified) {
    try { await fb.A.sendEmailVerification(cred.user); } catch (e) {}
    return profile(cred, "Đã gửi email xác minh tới " + cred.user.email + ". Bấm link trong thư (xem cả Spam), nhập họ tên rồi bấm Gửi đăng ký.");
  }
  const ref = fb.F.doc(fb.db, "users", cred.user.uid);
  const snap = await fb.F.getDoc(ref);
  if (!snap.exists()) return profile(cred, "Nhập họ tên, link app rồi bấm Gửi đăng ký.");
  const u = snap.data();
  if (u.status !== "approved") return pending(cred, ref, u.status);
  await enter(cred, u);
}

async function finish() {
  const cred = profileCred, ten = $("fbName").value.trim(), link = $("fbLink").value.trim();
  if (!ten) return say("Nhập họ và tên.");
  if (link && !isLink(link)) return say("Link app phải có dạng https://script.google.com/macros/s/.../exec");
  say("⏳ Đang đăng ký...", true);
  await cred.user.reload();
  if (!cred.user.emailVerified) return say("Email chưa được xác minh. Bấm link trong thư đã gửi rồi bấm Gửi đăng ký lại.");
  await cred.user.getIdToken(true);
  const ref = fb.F.doc(fb.db, "users", cred.user.uid);
  await fb.F.setDoc(ref, { email: cred.user.email, ten, link, role: "user", status: "pending", createdAt: fb.F.serverTimestamp() });
  profileCred = null;
  pending(cred, ref, "pending");
}

// Chặn bấm liên tiếp và gom mọi lỗi về khung đăng nhập
async function guard(job) {
  if (busy) return;
  busy = true;
  try { await job(); } catch (e) { say(fb.errText(e)); }
  busy = false;
}

function run(mode) {
  const email = $("fbEmail").value.trim(), pass = $("fbPass").value;
  if (mode !== "google" && (!email || !pass)) return say("Nhập email và mật khẩu.");
  if (mode === "register" && !strong(pass)) return say("Mật khẩu cần ít nhất 8 ký tự, có chữ hoa, chữ thường, số và ký tự đặc biệt.");
  guard(async () => {
    say(mode === "google" ? "Hoàn tất đăng nhập Google trong cửa sổ vừa mở. Nếu trình duyệt chặn cửa sổ, hãy cho phép rồi thử lại." : "⏳ Đang kiểm tra...", true);
    const A = fb.A;
    const cred = mode === "google"
      ? await A.signInWithPopup(fb.auth, new A.GoogleAuthProvider().setCustomParameters({ prompt: "select_account" }))
      : mode === "register"
        ? await A.createUserWithEmailAndPassword(fb.auth, email, pass)
        : await A.signInWithEmailAndPassword(fb.auth, email, pass);
    await after(cred);
  });
}

window.getFbIdToken = async () => (fb && fb.auth.currentUser ? fb.auth.currentUser.getIdToken() : "");

// Kho link app theo tài khoản (collection "appLinks").
window.appLinkStore = {
  uid: () => (fb && fb.auth.currentUser ? fb.auth.currentUser.uid : ""),
  async list(all) {
    const col = fb.F.collection(fb.db, "appLinks");
    // Rules chỉ cho user thường truy vấn link của chính mình, nên phải lọc theo ownerUid.
    const snap = await fb.F.getDocs(all ? col : fb.F.query(col, fb.F.where("ownerUid", "==", this.uid())));
    return snap.docs.map((d) => {
      const x = d.data();
      return { id: d.id, name: x.name, url: x.url, owner: x.ownerUid, ownerName: x.ownerName };
    });
  },
  async save(l) {
    const col = fb.F.collection(fb.db, "appLinks");
    const ref = l.id ? fb.F.doc(col, l.id) : fb.F.doc(col);
    await fb.F.setDoc(ref, { name: l.name || "", url: l.url, ownerUid: l.owner, ownerName: l.ownerName || "" });
  },
  async remove(id) {
    await fb.F.deleteDoc(fb.F.doc(fb.db, "appLinks", id));
  },
};

if ($("fbForm")) {
  view("login");
  $("fbEye").addEventListener("click", () => showPass($("fbPass").type === "password"));
  $("fbForm").addEventListener("submit", (ev) => ev.preventDefault());
  say("⏳ Đang tải hệ thống đăng nhập...", true);
  try {
    fb = await import("./fb.js");
    if (!fb.ready) throw new Error("Chưa cấu hình Firebase");
    say("");
    $("fbForm").addEventListener("submit", () => (profileCred ? guard(finish) : run(screen === "register" ? "register" : "login")));
    $("fbGoogle").addEventListener("click", () => run("google"));
    $("fbRegister").addEventListener("click", () => {
      if (profileCred) return guard(finish);
      if (screen === "register") return run("register");
      say("");
      $("fbPass").value = "";
      view("register");
    });
    $("fbBack").addEventListener("click", () => backToLogin(""));
    $("fbForgot").addEventListener("click", () => guard(async () => {
      await fb.A.sendPasswordResetEmail(fb.auth, $("fbEmail").value.trim());
      say("Đã gửi email đặt lại mật khẩu (nếu email tồn tại).", true);
    }));
  } catch (e) {
    say("Không tải được hệ thống đăng nhập (" + e.message + "). Kiểm tra mạng rồi tải lại trang.");
  }
}
