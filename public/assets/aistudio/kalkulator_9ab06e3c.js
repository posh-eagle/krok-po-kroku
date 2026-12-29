/* Kalkulator: ile punktów z arkusza brakuje do progu. Dane są w kierunki.js. */
(function () {
  const K = window.KALK, el = id => document.getElementById(id), { esc, czytaj, zapisz } = PPP;
  const MM = 50, MF = 60, POLA = ["matP", "pol", "angP", "angR", "inf", "chem", "bio"];
  const liczba = x => x.toLocaleString("pl-PL", { maximumFractionDigits: 2 });
  const odm = (n, a, b, c) => n === 1 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c;
  const pkt = n => n + " " + odm(n, "punkt", "punkty", "punktów");
  const proc = (n, max) => Math.round(n / max * 100);
  // start: mediana z 2026 roku (matematyka 34%, fizyka 38%), reszta przykładowo
  const S = Object.assign({ cel: 10, m: 17, f: 23, matP: 60, pol: 60, angP: 80, angR: 60, inf: 0, chem: 0, bio: 0, u: "" }, czytaj("ppp-kalkulator", {}));
  if (!K.kierunki[S.cel]) S.cel = 10;

  const wyniki = (m, f) => ({ matR: proc(m, MM), fiz: proc(f, MF), matP: S.matP, pol: S.pol, angP: S.angP, angR: S.angR, inf: S.inf, chem: S.chem, bio: S.bio });
  const licz = (k, m = S.m, f = S.f) => K.uczelnie[k.u].licz(wyniki(m, f), k);
  const wystarczy = (k, m, f) => licz(k, m, f) + 1e-9 >= k.prog;

  // najkrótsza droga do progu: sama matematyka, sama fizyka i najmniejsza suma obu
  function plan(k) {
    let sm = null, sf = null, oba = null;
    for (let a = 0; a <= MM - S.m && sm === null; a++) if (wystarczy(k, S.m + a, S.f)) sm = a;
    for (let b = 0; b <= MF - S.f && sf === null; b++) if (wystarczy(k, S.m, S.f + b)) sf = b;
    for (let a = 0; a <= MM - S.m; a++) for (let b = 0; b <= MF - S.f; b++) {
      if (oba && a + b > oba[0] + oba[1]) break;
      if (wystarczy(k, S.m + a, S.f + b)) { if (!oba || a + b < oba[0] + oba[1] || Math.abs(a - b) < Math.abs(oba[0] - oba[1])) oba = [a, b]; break; }
    }
    return { sm, sf, oba };
  }

  /* most: ta sama parabola co w intro */
  const X0 = 40, X1 = 600, Y = 270, WYS = 210, NW = 20;
  const px = t => X0 + (X1 - X0) * t, py = t => Y - 4 * WYS * t * (1 - t);
  const luk = (a, b) => { let d = ""; for (let i = 0; i <= 60; i++) { const t = a + (b - a) * i / 60; d += (i ? "L" : "M") + px(t).toFixed(1) + " " + py(t).toFixed(1); } return d; };
  let pokaz = null, cel = 0, ruch = 0;
  function most(t) {
    el("m-reszta").setAttribute("d", luk(t, 1)); el("m-luk").setAttribute("d", luk(0, Math.max(t, .001)));
    let h = ""; for (let i = 1; i < NW; i++) { const w = i / NW, g = Math.min(1, Math.max(0, (t - w) / .07)); if (g > 0) h += `M${px(w).toFixed(1)} ${py(w).toFixed(1)}V${(py(w) + (Y - py(w)) * g).toFixed(1)}`; }
    el("m-wieszaki").setAttribute("d", h || "M0 0"); el("m-jezdnia").setAttribute("width", Math.max(0, px(t) + 20));
    el("m-punkt").setAttribute("cx", px(t)); el("m-punkt").setAttribute("cy", py(t));
  }
  const spokojnie = matchMedia("(prefers-reduced-motion:reduce)");
  function animuj() { pokaz += (cel - pokaz) * .16; if (Math.abs(cel - pokaz) < .0008) pokaz = cel; most(pokaz); ruch = pokaz === cel ? 0 : requestAnimationFrame(animuj); }
  function doCelu(t) { cel = t; if (pokaz === null || spokojnie.matches) { pokaz = t; most(t); } else if (!ruch) ruch = requestAnimationFrame(animuj); }

  /* suwaki z kropek: jedna kropka = jeden punkt z arkusza */
  function kropki(id, max, ma, brak) {
    const b = el(id); if (b.childElementCount !== max) b.innerHTML = "<i></i>".repeat(max);
    [...b.children].forEach((k, i) => k.className = i < ma ? "ma" : i < ma + brak ? "brak" : "");
  }

  function rysuj() {
    const k = K.kierunki[S.cel], u = K.uczelnie[k.u], w = licz(k), p = plan(k), jest = w + 1e-9 >= k.prog;
    const bezBio = k.lekarski && !S.bio;
    document.querySelectorAll("[data-u]").forEach(b => b.setAttribute("aria-pressed", b.dataset.u === k.u));
    el("k-kierunek").innerHTML = K.kierunki.map((x, i) => [x, i]).filter(([x]) => x.u === k.u).map(([x, i]) => `<option value="${i}" ${i === S.cel ? "selected" : ""}>${esc(x.n)}</option>`).join("");
    el("k-m").value = S.m; el("k-f").value = S.f;
    el("k-m").setAttribute("aria-valuetext", `${pkt(S.m)}, ${proc(S.m, MM)}%`); el("k-f").setAttribute("aria-valuetext", `${pkt(S.f)}, ${proc(S.f, MF)}%`);
    el("k-m-ile").textContent = `${S.m} z 50`; el("k-f-ile").textContent = `${S.f} z 60`;
    el("k-m-proc").textContent = proc(S.m, MM) + "%"; el("k-f-proc").textContent = proc(S.f, MF) + "%";

    let duzy, maly, da = 0, db = 0;
    if (jest) { duzy = "Jesteś nad progiem"; maly = `Masz ${liczba(w - k.prog)} pkt rekrutacyjnych zapasu względem lipca 2026.`; }
    else if (bezBio) { duzy = "Tu potrzebna jest biologia"; maly = "Bez rozszerzonej biologii wskaźnik wynosi zero. Wpisz ją w pozostałych przedmiotach."; }
    else if (!p.oba) { duzy = "Same punkty nie wystarczą"; maly = "Nawet komplet z matematyki i fizyki nie daje progu. Sprawdź wyniki z pozostałych przedmiotów."; }
    else {
      [da, db] = p.oba; duzy = `Brakuje ${pkt(da + db).replace(" ", "\u00a0")}`;
      const cz = []; if (da) cz.push(`${da} z matematyki`); if (db) cz.push(`${db} z fizyki`);
      const inne = []; if (p.sm !== null && !(da === p.sm && !db)) inne.push(`${p.sm} z samej matematyki`); if (p.sf !== null && !(db === p.sf && !da)) inne.push(`${p.sf} z samej fizyki`);
      maly = `Najkrótsza droga: ${cz.join(" i ")}.` + (inne.length ? ` Możesz też zdobyć ${inne.join(" albo ")}.` : "");
    }
    el("k-duzy").textContent = duzy; el("k-maly").textContent = maly;
    kropki("k-m-kropki", MM, S.m, da); kropki("k-f-kropki", MF, S.f, db);
    el("m-cel").textContent = `${u.skrot}: ${liczba(k.prog)}`; el("m-ty").textContent = `Ty: ${liczba(w)}`;
    el("k-most").setAttribute("aria-label", `Twój wynik ${liczba(w)}, próg ${liczba(k.prog)}`);
    doCelu(Math.min(1, w / k.prog));
    el("k-opis").textContent = u.opis; el("k-opis-u").textContent = u.nazwa; el("k-wzor").href = u.wzor; el("k-progi").href = u.progi;
    POLA.forEach(x => { if (document.activeElement !== el("k-" + x)) el("k-" + x).value = S[x] || ""; });

    // lista kierunków
    const l = K.kierunki.map((x, i) => ({ x, i, w: licz(x) })).filter(r => !S.u || r.x.u === S.u).map(r => ({ ...r, s: r.w / r.x.prog })).sort((a, b) => b.s - a.s);
    const nad = l.filter(r => r.w + 1e-9 >= r.x.prog).length;
    el("k-nad").textContent = nad ? `${nad} z ${l.length} ${l.length === 1 ? "kierunku" : "kierunków"} masz już w zasięgu` : "Jeszcze żaden próg nie jest za Tobą";
    el("k-lista").innerHTML = l.map(r => { const ok = r.w + 1e-9 >= r.x.prog; return `<li><button type="button" data-cel="${r.i}" class="${ok ? "ok" : ""}" aria-pressed="${r.i === S.cel}"><span class="kn"><b>${esc(r.x.n)}</b> ${K.uczelnie[r.x.u].skrot}</span><span class="kp"><span style="width:${Math.min(100, r.s * 100).toFixed(1)}%"></span></span><span class="kw">${ok ? "nad progiem" : liczba(r.w) + " z " + liczba(r.x.prog)}</span></button></li>`; }).join("");
    zapisz("ppp-kalkulator", S);
  }

  el("k-uczelnie").innerHTML = Object.entries(K.uczelnie).map(([id, u]) => `<button type="button" data-u="${id}">${esc(u.skrot)}</button>`).join("");
  el("k-filtr").innerHTML = `<option value="">Wszystkie uczelnie</option>` + Object.entries(K.uczelnie).map(([id, u]) => `<option value="${id}">${esc(u.nazwa)}</option>`).join(""); el("k-filtr").value = S.u;
  el("k-m").oninput = e => { S.m = +e.target.value; rysuj(); };
  el("k-f").oninput = e => { S.f = +e.target.value; rysuj(); };
  el("k-kierunek").onchange = e => { S.cel = +e.target.value; rysuj(); };
  el("k-filtr").onchange = e => { S.u = e.target.value; rysuj(); };
  POLA.forEach(x => el("k-" + x).oninput = e => { S[x] = Math.min(100, Math.max(0, Math.round(+e.target.value) || 0)); rysuj(); });
  document.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.u) { if (K.kierunki[S.cel].u !== b.dataset.u) { S.cel = K.kierunki.findIndex(x => x.u === b.dataset.u); rysuj(); } }
    else if (b.dataset.cel) { S.cel = +b.dataset.cel; rysuj(); el("tresc").scrollIntoView({ behavior: spokojnie.matches ? "auto" : "smooth" }); }
  });
  rysuj();
})();
