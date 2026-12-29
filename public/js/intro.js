/* Intro: jeden punkt, jedna krzywa. Przewijanie steruje kamerą i rysunkiem.
   Sceny: most (matematyka) -> orbita (fizyka) -> rozkład wyników -> kalkulator. */
(function () {
  const intro = document.querySelector(".intro"), cv = document.getElementById("rysunek");
  if (!intro || !cv) return;
  if (!location.hash) {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    scrollTo(0, 0);
  }
  const c = cv.getContext("2d");
  const top = document.querySelector(".top"), dok = document.querySelector(".dok"), scena = document.querySelector(".scena");
  const kadry = [...document.querySelectorAll(".kadr")], przewin = document.querySelector(".przewin");
  const L37 = document.getElementById("l-mat"), L42 = document.getElementById("l-fiz"), OW = document.getElementById("o-wynik"), OC = document.getElementById("o-centyl");
  const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const gl = t => t * t * (3 - 2 * t), odc = (p, a, b) => cl((p - a) / (b - a));
  // wartość z klatek kluczowych [[p, wartość], ...]
  const kl = (p, K) => { for (let i = 1; i < K.length; i++) if (p <= K[i][0]) return lerp(K[i - 1][1], K[i][1], gl(odc(p, K[i - 1][0], K[i][0]))); return K[K.length - 1][1]; };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { a = hex(a); b = hex(b); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t)))})`; };
  const kolor = (p, K) => { for (let i = 1; i < K.length; i++) if (p <= K[i][0]) return mix(K[i - 1][1], K[i][1], gl(odc(p, K[i - 1][0], K[i][0]))); return K[K.length - 1][1]; };
  const los = z => () => (z = (z * 16807) % 2147483647) / 2147483647;

  // Nawigacja po scenach intro (subtelne kropki po prawej stronie)
  const SCENY = [
    { p: 0, nazwa: "Start" },
    { p: .22, nazwa: "Matematyka" },
    { p: .52, nazwa: "Fizyka" },
    { p: .83, nazwa: "Rozkład wyników" },
    { p: .98, nazwa: "Kalkulator" }
  ];
  let kropkiNav = [];
  if (scena) {
    const nav = document.createElement("div");
    nav.className = "intro-kropki";
    nav.setAttribute("role", "navigation");
    nav.setAttribute("aria-label", "Sceny prezentacji");
    nav.innerHTML = SCENY.map((s, i) => `<button type="button" data-scena="${i}" aria-label="${s.nazwa}" title="${s.nazwa}"></button>`).join("");
    scena.append(nav);
    kropkiNav = [...nav.querySelectorAll("button")];
    nav.addEventListener("click", e => {
      const b = e.target.closest("button[data-scena]");
      if (!b) return;
      skoczDo(SCENY[+b.dataset.scena].p);
    });
  }
  function skoczDo(celP) {
    const r = intro.getBoundingClientRect();
    const startY = scrollY + r.top;
    const span = Math.max(1, r.height - innerHeight);
    scrollTo({ top: startY + celP * span, behavior: "smooth" });
  }
  if (przewin) {
    przewin.addEventListener("click", () => skoczDo(.22));
  }

  let W = innerWidth, H = innerHeight, S = 1, m = false, G, gwiazdy, miasto, tlum;
  // z = kwantyl rozkładu normalnego (Acklam, wystarczająco dokładny do rysunku)
  function kwantyl(p) { const a = [-39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472, 2.50662827745924], b = [-54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857], cc = [-.00778489400243029, -.322396458041136, -2.40075827716184, -2.54973253934373, 4.37466414146497, 2.93816398269878], d = [.00778469570904146, .32246712907004, 2.445134137143, 3.75440866190742];
    if (p < .02425) { const q = Math.sqrt(-2 * Math.log(p)); return (((((cc[0] * q + cc[1]) * q + cc[2]) * q + cc[3]) * q + cc[4]) * q + cc[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > .97575) return -kwantyl(1 - p);
    const q = p - .5, r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
  const BW = .25, Z0 = -2.75;

  function uklad() {
    const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    W = Math.max(1, r.width || innerWidth); H = Math.max(1, r.height || innerHeight);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    m = W < 900; S = m ? Math.min(W / 430, H / 800) : Math.min(W / 1440, H / 860);
    const R = m ? Math.min(W * .2, H * .13) : Math.min(W * .135, H * .23);
    G = { ax: (m ? .05 : .5) * W, bx: (m ? .95 : .965) * W, y: (m ? .79 : .76) * H, w: (m ? .185 : .46) * H,
      KX: W * 1.15, KY: H * 1.3, R, cx: (m ? .5 : .735) * W, cy: (m ? .71 : .5) * H, a: R * (m ? 1.95 : 1.5), b: R * .6, til: -.3 };
    const x0 = (m ? .04 : .45) * W, x1 = (m ? .96 : .97) * W; G.sig = (x1 - x0) / 5.6; G.d = G.sig * BW;
    G.gy = (m ? .81 : .8) * H; if (100 * BW * .4 * G.d > H * (m ? .32 : .62)) G.d = H * (m ? .32 : .62) / 10;
    G.gx = (x0 + x1) / 2;
    const l = los(7); gwiazdy = Array.from({ length: m ? 70 : 150 }, () => [l() * 1.3 - .1, l() * 1.5 - .3, .6 + l() * 1.7, l()]);
    const k = los(41); miasto = []; for (let x = -.05; x < 1.12;) { const w = .016 + k() * .03; miasto.push([x, w, .035 + k() * .075, k()]); x += w * (k() < .25 ? 1.5 : 1); }
    // sto punktów = sto osób na sto zdających, ustawionych według centyla
    tlum = []; const st = {}; for (let i = 0; i < 100; i++) { const z = kwantyl((i + .5) / 100), n = Math.round(z / BW); st[n] = (st[n] || 0) + 1; tlum.push([n * BW, st[n]]); }
  }
  const gaussY = z => G.gy - 100 * BW * .39894 * Math.exp(-z * z / 2) * G.d;
  const bez = (A, B, C, D, t) => { const s = 1 - t; return [0, 1].map(i => s * s * s * A[i] + 3 * s * s * t * B[i] + 3 * s * t * t * C[i] + t * t * t * D[i]); };
  const orb = th => { const x = G.a * Math.cos(th), y = G.b * Math.sin(th), k = Math.cos(G.til), s = Math.sin(G.til); return [G.cx + x * k - y * s, G.cy - G.KY + x * s + y * k]; };
  const KON = -TAU * .85;
  // położenie punktu w świecie: 0-1 most, 1-2 lot w górę, 2-3 orbita, 3-4 przelot, 4+ krzywa Gaussa (4..5 = z od Z0 do 1.5)
  function pos(u) {
    if (u <= 1) return [lerp(G.ax, G.bx, u), G.y - 4 * G.w * u * (1 - u)];
    if (u <= 2) { const e = orb(0), f = orb(-.05), t = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1, n = H * .5; return bez([G.bx, G.y], [G.bx - W * .07, G.y - H * .5], [e[0] - (f[0] - e[0]) / t * n, e[1] - (f[1] - e[1]) / t * n], e, u - 1); }
    if (u <= 3) return orb(KON * (u - 2));
    if (u <= 4) { const e = orb(KON), f = orb(KON - .05), t = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1, n = W * .3, k = pos(4.0001); return bez(e, [e[0] + (f[0] - e[0]) / t * n, e[1] + (f[1] - e[1]) / t * n], [k[0] - W * .28, k[1]], k, u - 3); }
    const z = lerp(Z0, 1.5, u - 4); return [G.KX + G.gx + z * G.sig, gaussY(z) - G.KY];
  }
  const uZ = z => 4 + (z - Z0) / (1.5 - Z0);
  const linia = (a, b, n, war) => { c.beginPath(); let w = false; for (let i = 0; i <= n; i++) { const u = lerp(a, b, i / n), q = pos(u); if (war && !war(u)) { w = false; continue; } w ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); w = true; } c.stroke(); };
  const kolo = (x, y, r) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); };
  function strzalka(x, y, dx, dy, podpis) { const k = Math.atan2(dy, dx), h = 11 * S + 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx, y + dy); c.stroke(); c.beginPath(); c.moveTo(x + dx + Math.cos(k) * h, y + dy + Math.sin(k) * h); c.lineTo(x + dx + Math.cos(k + 2.3) * h * .8, y + dy + Math.sin(k + 2.3) * h * .8); c.lineTo(x + dx + Math.cos(k - 2.3) * h * .8, y + dy + Math.sin(k - 2.3) * h * .8); c.fill(); c.font = `700 ${Math.max(17, 22 * S)}px Figtree,sans-serif`; c.textAlign = "center"; c.fillText(podpis, x + dx + Math.cos(k) * (h + 17), y + dy + Math.sin(k) * (h + 17) + 7); }
  function chmura(x, y, s, f) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, 90 * s, 26 * s, 0, 0, TAU); c.ellipse(x - 34 * s, y - 20 * s, 44 * s, 34 * s, 0, 0, TAU); c.ellipse(x + 26 * s, y - 28 * s, 52 * s, 42 * s, 0, 0, TAU); c.ellipse(x + 74 * s, y - 8 * s, 40 * s, 24 * s, 0, 0, TAU); c.fill(); }
  function drzewo(x, y, s, a, b) { c.fillStyle = b; c.fillRect(x - 3 * s, y - 34 * s, 6 * s, 36 * s); c.fillStyle = a; c.beginPath(); c.ellipse(x, y - 58 * s, 27 * s, 34 * s, 0, 0, TAU); c.ellipse(x - 17 * s, y - 42 * s, 20 * s, 21 * s, 0, 0, TAU); c.ellipse(x + 18 * s, y - 40 * s, 20 * s, 20 * s, 0, 0, TAU); c.fill(); c.fillStyle = b; c.beginPath(); c.ellipse(x + 10 * s, y - 46 * s, 19 * s, 27 * s, .3, 0, TAU); c.fill(); }

  function most(p, u, t, ky) {
    const b = gl(odc(p, .04, .2)), hz = G.y + H * .055, dal = mix("#f3bccb", "#8ea6ea", b), bli = mix("#d58fae", "#6482d6", b), woda = mix("#f7c4cf", "#7f9ae4", b);
    // słońce i chmury (dalej = wolniej + delikatny ruch w czasie)
    c.save(); c.translate(0, ky * .18);
    c.fillStyle = mix("#f9ac6c", "#ffe6ea", b); kolo(lerp(G.ax, G.bx, .72), G.y - G.w * .62 + b * G.w * .1, (m ? 74 : 122) * S);
    const cf = mix("#fff6f7", "#e9effe", b), dr = p * 260 * S + Math.sin(t * .25) * 14 * S;
    chmura(lerp(G.ax, G.bx, .08) - dr * .4, G.y - G.w * 1.2, (m ? .55 : .95) * S, cf); chmura(lerp(G.ax, G.bx, .93) - dr, G.y - G.w * .9, (m ? .7 : 1.25) * S, cf);
    c.restore();
    // papier milimetrowy wokół paraboli
    const kr = (G.bx - G.ax) / 12; c.strokeStyle = "#2342a8"; c.lineWidth = 1; c.globalAlpha = .13; c.beginPath();
    for (let i = 1; i < 12; i++) { c.moveTo(G.ax + i * kr, G.y - G.w * 1.12); c.lineTo(G.ax + i * kr, G.y); } for (let y = G.y - kr; y > G.y - G.w * 1.12; y -= kr) { c.moveTo(G.ax, y); c.lineTo(G.bx, y); } c.stroke(); c.globalAlpha = 1;
    // miasto
    c.save(); c.translate(0, -ky * .1); c.fillStyle = dal;
    for (const [x, w, h, r] of miasto) { const X = x * W * (m ? 1.6 : 1) - (m ? W * .2 : 0), w2 = w * W * (m ? 1.9 : 1), h2 = h * H * (m ? .55 : 1); c.fillRect(X, hz - h2, w2 + 1, h2 + H * .12);
      if (r < .3) { c.beginPath(); c.moveTo(X, hz - h2); c.lineTo(X + w2 / 2, hz - h2 - w2 * .7); c.lineTo(X + w2, hz - h2); c.fill(); }
      else if (r < .4) { c.beginPath(); c.moveTo(X + w2 * .25, hz - h2); c.lineTo(X + w2 * .5, hz - h2 - w2 * 2.6); c.lineTo(X + w2 * .75, hz - h2); c.fill(); }
      else if (r > .93) { c.beginPath(); c.arc(X + w2 / 2, hz - h2, w2 / 2, Math.PI, 0); c.fill(); c.fillRect(X + w2 / 2 - 1, hz - h2 - w2 * .9, 2, w2 * .5); } }
    c.restore();
    // wał i rzeka
    c.fillStyle = bli; c.beginPath(); c.moveTo(-9, hz + 4); for (let i = 0; i <= 30; i++) c.lineTo(i / 30 * (W + 20) - 9, hz - (6 + 7 * Math.sin(i * 1.7) + 4 * Math.sin(i * 3.1)) * S); c.lineTo(W + 9, H * 1.05); c.lineTo(-9, H * 1.05); c.fill();
    c.fillStyle = woda; c.fillRect(-9, hz + 7 * S, W + 18, H);
    c.strokeStyle = mix("#fff1f3", "#dbe5ff", b); c.lineWidth = Math.max(1.5, 2.4 * S); c.lineCap = "round"; c.beginPath(); const l = los(99);
    for (let i = 0; i < (m ? 34 : 80); i++) { const g = l(), y = hz + 16 * S + g * g * H * .3, dl = (18 + l() * 80) * S * (.5 + g), x = ((l() * W * 1.2 + p * 420 * (.4 + g) + t * 14 * (.4 + g)) % (W * 1.2)) - W * .1; c.moveTo(x, y); c.lineTo(x + dl, y); } c.stroke();
    // most: łuk rysuje punkt, wieszaki opadają za nim
    const ko = "#2342a8", cie = "#182f80", gr = Math.max(7, 15 * S), ub = cl(u);
    c.strokeStyle = ko; c.lineWidth = Math.max(1.6, 2.6 * S); c.setLineDash([2, 9 * S + 3]); linia(ub, 1, 70); c.setLineDash([]);
    for (const x of [G.ax, G.bx]) { c.fillStyle = cie; c.fillRect(x - 15 * S, G.y, 30 * S, H * .1); c.fillStyle = ko; c.fillRect(x - 15 * S, G.y, 19 * S, H * .1); c.fillStyle = cie; c.fillRect(x - 22 * S, G.y + H * .092, 44 * S, 9 * S); }
    if (ub > .001) {
      const lewo = W * .7 * gl(odc(ub, 0, .14));
      const kon = lerp(G.ax, G.bx, cl(ub * 1.08));
      c.fillStyle = ko; c.fillRect(G.ax - lewo, G.y, kon - G.ax + lewo, gr);
      c.fillStyle = cie; c.fillRect(G.ax - lewo, G.y + gr, kon - G.ax + lewo, gr * .45);
      if (ub > .97) { const d = gl(odc(ub, .97, 1)); c.fillStyle = ko; c.fillRect(G.bx, G.y, W * .3 * d, gr); }
      c.strokeStyle = ko; c.lineWidth = Math.max(1.3, 2.4 * S); c.beginPath(); const N = m ? 14 : 22;
      for (let i = 1; i < N; i++) { const w = i / N, g = gl(odc(ub, w, w + .12)); if (g <= 0) continue; const q = pos(w); c.moveTo(q[0], q[1]); c.lineTo(q[0], lerp(q[1], G.y, g)); } c.stroke();
      c.lineWidth = Math.max(5, 11 * S); linia(0, ub, 90);
    }
    c.fillStyle = mix("#c57a9c", "#3e5fc4", b); c.beginPath(); c.moveTo(-9, H * 1.06); c.lineTo(-9, H * .9); c.bezierCurveTo(W * .14, H * .86, W * .28, H * .95, W * .42, H * 1.06); c.fill();
    if (!m) { const da = mix("#a85a80", "#2f4fb6", b), db = mix("#8b4469", "#22409f", b); drzewo(W * .235, H * .955, 1.15 * S, da, db); drzewo(W * .3, H * .985, .9 * S, da, db); }
    const f = m ? 0 : odc(p, .15, .22) * (1 - odc(p, .3, .35)); if (f > 0) { c.globalAlpha = f; c.fillStyle = ko; c.font = `700 ${Math.max(15, 24 * S)}px Figtree,sans-serif`; c.textAlign = "center"; c.fillText("y = ax² + bx + c", (G.ax + G.bx) / 2, G.y - G.w - 26 * S); c.globalAlpha = 1; }
  }

  function planeta(p, u, t, tylko) {
    const { cx, R } = G, cy = G.cy - G.KY, tyl = v => Math.sin(KON * (v - 2)) <= 0, ork = z => { c.strokeStyle = "#cba8d8"; c.lineWidth = 1.6; c.setLineDash([3, 8]); c.globalAlpha = .75; c.beginPath(); for (let i = 0; i <= 48; i++) { const q = orb((z ? Math.PI : 0) + i / 48 * Math.PI); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.stroke(); c.setLineDash([]); c.globalAlpha = 1; };
    const slad = z => { if (u <= 2) return; c.strokeStyle = "#ffe6ea"; c.lineWidth = Math.max(3, 5 * S); linia(2, Math.min(u, 3), 140, v => tyl(v) === z); };
    ork(true); slad(true);
    c.fillStyle = "#cba8d8"; c.globalAlpha = .1; kolo(cx, cy, R * 1.34); c.globalAlpha = .16; kolo(cx, cy, R * 1.16); c.globalAlpha = 1;
    c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip();
    const g = c.createLinearGradient(cx - R, cy - R, cx + R, cy + R); g.addColorStop(0, "#c9d5ff"); g.addColorStop(1, "#5b7bdc"); c.fillStyle = g; c.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    const ob = (p - .5) * R * 2.4 + Math.sin(t * .3) * R * .06; c.fillStyle = "#a9e0bd";
    for (const [x, y, a, b, k] of [[-.75, -.35, .5, .3, .4], [-.5, .1, .24, .42, -.3], [.35, -.42, .42, .24, -.2], [.55, .2, .34, .46, .5], [-.1, .86, .7, .16, 0], [1.4, -.1, .5, .34, .3], [-1.5, .3, .4, .4, 0]]) { c.beginPath(); c.ellipse(cx + x * R + ob, cy + y * R, a * R, b * R, k, 0, TAU); c.fill(); }
    c.strokeStyle = "#fff"; c.globalAlpha = .75; c.lineWidth = R * .055; c.lineCap = "round"; c.beginPath(); for (const [x, y, d] of [[-.7, -.58, .5], [-.1, -.2, .62], [-.85, .34, .5], [.1, .5, .5]]) { c.moveTo(cx + x * R + ob * 1.5, cy + y * R); c.lineTo(cx + (x + d) * R + ob * 1.5, cy + y * R); } c.stroke(); c.globalAlpha = 1;
    c.fillStyle = "#1b0a3a"; c.globalAlpha = .55; c.beginPath(); c.arc(cx, cy, R * 1.1, 0, TAU); c.arc(cx - R * .42, cy - R * .34, R * 1.12, 0, TAU, true); c.fill("evenodd"); c.restore(); c.globalAlpha = 1;
    ork(false); slad(false);
    if (u > 2.02 && u < 3 && !tylko) { const q = pos(u), n = pos(Math.min(u + .01, 3)), k = Math.hypot(n[0] - q[0], n[1] - q[1]) || 1, al = odc(u, 2.02, 2.12) * (1 - odc(u, 2.9, 2.99)); c.globalAlpha = al; c.lineWidth = Math.max(2.5, 3.5 * S); if (k > .2) { c.strokeStyle = c.fillStyle = "#f9ac6c"; strzalka(q[0], q[1], (n[0] - q[0]) / k * 72 * S, (n[1] - q[1]) / k * 72 * S, "v"); } const o = Math.hypot(cx - q[0], cy - q[1]); if (o > R * .9) { c.strokeStyle = c.fillStyle = "#a9e0bd"; strzalka(q[0], q[1], (cx - q[0]) / o * 58 * S, (cy - q[1]) / o * 58 * S, "F"); } c.globalAlpha = 1; }
  }

  function rozklad(p, u) {
    const ox = G.KX + G.gx, oy = G.gy - G.KY, z = lerp(Z0, 1.5, u - 4), we = odc(p, .66, .75);
    tlum.forEach(([x, n], i) => { const s = gl(cl(we * 2.2 - i / 100 * 1.2)); if (s <= 0) return; const cz = kwantyl((i + .5) / 100); c.fillStyle = u > 4 && cz < z ? "#f9ac6c" : "#2f7d70"; kolo(ox + x * G.sig, oy - (n - .5) * G.d - (1 - s) * 60, G.d * .42 * s); });
    c.strokeStyle = "#a9e0bd"; c.lineWidth = 2; c.globalAlpha = we; c.beginPath(); c.moveTo(ox - 2.75 * G.sig, oy + 5); c.lineTo(ox + 2.75 * G.sig, oy + 5); c.stroke();
    c.setLineDash([2, 8]); linia(Math.max(4, u), uZ(2.75), 60); c.setLineDash([]);
    c.fillStyle = "#fff"; c.textAlign = "center"; c.font = `700 ${Math.max(15, 21 * S)}px Figtree,sans-serif`;
    for (const [q, w] of [[.5, "34%"], [.76, "60%"], [.86, "70%"]]) { const kz = kwantyl(q); if (z < kz - .06) continue; const X = ox + kz * G.sig, niz = m && w === "70%"; c.fillRect(X - 1, oy + 5, 2, niz ? 30 : 11); c.fillText(w, X, oy + (niz ? 54 : 34)); }
    c.globalAlpha = 1;
    if (u > 4) { c.strokeStyle = "#ffe6ea"; c.lineWidth = Math.max(4, 6 * S); linia(4, u, 90); }
  }

  const z50 = 0, z76 = kwantyl(.76), z86 = kwantyl(.86);
  const DROGA = [[0, 0], [.03, 0], [.21, 1], [.31, 1], [.43, 2], [.61, 3], [.7, 4]];
  const KROKI = [[.7, Z0], [.755, z50], [.785, z50], [.815, z76], [.84, z76], [.865, z86], [1, z86]];
  const WYNIKI = [[.7, 0], [.755, 34], [.785, 34], [.815, 60], [.84, 60], [.865, 70], [1, 70]];
  const CENTYLE = [[.7, 1], [.755, 50], [.785, 50], [.815, 76], [.84, 76], [.865, 86], [1, 86]];
  const TLO = [[0, "#ffe6ea"], [.03, "#ffe6ea"], [.2, "#c3d0f8"], [.31, "#c3d0f8"], [.41, "#2a1250"], [.6, "#2a1250"], [.7, "#00403b"], [1, "#00403b"]];
  const OKNA = [[-1, -1, .025, .06], [.1, .15, .29, .33], [.41, .46, .58, .62], [.7, .75, .875, .905], [.94, .965, 2, 3]];

  function rysuj(p, t) {
    const u = p < .7 ? kl(p, DROGA) : uZ(kl(p, KROKI)), kx = kl(p, [[.6, 0], [.71, 1]]) * G.KX, ky = kl(p, [[.31, 0], [.43, 1]]) * G.KY;
    c.fillStyle = kolor(p, TLO); c.fillRect(0, 0, W, H);
    const noc = odc(p, .36, .43) * (1 - odc(p, .62, .72));
    if (noc > 0) { c.fillStyle = "#fff"; for (const [x, y, r, f] of gwiazdy) { c.globalAlpha = noc * (.45 + .5 * Math.sin(t * .8 + f * 9) ** 2); kolo(x * W - kx * .12 * (1 + f), y * H + (G.KY - ky) * -.35 * (1 + f), r * (m ? .8 : 1)); } c.globalAlpha = 1; }
    c.save(); c.translate(-kx, ky);
    const q = pos(u), ros = gl(odc(p, .895, .955)), rb = Math.max(11, 17 * S), tylko = u > 2 && u < 3 && Math.sin(KON * (u - 2)) < 0 && Math.hypot(q[0] - G.cx, q[1] - G.cy + G.KY) < G.R;
    if (ky < H * 1.29) most(p, u, t, ky);
    if (ky > H * .1 && ky < H * 1.29) { const a = 1 - odc(p, .38, .43); c.globalAlpha = a; chmura(W * (m ? .2 : .55), -H * .22, 1.5 * S, "#e9effe"); chmura(W * (m ? .85 : .86), -H * .4, 1.9 * S, "#dfe7fd"); chmura(W * .2, -H * .5, 1.3 * S, "#e9effe"); c.globalAlpha = 1; }
    if (u > 1) { c.strokeStyle = "#ffe6ea"; c.lineWidth = Math.max(3, 5 * S); linia(1, Math.min(u, 2), 60); }
    if (ky > H * .2 && kx < W * 1.1) planeta(p, u, t, tylko);
    if (u > 3 && p < .75) { c.globalAlpha = 1 - odc(p, .68, .74); c.strokeStyle = "#ffe6ea"; c.lineWidth = Math.max(3, 5 * S); linia(3, Math.min(u, 4), 60); c.globalAlpha = 1; }
    if (kx > W * .1) rozklad(p, u);
    // punkt
    if (!tylko) { if (p < .03) { const f = (t * .55) % 1; c.fillStyle = "#14211e"; c.globalAlpha = .26 * (1 - f); kolo(q[0], q[1], rb * (1 + f * 2.5)); c.globalAlpha = 1; }
      c.fillStyle = ros > 0 ? mix("#14211e", "#ffe6ea", cl(odc(p, .88, .9))) : p > .36 ? mix("#ffffff", "#ffe6ea", odc(p, .88, .895)) : "#14211e"; kolo(q[0], q[1], rb + ros * ros * Math.hypot(W, H) * 1.15);
      if (p > .36 && ros === 0) { c.fillStyle = "#14211e"; kolo(q[0], q[1], rb * .42); } }
    c.restore();
    // teksty i menu
    kadry.forEach((k, i) => {
      const [a, b, d, e] = OKNA[i], o = i ? odc(p, a, b) * (1 - odc(p, d, e)) : 1 - odc(p, d, e);
      k.style.opacity = o;
      k.style.visibility = o > .02 ? "visible" : "hidden";
      k.style.pointerEvents = o > .4 ? "auto" : "none";
      k.style.transform = `translate3d(0,${(p < (b + d) / 2 ? (1 - o) * 46 : -(1 - o) * 46)}px,0)`;
    });
    if (przewin) {
      const po = 1 - odc(p, .005, .03);
      przewin.style.opacity = po;
      przewin.style.pointerEvents = po > .1 ? "auto" : "none";
    }
    if (L37) L37.textContent = Math.round(37 * gl(odc(p, .1, .19))) + "%";
    if (L42) L42.textContent = Math.round(42 * gl(odc(p, .41, .5))) + "%";
    if (OW && OC) {
      OW.textContent = Math.round(kl(p, WYNIKI)) + "%";
      OC.textContent = Math.round(kl(p, CENTYLE));
    }
    const st = p < .03;
    const ciemneTlo = p > .365 && p < .942;
    top.classList.toggle("start", st);
    dok.classList.toggle("duzy", st);
    dok.classList.toggle("zwin", !st && p < .985);
    top.classList.toggle("jasny", ciemneTlo);
    if (kropkiNav.length) {
      const aktywna = p < .08 ? 0 : p < .36 ? 1 : p < .66 ? 2 : p < .92 ? 3 : 4;
      scena.classList.toggle("ciemno", ciemneTlo);
      kropkiNav.forEach((b, i) => b.setAttribute("aria-current", i === aktywna ? "step" : "false"));
    }
  }

  let cel = 0, p = 0, chodzi = false, widac = true, pop = 0;
  const licz = () => {
    const r = intro.getBoundingClientRect();
    const span = Math.max(1, r.height - innerHeight);
    cel = cl(-r.top / span);
    widac = r.bottom > 0 && r.top < innerHeight;
    top.classList.toggle("pelny", r.bottom < 70);
  };
  function klatka(ts) {
    const dt = Math.min(.05, (ts - pop) / 1000 || .016); pop = ts;
    p = Math.abs(cel - p) < .00004 ? cel : p + (cel - p) * (1 - Math.exp(-dt * 9));
    rysuj(p, ts / 1000);
    if (widac) requestAnimationFrame(klatka); else chodzi = false;
  }
  const rusz = () => { if (!chodzi && widac) { chodzi = true; requestAnimationFrame(klatka); } };
  const io = new IntersectionObserver(e => { widac = e[0].isIntersecting; rusz(); }); io.observe(intro);
  addEventListener("ppp:skok", () => { licz(); p = cel; rysuj(p, performance.now() / 1000); });
  addEventListener("scroll", () => { licz(); rusz(); if (!widac) { p = cel; rysuj(p, performance.now() / 1000); } }, { passive: true });
  new ResizeObserver(() => { uklad(); licz(); rysuj(p, performance.now() / 1000); rusz(); }).observe(cv);
  uklad(); licz(); p = cel; rysuj(p, performance.now() / 1000); rusz();
  document.fonts?.ready.then(() => rysuj(p, performance.now() / 1000));
})();
