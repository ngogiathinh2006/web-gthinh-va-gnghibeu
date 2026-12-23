/* ============ Hành trình: từ ngày 0 tới hôm nay ============
   Mỗi tháng một đoạn, cuộn gần tới mới dựng. Bên phải có thanh kéo để nhảy tới tháng bất kỳ. */
document.head.append(h("style", { text: `
.jr{position:fixed;inset:0;z-index:45;background:var(--bg);opacity:0;transition:opacity .28s}.jr.show{opacity:1}
.jr-s{position:absolute;inset:0;overflow-y:auto;overscroll-behavior:contain;overflow-anchor:none;scrollbar-width:none}.jr-s::-webkit-scrollbar{display:none}
.jr-in{max-width:520px;margin:0 auto;padding:0 56px calc(140px + var(--safe-b)) 22px;position:relative}
.jr-top{position:absolute;z-index:3;left:0;right:0;top:0;padding:calc(var(--safe-t) + 12px) 14px 26px;display:flex;align-items:center;justify-content:space-between;gap:12px;pointer-events:none;background:linear-gradient(var(--bg) 62%,transparent)}
.jr-top>*{pointer-events:auto}.jr-top .round{background:var(--surface-2);color:var(--ink);-webkit-backdrop-filter:none;backdrop-filter:none}.jr-top .round svg{width:17px;height:17px}
.jr-now{display:flex;align-items:baseline;gap:8px;font-variant-numeric:tabular-nums}.jr-now b{font-size:30px;font-weight:700;letter-spacing:-.04em}.jr-now{min-width:0;white-space:nowrap}.jr-now span{color:var(--ink-2);font-size:15px;overflow:hidden;text-overflow:ellipsis}@media (max-width:379px){.jr-now b{font-size:25px}.jr-now span{font-size:14px}}
.jr-open{min-height:100dvh;display:flex;flex-direction:column;justify-content:flex-end;padding:0 0 13dvh;margin-right:-34px;position:relative}
.jr-open img{position:absolute;inset:0 -22px;width:calc(100% + 44px);max-width:none;height:62dvh;object-fit:cover;object-position:42% 30%;-webkit-mask-image:linear-gradient(#000 45%,transparent);mask-image:linear-gradient(#000 45%,transparent)}
.jr-open h2{position:relative;font-size:clamp(84px,27vw,128px);line-height:.95;letter-spacing:-.06em;margin:0}.jr-open p{position:relative;margin:12px 0 0;font-size:19px;color:var(--ink-2);max-width:26ch}
.jr-m{position:relative;padding:30px 0 10px;border-left:2px solid var(--hair);padding-left:22px;margin-left:4px}
.jr-m>h3{font-size:34px;letter-spacing:-.035em;line-height:1.05;margin:0}.jr-m>small{display:block;color:var(--ink-2);font-size:15px;margin:4px 0 22px}
.jr-i{position:relative;margin:0 0 26px}.jr-i::before{content:"";position:absolute;left:-28px;top:7px;width:10px;height:10px;border-radius:50%;background:var(--tint);box-shadow:0 0 0 4px var(--bg)}
.jr-i.em::before{background:var(--bloom)}.jr-i.anh::before{background:var(--ink)}
.jr-d{font-size:14px;color:var(--ink-2);display:flex;gap:6px;align-items:center;margin-bottom:8px}
.jr-i .tx{margin:0;font-size:18px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}.jr-i .tx.long{display:-webkit-box;-webkit-line-clamp:9;-webkit-box-orient:vertical;overflow:hidden}
.jr-back{margin:0 0 26px}.jr-m.span>h3{font-size:29px;line-height:1.15}
.jr-more{color:var(--accent);font-weight:600;min-height:40px}
.jr-ph{display:block;width:100%;border-radius:22px;overflow:hidden;background:var(--surface-2);margin-bottom:10px}.jr-ph img{width:100%;aspect-ratio:4/5;object-fit:cover}
.jr-dr{display:block;width:min(100%,260px);border-radius:22px;overflow:hidden;background:#fffdfb;border:1px solid var(--hair)}.jr-dr canvas{display:block;width:100%;aspect-ratio:1}
.jr-ln{display:flex;align-items:center;gap:10px;font-size:18px;font-weight:600;overflow-wrap:anywhere}.jr-ln svg{flex:none;width:22px;height:22px;color:var(--accent)}
.jr-k{padding:34px 0 44px}.jr-k::before{top:52px;background:var(--bloom)}.jr-k b{display:block;font-size:clamp(68px,22vw,104px);line-height:.95;letter-spacing:-.06em}.jr-k span{font-size:20px;color:var(--ink-2)}
.jr-bar{position:absolute;z-index:4;right:0;top:calc(var(--safe-t) + 92px);bottom:calc(var(--safe-b) + 96px);width:48px;touch-action:none;cursor:grab}
.jr-bar::before{content:"";position:absolute;right:17px;top:0;bottom:0;width:4px;border-radius:2px;background:var(--hair)}
.jr-kn{position:absolute;right:9px;top:0;width:20px;height:34px;margin-top:-17px;border-radius:10px;background:var(--ink);will-change:transform}
.jr-tip{position:absolute;right:46px;top:0;margin-top:-20px;height:40px;display:flex;align-items:center;padding:0 16px;border-radius:999px;background:var(--ink);color:var(--bg);font-weight:600;font-size:15px;white-space:nowrap;opacity:0;transition:opacity .15s;pointer-events:none}.jr-bar.on .jr-tip{opacity:1}
.jr-play{position:absolute;z-index:4;left:50%;bottom:calc(var(--safe-b) + 22px);transform:translateX(-50%);height:52px;padding:0 22px 0 18px;border-radius:999px;background:var(--ink);color:var(--bg);font-weight:650;display:flex;align-items:center;gap:8px;white-space:nowrap}.jr-play svg{width:22px;height:22px}.jr-play.on{opacity:.35}.jr-play{transition:padding .25s,left .25s}.jr-play.mini{left:calc(max(50%, 0px) - min(50vw,260px) + 48px);padding:0 15px;font-size:0;gap:0;box-shadow:0 0 0 4px var(--bg)}
@supports (animation-timeline:view()){.jr-i{animation:jr-in linear both;animation-timeline:view();animation-range:entry 0% entry 46%}@keyframes jr-in{from{opacity:0;transform:translateY(34px)}}}
@media (min-width:900px){.jr-in{max-width:620px}}` }));

