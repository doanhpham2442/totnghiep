document.body.classList.add("locked");
/* ====== CHỈNH THÔNG TIN Ở ĐÂY ====== */
const CFG = {
  name: "Nguyễn Thị Thanh Anh",
  dateISO: "2026-12-26",
  startISO: "2026-12-26T07:00:00+07:00",
  endISO: "2026-12-26T12:00:00+07:00",
  schoolVi: "Trường Đại học Công nghệ Giao thông Vận tải",
  address: "54 Triều Khúc, Thanh Xuân, Hà Nội",
  // File nhạc nền trong thư mục assets
  musicUrl: "assets/music.mp3",
};
/* =================================== */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const place = `${CFG.schoolVi}, ${CFG.address}`;

/* ---------- Khách mời (?to=Lan) ---------- */
const guest = (new URLSearchParams(location.search).get("to") || "bạn").slice(0, 40);

/* ---------- Poster ---------- */
function makePoster() {
  const el = $("#poster-tpl").content.firstElementChild.cloneNode(true);
  const g = $(".p-guest", el); if (g) g.textContent = guest;
  return el;
}
$("#poster-slot").append(makePoster());
$("#env-card").append(makePoster());

/* ---------- Bản đồ ---------- */
$("#map-link").href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}&travelmode=driving`;

/* ---------- Bong bóng nền ---------- */
(function () {
  const wrap = $("#bubbles");
  [[8, 22, 14, 0], [18, 34, 22, 6], [32, 26, 10, 11], [44, 40, 18, 3], [57, 30, 12, 14], [66, 38, 26, 8],
   [76, 24, 14, 17], [88, 36, 20, 5], [26, 46, 9, 20], [92, 28, 11, 13], [50, 44, 16, 9], [14, 42, 12, 16]]
    .forEach(([l, d, s, delay]) => {
      const i = document.createElement("i");
      i.className = "bubble";
      i.style.cssText = `left:${l}%;width:${s}px;height:${s}px;--dur:${d}s;animation-delay:${-delay}s`;
      wrap.append(i);
    });
})();

/* ---------- Ánh sao lấp lánh (canvas) ---------- */
$$("canvas.sparkles").forEach((c) => {
  const x = c.getContext("2d");
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const n = Math.round((+c.dataset.count || 40) * (innerWidth < 640 ? 0.5 : 1));
  const P = Array.from({ length: n }, () => ({
    x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + 0.6, v: Math.random() * 6e-5 + 2e-5,
    a: Math.random() * 6.28, pink: Math.random() > 0.55,
  }));
  let W, H, raf;
  const size = () => { W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const draw = (t) => {
    x.clearRect(0, 0, W, H);
    for (const p of P) {
      if (!reduced) { p.y -= p.v * 16; p.x += Math.sin(t / 3000 + p.a) * 1.5e-4; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); } }
      const o = 0.5 + 0.45 * Math.sin(t / 900 + p.a);
      x.beginPath(); x.arc(p.x * W, p.y * H, p.r, 0, 6.283);
      x.fillStyle = p.pink ? `rgba(255,255,255,${o})` : `rgba(255,255,255,${o * 0.9})`;
      x.shadowBlur = 10; x.shadowColor = p.pink ? "#f3cfdc" : "#8fbbe8"; x.fill();
    }
    raf = requestAnimationFrame(draw);
  };
  size(); addEventListener("resize", size);
  document.addEventListener("visibilitychange", () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(draw); });
  raf = requestAnimationFrame(draw);
});

/* ---------- Hiện dần khi cuộn ---------- */
const io = "IntersectionObserver" in window
  ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15 })
  : null;
$$(".reveal").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));

/* ---------- Lịch tháng 12/2026 ---------- */
(function () {
  const [Y, M, D] = CFG.dateISO.split("-").map(Number);
  const first = (new Date(Date.UTC(Y, M - 1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(Y, M, 0)).getUTCDate();
  const g = $("#cal-grid");
  ["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach((d) => g.insertAdjacentHTML("beforeend", `<span class="dow">${d}</span>`));
  for (let i = 0; i < first; i++) g.insertAdjacentHTML("beforeend", "<span></span>");
  for (let d = 1; d <= days; d++) {
    const heart = d === D
      ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.600-9.200C.9 8.400 3 4.500 6.800 4.500c2 0 3.700 1.100 5.200 3 1.500-1.900 3.200-3 5.200-3 3.800 0 5.900 3.900 4.400 7.300C19.500 16.400 12 21 12 21Z" fill="rgba(217,163,186,.22)" stroke="#d9a3ba" stroke-width="1.3" stroke-linejoin="round"/></svg>` : "";
    g.insertAdjacentHTML("beforeend", `<span class="day${d === D ? " on" : ""}">${heart}<span>${d}</span></span>`);
  }
})();

