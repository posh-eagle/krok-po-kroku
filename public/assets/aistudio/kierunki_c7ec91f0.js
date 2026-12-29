/* =====================================================================
   DANE KALKULATORA: wzory, progi i źródła.
   Nowy kierunek = nowa linia w tablicy "kierunki". Co roku odśwież progi i ROK.
   Progi: I tura / I etap rekrutacji 2026/2027 (17 lipca 2026).
   Wzory: zasady rekrutacji na rok 2027/2028.
   ===================================================================== */
(function () {
  const mx = Math.max;
  // w = wyniki w procentach: matR, matP, fiz, inf, chem, bio (rozszerzone), pol, angP, angR
  const pwr = (p, r) => mx(p, p + 1.5 * r, 2.5 * r);
  const wyb = (w, x) => ({ mat: w.matR, fiz: w.fiz, inf: w.inf, chem: w.chem, bio: w.bio })[x];

  window.KALK = {
    tura: "pierwsza tura, lipiec 2026",
    uczelnie: {
      pwr: {
        nazwa: "Politechnika Wrocławska", skrot: "PWr", max: k => k.lekarski ? 785 : 535,
        licz: (w, k) => {
          const M = pwr(w.matP, w.matR), jezyki = .1 * pwr(w.angP, w.angR) + .1 * w.pol;
          const PD = mx(...k.pd.map(x => x === "mat" ? M : 2.5 * wyb(w, x)));
          if (k.lekarski) return w.bio && M ? 2.5 * w.bio + M + PD + jezyki : 0;
          return M + PD + jezyki;
        },
        opis: "Wskaźnik = matematyka + przedmiot dodatkowy + 0,1 języka obcego + 0,1 polskiego. Procenty z rozszerzenia mnożymy przez 2,5 albo dodajemy podstawę do 1,5 rozszerzenia, zależnie od tego, co daje więcej. Polski liczy się bez mnożnika.",
        wzor: "https://rekrutacja.pwr.edu.pl/wp-content/uploads/2026/06/WIR-2027_2028-Zalacznik-nr-1-dokument-glowny.pdf",
        progi: "https://rekrutacja.pwr.edu.pl/rekrutacja/progi-punktowe/progi-studia-i-stopnia-stacjonarne/"
      },
      pw: {
        nazwa: "Politechnika Warszawska", skrot: "PW", max: () => 225,
        licz: (w, k) => {
          const M = mx(w.matR, .5 * w.matP), J = mx(w.angR, .5 * w.angP);
          return M * k.wm + mx(...Object.entries(k.wagi).map(([x, g]) => g * (x === "mat" ? M : wyb(w, x)))) + .25 * J;
        },
        opis: "Punkty = matematyka + najlepszy przedmiot do wyboru razy jego waga + 0,25 języka obcego. Przedmiotem do wyboru może być znowu matematyka. Wynik z podstawy liczy się za połowę.",
        wzor: "https://www.bip.pw.edu.pl/var/pw/storage/original/application/cb795d397e309dd949d450a52a690266.pdf",
        progi: "https://www.pw.edu.pl/aktualnosci/komunikat-miedzywydzialowej-komisji-rekrutacyjnej-z-17072026-r"
      },
      umk: {
        nazwa: "UMK, Collegium Medicum w Bydgoszczy", skrot: "UMK", max: () => 100,
        licz: w => {
          let n = 0; const a = { bio: w.bio, mat: w.matR }, b = { chem: w.chem, fiz: w.fiz, mat: w.matR, bio: w.bio };
          for (const x in a) for (const y in b) if (x !== y && a[x] && b[y]) n = mx(n, .55 * a[x] + .45 * b[y]);
          return n;
        },
        opis: "Wynik = 0,55 biologii albo matematyki + 0,45 innego przedmiotu: chemii, fizyki, matematyki albo biologii. Liczą się tylko rozszerzenia.",
        wzor: "https://bip.umk.pl/attachments/7603/download/rekrutacja%2520na%2520Wydziale%2520Lekarskim",
        progi: "https://irk.umk.pl/pl/news/RP2026s1n1/302/"
      }
    },
    kierunki: [
      // PWr: pd = dozwolone przedmioty dodatkowe
      { u: "pwr", n: "Automatyka i robotyka", prog: 478.25, pd: ["fiz", "inf", "mat"] },
      { u: "pwr", n: "Sztuczna inteligencja", prog: 476.85, pd: ["fiz", "inf"] },
      { u: "pwr", n: "Cyberbezpieczeństwo", prog: 419.05, pd: ["fiz", "inf"] },
      { u: "pwr", n: "Lotnictwo i kosmonautyka", prog: 401.5, pd: ["fiz"] },
      { u: "pwr", n: "Mechatronika", prog: 392.9, pd: ["fiz", "mat"] },
      { u: "pwr", n: "Informatyka stosowana", prog: 387.35, pd: ["fiz", "inf"] },
      { u: "pwr", n: "Mechanika i budowa maszyn", prog: 378.4, pd: ["fiz", "mat"] },
      { u: "pwr", n: "Elektrotechnika", prog: 355.15, pd: ["fiz", "inf", "mat"] },
      { u: "pwr", n: "Inżynieria biomedyczna", prog: 302.85, pd: ["bio", "chem", "fiz", "inf"] },
      { u: "pwr", n: "Fizyka techniczna", prog: 301.95, pd: ["fiz"] },
      { u: "pwr", n: "Inżynieria systemów", prog: 296.5, pd: ["fiz", "inf"] },
      { u: "pwr", n: "Informatyka techniczna", prog: 279.6, pd: ["fiz", "inf"] },
      { u: "pwr", n: "Budownictwo", prog: 193, pd: ["fiz"] },
      { u: "pwr", n: "Energetyka", prog: 156.95, pd: ["fiz"] },
      { u: "pwr", n: "Lekarski", prog: 600.55, pd: ["chem", "fiz"], lekarski: true },
      // PW: wm = waga matematyki, wagi = wagi przedmiotu do wyboru
      { u: "pw", n: "Lotnictwo i kosmonautyka", prog: 202, wm: 1, wagi: { mat: 1, fiz: 1, chem: .75, inf: .75, bio: .5 } },
      { u: "pw", n: "Inżynieria i analiza danych", prog: 200, wm: 1.25, wagi: { mat: .75, fiz: .75, chem: .5, inf: .75, bio: .5 } },
      { u: "pw", n: "Cyberbezpieczeństwo", prog: 199, wm: 1, wagi: { mat: 1, fiz: 1, chem: .75, inf: 1, bio: .5 } },
      { u: "pw", n: "Automatyka i robotyka", prog: 193, wm: 1, wagi: { mat: 1, fiz: 1, chem: .5, inf: .75, bio: .5 } },
      { u: "pw", n: "Informatyka i systemy informacyjne", prog: 191, wm: 1, wagi: { mat: 1, fiz: 1, chem: .75, inf: 1, bio: .5 } },
      { u: "pw", n: "Robotyka i automatyka", prog: 187, wm: 1, wagi: { mat: 1, fiz: 1, chem: .5, inf: .75, bio: .5 } },
      { u: "pw", n: "Energetyka", prog: 185, wm: 1, wagi: { mat: 1, fiz: 1, chem: .75, inf: .75, bio: .5 } },
      { u: "pw", n: "Informatyka", prog: 181, wm: 1, wagi: { mat: 1, fiz: 1, chem: .75, inf: 1, bio: .5 } },
      { u: "pw", n: "Fizyka techniczna", prog: 176, wm: 1, wagi: { mat: 1, fiz: 1, chem: .5, inf: .75, bio: .5 } },
      { u: "pw", n: "Mechatronika", prog: 160, wm: 1, wagi: { mat: 1, fiz: 1, chem: .5, inf: .75, bio: .5 } },
      { u: "pw", n: "Inżynieria biomedyczna (WEiTI)", prog: 154, wm: 1, wagi: { mat: 1, fiz: 1, chem: .75, inf: .75, bio: .75 } },
      { u: "pw", n: "Elektrotechnika", prog: 142, wm: 1, wagi: { mat: 1, fiz: 1, chem: .5, inf: .75, bio: .5 } },
      { u: "pw", n: "Budownictwo (inżynierskie)", prog: 122, wm: 1, wagi: { mat: 1, fiz: 1, chem: .75, inf: .75, bio: .5 } },
      { u: "pw", n: "Mechanika i budowa maszyn", prog: 116, wm: 1, wagi: { mat: 1, fiz: 1, chem: .5, inf: .75, bio: .5 } },
      { u: "umk", n: "Lekarski", prog: 82.6 }
    ]
  };
})();
