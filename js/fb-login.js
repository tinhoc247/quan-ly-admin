// Đăng nhập dùng chung với web "Quản lý học tập" (cùng dự án Firebase, cùng tài khoản, cùng duyệt ở trang Quản trị của web đó).
const $ = (id) => document.getElementById(id);
const say = (t, ok) => { const m = $("fbMsg"); if (!m) return; m.textContent = t || ""; m.style.display = t ? "block" : "none"; m.className = ok ? "login-status" : "login-error"; };
const STATE = { pending: "Tài khoản đang chờ quản trị duyệt.", rejected: "Tài khoản đã bị từ chối.", disabled: "Tài khoản đã bị khoá." };
const isLink = (l) => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(l || "");
const strong = (p) => p.length >= 8 && /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p) && /[^A-Za-z0-9]/.test(p);

let fb = null, profileCred = null, unwatch = null, busy = false;

function view(v) {
  const ids = v === "login" ? ["fbEmail", "fbPass", "fbLogin", "fbRegister", "fbGoogle", "fbForgot"]
    : v === "profile" ? ["fbName", "fbLink", "fbRegister", "fbBack"] : ["fbBack"];
  ["fbName", "fbLink", "fbEmail", "fbPass", "fbLogin", "fbRegister", "fbGoogle", "fbForgot", "fbBack"].forEach((id) => {
    $(id).style.display = ids.includes(id) ? "" : "none";
  });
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
  if (u.role !== "admin" && !isLink(link))
    return backToLogin("Trang này dành cho quản lý: tài khoản của bạn chưa có link app. Nhờ quản trị bấm 🔗 Link app ở trang Quản trị.");
  say("⏳ Đang vào hệ thống...", true);
  const res = await window.enterWithAccount({ ten, link, role: u.role, email: cred.user.email });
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
    return profile(cred, "Đã gửi email xác minh tới " + cred.user.email + ". Bấm link trong thư (xem cả Spam), nhập họ tên rồi bấm Đăng ký.");
  }
  const ref = fb.F.doc(fb.db, "users", cred.user.uid);
  const snap = await fb.F.getDoc(ref);
  if (!snap.exists()) return profile(cred, "Nhập họ tên, link app rồi bấm Đăng ký.");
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
  if (!cred.user.emailVerified) return say("Email chưa được xác minh. Bấm link trong thư đã gửi rồi bấm Đăng ký lại.");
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
    say("⏳ Đang kiểm tra...", true);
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

if ($("fbForm")) {
  view("login");
  $("fbForm").addEventListener("submit", (ev) => ev.preventDefault());
  say("⏳ Đang tải hệ thống đăng nhập...", true);
  try {
    fb = await import("./fb.js");
    if (!fb.ready) throw new Error("Chưa cấu hình Firebase");
    say("");
    $("fbForm").addEventListener("submit", () => (profileCred ? guard(finish) : run("login")));
    $("fbGoogle").addEventListener("click", () => run("google"));
    $("fbRegister").addEventListener("click", () => (profileCred ? guard(finish) : run("register")));
    $("fbBack").addEventListener("click", () => backToLogin(""));
    $("fbForgot").addEventListener("click", () => guard(async () => {
      await fb.A.sendPasswordResetEmail(fb.auth, $("fbEmail").value.trim());
      say("Đã gửi email đặt lại mật khẩu (nếu email tồn tại).", true);
    }));
  } catch (e) {
    say("Không tải được hệ thống đăng nhập (" + e.message + "). Kiểm tra mạng rồi tải lại trang.");
  }
}