/* ---------- Đếm ngược ---------- */
(function () {
  const start = new Date(CFG.startISO).getTime();
  const set = (id, v) => {
    const el = $(id), t = String(v).padStart(2, "0");
    if (el.textContent !== t) { el.textContent = t; el.style.animation = "none"; el.offsetWidth; el.style.animation = ""; }
  };
  const tick = () => {
    const now = Date.now();
    const todayVN = new Date(now + 7 * 3600e3).toISOString().slice(0, 10);
    const wrap = $("#cd-wrap");
    if (todayVN === CFG.dateISO && now >= start - 0) { wrap.innerHTML = `<p class="glass day-msg">TODAY IS THE DAY</p>`; return clearInterval(timer); }
    if (todayVN > CFG.dateISO) { wrap.innerHTML = `<p class="glass day-msg" style="font-size:1.5rem">Buổi lễ đã diễn ra – cảm ơn bạn rất nhiều!</p>`; return clearInterval(timer); }
    const s = Math.max(0, Math.floor((start - now) / 1000));
    set("#cd-d", Math.floor(s / 86400)); set("#cd-h", Math.floor((s % 86400) / 3600));
    set("#cd-m", Math.floor((s % 3600) / 60)); set("#cd-s", s % 60);
  };
  const timer = setInterval(tick, 1000); tick();
})();

