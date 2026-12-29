/* =====================================================================
   TU ZMIENIASZ TREŚĆ: korepetytorów, terminy, pakiety i zadania dnia.
   Po zapisaniu pliku wystarczy odświeżyć stronę.
   ===================================================================== */
window.DANE = {
  kontakt: "kontakt@twojadomena.pl",          // DO UZUPEŁNIENIA

  // Puste pole ("") po prostu nie pokaże się na stronie.
  korepetytorzy: [
    {
      id: "matematyka", przedmiot: "Matematyka", kolor: "var(--niebieski)",
      imie: "Ireneusz Butryn",
      rola: "Matematyka, liceum",
      wynik: "90%", wynikOpis: "z matury rozszerzonej z matematyki",
      opis: "Student energetyki na Wydziale MEiL Politechniki Warszawskiej.",
      fakty: [
        "Laureat Konkursu Kuratoryjnego i Kangura Matematycznego",
        "100% z matury podstawowej i z egzaminu ósmoklasisty",
        "Absolwent klasy mat-fiz w XIV LO"
      ],
      cena: "",                                // np. "100 zł za 60 min"
      zdjecie: "img/ireneusz.webp",
      pdf: "",                                 // np. "img/matematyka.pdf"
      cal: "",                                 // link do lekcji z Cal.com, np. "https://cal.com/nazwa/lekcja"
      // PRZYKŁADOWE godziny (używane tylko, gdy pole cal jest puste); dni tygodnia: 1 = poniedziałek ... 7 = niedziela
      godziny: { 1: ["16:00","17:15","18:30"], 3: ["16:00","17:15"], 5: ["15:00","16:15","17:30"] }
    },
    {
      id: "fizyka", przedmiot: "Fizyka", kolor: "var(--lila)",
      imie: "Hubert Sidorowicz",
      rola: "Fizyka, od podstawówki do początku studiów",
      wynik: "92%", wynikOpis: "z matury rozszerzonej z fizyki",
      opis: "Kończę studia na Wydziale Informatyki i Telekomunikacji Politechniki Wrocławskiej.",
      fakty: [
        "Fizyki uczę od 2 lat, a programowania w C++ i algorytmów od 3 lat",
        "Matura rozszerzona i pomoc na bieżąco",
        "Google Meet i wspólna tablica, po polsku lub po angielsku"
      ],
      cena: "",
      cal: "https://cal.com/hubert-sidorowicz-gfqjwa/korepetycje-z-fizyki",                                 // link do lekcji z Cal.com, np. "https://cal.com/nazwa/lekcja"
      zdjecie: "img/hubert.webp",
      pdf: "",                                 // np. "img/hubert.pdf"
      godziny: { 2: ["16:00","17:15","18:30"], 4: ["17:15","18:30"], 6: ["10:00","11:15","12:30"] }
    }
  ],

  // Dni bez lekcji (RRRR-MM-DD)
  dniWolne: ["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01","2027-01-06",
             "2027-03-27","2027-03-28","2027-03-29","2027-05-01","2027-05-03","2027-05-27"],
  minutLekcji: 60,
  wyprzedzenieGodzin: 24,      // najpóźniej tyle godzin przed lekcją można ją zarezerwować
  ileTygodni: 10,              // na ile tygodni do przodu widać kalendarz

  // Darmowe arkusze pokazowe i próbne. Pliki leżą w folderze pdf, podglądy stron w folderze img.
  probne: [
    { id: "mat-pokazowy", przedmiot: "matematyka", nazwa: "Matematyka rozszerzona — Arkusz pokazowy", kolor: "var(--niebieski)",
      etykieta: "Arkusz pokazowy · 16 stron · 50 pkt",
      opis: "12 zadań otwartych, 50 punktów, 180 minut (Formuła 2023). Pełne rozwiązania i zasady oceniania (10 stron) w osobnym pliku.",
      strony: ["img/probny-matematyka-1.webp", "img/probny-matematyka-2.webp", "img/probny-matematyka-3.webp"],
      pliki: [{ napis: "Pobierz arkusz", podglad: "Podgląd PDF", plik: "pdf/matematyka-arkusz-pokazowy.pdf" },
              { napis: "Zasady oceniania", podglad: "Podgląd rozwiązań", plik: "pdf/matematyka-arkusz-pokazowy-zasady-oceniania.pdf" }] },
    { id: "fiz-pokazowy", przedmiot: "fizyka", nazwa: "Fizyka rozszerzona — Arkusz pokazowy", kolor: "var(--lila)",
      etykieta: "Arkusz pokazowy · 20 stron · 60 pkt",
      opis: "11 zadań, 60 punktów, 180 minut (Formuła 2023). Pełne rozwiązania i zasady oceniania (12 stron) w osobnym pliku.",
      strony: ["img/probny-fizyka-1.webp", "img/probny-fizyka-2.webp", "img/probny-fizyka-3.webp"],
      pliki: [{ napis: "Pobierz arkusz", podglad: "Podgląd PDF", plik: "pdf/fizyka-arkusz-pokazowy.pdf" },
              { napis: "Zasady oceniania", podglad: "Podgląd rozwiązań", plik: "pdf/fizyka-arkusz-pokazowy-zasady-oceniania.pdf" }] },
    { id: "mat-probny", przedmiot: "matematyka", nazwa: "Matematyka rozszerzona — Arkusz 1 (próbny)", kolor: "var(--niebieski)",
      etykieta: "Arkusz 1 · 16 stron · 50 pkt",
      opis: "12 zadań otwartych, 50 punktów, 180 minut (Formuła 2023). Gotowy do druku arkusz próbny wraz z zasadami oceniania (10 stron).",
      strony: ["img/probny-matematyka-1.webp", "img/probny-matematyka-2.webp", "img/probny-matematyka-3.webp"],
      pliki: [{ napis: "Pobierz arkusz", podglad: "Podgląd PDF", plik: "pdf/matematyka-arkusz-probny.pdf" },
              { napis: "Zasady oceniania", podglad: "Podgląd rozwiązań", plik: "pdf/matematyka-arkusz-probny-zasady-oceniania.pdf" }] },
    { id: "fiz-probny", przedmiot: "fizyka", nazwa: "Fizyka rozszerzona — Arkusz 1 (próbny)", kolor: "var(--lila)",
      etykieta: "Arkusz 1 · 20 stron · 60 pkt",
      opis: "11 zadań, 60 punktów, 180 minut (Formuła 2023). Gotowy do druku arkusz próbny wraz z zasadami oceniania (12 stron).",
      strony: ["img/probny-fizyka-1.webp", "img/probny-fizyka-2.webp", "img/probny-fizyka-3.webp"],
      pliki: [{ napis: "Pobierz arkusz", podglad: "Podgląd PDF", plik: "pdf/fizyka-arkusz-probny.pdf" },
              { napis: "Zasady oceniania", podglad: "Podgląd rozwiązań", plik: "pdf/fizyka-arkusz-probny-zasady-oceniania.pdf" }] }
  ],

  // Nazwy i zawartość są PRZYKŁADOWE. Ceny wpisuj z kropką: 29.99
  pakiety: [
    { id: "mat", nazwa: "Matematyka rozszerzona", kolor: "var(--niebieski)", cena: 29.99,
      opis: "5 autorskich arkuszy po 50 punktów, z pełnymi rozwiązaniami i zasadami oceniania.",
      zadanie: "Wyznacz wszystkie wartości parametru m, dla których równanie x² − 2mx + m + 2 = 0 ma dwa różne dodatnie pierwiastki rzeczywiste.", pkt: "0–4" },
    { id: "fiz", nazwa: "Fizyka rozszerzona", kolor: "var(--lila)", cena: 29.99,
      opis: "5 autorskich arkuszy po 60 punktów, z pełnymi rozwiązaniami i zasadami oceniania.",
      zadanie: "Klocek o masie 2 kg zsuwa się bez prędkości początkowej z równi o kącie nachylenia 30°. Współczynnik tarcia wynosi 0,2. Oblicz wartość przyspieszenia klocka.", pkt: "0–3" },
    { id: "komplet", nazwa: "Komplet: matematyka i fizyka", kolor: "var(--pomarancz)", cena: 49.99,
      opis: "Wszystkie 10 arkuszy w jednym pakiecie, taniej niż osobno.",
      zadanie: "Metalowy pręt o długości 0,5 m przesuwa się z prędkością 4 m/s prostopadle do linii pola o indukcji 0,3 T. Oblicz siłę elektromotoryczną indukowaną w pręcie.", pkt: "0–1" }
  ],

  zadaniaDnia: [
    { p: "Matematyka", t: "Wyznacz wszystkie wartości parametru m, dla których równanie x² − 2mx + m + 2 = 0 ma dwa różne dodatnie pierwiastki rzeczywiste.",
      o: "Δ = 4(m² − m − 2) > 0, więc m < −1 lub m > 2. Suma pierwiastków 2m > 0 i iloczyn m + 2 > 0, więc m > 0. Razem: m > 2." },
    { p: "Fizyka", t: "Piłkę rzucono poziomo z prędkością 10 m/s z wysokości 20 m. Pomiń opór powietrza i przyjmij g = 10 m/s². W jakiej odległości od miejsca wyrzutu, mierzonej w poziomie, upadnie?",
      o: "Czas spadania: t = √(2h/g) = √(40/10) = 2 s. Zasięg: x = v · t = 10 · 2 = 20 m." },
    { p: "Matematyka", t: "Oblicz granicę ciągu √(n² + 6n) − n przy n dążącym do nieskończoności.",
      o: "Mnożymy przez sprzężenie: 6n / (√(n² + 6n) + n) = 6 / (√(1 + 6/n) + 1). Granica jest równa 6/2 = 3." },
    { p: "Fizyka", t: "Oporniki 6 Ω i 3 Ω połączono równolegle i podłączono do idealnego źródła napięcia 12 V. Oblicz łączną moc wydzielaną na opornikach.",
      o: "Opór zastępczy: R = (6 · 3)/(6 + 3) = 2 Ω. Moc: P = U²/R = 144/2 = 72 W." },
    { p: "Matematyka", t: "Rzucamy trzy razy symetryczną sześcienną kostką. Oblicz prawdopodobieństwo, że suma wyrzuconych oczek będzie równa 5.",
      o: "Pasują układy złożone z 1, 1, 3 (3 kolejności) oraz 1, 2, 2 (3 kolejności), czyli 6 wyników z 216. P = 6/216 = 1/36." },
    { p: "Fizyka", t: "Satelita krąży na wysokości równej promieniowi Ziemi. Ile razy natężenie pola grawitacyjnego jest tam mniejsze niż na powierzchni Ziemi?",
      o: "Odległość od środka Ziemi rośnie z R do 2R, a natężenie maleje z kwadratem odległości: (2R)²/R² = 4. Jest 4 razy mniejsze." }
  ]
};
