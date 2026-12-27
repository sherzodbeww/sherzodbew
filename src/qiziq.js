// Bosib oʻynaladigan narsalar: toʻlqin, aylanish, suratga tushirish, taym-laynni surish, harflab chiqadigan sarlavha
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Sarlavha harflarga boʻlinadi, oʻqib beruvchi dastur esa butun matnni koʻradi
export function harflab(root) {
  root.querySelectorAll("[data-bekat] .panel :is(h1,h2)").forEach((h, n) => {
    const m = h.textContent; h.setAttribute("aria-label", m); h.dataset.yoz = n % 4; h.textContent = ""; let i = 0;
    m.split(" ").forEach((s, j) => { if (j) h.append(" "); const w = document.createElement("span"); w.className = "soz"; w.ariaHidden = "true"; for (const c of s) { const e = document.createElement("i"); e.textContent = c; e.style.setProperty("--i", i++); e.style.setProperty("--r", ((i * 37) % 11 - 5) / 5); w.append(e); } h.append(w); });
  });
}

export function qiziq({ stage, canvas, B, olcham, holat, top, tolqin, bor, borP, surat, harf }) {
  const nav = stage.querySelector("nav"), lenta = nav.querySelector(".lenta");
  let bosildi = false; const maslahat = document.createElement("div"); maslahat.className = "maslahat"; maslahat.setAttribute("aria-hidden", "true"); maslahat.textContent = matchMedia("(pointer: coarse)").matches ? "Yuqoriga suring" : "Pastga aylantiring"; stage.append(maslahat);
  setTimeout(() => { if (!bosildi && holat().b < 0.05) maslahat.classList.add("bor"); }, 2600);
  const yashir = () => { bosildi = true; maslahat.classList.remove("bor"); };
  addEventListener("scroll", () => { if (holat().b > 0.12) yashir(); }, { passive: true });

  function rasmgaOl(x, y) { // kamera bosilganda: chaqnash va polaroid
    const f = document.createElement("div"); f.className = "chaqnash"; stage.append(f); setTimeout(() => f.remove(), 700);
    surat(kadr => {
      stage.querySelectorAll(".polaroid").forEach(e => e.remove());
      const p = document.createElement("button"), c = document.createElement("canvas"), t = document.createElement("span"), n = 420, s = Math.min(kadr.width, kadr.height); p.type = "button"; p.className = "polaroid"; p.setAttribute("aria-label", "Suratni yopish"); c.width = c.height = n;
      c.getContext("2d").drawImage(kadr, clamp(x * kadr.width - s / 2, 0, kadr.width - s), clamp(y * kadr.height - s / 2, 0, kadr.height - s), s, s, 0, 0, n, n); t.textContent = "bew."; p.append(c, t); stage.append(p);
      const yop = () => { p.classList.add("ket"); setTimeout(() => p.remove(), 600); }; p.addEventListener("click", e => { e.stopPropagation(); yop(); }); setTimeout(yop, 6500);
    });
  }
  // Bosilgan joydagi buyum
  function nima(x, y) {
    const h = holat(); if (!h.o || Math.abs(h.o.q) > 0.34) return null; const o = h.o;
    if (o.n === "bosh" || o.n === "aloqa") { const j = harf(o.n, x, y); return j >= 0 ? { o, j } : null; }
    if (o.n === "ustozlar" || o.n === "odamlar") return null;
    const t = top(o), { W, H } = olcham(), d = Math.hypot((x - t.x) * W, (y - t.y) * H); return d < Math.min(H * 0.34, W * 0.46) ? { o } : null;
  }
  function bajar(r, x, y) {
    const o = r.o, h = holat();
    if (r.j !== undefined) { harf(o.n, x, y, 1); return; }
    if (o.k && h.u > o.u0 + 0.42) { // karta: keyingisiga
      const n = o.k.length, i = Math.round(clamp((h.u - o.u0 - 0.55) / 0.62, 0, n - 1)); if (n > 1) borP(o.s + o.u0 + 0.55 + ((i + 1) % n) * 0.62); else o.aw = 0; return; }
    if (o.n === "kamera") rasmgaOl(x, y); else if (o.n === "sabum") o.qur = 0; else if (o.n === "ai") o.sakra(); else o.aw = 0;
  }
  let bx = 0, by = 0, bt = 0;
  stage.addEventListener("pointerdown", e => { bx = e.clientX; by = e.clientY; bt = e.timeStamp; }, { passive: true });
  stage.addEventListener("click", e => {
    if (e.target.closest("a,button,.panel,nav") || Math.hypot(e.clientX - bx, e.clientY - by) > 12) return;
    const { W, H } = olcham(), x = e.clientX / W, y = e.clientY / H; yashir(); tolqin(x, y); const r = nima(x, y); if (r) bajar(r, x, y);
  });
  let oxir = 0; stage.addEventListener("pointermove", e => { if (e.pointerType !== "mouse" || e.timeStamp - oxir < 60) return; oxir = e.timeStamp; const { W, H } = olcham(), x = e.clientX / W, y = e.clientY / H, r = e.target.closest("a,button,.panel,nav") ? null : nima(x, y); stage.style.cursor = r ? "pointer" : ""; if (r && r.j !== undefined) harf(r.o.n, x, y, 0.16); }, { passive: true });

  // Menyu ostidagi taym-laynni ushlab surish
  const tut = document.createElement("div"), yoz = document.createElement("b"); tut.className = "tutqich"; tut.setAttribute("aria-hidden", "true"); yoz.className = "vaqt"; tut.append(yoz); nav.append(tut);
  const nom = o => { const h = o.el.querySelector("h1,h2"); return o.n === "bosh" || !h ? "bew." : h.getAttribute("aria-label") || h.textContent; };
  let sur = false; const yur = e => { const r = lenta.getBoundingClientRect(), k = clamp((e.clientX - r.left) / r.width), h = holat(), p = k * h.jami; borP(p, true); let o = B[0]; for (const b of B) if (p >= b.s - 0.5) o = b; yoz.textContent = nom(o); yoz.style.left = (k * 100).toFixed(1) + "%"; };
  tut.addEventListener("pointerdown", e => { sur = true; tut.setPointerCapture(e.pointerId); tut.classList.add("ushla"); document.documentElement.classList.add("surish"); yur(e); e.preventDefault(); });
  tut.addEventListener("pointermove", e => { if (sur) yur(e); });
  for (const n of ["pointerup", "pointercancel"]) tut.addEventListener(n, () => { sur = false; tut.classList.remove("ushla"); document.documentElement.classList.remove("surish"); });
}