/* ---------- Bướm bay (bay lượn tự nhiên, vỗ cánh theo nhịp) ---------- */
(function () {
  const layer = $("#bfl");
  const imgs = ["assets/butterfly-blue.png", "assets/butterfly-pink.png"];
  const small = innerWidth < 640;
  const k = small ? 0.75 : 1;
  const specs = [
    { w: 86, c: 0 }, { w: 66, c: 1 }, { w: 48, c: 1 }, { w: 38, c: 0 },
    ...(small ? [] : [{ w: 72, c: 1 }]),
  ];
  let W = innerWidth, H = innerHeight;
  addEventListener("resize", () => { W = innerWidth; H = innerHeight; });
  const R = (a, b) => a + Math.random() * (b - a);
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  const bs = specs.map((s, i) => {
    const el = document.createElement("div");
    el.className = "bfl";
    el.style.width = s.w * k + "px";
    el.innerHTML = `<div class="bf-box"><img class="wing-l" src="${imgs[s.c]}" alt="" draggable="false"><img class="wing-r" src="${imgs[s.c]}" alt="" draggable="false"></div>`;
    layer.append(el);
    const scale = s.w / 86; // bướm nhỏ bay nhanh nhịp hơn, lượn gọn hơn
    // xuất phát ngoài màn hình, mỗi con từ một hướng: trái, trên, phải, dưới
    const bw = s.w * k, off = bw + 30, side = i % 4, J = R(0.2, 0.8);
    const start = [
      { x: -off, y: J * H, dir: R(-0.3, 0.3) },
      { x: J * W, y: -off, dir: Math.PI / 2 + R(-0.3, 0.3) },
      { x: W + off, y: J * H, dir: Math.PI + R(-0.3, 0.3) },
      { x: J * W, y: H + off, dir: -Math.PI / 2 + R(-0.3, 0.3) },
    ][side];
    return {
      el, wl: el.querySelector(".wing-l"), wr: el.querySelector(".wing-r"),
      w: s.w * k, h: s.w * k * 282 / 390,
      x: start.x, y: start.y, dir: start.dir, rot: start.dir + Math.PI / 2, wait: i * 0.7, tx: 0, ty: 0, tT: 0,
      speed: 28 * k, vHi: R(34, 46) * k * (1.1 - scale * 0.15), vLo: R(18, 26) * k,
      freq: 3, fHi: R(2.0, 2.7) + (1 - scale) * 0.6, fLo: R(0.7, 1.0),
      amp: 0.5, phase: R(0, 6.28), mode: "flutter", modeT: R(1, 3),
      w1: R(0.15, 0.3), w2: R(0.4, 0.7), p1: R(0, 6.28), p2: R(0, 6.28),
    };
  });

  // Các vùng có nội dung (thiệp, chữ, thẻ, nút) — bướm tránh ra, chỉ bay ở khoảng trống
  const AVOID = ".poster-slot,.cal,.cd-grid,.day-msg,.title,.kicker,.addr,.map-box,.wish-intro,.form,.thanks,.wish-list li,.foot-p,.foot-name,.foot-btns .btn,.btn-primary,.music-btn";
  let obst = [];
  const PAD = 14, ZONE = 70;
  function scan() {
    obst = [];
    document.querySelectorAll(AVOID).forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.bottom < -ZONE || r.top > H + ZONE) return;
      obst.push({ l: r.left - PAD, t: r.top - PAD, r: r.right + PAD, b: r.bottom + PAD });
    });
  }
  scan(); setInterval(scan, 160);
  addEventListener("scroll", scan, { passive: true });

  // Mỗi con có một điểm đến riêng ở khoảng trống, các con không chọn gần nhau
  function pickTarget(b) {
    const minGap = Math.min(W, H) * 0.3;
    let x = 0, y = 0;
    for (let n = 0; n < 24; n++) {
      x = R(0.06, 0.94) * W; y = R(0.08, 0.92) * H;
      const free = !obst.some((o) => x > o.l - 24 && x < o.r + 24 && y > o.t - 24 && y < o.b + 24);
      const apart = bs.every((o) => o === b || Math.hypot(x - o.tx, y - o.ty) > minGap);
      if (free && apart) break;
    }
    b.tx = x; b.ty = y; b.tT = R(9, 16);
  }

  function paint(b, bob) {
    const s = 1 - b.amp * (0.5 + 0.5 * Math.cos(b.phase));
    b.wl.style.transform = b.wr.style.transform = `scaleX(${s.toFixed(3)})`;
    const deg = (b.rot * 180) / Math.PI + Math.sin(b.phase * 0.5) * 4;
    b.el.style.transform = `translate(${(b.x - b.w / 2).toFixed(1)}px,${(b.y - b.h / 2 + bob).toFixed(1)}px) rotate(${deg.toFixed(1)}deg)`;
  }

  bs.forEach((b) => paint(b, 0));
  if (reduced) {
    bs.forEach((b, i) => { b.rot = (i % 2 ? -1 : 1) * 0.3; b.amp = 0.15; paint(b, 0); });
    return;
  }

  let last = performance.now(), raf;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = now / 1000;
    const opened = document.body.classList.contains("opened");
    for (const b of bs) {
      if (!opened) continue;
      if ((b.wait -= dt) > 0) continue;
      b.modeT -= dt;
      if (b.modeT <= 0) {
        b.mode = b.mode === "flutter" && Math.random() < 0.75 ? "glide" : "flutter";
        b.modeT = b.mode === "glide" ? R(2.5, 4.5) : R(2, 3.5);
      }
      const fl = b.mode === "flutter", ease = Math.min(1, dt * 2.5);
      b.freq += ((fl ? b.fHi : b.fLo) - b.freq) * ease;
      b.amp += ((fl ? 0.58 : 0.22) - b.amp) * ease;
      b.speed += ((fl ? b.vHi : b.vLo) - b.speed) * Math.min(1, dt * 1.4);
      b.phase += Math.PI * 2 * b.freq * dt;

      // lượn quanh co + tự quay vào giữa khi gần mép màn hình
      let turn = Math.sin(t * b.w1 + b.p1) * 0.6 + Math.sin(t * b.w2 + b.p2) * 0.35;
      const m = Math.min(W, H) * 0.14;
      const edge = Math.max(
        b.x < m ? (m - b.x) / m : 0, b.x > W - m ? (b.x - (W - m)) / m : 0,
        b.y < m ? (m - b.y) / m : 0, b.y > H - m ? (b.y - (H - m)) / m : 0);
      if (edge > 0) turn += wrap(Math.atan2(H / 2 - b.y, W / 2 - b.x) - b.dir) * 2.2 * Math.min(1, edge);
      // bay về điểm đến riêng, tránh các con khác
      b.tT -= dt;
      if (b.tT <= 0 || Math.hypot(b.tx - b.x, b.ty - b.y) < 60) pickTarget(b);
      turn += wrap(Math.atan2(b.ty - b.y, b.tx - b.x) - b.dir) * 0.7;
      for (const o of bs) {
        if (o === b) continue;
        const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy);
        if (d < 190 && d > 0) turn += wrap(Math.atan2(dy, dx) - b.dir) * 2.2 * (1 - d / 190);
      }
      // tránh vùng có nội dung
      let push = 0;
      for (const o of obst) {
        const cx = Math.max(o.l, Math.min(b.x, o.r)), cy = Math.max(o.t, Math.min(b.y, o.b));
        let dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
        if (d >= ZONE) continue;
        let away;
        if (d === 0) { away = Math.atan2(b.y - (o.t + o.b) / 2, b.x - (o.l + o.r) / 2); b.x += Math.cos(away) * 140 * dt; b.y += Math.sin(away) * 140 * dt; d = 0; }
        else away = Math.atan2(dy, dx);
        const st = 1 - d / ZONE;
        turn += wrap(away - b.dir) * 4 * st;
        push = Math.max(push, st);
      }
      const lim = 1.3 + 1.7 * push;
      b.dir += Math.max(-lim, Math.min(lim, turn)) * dt * (fl ? 1 : 0.7 + 0.3 * push);

      // mỗi nhịp vỗ cánh đẩy bướm tới một chút
      const surge = fl ? 0.9 + 0.2 * (0.5 + 0.5 * Math.cos(b.phase - 0.8)) : 1;
      const v = b.speed * surge;
      b.x += Math.cos(b.dir) * v * dt; b.y += Math.sin(b.dir) * v * dt;
      b.rot += wrap(b.dir + Math.PI / 2 - b.rot) * Math.min(1, dt * 2.2);
      paint(b, Math.sin(b.phase) * (fl ? 2 : 0.8));
    }
    raf = requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange", () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  });
  raf = requestAnimationFrame(frame);
})();

