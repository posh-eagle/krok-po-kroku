/* Koszyk. Płatności nie są jeszcze podłączone: patrz README. */
(function () {
  const { D, esc, zl, czytaj, zapisz, pakiet } = PPP, el = id => document.getElementById(id);
  let kosz = czytaj("ppp-koszyk", []).filter(id => D.pakiety.some(p => p.id === id));
  const q = new URLSearchParams(location.search).get("dodaj");
  if (q) { dodaj(q); history.replaceState(null, "", location.pathname); }
  function dodaj(id) {
    if (!D.pakiety.some(p => p.id === id)) return;
    if (id === "komplet") kosz = ["komplet"];                       // komplet zawiera oba pakiety
    else if (kosz.includes("komplet")) return;
    else if (!kosz.includes(id)) kosz.push(id);
    if (kosz.includes("mat") && kosz.includes("fiz")) kosz = ["komplet"];  // oba razem są tańsze w komplecie
  }
  function rysuj() {
    zapisz("ppp-koszyk", kosz);
    const ma = id => kosz.includes(id) || (kosz.includes("komplet") && id !== "komplet");
    el("pakiety").innerHTML = D.pakiety.map(p => pakiet(p, p => `<button class="btn" type="button" data-dodaj="${p.id}" ${ma(p.id) ? "disabled" : ""}>${ma(p.id) ? "W koszyku" : "Do koszyka"}</button>`)).join("");
    const w = kosz.map(id => D.pakiety.find(p => p.id === id));
    el("lista").innerHTML = w.map(p => `<li><span><b>${esc(p.nazwa)}</b><br>${zl(p.cena)}</span><button type="button" data-usun="${p.id}">Usuń</button></li>`).join("");
    el("pusty").hidden = w.length > 0; el("kasa").hidden = !w.length;
    el("suma").textContent = zl(w.reduce((s, p) => s + p.cena, 0));
  }
  document.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.dodaj) { dodaj(b.dataset.dodaj); el("zamowione").hidden = true; } else if (b.dataset.usun) kosz = kosz.filter(i => i !== b.dataset.usun); else return; rysuj(); });
  el("kasa").addEventListener("submit", e => { e.preventDefault();
    /* TU PODŁĄCZ PŁATNOŚĆ, np. przekierowanie do Przelewy24 albo Stripe Checkout */
    el("zamowione").hidden = false; el("zamowione").focus(); });
  rysuj();
})();
