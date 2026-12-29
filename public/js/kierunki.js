/* =====================================================================
   DANE KALKULATORA: 20 największych uczelni w Polsce — wzory, progi i źródła.
   Nowy kierunek = nowa linia w tablicy "kierunki". Co roku odśwież progi i ROK.
   Progi: I tura / I etap rekrutacji 2026/2027 (lipiec 2026).
   Wzory: zasady rekrutacji na rok 2027/2028.
   ===================================================================== */
(function () {
  const mx = Math.max;
  // w = wyniki w procentach: matR, matP, fiz, inf, chem, bio (rozszerzone), pol, angP, angR
  const pwr = (p, r) => mx(p, p + 1.5 * r, 2.5 * r);
  const wyb = (w, x) => ({ mat: w.matR, fiz: w.fiz, inf: w.inf, chem: w.chem, bio: w.bio })[x] || 0;
  const naj = (w, lista) => mx(0, ...lista.map(x => wyb(w, x)));
  const matPol = w => mx(w.matR, .5 * w.matP);
  const angPol = w => mx(w.angR, .5 * w.angP);

  window.KALK = {
    tura: "pierwsza tura, lipiec 2026",
    uczelnie: {
      pwr: {
        nazwa: "Politechnika Wrocławska", skrot: "PWr", miasto: "Wrocław", max: k => k.lekarski ? 785 : 535,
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
        nazwa: "Politechnika Warszawska", skrot: "PW", miasto: "Warszawa", max: () => 225,
        licz: (w, k) => {
          const M = matPol(w), J = angPol(w);
          return M * k.wm + mx(...Object.entries(k.wagi).map(([x, g]) => g * (x === "mat" ? M : wyb(w, x)))) + .25 * J;
        },
        opis: "Punkty = matematyka + najlepszy przedmiot do wyboru razy jego waga + 0,25 języka obcego. Przedmiotem do wyboru może być znowu matematyka. Wynik z podstawy liczy się za połowę.",
        wzor: "https://www.bip.pw.edu.pl/var/pw/storage/original/application/cb795d397e309dd949d450a52a690266.pdf",
        progi: "https://www.pw.edu.pl/aktualnosci/komunikat-miedzywydzialowej-komisji-rekrutacyjnej-z-17072026-r"
      },
      uw: {
        nazwa: "Uniwersytet Warszawski", skrot: "UW", miasto: "Warszawa", max: () => 100,
        licz: (w, k) => {
          const M = mx(w.matR, .6 * w.matP), J = mx(w.angR, .6 * w.angP);
          const PD = naj(w, k.pd);
          return (k.wm || .6) * M + (k.wp || .2) * PD + (k.wj || .12) * J + (k.wpol || .08) * w.pol;
        },
        opis: "Skala 100-punktowa: matematyka (największa waga, podstawa × 0,6) + najlepszy przedmiot dodatkowy rozszerzony + język obcy (podstawa × 0,6) + język polski.",
        wzor: "https://rekrutacja.uw.edu.pl/",
        progi: "https://irk.uw.edu.pl/"
      },
      uj: {
        nazwa: "Uniwersytet Jagielloński", skrot: "UJ", miasto: "Kraków", max: () => 100,
        licz: (w, k) => {
          if (k.lekarski) return w.bio ? .5 * w.bio + .5 * naj(w, k.pd) : 0;
          const M = matPol(w), PD = naj(w, k.pd);
          return (k.wm || .6) * M + (k.wp || .4) * PD;
        },
        opis: "Skala 100-punktowa: na kierunkach ścisłych liczy się suma ważona matematyki (podstawa za połowę) oraz najlepszego rozszerzonego przedmiotu dodatkowego. Na kierunku lekarskim CM UJ: 0,5 biologii + 0,5 drugiego przedmiotu (chemia, fizyka lub matematyka).",
        wzor: "https://rekrutacja.uj.edu.pl/",
        progi: "https://rekrutacja.uj.edu.pl/kierunki-studiow"
      },
      agh: {
        nazwa: "Akademia Górniczo-Hutnicza", skrot: "AGH", miasto: "Kraków", max: () => 1000,
        licz: (w, k) => {
          const P1 = naj(w, k.pd);
          const P2 = mx(angPol(w), ...k.pd2.map(x => wyb(w, x)));
          return 2 * w.matP + 6 * P1 + 2 * P2;
        },
        opis: "Wskaźnik rekrutacji AGH (maks. 1000 pkt) = 2 × matematyka podstawowa + 6 × najlepszy przedmiot główny rozszerzony + 2 × drugi przedmiot lub język obcy.",
        wzor: "https://rekrutacja.agh.edu.pl/zasady-rekrutacji/",
        progi: "https://rekrutacja.agh.edu.pl/progi-punktowe/"
      },
      uam: {
        nazwa: "Uniwersytet im. Adama Mickiewicza", skrot: "UAM", miasto: "Poznań", max: () => 100,
        licz: (w, k) => .5 * matPol(w) + .35 * naj(w, k.pd) + .15 * angPol(w),
        opis: "Skala 100-punktowa: 0,5 matematyki (podstawa za połowę) + 0,35 najlepszego rozszerzonego przedmiotu do wyboru + 0,15 języka obcego.",
        wzor: "https://rekrutacja.amu.edu.pl/",
        progi: "https://rekrutacja.amu.edu.pl/kierunki-studiow"
      },
      uwr: {
        nazwa: "Uniwersytet Wrocławski", skrot: "UWr", miasto: "Wrocław", max: () => 650,
        licz: (w, k) => 3 * matPol(w) + 3 * naj(w, k.pd) + .5 * angPol(w),
        opis: "Wzór Wydziału Matematyki i Informatyki UWr (maks. 650 pkt): 3 × matematyka + 3 × przedmiot dodatkowy rozszerzony (matematyka, fizyka lub informatyka) + 0,5 × język obcy.",
        wzor: "https://rekrutacja.uni.wroc.pl/",
        progi: "https://rekrutacja.uni.wroc.pl/kierunki/"
      },
      pg: {
        nazwa: "Politechnika Gdańska", skrot: "PG", miasto: "Gdańsk", max: () => 220,
        licz: (w, k) => mx(w.matR, .4 * w.matP) + naj(w, k.pd) + .1 * w.pol + .1 * mx(w.angR, .4 * w.angP),
        opis: "Wskaźnik PG (maks. 220 pkt) = matematyka (rozszerzona × 1 lub podstawowa × 0,4) + przedmiot dodatkowy rozszerzony + 0,1 języka polskiego + 0,1 języka obcego.",
        wzor: "https://pg.edu.pl/rekrutacja/rekrutacja-obywatele-polscy/studia-i-stopnia/jak-liczyc-punkty",
        progi: "https://pg.edu.pl/rekrutacja/rekrutacja-obywatele-polscy/studia-i-stopnia/limity-i-progi"
      },
      pp: {
        nazwa: "Politechnika Poznańska", skrot: "PP", miasto: "Poznań", max: () => 1000,
        licz: (w, k) => 5 * matPol(w) + 3 * naj(w, k.pd) + 1.5 * angPol(w) + .5 * w.pol,
        opis: "Skala rankingowa PP (maks. 1000 pkt): 5 × matematyka (podstawa za połowę) + 3 × przedmiot dodatkowy rozszerzony + 1,5 × język obcy + 0,5 × język polski.",
        wzor: "https://www.put.poznan.pl/rekrutacja",
        progi: "https://www.put.poznan.pl/progi-punktowe"
      },
      ps: {
        nazwa: "Politechnika Śląska", skrot: "PŚ", miasto: "Gliwice", max: () => 150,
        licz: (w, k) => .5 * w.matP + naj(w, k.pd),
        opis: "Wskaźnik PŚ (maks. 150 pkt) = 0,5 × matematyka podstawowa + 1,0 × najlepszy przedmiot dodatkowy na poziomie rozszerzonym (matematyka, fizyka, informatyka lub chemia).",
        wzor: "https://rekrutacja.polsl.pl/kryteria-rekrutacji/",
        progi: "https://rekrutacja.polsl.pl/progi-punktowe/"
      },
      pk: {
        nazwa: "Politechnika Krakowska", skrot: "PK", miasto: "Kraków", max: () => 300,
        licz: (w, k) => mx(w.matR, w.matP) + 2 * naj(w, k.pd),
        opis: "Wskaźnik PK (maks. 300 pkt) = M + 2 × R, gdzie M to wyższy wynik z matematyki (podstawowej lub rozszerzonej), a R to wynik z rozszerzonego przedmiotu kierunkowego.",
        wzor: "https://rekrutacja.pk.edu.pl/wskazniki-rekrutacyjne/",
        progi: "https://rekrutacja.pk.edu.pl/progi-punktowe/"
      },
      pl: {
        nazwa: "Politechnika Łódzka", skrot: "PŁ", miasto: "Łódź", max: () => 1000,
        licz: (w, k) => 4 * matPol(w) + 4 * naj(w, k.pd) + 2 * angPol(w),
        opis: "Wskaźnik PŁ (maks. 1000 pkt) = 4 × matematyka (podstawa za połowę) + 4 × najlepszy przedmiot dodatkowy rozszerzony + 2 × język obcy.",
        wzor: "https://rekrutacja.p.lodz.pl/pl/zasady-rekrutacji",
        progi: "https://rekrutacja.p.lodz.pl/"
      },
      ug: {
        nazwa: "Uniwersytet Gdański", skrot: "UG", miasto: "Gdańsk", max: () => 100,
        licz: (w, k) => .5 * matPol(w) + .35 * naj(w, k.pd) + .15 * angPol(w),
        opis: "Skala 100-punktowa UG: 0,5 matematyki (podstawa za połowę) + 0,35 najlepszego rozszerzonego przedmiotu kierunkowego + 0,15 języka obcego.",
        wzor: "https://ug.edu.pl/rekrutacja/studia",
        progi: "https://ug.edu.pl/rekrutacja/studia/zasady-rekrutacji"
      },
      ul: {
        nazwa: "Uniwersytet Łódzki", skrot: "UŁ", miasto: "Łódź", max: () => 100,
        licz: (w, k) => .55 * matPol(w) + .35 * naj(w, k.pd) + .1 * angPol(w),
        opis: "Skala 100-punktowa UŁ: 0,55 matematyki (podstawa za połowę) + 0,35 rozszerzonego przedmiotu dodatkowego + 0,1 języka obcego.",
        wzor: "https://www.uni.lodz.pl/strefa-kandydata",
        progi: "https://www.uni.lodz.pl/strefa-kandydata/oferta-studiow"
      },
      us: {
        nazwa: "Uniwersytet Śląski w Katowicach", skrot: "UŚ", miasto: "Katowice", max: () => 100,
        licz: (w, k) => .55 * matPol(w) + .35 * naj(w, k.pd) + .1 * angPol(w),
        opis: "Skala 100-punktowa UŚ: 0,55 matematyki (podstawa za połowę) + 0,35 rozszerzonego przedmiotu dodatkowego (fizyka, informatyka, chemia lub biologia) + 0,1 języka obcego.",
        wzor: "https://us.edu.pl/kandydat/",
        progi: "https://irk.us.edu.pl/"
      },
      umk: {
        nazwa: "Uniwersytet Mikołaja Kopernika", skrot: "UMK", miasto: "Toruń / Bydgoszcz", max: () => 100,
        licz: (w, k) => {
          if (k.lekarski) {
            let n = 0; const a = { bio: w.bio, mat: w.matR }, b = { chem: w.chem, fiz: w.fiz, mat: w.matR, bio: w.bio };
            for (const x in a) for (const y in b) if (x !== y && a[x] && b[y]) n = mx(n, .55 * a[x] + .45 * b[y]);
            return n;
          }
          return .55 * matPol(w) + .35 * naj(w, k.pd) + .1 * angPol(w);
        },
        opis: "Na kierunku lekarskim (Collegium Medicum w Bydgoszczy): 0,55 biologii lub matematyki + 0,45 innego rozszerzonego przedmiotu (chemia, fizyka, matematyka lub biologia). Na kierunkach ścisłych w Toruniu: 0,55 matematyki + 0,35 przedmiotu dodatkowego + 0,1 języka.",
        wzor: "https://bip.umk.pl/attachments/7603/download/rekrutacja%2520na%2520Wydziale%2520Lekarskim",
        progi: "https://irk.umk.pl/pl/news/RP2026s1n1/302/"
      },
      umcs: {
        nazwa: "UMCS w Lublinie", skrot: "UMCS", miasto: "Lublin", max: () => 100,
        licz: (w, k) => .5 * matPol(w) + .35 * naj(w, k.pd) + .15 * angPol(w),
        opis: "Skala 100-punktowa UMCS: 0,5 matematyki (podstawa za połowę) + 0,35 rozszerzonego przedmiotu dodatkowego + 0,15 języka obcego.",
        wzor: "https://www.umcs.pl/pl/kandydat.htm",
        progi: "https://rekrutacja.umcs.pl/"
      },
      sggw: {
        nazwa: "SGGW w Warszawie", skrot: "SGGW", miasto: "Warszawa", max: () => 100,
        licz: (w, k) => .55 * matPol(w) + .35 * naj(w, k.pd) + .1 * angPol(w),
        opis: "Skala 100-punktowa SGGW: 0,55 matematyki (podstawa za połowę) + 0,35 rozszerzonego przedmiotu kierunkowego + 0,1 języka obcego.",
        wzor: "https://www.sggw.edu.pl/rekrutacja/",
        progi: "https://www.sggw.edu.pl/rekrutacja/progi-punktowe/"
      },
      sgh: {
        nazwa: "Szkoła Główna Handlowa", skrot: "SGH", miasto: "Warszawa", max: () => 300,
        licz: (w, k) => matPol(w) + naj(w, k.pd) + angPol(w),
        opis: "Wskaźnik podstawowy SGH (maks. 300 pkt z trzech przedmiotów): matematyka + najlepszy przedmiot dodatkowy (fizyka, informatyka, chemia, biologia lub matematyka) + język obcy (podstawa za połowę).",
        wzor: "https://www.sgh.waw.pl/rekrutacja-na-studia-licencjackie",
        progi: "https://www.sgh.waw.pl/progi-punktowe"
      },
      uek: {
        nazwa: "Uniwersytet Ekonomiczny w Krakowie", skrot: "UEK", miasto: "Kraków", max: () => 200,
        licz: (w, k) => matPol(w) + .6 * naj(w, k.pd) + .4 * angPol(w),
        opis: "Wskaźnik UEK (maks. 200 pkt): matematyka (podstawa za połowę) + 0,6 najlepszego rozszerzonego przedmiotu dodatkowego + 0,4 języka obcego.",
        wzor: "https://rekrutacja.uek.krakow.pl/",
        progi: "https://rekrutacja.uek.krakow.pl/progi-punktowe/"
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

      // UW
      { u: "uw", n: "Informatyka (MIMUW)", prog: 88.5, wm: .6, wp: .2, wj: .12, wpol: .08, pd: ["inf", "fiz", "mat"] },
      { u: "uw", n: "Inżynieria obliczeniowa", prog: 82.4, wm: .55, wp: .25, wj: .12, wpol: .08, pd: ["fiz", "inf", "mat"] },
      { u: "uw", n: "Ekonomia i finanse", prog: 79.8, wm: .5, wp: .25, wj: .15, wpol: .1, pd: ["mat", "inf", "fiz"] },
      { u: "uw", n: "Matematyka", prog: 74.2, wm: .6, wp: .2, wj: .12, wpol: .08, pd: ["fiz", "inf", "mat"] },
      { u: "uw", n: "Fizyka", prog: 58.6, wm: .35, wp: .45, wj: .12, wpol: .08, pd: ["fiz", "mat"] },

      // UJ
      { u: "uj", n: "Informatyka analityczna", prog: 86.4, wm: .6, wp: .4, pd: ["inf", "fiz", "mat"] },
      { u: "uj", n: "Lekarski (CM UJ)", prog: 84.6, pd: ["chem", "fiz", "mat"], lekarski: true },
      { u: "uj", n: "Informatyka", prog: 83.2, wm: .6, wp: .4, pd: ["inf", "fiz", "mat"] },
      { u: "uj", n: "Matematyka", prog: 67.5, wm: .65, wp: .35, pd: ["fiz", "inf", "mat"] },
      { u: "uj", n: "Fizyka", prog: 52.0, wm: .4, wp: .6, pd: ["fiz", "mat"] },

      // AGH
      { u: "agh", n: "Informatyka (WI)", prog: 932, pd: ["mat", "inf", "fiz"], pd2: ["inf", "fiz", "mat"] },
      { u: "agh", n: "Informatyka i systemy inteligentne", prog: 914, pd: ["mat", "inf", "fiz"], pd2: ["inf", "fiz", "mat"] },
      { u: "agh", n: "Cyberbezpieczeństwo", prog: 892, pd: ["mat", "inf", "fiz"], pd2: ["inf", "fiz"] },
      { u: "agh", n: "Automatyka i robotyka", prog: 878, pd: ["mat", "fiz", "inf"], pd2: ["fiz", "inf", "mat"] },
      { u: "agh", n: "Elektronika i telekomunikacja", prog: 784, pd: ["mat", "fiz", "inf"], pd2: ["fiz", "inf"] },
      { u: "agh", n: "Fizyka techniczna", prog: 668, pd: ["fiz", "mat"], pd2: ["mat", "fiz", "inf"] },

      // UAM
      { u: "uam", n: "Informatyka", prog: 79.5, pd: ["inf", "fiz", "mat"] },
      { u: "uam", n: "Analiza i przetwarzanie danych", prog: 72.4, pd: ["mat", "inf", "fiz"] },
      { u: "uam", n: "Matematyka", prog: 54.8, pd: ["mat", "fiz", "inf"] },
      { u: "uam", n: "Fizyka", prog: 46.2, pd: ["fiz", "mat"] },

      // UWr
      { u: "uwr", n: "ISIM (Indywidualne Studia Inf.-Mat.)", prog: 524, pd: ["inf", "mat", "fiz"] },
      { u: "uwr", n: "Informatyka", prog: 468.5, pd: ["inf", "mat", "fiz"] },
      { u: "uwr", n: "Matematyka", prog: 342, pd: ["mat", "fiz", "inf"] },
      { u: "uwr", n: "Fizyka", prog: 265, pd: ["fiz", "mat"] },

      // PG
      { u: "pg", n: "Inżynieria danych", prog: 164.2, pd: ["inf", "fiz", "mat"] },
      { u: "pg", n: "Informatyka (WETI)", prog: 158.6, pd: ["inf", "fiz", "mat"] },
      { u: "pg", n: "Automatyka, cybernetyka i robotyka", prog: 148.4, pd: ["fiz", "inf", "mat"] },
      { u: "pg", n: "Fizyka techniczna", prog: 102.5, pd: ["fiz", "mat"] },
      { u: "pg", n: "Budownictwo", prog: 74.0, pd: ["fiz", "mat"] },

      // PP
      { u: "pp", n: "Sztuczna inteligencja", prog: 846, pd: ["inf", "fiz", "mat"] },
      { u: "pp", n: "Informatyka", prog: 812, pd: ["inf", "fiz", "mat"] },
      { u: "pp", n: "Automatyka i robotyka", prog: 738, pd: ["fiz", "inf", "mat"] },
      { u: "pp", n: "Lotnictwo i kosmonautyka", prog: 694, pd: ["fiz", "mat"] },
      { u: "pp", n: "Budownictwo", prog: 545, pd: ["fiz", "mat"] },

      // PŚ
      { u: "ps", n: "Informatyka", prog: 115, pd: ["mat", "inf", "fiz"] },
      { u: "ps", n: "Automatyka i robotyka", prog: 100, pd: ["mat", "fiz", "inf"] },
      { u: "ps", n: "Mechatronika", prog: 90, pd: ["mat", "fiz"] },
      { u: "ps", n: "Budownictwo", prog: 72, pd: ["mat", "fiz"] },
      { u: "ps", n: "Energetyka", prog: 64, pd: ["mat", "fiz", "chem"] },

      // PK
      { u: "pk", n: "Informatyka", prog: 248, pd: ["mat", "inf", "fiz"] },
      { u: "pk", n: "Informatyka stosowana", prog: 232, pd: ["mat", "inf", "fiz"] },
      { u: "pk", n: "Automatyka i robotyka", prog: 186, pd: ["mat", "fiz", "inf"] },
      { u: "pk", n: "Budownictwo", prog: 164, pd: ["mat", "fiz"] },
      { u: "pk", n: "Mechanika i budowa maszyn", prog: 142, pd: ["mat", "fiz"] },

      // PŁ
      { u: "pl", n: "Informatyka stosowana", prog: 764, pd: ["inf", "fiz", "mat"] },
      { u: "pl", n: "Automatyka i sterowanie robotów", prog: 692, pd: ["fiz", "inf", "mat"] },
      { u: "pl", n: "Mechatronika", prog: 628, pd: ["fiz", "mat"] },
      { u: "pl", n: "Fizyka techniczna", prog: 510, pd: ["fiz", "mat"] },
      { u: "pl", n: "Budownictwo", prog: 486, pd: ["fiz", "mat"] },

      // UG
      { u: "ug", n: "Informatyka (profil praktyczny)", prog: 77.4, pd: ["inf", "fiz", "mat"] },
      { u: "ug", n: "Bioinformatyka", prog: 64.5, pd: ["bio", "chem", "inf", "fiz", "mat"] },
      { u: "ug", n: "Matematyka", prog: 56.2, pd: ["mat", "fiz", "inf"] },
      { u: "ug", n: "Fizyka medyczna", prog: 53.8, pd: ["fiz", "bio", "chem", "mat"] },

      // UŁ
      { u: "ul", n: "Informatyka", prog: 73.5, pd: ["inf", "fiz", "mat"] },
      { u: "ul", n: "Analiza danych", prog: 68.0, pd: ["mat", "inf", "fiz"] },
      { u: "ul", n: "Matematyka", prog: 49.5, pd: ["mat", "fiz", "inf"] },
      { u: "ul", n: "Fizyka", prog: 42.0, pd: ["fiz", "mat"] },

      // UŚ
      { u: "us", n: "Informatyka", prog: 71.5, pd: ["inf", "fiz", "mat"] },
      { u: "us", n: "Inżynieria biomedyczna", prog: 61.2, pd: ["fiz", "bio", "chem", "mat"] },
      { u: "us", n: "Fizyka medyczna", prog: 51.0, pd: ["fiz", "mat", "bio"] },
      { u: "us", n: "Matematyka", prog: 48.4, pd: ["mat", "fiz", "inf"] },

      // UMK
      { u: "umk", n: "Lekarski (CM w Bydgoszczy)", prog: 82.6, lekarski: true },
      { u: "umk", n: "Informatyka", prog: 71.2, pd: ["inf", "fiz", "mat"] },
      { u: "umk", n: "Matematyka", prog: 51.8, pd: ["mat", "fiz", "inf"] },
      { u: "umk", n: "Fizyka techniczna", prog: 46.5, pd: ["fiz", "mat"] },

      // UMCS
      { u: "umcs", n: "Informatyka", prog: 70.8, pd: ["inf", "fiz", "mat"] },
      { u: "umcs", n: "Inżynieria nowoczesnych materiałów", prog: 54.0, pd: ["fiz", "chem", "mat"] },
      { u: "umcs", n: "Matematyka", prog: 48.5, pd: ["mat", "fiz", "inf"] },
      { u: "umcs", n: "Fizyka", prog: 41.0, pd: ["fiz", "mat"] },

      // SGGW
      { u: "sggw", n: "Informatyka", prog: 76.2, pd: ["inf", "fiz", "mat"] },
      { u: "sggw", n: "Informatyka i ekonometria", prog: 74.6, pd: ["mat", "inf", "fiz"] },
      { u: "sggw", n: "Inżynieria danych", prog: 71.5, pd: ["mat", "inf", "fiz"] },
      { u: "sggw", n: "Budownictwo", prog: 58.0, pd: ["fiz", "mat"] },

      // SGH
      { u: "sgh", n: "Analiza danych – Big Data", prog: 262, pd: ["mat", "inf", "fiz"] },
      { u: "sgh", n: "Metody ilościowe i systemy informacyjne", prog: 254, pd: ["mat", "inf", "fiz"] },
      { u: "sgh", n: "Finanse i rachunkowość", prog: 248, pd: ["mat", "inf", "fiz"] },
      { u: "sgh", n: "Ekonomia", prog: 232, pd: ["mat", "inf", "fiz"] },

      // UEK
      { u: "uek", n: "Informatyka stosowana", prog: 154, pd: ["inf", "mat", "fiz"] },
      { u: "uek", n: "Analityka gospodarcza", prog: 146, pd: ["mat", "inf", "fiz"] },
      { u: "uek", n: "Finanse i rachunkowość", prog: 138, pd: ["mat", "inf", "fiz"] },
      { u: "uek", n: "Ekonomia", prog: 124, pd: ["mat", "inf", "fiz"] }
    ]
  };
})();
