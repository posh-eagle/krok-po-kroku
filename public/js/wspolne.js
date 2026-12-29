/* Rzeczy wspólne dla podstron: terminy, pakiety, arkusze PDF, korepetytorzy, domyślnie otwarte menu, pamięć przeglądarki, płynne pojawianie się sekcji. */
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
    <div class="stos" aria-hidden="true">${p.strony && p.strony.length
      ? p.strony.map((s, i) => `<img class="kartka kartka-img" src="${esc(s)}" alt="${i === p.strony.length - 1 ? "Strona tytułowa" : "Podgląd arkusza"}: ${esc(p.nazwa)}" width="560" height="792">`).join("")
      : `<div class="kartka"></div><div class="kartka"></div><div class="kartka"><b>Zadanie 1. (${esc(p.pkt)})</b>${esc(p.zadanie)}</div>`}</div>
    <h3>${esc(p.nazwa)}</h3><p>${esc(p.opis)}</p>
    <div class="cena"><strong>${zl(p.cena)}</strong>${akcja(p)}</div></article>`;

  const probny = p => `<article class="probny" style="--k:${p.kolor}" data-przedmiot="${esc(p.przedmiot || "")}">
    <button class="podglad" type="button" data-podglad-id="${esc(p.id)}" data-podglad-idx="0" aria-label="Otwórz podgląd PDF: ${esc(p.nazwa)}">
      ${p.strony.map((s, i) => `<img src="${esc(s)}" alt="${i ? "Strona z zadaniem" : "Strona tytułowa"}: ${esc(p.nazwa)}" width="560" height="792">`).join("")}
      <span class="podglad-etykieta">Otwórz podgląd PDF</span>
    </button>
    ${p.etykieta ? `<p class="probny-meta">${esc(p.etykieta)}</p>` : ""}
    <h3>${esc(p.nazwa)}</h3><p>${esc(p.opis)}</p>
    <div class="rzad">
      <button class="btn" type="button" data-podglad-id="${esc(p.id)}" data-podglad-idx="0">Podgląd PDF</button>
      ${p.pliki.map(f => `<a class="btn pusty" href="${esc(f.plik)}" download aria-label="${esc(f.napis)}: ${esc(p.nazwa)}, PDF">${esc(f.napis)}</a>`).join("")}
    </div></article>`;

  const osoba = k => `<article class="osoba" style="--k:${k.kolor}">
    ${k.zdjecie ? `<img class="foto" src="${esc(k.zdjecie)}" alt="${esc(k.imie)}">` : `<svg class="foto" viewBox="0 0 200 260" role="img" aria-label="Miejsce na zdjęcie"><path d="M8 260c0-66 38-100 92-100s92 34 92 100z" fill="#14211e"/><path d="M76 130h48v44c-12 16-36 16-48 0z" fill="#ffd9c9"/><ellipse cx="100" cy="98" rx="42" ry="50" fill="#ffe6da"/><path d="M56 96c-6-52 24-70 50-66 30 2 44 28 38 66-6-22-16-32-30-36-18 10-44 8-58 36z" fill="#14211e"/></svg>`}
    <div><h3>${esc(k.imie)}</h3><p><b>${esc(k.rola)}</b></p>
    ${k.wynik ? `<p class="punkty"><strong>${esc(k.wynik)}</strong><span>${esc(k.wynikOpis)}</span></p>` : ""}<p>${esc(k.opis)}</p>
    <ul class="fakty">${k.fakty.map(f => `<li>${esc(f)}</li>`).join("")}</ul>${k.cena ? `<p class="osoba-cena">${esc(k.cena)}</p>` : ""}
    <div class="rzad"><a class="btn" href="zapisy.html?kto=${k.id}">Umów lekcję</a>${k.pdf ? `<a class="btn pusty" href="${esc(k.pdf)}" target="_blank" rel="noopener">Więcej o mnie (PDF)</a>` : ""}</div></div></article>`;

  window.PPP = { D, esc, zl, czytaj, zapisz, iso, data, dzien, wolne, najblizsze, pakiet, probny, osoba };

  // Podgląd arkuszy PDF w oknie modalnym
  let modal = null, biezacyArkusz = null, biezacyIdx = 0;
  function zapewnijModal() {
    if (modal) return modal;
    modal = document.createElement("dialog");
    modal.className = "pdf-modal";
    modal.setAttribute("aria-label", "Podgląd arkusza PDF");
    modal.innerHTML = `<div class="pdf-okno">
      <div class="pdf-belka">
        <div class="pdf-tytul"><strong id="pdf-nazwa"></strong><span id="pdf-meta" class="maly"></span></div>
        <div class="pdf-akcje">
          <div class="pdf-zakladki" id="pdf-zakladki" role="tablist"></div>
          <a class="btn" id="pdf-pobierz" download>Pobierz PDF</a>
          <button class="btn pusty pdf-zamknij" type="button" aria-label="Zamknij podgląd">Zamknij ✕</button>
        </div>
      </div>
      <div class="pdf-ramka"><iframe id="pdf-iframe" title="Podgląd arkusza PDF"></iframe></div>
    </div>`;
    document.body.append(modal);
    modal.querySelector(".pdf-zamknij").addEventListener("click", () => modal.close());
    modal.addEventListener("click", e => { if (e.target === modal) modal.close(); });
    modal.addEventListener("close", () => { modal.querySelector("#pdf-iframe").src = "about:blank"; });
    modal.querySelector("#pdf-zakladki").addEventListener("click", e => {
      const b = e.target.closest("button[data-idx]");
      if (!b || !biezacyArkusz) return;
      ustawPlikModal(+b.dataset.idx);
    });
    return modal;
  }
  function ustawPlikModal(idx) {
    if (!biezacyArkusz || !biezacyArkusz.pliki[idx]) return;
    biezacyIdx = idx;
    const plik = biezacyArkusz.pliki[idx];
    const m = zapewnijModal();
    m.querySelector("#pdf-nazwa").textContent = biezacyArkusz.nazwa;
    m.querySelector("#pdf-meta").textContent = biezacyArkusz.etykieta || "";
    m.querySelector("#pdf-pobierz").href = plik.plik;
    m.querySelector("#pdf-iframe").src = plik.plik + "#view=FitH";
    m.querySelector("#pdf-zakladki").innerHTML = biezacyArkusz.pliki.map((f, i) =>
      `<button type="button" role="tab" data-idx="${i}" aria-selected="${i === idx}">${esc(i === 0 ? "Arkusz" : "Zasady oceniania")}</button>`
    ).join("");
  }
  function otworzPodglad(id, idx) {
    const ark = D.probne.find(p => p.id === id);
    if (!ark) return;
    biezacyArkusz = ark;
    const m = zapewnijModal();
    ustawPlikModal(idx || 0);
    if (!m.open) m.showModal();
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-podglad-id]");
    if (!b) return;
    otworzPodglad(b.dataset.podgladId, +b.dataset.podgladIdx || 0);
  });

  // elementy, które powtarzają się na stronach
  const el = id => document.getElementById(id);
  if (el("pakiety-start")) el("pakiety-start").innerHTML = D.pakiety.map(p => pakiet(p, p => `<a class="btn" href="arkusze.html?dodaj=${p.id}">Do koszyka</a>`)).join("");

  const listaProbnych = el("lista-probnych");
  if (listaProbnych) {
    const filtrPrzedmiot = listaProbnych.dataset.przedmiot || "";
    const rysujProbne = wybrany => {
      const poz = D.probne.filter(p => !wybrany || p.przedmiot === wybrany);
      listaProbnych.innerHTML = poz.map(probny).join("");
    };
    rysujProbne(filtrPrzedmiot);
    const filtry = el("probne-filtry");
    if (filtry) {
      const liczM = D.probne.filter(p => p.przedmiot === "matematyka").length;
      const liczF = D.probne.filter(p => p.przedmiot === "fizyka").length;
      const opcje = [
        { v: "", n: `Wszystkie (${D.probne.length})` },
        { v: "matematyka", n: `Matematyka (${liczM})` },
        { v: "fizyka", n: `Fizyka (${liczF})` }
      ];
      filtry.innerHTML = opcje.map((o, i) => `<button type="button" data-p="${o.v}" aria-pressed="${i === 0}">${esc(o.n)}</button>`).join("");
      filtry.addEventListener("click", e => {
        const b = e.target.closest("button[data-p]");
        if (!b) return;
        filtry.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
        rysujProbne(b.dataset.p);
      });
    }
  }

  if (el("osoby")) { const f = el("osoby").dataset.kto; el("osoby").innerHTML = D.korepetytorzy.filter(k => !f || k.id === f).map(osoba).join(""); }
  if (el("terminy")) {
    const zCal = D.korepetytorzy.filter(k => k.cal);
    const ileLokalnych = Math.max(1, 4 - zCal.length);
    el("terminy").innerHTML =
      zCal.map(k => `<a style="--k:${k.kolor}" href="zapisy.html?kto=${k.id}"><span>${esc(k.przedmiot)}</span><b>Sprawdź wolne terminy</b><span>${esc(k.imie)}</span></a>`).join("") +
      najblizsze(ileLokalnych).map(t => `<a style="--k:${t.k.kolor}" href="zapisy.html?kto=${t.k.id}&dzien=${t.dzien}&godz=${t.g}"><span>${esc(t.k.przedmiot)}</span><b>${esc(dzien(t.dzien))}</b><span>godz. ${t.g}</span></a>`).join("");
  }
  if (el("zad-tresc")) {
    const t = new Date(); let n = Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5);
    const pokaz = () => {
      const idx = n % D.zadaniaDnia.length;
      const z = D.zadaniaDnia[idx];
      el("zad-p").textContent = `${z.p} · ${idx + 1} z ${D.zadaniaDnia.length}`;
      el("zad-tresc").textContent = z.t;
      el("zad-odp").textContent = z.o;
      el("zad-odp").hidden = true;
      el("zad-btn").textContent = "Pokaż rozwiązanie";
      el("zad-btn").setAttribute("aria-expanded", "false");
    };
    el("zad-btn").onclick = () => {
      const h = !el("zad-odp").hidden;
      el("zad-odp").hidden = h;
      el("zad-btn").textContent = h ? "Pokaż rozwiązanie" : "Ukryj rozwiązanie";
      el("zad-btn").setAttribute("aria-expanded", String(!h));
    };
    el("zad-inne").onclick = () => { n++; pokaz(); };
    pokaz();
  }
  document.querySelectorAll("[data-mail]").forEach(a => { a.textContent = D.kontakt; a.href = "mailto:" + D.kontakt; });

  // Domyślnie otwarte boczne menu na podstronach (bez .intro) z możliwością zwinięcia
  const top = document.querySelector(".top");
  const dok = document.querySelector(".dok");
  const maIntro = Boolean(document.querySelector(".intro"));
  if (top && !maIntro) {
    const aktualizujPasek = () => top.classList.toggle("pelny", scrollY > 24);
    addEventListener("scroll", aktualizujPasek, { passive: true });
    aktualizujPasek();
  }
  if (dok && !maIntro) {
    dok.classList.add("duzy");
    document.body.classList.add("menu-otwarte");
    const przelacznik = document.createElement("button");
    przelacznik.type = "button";
    przelacznik.className = "dok-toggle";
    const odswiezPrzelacznik = otwarte => {
      przelacznik.setAttribute("aria-expanded", String(otwarte));
      przelacznik.setAttribute("aria-label", otwarte ? "Zwiń menu" : "Rozwiń menu");
      przelacznik.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${otwarte ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"}"/></svg><span class="d">${otwarte ? "Zwiń menu" : "Menu"}</span>`;
    };
    odswiezPrzelacznik(true);
    przelacznik.addEventListener("click", () => {
      const otwarte = dok.classList.toggle("duzy");
      document.body.classList.toggle("menu-otwarte", otwarte);
      odswiezPrzelacznik(otwarte);
    });
    dok.append(przelacznik);
  }

  // Natychmiastowe przejście do sekcji Korepetytorzy bez przewijania i bez animacji intro
  const normPath = p => p.replace(/\/index\.html$/, "/") || "/";
  function skoczDoKorepetytorow(zaktualizujHash) {
    const cel = el("korepetytorzy");
    if (!cel) return false;
    cel.querySelectorAll(".ujawnij").forEach(n => {
      n.style.transition = "none";
      n.classList.add("widoczny");
    });
    const html = document.documentElement;
    const pop = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    cel.scrollIntoView({ behavior: "instant", block: "start" });
    if (zaktualizujHash && location.hash !== "#korepetytorzy") {
      history.pushState(null, "", "#korepetytorzy");
    }
    window.dispatchEvent(new CustomEvent("ppp:skok"));
    requestAnimationFrame(() => { html.style.scrollBehavior = pop; });
    return true;
  }
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || !el("korepetytorzy")) return;
    let u;
    try { u = new URL(a.href, location.href); } catch { return; }
    if (u.origin === location.origin && normPath(u.pathname) === normPath(location.pathname) && u.hash === "#korepetytorzy") {
      e.preventDefault();
      skoczDoKorepetytorow(true);
    }
  });
  if (location.hash === "#korepetytorzy" && el("korepetytorzy")) {
    skoczDoKorepetytorow(false);
  }
  addEventListener("hashchange", () => {
    if (location.hash === "#korepetytorzy") skoczDoKorepetytorow(false);
  });

  // Subtelne animacje pojawiania się kart i liczb przy przewijaniu
  const animowane = document.querySelectorAll(".pakiet, .probny, .osoba, .liczby > div, .drogi li, .terminy a");
  if (animowane.length && "IntersectionObserver" in window) {
    const wKorepetytorach = location.hash === "#korepetytorzy";
    animowane.forEach((node, idx) => {
      if (wKorepetytorach && node.closest("#korepetytorzy")) return;
      node.classList.add("ujawnij");
      node.style.setProperty("--opoz", ((idx % 4) * 65) + "ms");
    });
    const rev = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("widoczny");
        rev.unobserve(entry.target);
      });
    }, { threshold: .12, rootMargin: "0px 0px -30px 0px" });
    animowane.forEach(node => { if (node.classList.contains("ujawnij")) rev.observe(node); });
  }

  // Animacja liczenia liczb w sekcji "Matura rozszerzona w liczbach"
  const liczby = document.querySelectorAll(".liczby b");
  if (liczby.length && "IntersectionObserver" in window) {
    const liczIO = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const b = entry.target;
        liczIO.unobserve(b);
        const oryginal = b.textContent.trim();
        const m = oryginal.match(/^([\d\s]+)(.*)$/);
        if (!m) return;
        const cel = parseInt(m[1].replace(/\s+/g, ""), 10);
        const sufiks = m[2];
        const maSpacje = /\s/.test(m[1]);
        const start = performance.now(), czas = 750;
        const krok = ts => {
          const t = Math.min(1, (ts - start) / czas);
          const ease = 1 - Math.pow(1 - t, 3);
          const val = Math.round(cel * ease);
          b.textContent = (maSpacje ? val.toLocaleString("pl-PL") : String(val)) + sufiks;
          if (t < 1) requestAnimationFrame(krok); else b.textContent = oryginal;
        };
        requestAnimationFrame(krok);
      });
    }, { threshold: .3 });
    liczby.forEach(b => liczIO.observe(b));
  }
})();
