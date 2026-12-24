/* Trang trí Noel: tuyết rơi, dãy tuyết chân trang, nón trên góc khung. Tự bật 15/12 đến hết 5/1. */
(function () {
  var now = new Date(), m = now.getMonth() + 1, d = now.getDate();
  if (!((m === 12 && d >= 15) || (m === 1 && d <= 5))) return;
  if (typeof QUIZ_MODE !== "undefined" && QUIZ_MODE === "kiemtra") return;
  if (window.__noel || !document.body) return;
  window.__noel = true;

  var css = document.createElement("style");
  css.textContent =
    ".noel-host{position:relative;overflow:visible!important}" +
    ".noel-hat{position:absolute;top:-48px;right:-18px;width:62px;margin:0;transform-origin:30px 49px;transform:rotate(34deg);pointer-events:none;z-index:3;filter:drop-shadow(0 4px 5px rgba(0,0,0,.25))}" +
    ".noel-ground{position:fixed;left:0;bottom:0;width:100%;height:30px;pointer-events:none;z-index:10000;filter:drop-shadow(0 -2px 4px rgba(90,130,220,.35))}" +
    "body{padding-bottom:30px}" +
    "@media (max-width:700px){.noel-hat{right:9px;width:54px;top:-42px;transform-origin:26px 43px}.noel-ground{height:20px}}" +
    "@media print{.noel-hat,.noel-ground,.noel-snow{display:none}}";
  document.head.appendChild(css);

  var hat = '<svg class="noel-hat" aria-hidden="true" viewBox="0 18 100 92"><path d="M14 92C22 56 42 24 70 22c12 0 18 10 17 26l-3 14c-6-8-9-14-13-14 2 14 6 30 9 44z" fill="#d92f3a"/><path d="M52 36C40 50 32 70 30 90" stroke="#a91f2b" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="6" y="87" width="84" height="20" rx="10" fill="#fff"/><circle cx="84" cy="64" r="11" fill="#fff"/></svg>';
  var hosts = document.querySelectorAll(".login-box, #startScreen");
  for (var i = 0; i < hosts.length; i++) {
    hosts[i].classList.add("noel-host");
    hosts[i].insertAdjacentHTML("beforeend", hat);
  }

  // Dãy tuyết trắng ở chân trang
  document.body.insertAdjacentHTML("beforeend",
    '<svg class="noel-ground" aria-hidden="true" viewBox="0 0 1200 30" preserveAspectRatio="none"><path fill="#fff" d="M0 30V14C60 2 130 4 200 13s130 9 200 1 150-12 230 0 140 9 210 0 150-9 220 2 100 5 140-4V30z"/></svg>');

  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var c = document.createElement("canvas"), x = c.getContext("2d"), w, h, flakes = [], last = 0;
  c.className = "noel-snow";
  c.setAttribute("aria-hidden", "true");
  c.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2147483000";
  document.body.appendChild(c);
  function size() {
    var r = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    c.width = w * r; c.height = h * r; x.setTransform(r, 0, 0, r, 0, 0);
    var n = w < 700 ? 25 : 55;
    while (flakes.length < n) flakes.push({ x: Math.random() * w, y: Math.random() * h, r: 1.5 + Math.random() * 2.5, v: 25 + Math.random() * 40, p: Math.random() * 6 });
    flakes.length = n;
  }
  function tick(t) {
    var s = Math.min((t - last) / 1000 || 0, 0.05);
    last = t;
    x.clearRect(0, 0, w, h);
    x.fillStyle = "rgba(255,255,255,.9)"; x.shadowColor = "rgba(90,140,255,.8)"; x.shadowBlur = 3;
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v * s; f.p += s; f.x += Math.sin(f.p) * 12 * s;
      if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
      x.beginPath(); x.arc(f.x, f.y, f.r, 0, 7); x.fill();
    }
    requestAnimationFrame(tick);
  }
  window.addEventListener("resize", size);
  size();
  requestAnimationFrame(tick);
})();
