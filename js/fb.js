import { firebaseConfig } from "./firebase-config.js?v=1.31";
const V = "https://www.gstatic.com/firebasejs/10.14.1/firebase-";
export const ready = !!firebaseConfig.apiKey;
export let A, F, auth, db;
if (ready) {
  const [appM, authM, fsM] = await Promise.all([import(V + "app.js"), import(V + "auth.js"), import(V + "firestore.js")]);
  const { initializeApp } = appM; A = authM; F = fsM;
  const app = initializeApp(firebaseConfig);
  // Không lưu đăng nhập Firebase trên máy (an toàn cho máy dùng chung, đăng xuất là hết)
  auth = A.initializeAuth(app, { persistence: A.inMemoryPersistence, popupRedirectResolver: A.browserPopupRedirectResolver });
  db = F.getFirestore(app);
}
export function errText(e) {
  const c = (e && e.code) || "";
  if (/invalid-credential|wrong-password|user-not-found/.test(c)) return "Email hoặc mật khẩu không đúng. Nếu trước đây bạn dùng Google, hãy bấm Đăng nhập bằng Google.";
  if (/email-already/.test(c)) return "Email này đã có tài khoản. Bấm Quay lại đăng nhập.";
  if (/weak-password/.test(c)) return "Mật khẩu quá yếu, hãy dùng mật khẩu mạnh hơn.";
  if (/invalid-email/.test(c)) return "Email không hợp lệ.";
  if (/popup-blocked/.test(c)) return "Trình duyệt chặn cửa sổ đăng nhập, hãy cho phép popup rồi thử lại.";
  if (/popup-closed|cancelled-popup/.test(c)) return "Bạn đã đóng cửa sổ đăng nhập Google.";
  if (/unauthorized-domain/.test(c)) return "Tên miền này chưa được thêm vào Authorized domains.";
  return "Lỗi: " + (c || e.message);
}
