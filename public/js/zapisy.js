/* Kalendarz zapisów. Rezerwacje są na razie zapisywane tylko w tej przeglądarce. */
(function () {
  const { D, esc, czytaj, zapisz, iso, data, dzien, wolne, najblizsze } = PPP, el = id => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  let kto = D.korepetytorzy.find(k => k.id === q.get("kto")) || D.korepetytorzy[0], wybrany = null, godz = null;
  const dzis = new Date(), ost = new Date(Date.now() + D.ileTygodni * 6048e5);
  let mies = new Date(dzis.getFullYear(), dzis.getMonth(), 1);

  if (/^\d{4}-\d\d-\d\d$/.test(q.get("dzien") || "") && wolne(kto, q.get("dzien")).length) {
    wybrany = q.get("dzien"); mies = new Date(data(wybrany).getFullYear(), data(wybrany).getMonth(), 1);
    if (wolne(kto, wybrany).includes(q.get("godz"))) godz = q.get("godz");
  } else pierwszyMiesiac();
  function pierwszyMiesiac() { const t = najblizsze(40).find(t => t.k === kto); if (t) mies = new Date(data(t.dzien).getFullYear(), data(t.dzien).getMonth(), 1); }

  /* Kalendarz Cal.com. Pokazuje się, gdy korepetytor ma wpisane pole "cal" w js/dane.js. */
  const calGotowe = {};
  function adresCal(link) {
    const u = new URL(/^https?:/.test(link) ? link : "https://cal.com/" + link.replace(/^\/+/, ""));
    return { serwer: "https://app." + u.hostname.replace(/^(www|app)\./, ""), sciezka: u.pathname.replace(/^\/+|\/+$/g, ""), url: u.origin + u.pathname };
  }
  function wczytajCal(serwer) {
    if (window.Cal) return;
    /* oficjalny fragment osadzania Cal.com */
    (function (C, A, L) { let p = function (a, ar) { a.q.push(ar); }; let d = C.document; C.Cal = C.Cal || function () { let cal = C.Cal; let ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]); } else p(cal, ar); return; } p(cal, ar); }; })(window, serwer + "/embed/embed.js", "init");
  }
  function pokazCal() {
    const jest = !!kto.cal; el("zapisy").classList.toggle("z-cal", jest); el("cal").hidden = !jest;
    for (const id in calGotowe) calGotowe[id].hidden = id !== kto.id;
    if (!jest || calGotowe[kto.id]) return;
    const a = adresCal(kto.cal), box = document.createElement("div"), okno = document.createElement("div"), lad = document.createElement("div");
    okno.className = "cal-okno"; okno.id = "cal-" + kto.id;
    lad.className = "cal-ladowanie"; lad.textContent = "Wczytywanie kalendarza…";
    okno.append(lad);
    const obs = new MutationObserver(() => {
      if (okno.querySelector("iframe")) { lad.remove(); obs.disconnect(); }
    });
    obs.observe(okno, { childList: true, subtree: true });
    box.append(okno);
    box.insertAdjacentHTML("beforeend", `<p class="maly">Rezerwację obsługuje Cal.com. Kalendarz się nie wczytał? <a href="${esc(a.url)}" target="_blank" rel="noopener">Otwórz go w nowej karcie</a>. Nie masz 18 lat? Umów lekcję razem z rodzicem lub opiekunem.</p>`);
    el("cal").append(box); calGotowe[kto.id] = box;
    wczytajCal(a.serwer);
    Cal("init", kto.id, { origin: a.serwer });
    Cal.ns[kto.id]("inline", { elementOrSelector: "#" + okno.id, calLink: a.sciezka, config: { layout: "month_view", theme: "light", useSlotsViewOnSmallScreen: "true" } });
    Cal.ns[kto.id]("ui", { theme: "light", layout: "month_view", hideEventTypeDetails: false, cssVarsPerTheme: { light: { "cal-brand": "#0b8a6f" } } });
  }

  function rysuj() {
    pokazCal();
    el("wybor").innerHTML = D.korepetytorzy.map(k => `<button type="button" data-k="${k.id}" style="--k:${k.kolor}" aria-pressed="${k === kto}"><b>${esc(k.przedmiot)}</b>${esc(k.imie)}${k.cena ? ` · ${esc(k.cena)}` : ""}</button>`).join("");
    el("mies").textContent = mies.toLocaleDateString("pl-PL", { month: "long", year: "numeric" });
    el("wstecz").disabled = mies <= new Date(dzis.getFullYear(), dzis.getMonth(), 1);
    el("dalej").disabled = new Date(mies.getFullYear(), mies.getMonth() + 1, 1) > ost;
    let h = ["pn", "wt", "śr", "cz", "pt", "sb", "nd"].map(d => `<span>${d}</span>`).join("");
    h += "<i></i>".repeat((mies.getDay() + 6) % 7);
    const ile = new Date(mies.getFullYear(), mies.getMonth() + 1, 0).getDate(), dzisIso = iso(dzis);
    for (let n = 1; n <= ile; n++) { const i = iso(new Date(mies.getFullYear(), mies.getMonth(), n)), w = wolne(kto, i).length, klDzis = i === dzisIso ? " dzis" : "";
      h += w ? `<button type="button" class="wolny${klDzis}" data-d="${i}" aria-pressed="${i === wybrany}" aria-label="${dzien(i)}, wolne godziny: ${w}">${n}</button>` : `<button type="button" class="${klDzis.trim()}" disabled aria-label="${dzien(i)}, brak wolnych terminów">${n}</button>`; }
    el("siatka").innerHTML = h;
    el("godziny").innerHTML = wybrany ? wolne(kto, wybrany).map(g => `<button type="button" data-g="${g}" aria-pressed="${g === godz}">${g}</button>`).join("") : "";
    el("dzien-opis").textContent = wybrany ? "Wolne godziny: " + dzien(wybrany) : "Wybierz zielony dzień, żeby zobaczyć wolne godziny.";
    el("podsumowanie").textContent = godz ? `${kto.przedmiot}, ${dzien(wybrany)}, godz. ${godz}` : "Najpierw wybierz dzień i godzinę.";
    el("wyslij").disabled = !godz;
    const moje = czytaj("ppp-lekcje", []);
    el("moje-box").hidden = !moje.length;
    el("moje").innerHTML = moje.map((l, n) => `<li><span><b>${esc(l.przedmiot)}</b>, ${esc(dzien(l.dzien))}, ${esc(l.godz)}</span><button type="button" data-usun="${n}">Odwołaj</button></li>`).join("");
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; const s = b.dataset;
    if (s.k) { kto = D.korepetytorzy.find(k => k.id === s.k); wybrany = godz = null; pierwszyMiesiac(); }
    else if (s.d) { wybrany = s.d; godz = null; }
    else if (s.g) godz = s.g;
    else if (s.usun) { const m = czytaj("ppp-lekcje", []); m.splice(+s.usun, 1); zapisz("ppp-lekcje", m); el("sukces").hidden = true; el("formularz").hidden = false; }
    else if (b.id === "wstecz") mies.setMonth(mies.getMonth() - 1);
    else if (b.id === "dalej") mies.setMonth(mies.getMonth() + 1);
    else if (b.id === "nastepna") { el("sukces").hidden = true; el("formularz").hidden = false; }
    else return;
    const kl = s.k ? `[data-k="${s.k}"]` : s.d ? `[data-d="${s.d}"]` : s.g ? `[data-g="${s.g}"]` : null;
    rysuj(); if (kl) document.querySelector(kl)?.focus({ preventScroll: true });
  });
  el("formularz").addEventListener("submit", e => {
    e.preventDefault(); if (!godz) return;
    const f = new FormData(e.target), l = { kto: kto.id, przedmiot: kto.przedmiot, dzien: wybrany, godz, imie: f.get("imie"), email: f.get("email"), temat: f.get("temat") };
    /* TU PODŁĄCZ SERWER: wyślij obiekt l, np. fetch("/api/lekcje", {method:"POST", body: JSON.stringify(l)}) */
    const m = czytaj("ppp-lekcje", []); m.push(l); const ok = zapisz("ppp-lekcje", m);
    el("sukces-opis").textContent = `${l.przedmiot}, ${dzien(l.dzien)}, godz. ${l.godz}.` + (ok ? "" : " Przeglądarka nie pozwala zapisać terminu, więc zniknie po odświeżeniu.");
    const t = data(l.dzien, l.godz), z = d => iso(d).replace(/-/g, "") + "T" + String(d.getHours()).padStart(2, "0") + String(d.getMinutes()).padStart(2, "0") + "00";
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Punkt po punkcie//PL", "BEGIN:VEVENT", "UID:" + Date.now() + "@punktpopunkcie", "DTSTAMP:" + new Date().toISOString().replace(/[-:]|\.\d+/g, ""), "DTSTART:" + z(t), "DTEND:" + z(new Date(+t + D.minutLekcji * 6e4)), "SUMMARY:Korepetycje: " + l.przedmiot, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    el("ics").href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    el("formularz").hidden = true; el("sukces").hidden = false; wybrany = godz = null; rysuj(); el("sukces").focus();
  });
  rysuj();
})();
