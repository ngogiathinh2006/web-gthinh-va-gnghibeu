/* ============ Lời nhắn thoại: ghi âm và danh sách ============
   Ghi tối đa 30 giây, nén nhỏ (khoảng 100 KB) rồi lưu thẳng vào dòng dữ liệu, không cần kho tệp riêng. */
const VOICE_MAX = 30;
document.head.append(h("style", { text: `
.rec{display:grid;justify-items:center;gap:6px;padding:8px 0 4px}
.rec-t{font-size:54px;font-weight:650;letter-spacing:-.04em;font-variant-numeric:tabular-nums;line-height:1.1}
.rec-w{display:flex;align-items:center;justify-content:center;gap:3px;height:84px;width:100%}.rec-w i{flex:0 1 5px;height:var(--h,6%);border-radius:3px;background:var(--bloom)}.rec-w i.off{background:var(--hair)}
.rec-b{width:84px;height:84px;margin:10px 0;border-radius:50%;border:4px solid var(--hair);display:grid;place-items:center}.rec-b i{width:62px;height:62px;border-radius:50%;background:#e5484d;transition:all .22s cubic-bezier(.2,.9,.25,1)}.rec-b.on i{width:30px;height:30px;border-radius:9px}
.rec p{margin:0;color:var(--ink-2);text-align:center}
.v-row{padding:14px 0;border-top:1px solid var(--hair)}.v-row:first-child{border-top:0}.v-row .vc{margin-top:8px}.v-row .meta{display:flex;align-items:center;gap:8px;color:var(--ink-2);font-size:14px}.v-row .end{display:flex;gap:4px;margin:4px 0 -6px -10px}` }));