/* ---------- Nhạc nền & nút bật/tắt ---------- */
const music = (function () {
  const btn = $("#music-btn");
  let audio = null;
  let playing = false;

  const ensure = () => {
    if (!audio) {
      audio = new Audio(CFG.musicUrl);
      audio.loop = true;
      audio.volume = 0.7;
      audio.preload = "auto";
    }
    return audio;
  };

  const sync = () => {
    if (!btn) return;
    btn.classList.toggle("playing", playing);
    btn.classList.toggle("muted", !playing);
    btn.setAttribute("aria-pressed", String(!playing));
    btn.setAttribute("aria-label", playing ? "Tắt nhạc nền" : "Bật nhạc nền");
  };

  const showBtn = () => btn && btn.classList.add("show");

  const start = () => {
    showBtn();
    try {
      const p = ensure().play();
      playing = true;
      sync();
      if (p && p.catch) {
        p.catch(() => { playing = false; sync(); });
      }
    } catch {
      playing = false;
      sync();
    }
  };

  const pause = () => {
    if (audio) audio.pause();
    playing = false;
    sync();
  };

  if (btn) {
    btn.addEventListener("click", () => (playing ? pause() : start()));
  }

  return { play: start, pause };
})();

/* ---------- Phong bì mở thư ---------- */
(function () {
  const intro = $("#intro"), env = $("#env");
  let busy = false;
  const rect = (el) => el.getBoundingClientRect();

  function fly() {
    const from = rect($("#env-card")), to = rect($("#poster-slot"));
    const f = document.createElement("div");
    f.className = "flyer";
    f.style.cssText = `left:${to.left}px;top:${to.top}px;width:${to.width}px;height:${to.height}px;` +
      `transform:translate(${from.left + from.width / 2 - (to.left + to.width / 2)}px,${from.top + from.height / 2 - (to.top + to.height / 2)}px) scale(${from.width / to.width})`;
    f.append(makePoster());
    document.body.append(f);
    $("#env-card").style.visibility = "hidden";
    requestAnimationFrame(() => requestAnimationFrame(() => {
      f.style.transition = "transform 1.2s cubic-bezier(.65,0,.2,1)";
      f.style.transform = "none";
    }));
    return f;
  }

  env.addEventListener("click", () => {
    if (busy) return; busy = true;
    window.scrollTo(0, 0);
    intro.classList.add("open");
    music.play();
    setTimeout(() => intro.classList.add("reveal-st"), 1800);
    let flyer;
    setTimeout(() => { flyer = fly(); intro.classList.add("expand"); }, 2800);
    setTimeout(() => {
      document.body.classList.add("opened");
      document.body.classList.remove("locked");
      intro.classList.add("gone");
      setTimeout(() => flyer && flyer.remove(), 120);
      window.scrollTo(0, 0);
    }, 4200);
  });
})();

