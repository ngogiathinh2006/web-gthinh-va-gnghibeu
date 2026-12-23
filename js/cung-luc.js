/* ============ Cùng lúc: chạm nhau và vẽ chung ============
   Hai máy nói chuyện thẳng qua kênh trực tiếp, không lưu gì, trừ khi bấm "Lưu bức này". Toạ độ gửi đi là 0..1000. */
document.head.append(h("style", { text: `
.room{position:fixed;inset:0;z-index:48;background:#17131a;color:#fff;opacity:0;transition:opacity .28s;touch-action:none;user-select:none;-webkit-user-select:none}.room.show{opacity:1}
.room>canvas.sky{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.rm-top{position:absolute;z-index:2;left:14px;right:14px;top:calc(var(--safe-t) + 12px);display:flex;align-items:center;justify-content:space-between;gap:10px}
.rm-top .seg{background:rgba(255,255,255,.12);border-radius:999px;padding:4px}.rm-top .seg button{color:rgba(255,255,255,.72);border-radius:999px;min-height:40px;padding:0 18px}.rm-top .seg button[aria-pressed=true]{background:#fff;color:#1d1d1f}
.rm-x{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.14)}.rm-x svg{width:16px;height:16px}
.rm-st{display:flex;align-items:center;gap:8px;font-size:15px;color:rgba(255,255,255,.78);min-width:44px}
.rm-mid{position:absolute;left:24px;right:24px;top:22%;text-align:center;pointer-events:none;transition:opacity .4s}.rm-mid h2{font-size:30px;letter-spacing:-.03em;line-height:1.15;margin:0 0 8px}.rm-mid p{margin:0;color:rgba(255,255,255,.72)}.rm-mid .n{font-size:84px;font-weight:700;letter-spacing:-.06em;line-height:1;font-variant-numeric:tabular-nums}
.rm-ask{position:absolute;z-index:2;left:0;right:0;margin-inline:auto;width:max-content;bottom:calc(var(--safe-b) + 34px);height:52px;padding:0 24px;border-radius:999px;background:#fff;color:#1d1d1f;font-weight:650;white-space:nowrap}
.rm-draw{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:8px;max-width:560px;margin:0 auto;padding:calc(var(--safe-t) + 68px) 14px calc(var(--safe-b) + 14px)}
.rm-draw .pad{width:min(100%,calc(100dvh - 260px - var(--safe-t) - var(--safe-b)));margin:0 auto}.rm-draw .pens button{color:#fff}.rm-draw .pens .ink[aria-checked=true] i{box-shadow:0 0 0 3px #17131a,0 0 0 5px #fff}.rm-draw .btn{background:#fff;color:#1d1d1f}
.room [hidden]{display:none!important}` }));

