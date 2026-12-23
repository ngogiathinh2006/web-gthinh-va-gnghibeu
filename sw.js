/* Giữ sẵn web trong máy: mở là hiện ngay, mất mạng vẫn xem được, và thu nhỏ ảnh cho đỡ nặng.
   Sửa file nào cũng không cần đổi gì ở đây: mỗi lần mở, máy tự hỏi máy chủ xem có bản mới không. */
const SHELL = "vo-v4", PHOTOS = "anh-goc", THUMBS = "anh-nho", KEEP = { [PHOTOS]: 150, [THUMBS]: 900 };
const CORE = ["./", "assets/cover.jpg", "assets/vietnam.json", "vendor/supabase-2.119.2.js", "js/cay3d.js", "js/hanh-trinh.js", "js/cung-luc.js", "js/thoai.js", "manifest.webmanifest", "icons/icon-192.png"];

self.addEventListener("install", (e) => { e.waitUntil(caches.open(SHELL).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: "no-cache" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => ![SHELL, PHOTOS, THUMBS].includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });

self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  if (u.pathname.includes("/storage/v1/object/public/")) return e.respondWith(photo(e, u));
  if (u.origin !== location.origin || !u.href.startsWith(self.registration.scope) || r.headers.has("range")) return;
  if (r.mode === "navigate") return e.respondWith(shell(e, new URL("./", self.registration.scope).href, true));
  if (/\.(js|json|png|jpg|webmanifest)$/.test(u.pathname)) e.respondWith(shell(e, u.origin + u.pathname, false));
});

/* Trả bản có sẵn trước, hỏi bản mới sau */
async function shell(e, key, page) {
  const c = await caches.open(SHELL), old = await c.match(key);
  const fresh = fetch(key, { cache: "no-cache" }).then(async (res) => {
    if (!res.ok) return res;
    const changed = page && old && (await old.clone().text()) !== (await res.clone().text());
    if (changed) await c.addAll(CORE.slice(1).map((f) => new Request(f, { cache: "no-cache" }))); // tải đủ các phần đi kèm rồi mới đổi trang
    await c.put(key, res.clone());
    if (changed) for (const w of await self.clients.matchAll()) w.postMessage("ban-moi");
    return res;
  });
  if (!old) return fresh;
  e.waitUntil(fresh.catch(() => {}));
  return old.clone();
}

/* Ảnh không bao giờ đổi nội dung nên giữ luôn. Thêm ?w=480 thì trả ảnh đã thu nhỏ. */
async function photo(e, u) {
  const w = +u.searchParams.get("w"), full = u.origin + u.pathname;
  try {
    if (w) { const hit = await (await caches.open(THUMBS)).match(`${full}?w=${w}`); if (hit) return hit; }
    const c = await caches.open(PHOTOS); let res = await c.match(full);
    if (!res) { res = await fetch(full, { mode: "cors", credentials: "omit" }); if (!res.ok) return res; const copy = res.clone(); e.waitUntil(c.put(full, copy).then(() => trim(PHOTOS)).catch(() => {})); }
    if (!w || typeof OffscreenCanvas === "undefined") return res;
    const bmp = await createImageBitmap(await res.clone().blob()), k = Math.min(1, w / Math.min(bmp.width, bmp.height));
    if (k > .85) return res;
    const cv = new OffscreenCanvas(Math.round(bmp.width * k), Math.round(bmp.height * k)), x = cv.getContext("2d");
    x.imageSmoothingQuality = "high"; x.drawImage(bmp, 0, 0, cv.width, cv.height); bmp.close();
    const out = new Response(await cv.convertToBlob({ type: "image/jpeg", quality: .82 }), { headers: { "content-type": "image/jpeg", "access-control-allow-origin": "*" } });
    const t = await caches.open(THUMBS); e.waitUntil(t.put(`${full}?w=${w}`, out.clone()).then(() => trim(THUMBS)).catch(() => {}));
    return out;
  } catch { return fetch(e.request); }
}
async function trim(name) { const c = await caches.open(name), ks = await c.keys(); for (const k of ks.slice(0, Math.max(0, ks.length - KEEP[name]))) await c.delete(k); }