function recordSheet() {
  stopVoice();
  const COLS = 40, can = navigator.mediaDevices?.getUserMedia && window.MediaRecorder;
  const mime = can && ["audio/mp4;codecs=mp4a.40.2", "audio/mp4", "audio/webm;codecs=opus", "audio/webm"].find((m) => MediaRecorder.isTypeSupported(m)); // mp4 trước vì iPhone lẫn Android đều phát được
  const time = h("div", { class: "rec-t" }, "0:00"), bars = Array.from({ length: COLS }, () => h("i", { class: "off" })), say = h("p", {}, `Chạm để ghi, tối đa ${VOICE_MAX} giây`);
  const btn = h("button", { class: "rec-b", "aria-label": "Ghi âm", onclick: () => (rec ? finish() : begin()) }, h("i")), foot = h("div", { class: "actions", style: "width:100%;margin-top:6px" });
  let rec = null, stream = null, ctx = null, raf = 0, t0 = 0, peaks = [], out = null;
  const el = sheet(`Lời nhắn cho ${other(meKey())}`, h("div", { class: "rec" }, time, h("div", { class: "rec-w", "aria-hidden": "true" }, bars), btn, say, foot));
  const gone = new MutationObserver(() => { if (!el.isConnected) { gone.disconnect(); out = null; quit(); SOUND.el?.pause(); } }); gone.observe(document.body, { childList: true }); // đóng bảng thì tắt micro ngay
  const quit = () => { cancelAnimationFrame(raf); if (rec?.state === "recording") { rec.onstop = null; rec.stop(); } rec = null; stream?.getTracks().forEach((t) => t.stop()); stream = null; ctx?.close().catch(() => {}); ctx = null; };
  if (!mime) { btn.disabled = true; say.textContent = "Trình duyệt này chưa ghi âm được. Thử mở bằng Safari hoặc Chrome nhé."; return; }
  async function begin() {
    out = null; put(foot); peaks = []; bars.forEach((b) => { b.className = "off"; b.style.removeProperty("--h"); });
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } }); }
    catch (e) { say.textContent = e.name === "NotAllowedError" ? "Web chưa được phép dùng micro. Bật lại trong cài đặt của trình duyệt rồi thử lại nhé." : "Không mở được micro."; return; }
    if (!el.isConnected) return quit();
    const chunks = []; rec = new MediaRecorder(stream, { mimeType: mime, audioBitsPerSecond: 28000 }); rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = () => done(new Blob(chunks, { type: mime.split(";")[0] }), (performance.now() - t0) / 1000);
    ctx = new (window.AudioContext || window.webkitAudioContext)(); const an = ctx.createAnalyser(); an.fftSize = 512; ctx.createMediaStreamSource(stream).connect(an); const buf = new Uint8Array(an.fftSize);
    rec.start(); t0 = performance.now(); btn.classList.add("on"); btn.setAttribute("aria-label", "Dừng ghi"); say.textContent = "Đang ghi, chạm để dừng"; navigator.vibrate?.(20);
    let max = 0, next = 0;
    (function tick() {
      if (!rec) return; raf = requestAnimationFrame(tick); const s = (performance.now() - t0) / 1000; an.getByteTimeDomainData(buf); for (const v of buf) max = Math.max(max, Math.abs(v - 128)); time.textContent = clock(Math.min(s, VOICE_MAX));
      if (s > next) { peaks.push(max); max = 0; next = s + .09; const tail = peaks.slice(-COLS); bars.forEach((b, i) => { const v = tail[i]; b.className = v == null ? "off" : ""; if (v != null) b.style.setProperty("--h", Math.min(100, 6 + v * 1.3) + "%"); }); }
      if (s >= VOICE_MAX) finish();
    })();
  }
  function finish() { if (rec?.state === "recording") rec.stop(); }
  async function done(blob, dur) {
    quit(); btn.classList.remove("on"); btn.setAttribute("aria-label", "Ghi lại");
    if (dur < .6) { say.textContent = "Ngắn quá, chạm để ghi lại"; time.textContent = "0:00"; return; }
    const top = Math.max(12, ...peaks), wave = Array.from({ length: COLS }, (_, i) => { const a = Math.floor(i * peaks.length / COLS), b = Math.max(a + 1, Math.floor((i + 1) * peaks.length / COLS)); return Math.round(Math.max(...peaks.slice(a, b), 0) / top * 100); });
    bars.forEach((b, i) => { b.className = ""; b.style.setProperty("--h", Math.max(6, wave[i]) + "%"); });
    out = { a: await blobToDataURL(blob), dur: Math.round(dur * 10) / 10, wave }; say.textContent = "Nghe thử, hoặc chạm nút đỏ để ghi lại"; time.textContent = clock(dur);
    const send = h("button", { class: "btn primary block", onclick: async () => {
      SOUND.el?.pause(); send.disabled = true; put(send, h("span", { class: "spin" }), "Đang gửi…");
      if (await mutate(() => addItem("voice", "", out), `Đã gửi cho ${other(meKey())}`)) { if (el.isConnected) closeSheet(); } else { send.disabled = false; put(send, "Gửi"); }
    } }, "Gửi");
    put(foot, send, h("button", { class: "btn soft block", onclick: () => { stopVoice(); const a = (SOUND.el ||= new Audio()); a.onended = null; if (!a.paused && a.src === out.a) return a.pause(); a.src = out.a; a.play().catch(() => toast("Máy này chưa phát được")); } }, icon("play"), "Nghe thử"));
  }
}

function voiceList() {
  const list = itemsOf("voice"); if (!list.length) return recordSheet();
  const row = (v) => h("div", { class: "v-row" }, h("div", { class: "meta" }, h("span", { class: "who " + v.author }, NAME[v.author]), shortDate(v.day)), voiceBar(v),
    h("div", { class: "end" }, heartBtn(v.id), v.author === meKey() ? h("button", { class: "mini", onclick: async () => { if (await askConfirm("Xoá lời nhắn này?", "Lời nhắn sẽ mất trên máy của cả hai.", "Xoá")) { stopVoice(); mutate(async () => { await store.deleteExtra(v.id); dropHearts(v.id); }, "Đã xoá"); } } }, "Xoá") : null));
  sheet("Lời nhắn thoại", h("div", {}, h("button", { class: "btn primary block", onclick: recordSheet }, icon("mic"), "Ghi lời nhắn mới"), h("div", { class: "card", style: "margin-top:16px;padding-block:4px" }, list.slice(0, 80).map(row))));
  paintVoice();
}