/* Gom mọi thứ theo ngày, từ cũ tới mới */
function journeyData() {
  const t = todayISO(), S = CONFIG.START_DATE, all = [], add = (day, type, x) => { if (day >= S && day <= t) all.push({ day, type, x, at: x?.created_at || "" }); };
  for (const e of state.entries) add(e.entry_date, "entry", e);
  for (const k of ["moment", "drawing", "place", "voice"]) for (const x of itemsOf(k)) add(x.day, k, x);
  for (const p of ofKind("plan")) if (p.data.done) add(p.data.done, "plan", p);
  for (let n = 100; addDays(S, n) <= t; n += 100) add(addDays(S, n), "mile", { big: fmtNum(n), text: "ngày bên nhau" });
  for (let y = +S.slice(0, 4) + 1; `${y}${S.slice(4)}` <= t; y++) add(`${y}${S.slice(4)}`, "mile", { big: String(y - +S.slice(0, 4)), text: "năm bên nhau" });
  all.sort((a, b) => a.day.localeCompare(b.day) || (b.type === "mile") - (a.type === "mile") || a.at.localeCompare(b.at));
  const months = []; for (let [y, m] = S.split("-").map(Number); `${y}-${pad2(m)}` <= t.slice(0, 7); m === 12 ? (y++, m = 1) : m++) months.push({ ym: `${y}-${pad2(m)}`, items: [] });
  const by = new Map(months.map((m) => [m.ym, m])); for (const a of all) by.get(a.day.slice(0, 7)).items.push(a);
  /* Những tháng liền nhau chưa ghi gì thì gộp làm một đoạn, chỉ giữ các mốc ngày */
  return months.reduce((out, m) => { const last = out.at(-1); m.n = 1; m.to = m.ym; m.quiet = m.items.every((a) => a.type === "mile"); if (m.quiet && last?.quiet) { last.items.push(...m.items); last.to = m.ym; last.n++; } else out.push(m); return out; }, []);
}
const plusMonths = (ym, n) => { const [y, m] = ym.split("-").map(Number), k = y * 12 + m - 1 + n; return `${Math.floor(k / 12)}-${pad2(k % 12 + 1)}`; };
const spanLabel = (m) => { const nb = (x) => monthLabel(x + "-01").replace(/ /g, "\u00a0"), a = nb(m.ym), b = nb(m.to).replace("T", "t"); return m.n === 1 ? a : `${m.ym.slice(0, 4) === m.to.slice(0, 4) ? a.split(",")[0] : a} đến\u00a0${b}`; };

