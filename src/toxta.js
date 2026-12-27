// Toʻxtash joylari: bitta surish, qanchalik tez boʻlmasin, keyingi boʻlimdan nariga oʻtmaydi.
// Barmoqda brauzerning oʻz scroll-snap'i ishlaydi, sichqoncha va trekpadda gʻildirak shu yerda ushlanadi.

// Bekatdagi toʻxtash joylari (skroll birligi: 1 = bitta ekran boʻyi). Birinchisi boʻlim boshi.
export function joylari(b, soni) {
  if (soni > 1) return Array.from({ length: soni }, (_, j) => b.s + b.turish * j / (soni - 1));
  if (b.k && b.u0) return [b.s + b.mar, ...b.k.map((_, j) => b.s + b.u0 + 0.55 + j * 0.62)];
  return [b.s + b.mar];
}

export function toxtash({ root, run, H, scroll }) {
  const el = []; let bosh = [];
  // Gʻildirak: bitta harakat ichida chegara - qoʻshni boʻlimlarning boshi
  let oxir = 0, past = 0, tepa = 0, ushla = 0, kuch = 0;
  addEventListener("wheel", e => {
    if (e.ctrlKey || !root.classList.contains("d3") || !bosh.length) return;
    e.preventDefault(); if (!e.deltaY) return;
    const h = H(), d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? h : 1), a = Math.abs(d), y = scrollY, t = e.timeStamp;
    // Yangi harakat: tanaffusdan keyin, yoki toʻxtab turganda yana kuch bilan surilsa (inersiya esa faqat soʻnadi)
    if (t - oxir > 170 || (ushla && t - ushla > 480 && a >= 12 && a >= kuch)) {
      ushla = 0; past = 0; tepa = bosh[bosh.length - 1] * h;
      for (const s of bosh) { if (s * h < y - 3) past = s * h; if (s * h > y + 3) { tepa = s * h; break; } }
    }
    oxir = t; kuch = a;
    const n = Math.min(tepa, Math.max(past, y + d)); if (n !== y + d && !ushla) ushla = t;
    scroll(n);
  }, { passive: false });
  return (royxat, h) => { // royxat: [[birinchi, ...qolgani], ...]
    bosh = royxat.map(r => r[0]); let k = 0;
    for (const r of royxat) r.forEach((s, j) => { const e = el[k] || (el[k] = run.appendChild(document.createElement("i"))); k++; e.className = j ? "" : "bosh"; e.style.top = Math.round(s * h) + "px"; });
    while (el.length > k) el.pop().remove();
  };
}