/* ---------- Lời chúc / xác nhận ---------- */
(function () {
  const KEY = "tn-thanhanh-wishes";
  const API = "/api/wishes";
  const loadLocal = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
  const saveLocal = (items) => { try { localStorage.setItem(KEY, JSON.stringify(items.slice(0, 60))); } catch {} };

  const form = $("#rsvp"), list = $("#wish-list"), wrap = $("#wish-list-wrap"), title = $("#wish-list-title");
  const msg = $("#f-msg"), btn = form.querySelector('button[type="submit"]');
  msg.addEventListener("input", () => ($("#f-count").textContent = msg.value.length));

  const adminKey = new URLSearchParams(location.search).get("admin") || "";
  let serverReady = false;
  let isAdmin = false;
  let items = loadLocal();

  const fmtTime = (ts) => {
    if (!ts) return "";
    const d = new Date(Number(ts) + 7 * 3600e3);
    if (Number.isNaN(d.getTime())) return "";
    const p = (n) => String(n).padStart(2, "0");
    return `${p(d.getUTCDate())}-${p(d.getUTCMonth() + 1)} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
  };

  const render = () => {
    wrap.hidden = !items.length;
    if (title) title.textContent = serverReady ? "LỜI CHÚC TỪ MỌI NGƯỜI" : "LỜI CHÚC TRÊN THIẾT BỊ NÀY";
    list.innerHTML = "";
    items.forEach((w) => {
      const li = document.createElement("li");
      const head = document.createElement("div"); head.className = "wish-head";
      const author = document.createElement("span"); author.className = "wish-author"; author.textContent = w.name;
      const meta = document.createElement("span"); meta.className = "wish-meta";
      const time = document.createElement("span"); time.className = "wish-time"; time.textContent = fmtTime(w.createdAt);
      meta.append(time);
      if (isAdmin && serverReady) {
        const del = Object.assign(document.createElement("button"), { type: "button", className: "wish-del", textContent: "Xóa" });
        del.addEventListener("click", async () => {
          if (!confirm(`Xóa lời chúc của "${w.name}"?`)) return;
          del.disabled = true; del.textContent = "…";
          try {
            const res = await fetch(API, {
              method: "DELETE",
              headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
              body: JSON.stringify({ createdAt: w.createdAt, name: w.name }),
            });
            if (res.ok) {
              items = items.filter((x) => !(x.createdAt === w.createdAt && x.name === w.name));
              render();
              return;
            }
          } catch {}
          del.disabled = false; del.textContent = "Xóa";
          alert("Không xóa được lời chúc, vui lòng thử lại.");
        });
        meta.append(del);
      }
      head.append(author, meta);
      const m = document.createElement("p"); m.className = "wish-msg";
      const qOpen = Object.assign(document.createElement("span"), { className: "wish-q", textContent: "\u201C" });
      const msgText = Object.assign(document.createElement("span"), { className: "wish-text", textContent: w.message });
      const qClose = Object.assign(document.createElement("span"), { className: "wish-q", textContent: "\u201D" });
      qOpen.setAttribute("aria-hidden", "true");
      qClose.setAttribute("aria-hidden", "true");
      m.append(qOpen, msgText, qClose);
      const foot = document.createElement("div"); foot.className = "wish-foot";
      const badge = document.createElement("span");
      badge.className = `wish-att ${w.attending ? "yes" : "no"}`;
      badge.textContent = w.attending ? "✦ Sẽ tham dự" : "Không tham dự";
      foot.append(badge);
      li.append(head, m, foot);
      list.append(li);
    });
  };

  const syncFromServer = async () => {
    try {
      const headers = adminKey ? { "x-admin-key": adminKey } : {};
      const res = await fetch(API, { cache: "no-store", headers });
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.configured) {
        serverReady = true;
        isAdmin = Boolean(data.isAdmin);
        items = Array.isArray(data.items) ? data.items : [];
        render();
      }
    } catch {}
  };

  render();
  syncFromServer();

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const name = $("#f-name").value.trim(), message = msg.value.trim();
    const att = form.elements.att.value;
    const errs = {
      name: name.length < 2 ? "Vui lòng nhập tên của bạn (ít nhất 2 ký tự)." : "",
      msg: message.length < 3 ? "Hãy viết vài lời chúc nhé (ít nhất 3 ký tự)." : "",
      att: att === "" ? "Vui lòng chọn xác nhận tham dự." : "",
    };
    $("#e-name").textContent = errs.name; $("#e-msg").textContent = errs.msg; $("#e-att").textContent = errs.att;
    if (errs.name || errs.msg || errs.att) return;

    const attending = att === "1";
    const originalText = btn.textContent;
    btn.disabled = true; btn.textContent = "Đang gửi…";

    let savedToServer = false;
    let newItem = { name, message, attending, createdAt: Date.now() };

    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, message, attending }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.ok && data.item) {
          savedToServer = true;
          serverReady = true;
          newItem = data.item;
        }
      }
    } catch {}

    btn.disabled = false; btn.textContent = originalText;

    items = [newItem, ...items].slice(0, 200);
    if (!savedToServer) saveLocal(items);
    render();
    list.scrollTop = 0;

    const t = $("#thanks");
    t.innerHTML = "";
    const ic = document.createElement("div");
    ic.className = "ic";
    ic.innerHTML = `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.5-9.2C1 8 3.2 4.5 6.8 4.5c2 0 3.7 1.1 5.2 3 1.5-1.9 3.2-3 5.2-3 3.6 0 5.8 3.5 4.3 6.8-2 4.6-9.5 9.2-9.5 9.2Z" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
    const h = Object.assign(document.createElement("h3"), { textContent: attending ? `Cảm ơn ${name} đã nhận\u00a0lời tham\u00a0dự!` : `Cảm ơn ${name} đã gửi\u00a0lời\u00a0chúc!` });
    const p = Object.assign(document.createElement("p"), { textContent: attending
      ? "Sự hiện diện của bạn là món quà tuyệt\u00a0vời\u00a0nhất!\u00a0❤️"
      : "Rất tiếc vì bạn không thể đến, hy vọng chúng ta sẽ sớm có dịp hội\u00a0ngộ\u00a0nhé!\u00a0💗" });
    t.append(ic, h, p);
    if (!savedToServer) {
      t.append(Object.assign(document.createElement("p"), { className: "warn", textContent: "⚠ Chưa kết nối Upstash Redis trên Vercel: lời chúc đang lưu tạm trên thiết bị này." }));
    }
    const again = Object.assign(document.createElement("button"), { type: "button", className: "btn btn-ghost", textContent: "Gửi thêm lời chúc" });
    again.addEventListener("click", () => {
      form.reset(); $("#f-count").textContent = "0";
      t.hidden = true; form.hidden = false;
    });
    t.append(again);
    form.hidden = true; t.hidden = false;
  });
})();

/* ---------- Chia sẻ ---------- */
(function () {
  const toast = $("#toast");
  const say = (m) => { toast.textContent = m; setTimeout(() => (toast.textContent = ""), 2500); };
  const url = () => location.origin + location.pathname;
  $("#copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(url()); say("Đã sao chép đường dẫn thiệp mời!"); }
    catch { say("Không sao chép được, vui lòng copy thủ công."); }
  });
  $("#share").addEventListener("click", async () => {
    if (!navigator.share) return say("Trình duyệt chưa hỗ trợ chia sẻ – hãy dùng nút Copy link.");
    try { await navigator.share({ title: `Graduation Invitation – ${CFG.name}`, text: "Trân trọng kính mời bạn đến tham dự lễ tốt nghiệp của mình!", url: url() }); } catch {}
  });
})();