function journey() {
  closeSheet(true); stopVoice();
  const months = journeyData(), back = document.activeElement, t = todayISO(), off = prefs.dayOne ? 1 : 0, dayNo = (d) => daysBetween(CONFIG.START_DATE, d) + off;
  const photos = months.flatMap((m) => m.items).filter((a) => a.type === "moment" || (a.type === "entry" && a.x.photo_path)).map((a) => ({ a, it: a.type === "moment" ? momentItem(a.x) : photoItem(a.x) }));
  const gallery = (a) => { stop(); openGallery(photos.map((p) => ({ ...p.it, remove: null })), photos.findIndex((p) => p.a === a)); };
  const photo = (a, src) => h("button", { class: "jr-ph", "aria-label": "Xem ảnh", onclick: () => gallery(a) }, h("img", { src: thumb(src, 960), alt: "", loading: "lazy", decoding: "async" }));
  const head = (a, who) => h("div", { class: "jr-d" }, who ? h("b", { style: "color:var(--ink)" }, who) : null, shortDate(a.day));
  const text = (s) => { const p = h("p", { class: "tx" }, s); if (s.length < 420) return p; p.classList.add("long"); const b = h("button", { class: "jr-more", onclick: () => { p.classList.remove("long"); b.remove(); } }, "Đọc tiếp"); return [p, b]; };
  const line = (ic, s) => h("div", { class: "jr-ln" }, icon(ic), h("span", {}, s));
  const DRAW = {
    entry: (a) => [head(a, NAME[a.x.author]), a.x.photo_path ? photo(a, store.photoUrl(a.x.photo_path)) : null, a.x.body ? text(a.x.body) : null],
    moment: (a) => [head(a, NAME[a.x.author]), photo(a, store.photoUrl(a.x.data.photo)), a.x.body ? text(a.x.body) : null],
    drawing: (a) => [head(a, drawnBy(a.x)), h("button", { class: "jr-dr", "aria-label": "Xem lại từng nét", onclick: (e) => replay(e.currentTarget.firstChild, a.x.data.strokes) }, drawingThumb(a.x, 520))],
    voice: (a) => [head(a, `${NAME[a.x.author]} nói`), voiceBar(a.x)],
    place: (a) => [head(a), line("pin", `Đến ${VN?.places.find((p) => p.id === a.x.data.code)?.name || "một nơi mới"}`), a.x.body ? h("p", { class: "tx", style: "margin-top:4px" }, a.x.body) : null],
    plan: (a) => [head(a), line("check", a.x.body)],
    mile: (a) => [h("b", {}, a.x.big), h("span", {}, a.x.text)],
  };
  const secs = months.map((m) => {
    const count = (k) => m.items.filter((a) => (k === "photo" ? a.type === "moment" || a.x.photo_path : a.type === k)).length, n = [[count("entry"), "trang nhật ký"], [count("photo"), "ảnh"], [count("drawing"), "bức vẽ"], [count("voice"), "lời thoại"]].filter(([c]) => c).map((x) => x.join(" "));
    m.el = h("section", { class: m.n > 1 ? "jr-m span" : "jr-m", "data-day": m.ym + "-01" > CONFIG.START_DATE ? m.ym + "-01" : CONFIG.START_DATE }, h("h3", {}, spanLabel(m)), h("small", {}, n.join(", ") || (m.n > 1 ? "Mấy tháng này chưa ghi gì" : "Tháng này chưa ghi gì")),
      m.quiet && m.to < t.slice(0, 7) ? h("button", { class: "btn soft jr-back", onclick: () => { close(); openComposer(null, { date: m.el.dataset.day }); } }, icon("plus"), "Viết lại chuyện hồi đó") : null);
    m.est = m.items.reduce((s, a) => s + (a.type === "moment" || a.x.photo_path ? 480 : a.type === "drawing" ? 330 : a.type === "mile" ? 220 : 130), 0); m.el.style.minHeight = (m.quiet ? 190 : 110) + m.est + "px"; return m.el;
  });
  const build = (m) => { // dựng một tháng; nếu nó nằm phía trên thì bù lại chỗ cuộn để màn hình không nhảy
    if (m.done) return; m.done = true; const h0 = m.el.offsetHeight, above = m.el.offsetTop + h0 < box.scrollTop + 80;
    m.el.append(...m.items.map((a) => { const el = h("div", { class: `jr-i ${a.type === "mile" ? "jr-k" : ""} ${a.x?.author || ""}`, "data-day": a.day }, DRAW[a.type](a)); eye.observe(el); return el; })); m.el.style.minHeight = "";
    if (above) box.scrollTop += m.el.offsetHeight - h0;
  };
  const num = h("b"), sub = h("span"), knob = h("div", { class: "jr-kn" }), tip = h("div", { class: "jr-tip" }), bar = h("div", { class: "jr-bar", role: "slider", tabindex: "0", "aria-label": "Nhảy tới tháng", "aria-valuemin": 0, "aria-valuemax": months.length - 1 }, tip, knob);
  const play = h("button", { class: "jr-play", "aria-label": "Tự chạy", onclick: () => (auto ? stop() : run()) }, icon("play"), "Tự chạy");
  const inner = h("div", { class: "jr-in" },
    h("div", { class: "jr-open", "data-day": CONFIG.START_DATE }, h("img", { src: CONFIG.DEFAULT_COVER, alt: "" }), h("h2", {}, `Ngày ${off}`), h("p", {}, longDate(CONFIG.START_DATE)), h("p", { style: "font-size:16px" }, "Kéo xuống để đi lại từ đầu.")),
    secs,
    h("div", { class: "jr-open", style: "min-height:72dvh", "data-day": t }, h("h2", {}, fmtNum(dayNo(t))), h("p", {}, "Hôm nay. Phần tiếp theo còn đang viết."), h("button", { class: "btn primary", style: "align-self:flex-start;margin-top:22px", onclick: () => { close(); openComposer(); } }, "Viết hôm nay")));
  const box = h("div", { class: "jr-s", tabindex: "0" }, inner);
  const el = h("div", { class: "jr", role: "dialog", "aria-modal": "true", "aria-label": "Hành trình" }, box, h("div", { class: "jr-top" }, h("div", { class: "jr-now" }, num, sub), h("button", { class: "round", "aria-label": "Đóng", onclick: () => close() }, icon("close"))), bar, play);

  /* Ngày đang xem = mục vừa đi qua vạch 40% màn hình */
  let shown = ""; const setDay = (d) => { if (d === shown) return; shown = d; num.textContent = `Ngày ${fmtNum(dayNo(d))}`; sub.textContent = shortDate(d); };
  const eye = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) setDay(e.target.dataset.day); }, { root: box, rootMargin: "-40% 0px -58% 0px" });
  const near = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { build(months[secs.indexOf(e.target)]); near.unobserve(e.target); } }, { root: box, rootMargin: "1300px 0px 1300px 0px" });

  /* Thanh kéo: chia đều theo đoạn, không theo chiều cao, nên luôn tới đúng tháng muốn xem */
  let drag = false, tick = 0;
  const where = () => { const y = box.scrollTop + box.clientHeight * .4; let i = 0; while (i < secs.length - 1 && secs[i + 1].offsetTop <= y) i++; const s = secs[i], f = Math.max(0, Math.min(1, (y - s.offsetTop) / s.offsetHeight)); return y < secs[0].offsetTop ? 0 : (i + f) / secs.length; };
  const mark = (k) => { const y = k * bar.clientHeight, i = Math.min(months.length - 1, Math.floor(k * months.length)); f = Math.min(.999, k * months.length - i); knob.style.transform = tip.style.transform = `translateY(${y}px)`; tip.textContent = monthLabel(plusMonths(months[i].ym, Math.floor(f * months[i].n)) + "-01"); bar.setAttribute("aria-valuenow", i); bar.setAttribute("aria-valuetext", tip.textContent); return [i, months[i].n > 1 ? Math.floor(f * months[i].n) / months[i].n : 0]; };
  box.addEventListener("scroll", () => { tick ||= requestAnimationFrame(() => { tick = 0; play.classList.toggle("mini", box.scrollTop > 400 && !auto); if (!drag) mark(where()); }); }, { passive: true });
  const jump = (i, f = 0) => { for (const m of months.slice(Math.max(0, i - 1), i + 2)) build(m); box.scrollTop = i || f ? secs[i].offsetTop - 84 + f * Math.max(0, secs[i].offsetHeight - box.clientHeight * .5) : 0; };
  const at = (e) => { const r = bar.getBoundingClientRect(); return Math.max(0, Math.min(.9999, (e.clientY - r.top) / r.height)); };
  let lastI = -1; const slide = (e) => { const [i, f] = mark(at(e)); if (i + f !== lastI) { lastI = i + f; jump(i, f); navigator.vibrate?.(4); } };
  bar.addEventListener("pointerdown", (e) => { drag = true; lastI = -1; stop(); bar.setPointerCapture(e.pointerId); bar.classList.add("on"); slide(e); });
  bar.addEventListener("pointermove", (e) => { if (drag) slide(e); }); for (const n of ["pointerup", "pointercancel"]) bar.addEventListener(n, () => { drag = false; bar.classList.remove("on"); });
  bar.addEventListener("keydown", (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); jump(Math.max(0, Math.min(months.length - 1, +bar.getAttribute("aria-valuenow") + d))); } });

  /* Tự chạy: cuộn chậm đều như xem phim, chạm vào là dừng */
  let auto = 0, pos = 0; function run() { play.classList.add("on"); play.classList.remove("mini"); put(play, "Dừng"); let last = performance.now(); pos = box.scrollTop; (function go(now) { auto = requestAnimationFrame(go); const dt = Math.min(50, now - last); last = now; if (Math.abs(box.scrollTop - pos) > 40) pos = box.scrollTop; pos += dt * .11; box.scrollTop = pos; if (pos + box.clientHeight >= box.scrollHeight - 1) stop(); })(last); }
  function stop() { cancelAnimationFrame(auto); auto = 0; play.classList.remove("on"); put(play, icon("play"), "Tự chạy"); }
  for (const n of ["pointerdown", "wheel"]) box.addEventListener(n, () => { if (auto) stop(); }, { passive: true });

  const key = (e) => { if (e.key === "Escape" && !document.querySelector(".gal")) close(); };
  function close() { stop(); stopVoice(); eye.disconnect(); near.disconnect(); document.removeEventListener("keydown", key); document.body.style.overflow = ""; el.classList.remove("show"); setTimeout(() => el.remove(), 280); back?.focus?.({ preventScroll: true }); }
  document.addEventListener("keydown", key); document.body.style.overflow = "hidden"; document.body.append(el); setDay(CONFIG.START_DATE);
  inner.querySelectorAll("[data-day]").forEach((x) => eye.observe(x)); secs.forEach((s) => near.observe(s)); box.focus({ preventScroll: true }); requestAnimationFrame(() => el.classList.add("show"));
  if (!VN && months.some((m) => m.items.some((a) => a.type === "place"))) loadVN().catch(() => {});
  return { months, jump, box, close };
}