function room(mode = "cham") {
  closeSheet(true); document.querySelector(".room")?.remove();
  const me = meKey(), o = other(me), back = document.activeElement, cv = h("canvas", { class: "sky", "aria-label": "Khung chạm" });
  let here = false, asked = 0, frame = 0; // here: người kia cũng đang ở trong phòng này
  const send = (ev, p = {}) => live?.send(ev, p), online = () => !!state.online?.has(o);
  const big = h("div", { class: "rm-mid" }), ask = h("button", { class: "rm-ask", onclick: () => invite() }), st = h("div", { class: "rm-st" });
  const tabs = choice([["cham", "Chạm nhau"], ["ve", "Vẽ chung"]], mode, (v) => { mode = v; send("doi", { mode }); layout(); }, "Kiểu chơi");
  const drawBox = h("div", { class: "rm-draw" }), el = h("div", { class: "room", role: "dialog", "aria-modal": "true", "aria-label": "Cùng lúc" }, cv, big, drawBox, h("div", { class: "rm-top" }, st, tabs, h("button", { class: "rm-x", "aria-label": "Đóng", onclick: () => close() }, icon("close"))), ask);

  function invite() { asked = Date.now(); send("moi", { mode }); say(); setTimeout(() => { if (el.isConnected) say(); }, 20500); }
  function say() {
    const wait = Date.now() - asked < 20000; ask.hidden = here || !online(); ask.disabled = wait; ask.textContent = wait ? `Đang chờ ${o}…` : `Rủ ${o} vào`;
    put(st, h("i", { style: `width:9px;height:9px;border-radius:50%;background:${here ? "#4bd37b" : online() ? "#f2a33a" : "rgba(255,255,255,.35)"}` }), here ? NAME[o] : "");
    if (mode === "ve") return put(big);
    if (touch.both) return;
    put(big, here ? [h("h2", {}, touch.them ? `${NAME[o]} đang chạm` : "Đặt ngón tay lên màn hình"), h("p", {}, touch.them ? "Đưa ngón tay tới đúng chỗ đó" : `Khi hai ngón tay gặp nhau, cả hai máy cùng rung nhẹ`)]
      : online() ? [h("h2", {}, `${NAME[o]} đang mở web`), h("p", {}, `Rủ ${o} vào để bắt đầu`)] : [h("h2", {}, `Chờ ${o} mở web`), h("p", {}, "Phần này cần cả hai cùng mở web một lúc")]);
  }
  function layout() { drawBox.hidden = mode !== "ve"; cv.hidden = mode === "ve"; tabs.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", String((i ? "ve" : "cham") === mode))); if (mode === "ve") art.show(); touch.both = false; say(); }

  /* ---- Chạm nhau ---- */
  const COL = { anh: [150, 190, 255], em: [255, 150, 190] }, touch = { me: null, them: null, x: 0, y: 0, trail: [], both: false, since: 0, rings: [], last: 0, best: 0 }, x = cv.getContext("2d");
  const glow = (c) => { const s = canvasEl("", 256), g = s.getContext("2d"), r = g.createRadialGradient(128, 128, 0, 128, 128, 128), k = c.join(); r.addColorStop(0, "rgba(255,255,255,.62)"); r.addColorStop(.1, `rgba(${k},.85)`); r.addColorStop(.45, `rgba(${k},.28)`); r.addColorStop(1, `rgba(${k},0)`); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return s; };
  const SP = { anh: glow(COL.anh), em: glow(COL.em) };
  const fit = () => { const k = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(cv.clientWidth * k) || 1; cv.height = Math.round(cv.clientHeight * k) || 1; };
  const spot = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1000, (e.clientY - r.top) / r.height * 1000]; };
  let pid = null, sentAt = 0, late = false;
  const tell = (force) => { const n = performance.now(); if (!force && n - sentAt < 62) return void (late = true); sentAt = n; late = false; send("cham", touch.me ? { x: Math.round(touch.me[0]), y: Math.round(touch.me[1]) } : {}); };
  cv.addEventListener("pointerdown", (e) => { if (pid != null) return; pid = e.pointerId; cv.setPointerCapture(pid); touch.me = spot(e); tell(true); });
  cv.addEventListener("pointermove", (e) => { if (e.pointerId !== pid) return; touch.me = spot(e); tell(); });
  const up = (e) => { if (e.pointerId !== pid) return; pid = null; touch.me = null; tell(true); }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  function paint(now) {
    frame = requestAnimationFrame(paint); if (mode === "ve") return;
    const W = cv.width, H = cv.height, u = Math.min(W, H), px = (p) => [p[0] / 1000 * W, p[1] / 1000 * H]; if (touch.me && (late || now - sentAt > 1200)) tell(); // gửi nốt vị trí cuối, và báo là vẫn đang giữ
    if (touch.them && now - touch.last > 4000) { touch.them = null; say(); } // mất tín hiệu
    x.globalCompositeOperation = "source-over"; x.fillStyle = "rgba(23,19,26,.34)"; x.fillRect(0, 0, W, H); x.globalCompositeOperation = "lighter"; x.globalAlpha = .34;
    const dot = (who, p, s) => { const r = u * .24 * s; x.drawImage(SP[who], p[0] - r, p[1] - r, r * 2, r * 2); }, pulse = 1 + (reduceMotion() ? 0 : .06 * Math.sin(now / 260));
    if (touch.them) { touch.x += (touch.them[0] - touch.x) * .28; touch.y += (touch.them[1] - touch.y) * .28; dot(o, px([touch.x, touch.y]), pulse); }
    if (touch.me) dot(me, px(touch.me), pulse);
    let near = false; if (touch.me && touch.them) { const a = px(touch.me), b = px([touch.x, touch.y]), d = Math.hypot(a[0] - b[0], a[1] - b[1]); near = d < u * (touch.both ? .24 : .16); if (near) { const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; dot("anh", c, 1.5 * pulse); dot("em", c, 1.5 * pulse); if (!touch.rings.length || now - touch.rings.at(-1).t > 900) { touch.rings.push({ c, t: now }); navigator.vibrate?.(touch.both ? 18 : [30, 50, 30]); } } }
    x.globalAlpha = 1; if (near !== touch.both) { touch.both = near; touch.since = now; big.style.top = near ? "14%" : ""; if (!near) say(); else touch.sec = -1; }
    if (near) { const s = Math.floor((now - touch.since) / 1000); if (s !== touch.sec) { touch.sec = s; put(big, h("div", { class: "n" }, s), h("p", {}, "giây chạm nhau")); } }
    touch.rings = touch.rings.filter((r) => now - r.t < 1600); if (!reduceMotion()) for (const r of touch.rings) { const k = (now - r.t) / 1600; x.strokeStyle = `rgba(255,205,225,${.5 * (1 - k)})`; x.lineWidth = u * .008 * (1 - k) + 1; x.beginPath(); x.arc(...r.c, u * (.1 + k * .42), 0, 7); x.stroke(); }
  }

  /* ---- Vẽ chung: mỗi nét có tên riêng, gửi dần từng đoạn ---- */
  const art = (() => {
    const MAX = 3000, list = [], ids = new Map(); let pad = null, tray = null, save = null, cur = null, pend = [], at = 0;
    const sync = () => { paintStrokes(pad, list.map((s) => s.d)); state2(); }, state2 = () => { tray.ready(list.some((s) => s.by === me)); save.disabled = !list.length; }, total = () => pointsIn(list.map((s) => s.d));
    const flush = (force) => { const n = performance.now(); if (!cur || !pend.length || (!force && n - at < 62)) return; at = n; send("net", { id: cur.id, p: pend }); pend = []; };
    function seg(s, from) { // nối đoạn mới vào nét của người kia
      const k = pad.width / 500, g = pad.getContext("2d"), d = s.d; let px = d[2], py = d[3]; for (let i = 4; i < from; i += 2) { px += d[i]; py += d[i + 1]; } g.strokeStyle = INKS[d[0]]; g.lineWidth = NIBS[d[1]] * k; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(px * k, py * k); g.lineTo(px * k + .01, py * k); for (let i = from; i + 1 < d.length; i += 2) { px += d[i]; py += d[i + 1]; g.lineTo(px * k, py * k); } g.stroke();
    }
    return {
      show() {
        if (pad) return; pad = canvasEl("pad live-pad", 1000);
        tray = penTray(() => { const i = list.findLastIndex((s) => s.by === me); if (i < 0) return; send("bo", { id: list[i].id }); ids.delete(list[i].id); list.splice(i, 1); sync(); });
        save = h("button", { class: "btn block", disabled: true, onclick: async () => { save.disabled = true; if (await mutate(() => addItem("drawing", "", { strokes: list.map((s) => s.d), both: true }), "Đã lưu vào những bức vẽ")) send("luu"); save.disabled = false; } }, "Lưu bức này");
        drawPad(pad, { pen: tray.pen, begin: (p) => { if (total() >= MAX) { toast("Bức vẽ đã đủ dày rồi"); return false; } cur = { id: uid().slice(0, 8), by: me, d: [...tray.pen(), ...p] }; list.push(cur); ids.set(cur.id, cur); send("net", { id: cur.id, s: cur.d.slice() }); state2(); return true; }, more: (dx, dy) => { if (total() >= MAX) return false; cur.d.push(dx, dy); pend.push(dx, dy); flush(); return true; }, end: () => { flush(true); send("het", { id: cur.id, d: cur.d }); cur = null; sync(); } });
        drawBox.append(pad, tray.el, save); send("xin");
      },
      net(m) { this.show(); let s = ids.get(m.id); if (m.s) { s = { id: m.id, by: m.from, d: m.s.slice() }; ids.set(m.id, s); list.push(s); seg(s, 4); } else if (s && m.p) { const n = s.d.length; s.d.push(...m.p); seg(s, n); } state2(); },
      het(m) { this.show(); const s = ids.get(m.id); if (s) s.d = m.d; else { const n = { id: m.id, by: m.from, d: m.d }; ids.set(m.id, n); list.push(n); } if (!cur) sync(); },
      bo(m) { const i = list.findIndex((s) => s.id === m.id); if (i >= 0) { list.splice(i, 1); ids.delete(m.id); if (!cur) sync(); } },
      xin() { if (list.length) send("ca", { list: list.map((s) => [s.id, s.by, s.d]) }); }, // người kia vào sau: gửi cả bức đang vẽ
      ca(m) { this.show(); for (const [id, by, d] of m.list) if (!ids.has(id)) { const s = { id, by, d }; ids.set(id, s); list.push(s); } sync(); },
      count: () => list.length,
    };
  })();

  const IN = {
    vao: (m) => { if (!here) { here = true; asked = 0; send("vao", { mode }); navigator.vibrate?.(20); say(); if (mode === "ve") art.xin(); } },
    ra: () => { here = false; touch.them = null; say(); }, doi: (m) => { if (m.mode !== mode) { mode = m.mode; layout(); } },
    cham: (m) => { IN.vao(m); const was = !!touch.them; touch.last = performance.now(); if (m.x == null) touch.them = null; else { touch.them = [m.x, m.y]; if (!was) [touch.x, touch.y] = touch.them; } if (was !== !!touch.them) say(); },
    net: (m) => art.net(m), het: (m) => art.het(m), bo: (m) => art.bo(m), xin: () => art.xin(), ca: (m) => art.ca(m), luu: () => toast(`${NAME[o]} đã lưu bức vẽ`),
  };
  Object.assign(LIVE, IN); LIVE.online = () => { if (!online()) { here = false; touch.them = null; } say(); };
  const key = (e) => { if (e.key === "Escape") close(); }, sz = () => fit();
  let leave = false;
  function close(sure) {
    if (mode === "ve" && art.count() && sure !== true && !leave) { leave = true; setTimeout(() => { leave = false; }, 3500); return toast("Bức vẽ chưa lưu sẽ mất. Chạm lần nữa để đóng", { label: "Đóng", run: () => close(true), stay: 3400 }); }
    send("ra"); for (const k in IN) delete LIVE[k]; delete LIVE.online; cancelAnimationFrame(frame); removeEventListener("resize", sz); document.removeEventListener("keydown", key); document.body.style.overflow = ""; el.classList.remove("show"); setTimeout(() => el.remove(), 280); back?.focus?.({ preventScroll: true });
  }
  document.addEventListener("keydown", key); addEventListener("resize", sz); document.body.style.overflow = "hidden"; document.body.append(el); fit(); x.fillStyle = "#17131a"; x.fillRect(0, 0, cv.width, cv.height);
  layout(); send("vao", { mode }); if (online()) invite(); requestAnimationFrame(() => el.classList.add("show")); frame = requestAnimationFrame(paint);
}
