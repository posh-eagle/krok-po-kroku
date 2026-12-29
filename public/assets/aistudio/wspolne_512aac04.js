/* Rzeczy wspólne dla podstron: terminy, pakiety, korepetytorzy, pamięć przeglądarki. */
(function () {
  const D = window.DANE;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const zl = n => n.toLocaleString("pl-PL", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + "\u00a0zł";
  const czytaj = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
  const zapisz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const data = (i, g) => { const [r, m, d] = i.split("-").map(Number), [h, n] = (g || "00:00").split(":").map(Number); return new Date(r, m - 1, d, h, n); };
  const dzien = i => data(i).toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long" });

  function wolne(kto, i) {                       // wolne godziny danego dnia
    if (D.dniWolne.includes(i)) return [];
    const od = Date.now() + D.wyprzedzenieGodzin * 36e5, koniec = Date.now() + D.ileTygodni * 6048e5;
    const zajete = czytaj("ppp-lekcje", []).filter(l => l.kto === kto.id && l.dzien === i).map(l => l.godz);
    return (kto.godziny[data(i).getDay() || 7] || []).filter(g => { const t = +data(i, g); return t > od && t < koniec && !zajete.includes(g); });
  }
  function najblizsze(ile) {
    const w = [], d = new Date(); 
    for (let n = 0; n < D.ileTygodni * 7 && w.length < ile; n++, d.setDate(d.getDate() + 1))
      for (const k of D.korepetytorzy) { if (k.cal) continue; const g = wolne(k, iso(d))[0]; if (g && w.length < ile) w.push({ k, dzien: iso(d), g }); }
    return w;
  }
  const pakiet = (p, akcja) => `<article class="pakiet" style="--k:${p.kolor}">
    <div class="stos" aria-hidden="true"><div class="kartka"></div><div class="kartka"></div>
      <div class="kartka"><b>Zadanie 1. (${esc(p.pkt)})</b>${esc(p.zadanie)}</div></div>
    <h3>${esc(p.nazwa)}</h3><p>${esc(p.opis)}</p>
    <div class="cena"><strong>${zl(p.cena)}</strong>${akcja(p)}</div></article>`;
  const probny = p => `<article class="probny" style="--k:${p.kolor}">
    <div class="podglad">${p.strony.map((s, i) => `<img src="${esc(s)}" alt="${i ? "Strona z zadaniem" : "Strona tytułowa"}: ${esc(p.nazwa)}" width="560" height="792">`).join("")}</div>
    <h3>${esc(p.nazwa)}</h3><p>${esc(p.opis)}</p>
    <div class="rzad">${p.pliki.map((f, i) => `<a class="btn${i ? " pusty" : ""}" href="${esc(f.plik)}" download aria-label="${esc(f.napis)}: ${esc(p.nazwa)}, PDF">${esc(f.napis)}</a>`).join("")}</div></article>`;
  const osoba = k => `<article class="osoba" style="--k:${k.kolor}">
    ${k.zdjecie ? `<img class="foto" src="${esc(k.zdjecie)}" alt="${esc(k.imie)}">` : `<svg class="foto" viewBox="0 0 200 260" role="img" aria-label="Miejsce na zdjęcie"><path d="M8 260c0-66 38-100 92-100s92 34 92 100z" fill="#14211e"/><path d="M76 130h48v44c-12 16-36 16-48 0z" fill="#ffd9c9"/><ellipse cx="100" cy="98" rx="42" ry="50" fill="#ffe6da"/><path d="M56 96c-6-52 24-70 50-66 30 2 44 28 38 66-6-22-16-32-30-36-18 10-44 8-58 36z" fill="#14211e"/></svg>`}
    <div><h3>${esc(k.imie)}</h3><p><b>${esc(k.rola)}</b></p>
    ${k.wynik ? `<p class="punkty"><strong>${esc(k.wynik)}</strong><span>${esc(k.wynikOpis)}</span></p>` : ""}<p>${esc(k.opis)}</p>
    <ul class="fakty">${k.fakty.map(f => `<li>${esc(f)}</li>`).join("")}</ul>${k.cena ? `<p><b>${esc(k.cena)}</b></p>` : ""}
    <div class="rzad"><a class="btn" href="zapisy.html?kto=${k.id}">Umów lekcję</a>${k.pdf ? `<a class="btn pusty" href="${esc(k.pdf)}" target="_blank" rel="noopener">Więcej o mnie (PDF)</a>` : ""}</div></div></article>`;

  window.PPP = { D, esc, zl, czytaj, zapisz, iso, data, dzien, wolne, najblizsze, pakiet, osoba };

  // elementy, które powtarzają się na stronach
  const el = id => document.getElementById(id);
  if (el("pakiety-start")) el("pakiety-start").innerHTML = D.pakiety.map(p => pakiet(p, p => `<a class="btn" href="arkusze.html?dodaj=${p.id}">Do koszyka</a>`)).join("");
  if (el("lista-probnych")) el("lista-probnych").innerHTML = D.probne.map(probny).join("");
  if (el("osoby")) { const f = el("osoby").dataset.kto; el("osoby").innerHTML = D.korepetytorzy.filter(k => !f || k.id === f).map(osoba).join(""); }
  if (el("terminy")) el("terminy").innerHTML = D.korepetytorzy.filter(k => k.cal).map(k => `<a href="zapisy.html?kto=${k.id}"><span>${esc(k.przedmiot)}</span><b>Sprawdź wolne terminy</b><span>${esc(k.imie)}</span></a>`).join("") + najblizsze(4).map(t => `<a href="zapisy.html?kto=${t.k.id}&dzien=${t.dzien}&godz=${t.g}"><span>${esc(t.k.przedmiot)}</span><b>${esc(dzien(t.dzien))}</b><span>godz. ${t.g}</span></a>`).join("");
  if (el("zad-tresc")) {
    const t = new Date(); let n = Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5);
    const pokaz = () => { const z = D.zadaniaDnia[n % D.zadaniaDnia.length]; el("zad-p").textContent = z.p; el("zad-tresc").textContent = z.t; el("zad-odp").textContent = z.o; el("zad-odp").hidden = true; el("zad-btn").textContent = "Pokaż rozwiązanie"; el("zad-btn").setAttribute("aria-expanded", false); };
    el("zad-btn").onclick = () => { const h = !el("zad-odp").hidden; el("zad-odp").hidden = h; el("zad-btn").textContent = h ? "Pokaż rozwiązanie" : "Ukryj rozwiązanie"; el("zad-btn").setAttribute("aria-expanded", !h); };
    el("zad-inne").onclick = () => { n++; pokaz(); }; pokaz();
  }
  document.querySelectorAll("[data-mail]").forEach(a => { a.textContent = D.kontakt; a.href = "mailto:" + D.kontakt; });
})();
