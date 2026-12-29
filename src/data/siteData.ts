export type SubjectId = 'matematyka' | 'fizyka';
export type UniversityId = 'pwr' | 'pw' | 'umk';

export interface Tutor {
  id: SubjectId;
  name: string;
  subjectLabel: string;
  role: string;
  bio: string;
  experience: string;
  rate: number;
  accentBg: string;
  accentInk: string;
  /** Weekly schedule: 0 = Sunday, 1 = Monday ... 6 = Saturday */
  weeklyHours: Record<number, string[]>;
  blockedDates: string[];
}

export interface SheetPackage {
  id: string;
  title: string;
  subject: SubjectId | 'oba';
  subjectLabel: string;
  sheetsCount: string;
  price: number;
  oldPrice?: number;
  description: string;
  includes: string[];
  featured?: boolean;
}

export interface SampleTask {
  number: string;
  points: number;
  topic: string;
  prompt: string;
  rubric: string[];
  solution: string[];
  answer: string;
}

export interface SampleSheet {
  id: SubjectId;
  title: string;
  subtitle: string;
  code: string;
  duration: string;
  maxPoints: number;
  summary: string;
  tasks: SampleTask[];
}

export interface DailyProblem {
  id: string;
  subject: SubjectId;
  subjectLabel: string;
  topic: string;
  points: number;
  prompt: string;
  solution: string;
  answer: string;
}

export interface MedicinePath {
  university: string;
  details: string;
  sourceUrl: string;
}

export interface SubjectPageData {
  id: SubjectId;
  title: string;
  lead: string;
  bandColor: string;
  stats: Array<{ value: string; label: string }>;
  medicineIntro: string;
  medicinePaths: MedicinePath[];
  topics: string[];
  ckeSourceLabel: string;
  ckeSourceUrl: string;
}

export interface OtherScores {
  matP: number | null;
  pol: number | null;
  angP: number | null;
  angR: number | null;
  inf: number | null;
  chem: number | null;
  bio: number | null;
}

export interface AllScores extends OtherScores {
  matR: number; // 0..100 (%)
  fizR: number; // 0..100 (%)
}

export interface UniversityInfo {
  id: UniversityId;
  shortName: string;
  fullName: string;
  formulaDescription: string;
  rulesUrl: string;
  thresholdsUrl: string;
}

export interface MajorProgram {
  id: string;
  university: UniversityId;
  name: string;
  faculty: string;
  threshold: number;
  maxScore: number;
  unitLabel: string;
  computeScore: (scores: AllScores) => number;
  /** How many recruitment points 1 raw Matematyka R point (+2%) adds at current state, approximately */
  usesMathR: boolean;
  usesPhysicsR: boolean;
}

export interface BookingRecord {
  id: string;
  subject: SubjectId;
  tutorName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  studentName: string;
  email: string;
  topic: string;
  createdAt: string;
}

export const CONTACT_EMAIL = 'kontakt@punktpopunkcie.pl';

export const TUTORS: Record<SubjectId, Tutor> = {
  matematyka: {
    id: 'matematyka',
    name: 'Michał Kowalski',
    subjectLabel: 'Matematyka rozszerzona',
    role: 'Absolwent matematyki na PWr, od 7 lat przygotowuje wyłącznie do rozszerzenia',
    bio: 'Pokazuję, za co egzaminator przyznaje kolejne punkty w zadaniach otwartych. Zamiast uczyć schematów na pamięć, rozkładamy zadania z parametrem, dowody i optymalizację na przejrzyste kroki.',
    experience: 'Ponad 140 maturzystów na politechnikach i kierunkach medycznych · zajęcia 60 min online (tablica interaktywna + notatki PDF po każdej lekcji)',
    rate: 150,
    accentBg: 'var(--niebieski)',
    accentInk: 'var(--niebieski-deep)',
    weeklyHours: {
      1: ['16:00', '17:30', '19:00'],
      2: ['15:30', '17:00', '18:30'],
      3: ['16:30', '18:00'],
      4: ['16:00', '17:30', '19:00'],
      5: ['15:00', '16:30'],
    },
    blockedDates: [],
  },
  fizyka: {
    id: 'fizyka',
    name: 'Tomasz Zieliński',
    subjectLabel: 'Fizyka rozszerzona',
    role: 'Fizyk techniczny po PW, autor autorskich arkuszy i zadań doświadczalnych',
    bio: 'Zaczynamy od zrozumienia samego zjawiska — sił, energii i symetrii — zanim sięgniemy po wzory z karty. Dzięki temu zadania łączące kilka działów nie zaskakują na sali egzaminacyjnej.',
    experience: 'Specjalizacja w bryle sztywnej, indukcji i zadaniach z analizą wykresów · zajęcia 60 min online z kompletem arkuszy do samodzielnej pracy',
    rate: 150,
    accentBg: 'var(--lila)',
    accentInk: 'var(--lila-deep)',
    weeklyHours: {
      1: ['17:00', '18:30'],
      2: ['16:00', '17:30', '19:00'],
      3: ['15:30', '17:00', '18:30'],
      4: ['16:30', '18:00'],
      6: ['10:00', '11:30', '13:00'],
    },
    blockedDates: [],
  },
};

export const PACKAGES: SheetPackage[] = [
  {
    id: 'matematyka-5',
    title: 'Matematyka rozszerzona — Pakiet 5 arkuszy',
    subject: 'matematyka',
    subjectLabel: 'Matematyka',
    sheetsCount: '5 arkuszy · 250 pkt łącznie',
    price: 79,
    description:
      'Pięć pełnych arkuszy w formule CKE 2025+. Każdy zawiera zadania otwarte z parametrem, dowody, stereometrię i optymalizację.',
    includes: [
      '5 plików PDF gotowych do wydruku A4',
      'Pełne rozwiązania krok po kroku',
      'Szczegółowe zasady oceniania (0–2–3–4–5 pkt)',
      'Karta samooceny i rozkład trudności zadań',
    ],
    featured: true,
  },
  {
    id: 'fizyka-5',
    title: 'Fizyka rozszerzona — Pakiet 5 arkuszy',
    subject: 'fizyka',
    subjectLabel: 'Fizyka',
    sheetsCount: '5 arkuszy · 300 pkt łącznie',
    price: 79,
    description:
      'Pięć autorskich arkuszy z naciskiem na zadania wieloetapowe, bryłę sztywną, ruch po okręgu, analizę wykresów i niepewności pomiarowe.',
    includes: [
      '5 arkuszy PDF zgodnych z wymaganiami CKE',
      'Wzorcowe rozwiązania z komentarzem fizycznym',
      'Przejrzyste schematy punktowania każdego podpunktu',
      'Wskazówki do najczęstszych pułapek jednostkowych',
    ],
    featured: true,
  },
  {
    id: 'duet-10',
    title: 'Zestaw Matematyka + Fizyka — 10 arkuszy',
    subject: 'oba',
    subjectLabel: 'Matematyka i Fizyka',
    sheetsCount: '10 arkuszy · komplet rozszerzeń',
    price: 129,
    oldPrice: 158,
    description:
      'Pełny komplet naszych autorskich arkuszy z obu przedmiotów dla kandydatów na politechniki, informatykę i kierunki lekarskie.',
    includes: [
      'Wszystkie 5 arkuszy z matematyki rozszerzonej',
      'Wszystkie 5 arkuszy z fizyki rozszerzonej',
      'Komplet rozwiązań i zasad oceniania CKE',
      'Harmonogram powtórek na 10 tygodni przed maturą',
    ],
    featured: true,
  },
  {
    id: 'matematyka-parametr-dowody',
    title: 'Zadania za 5 i 6 punktów: parametr, dowody, optymalizacja',
    subject: 'matematyka',
    subjectLabel: 'Matematyka',
    sheetsCount: '36 zadań otwartych · zbiór PDF',
    price: 49,
    description:
      'Zbiór zadań, które najczęściej decydują o wyniku powyżej 70%. Każde zadanie z rozpisaną strategią i najkrótszym bezpiecznym zapisem.',
    includes: [
      '12 zadań z parametrem (równania i nierówności)',
      '12 dowodów algebraicznych i geometrycznych',
      '12 zadań optymalizacyjnych z pochodną',
      'Komentarz: gdzie uczniowie najczęściej tracą 1 punkt',
    ],
  },
];

export const SAMPLE_SHEETS: SampleSheet[] = [
  {
    id: 'matematyka',
    title: 'Arkusz pokazowy: Matematyka rozszerzona',
    subtitle: 'Wersja pokazowa (3 wybrane zadania otwarte + schemat oceniania i pełne rozwiązania)',
    code: 'PPP-MAT-2026-DEMO',
    duration: '180 minut (pełny arkusz)',
    maxPoints: 50,
    summary:
      'Sprawdź poziom trudności, przejrzystość składu do druku oraz to, jak rozpisujemy rozwiązania i progi punktowe egzaminatora.',
    tasks: [
      {
        number: 'Zadanie 4',
        points: 4,
        topic: 'Równanie kwadratowe z parametrem',
        prompt:
          'Wyznacz wszystkie wartości parametru m, dla których równanie x² − (m + 2)x + m² − 1 = 0 ma dwa różne rozwiązania rzeczywiste x₁, x₂ spełniające warunek x₁² + x₂² < 10.',
        rubric: [
          '1 pkt — zapisanie warunku Δ > 0 i poprawne wyznaczenie nierówności −3m² + 4m + 8 > 0.',
          '1 pkt — zapisanie x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂ przy użyciu wzorów Viète’a.',
          '1 pkt — doprowadzenie drugiego warunku do postaci m² − 4m + 4 > 0 lub równoważnej i wyznaczenie jego rozwiązań.',
          '1 pkt — wyznaczenie części wspólnej obu przedziałów i podanie poprawnej odpowiedzi.',
        ],
        solution: [
          'Warunek istnienia dwóch różnych pierwiastków rzeczywistych: Δ > 0.',
          'Δ = (m + 2)² − 4(m² − 1) = m² + 4m + 4 − 4m² + 4 = −3m² + 4m + 8 > 0.',
          'Pierwiastki równania −3m² + 4m + 8 = 0: Δ_m = 16 + 96 = 112, √Δ_m = 4√7, stąd m ∈ ((2 − 2√7)/3, (2 + 2√7)/3).',
          'Ze wzorów Viète’a: x₁ + x₂ = m + 2 oraz x₁x₂ = m² − 1.',
          'x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂ = (m + 2)² − 2(m² − 1) = −m² + 4m + 6 < 10 ⇔ m² − 4m + 4 > 0 ⇔ (m − 2)² > 0 ⇔ m ≠ 2.',
          'Ponieważ (2 + 2√7)/3 ≈ 2,43 > 2, punkt m = 2 należy do pierwszego przedziału i należy go wykluczyć.',
        ],
        answer: 'm ∈ ((2 − 2√7)/3 ; 2) ∪ (2 ; (2 + 2√7)/3)',
      },
      {
        number: 'Zadanie 7',
        points: 3,
        topic: 'Dowód geometryczny (planimetria)',
        prompt:
          'W trójkącie ostrokątnym ABC poprowadzono wysokości AD i BE przecinające się w punkcie H. Wykaż, że |AH| · |HD| = |BH| · |HE|.',
        rubric: [
          '1 pkt — zauważenie pary trójkątów prostokątnych AHE i BHD.',
          '1 pkt — uzasadnienie podobieństwa trójkątów AHE i BHD (cecha kkk: kąty proste i kąty wierzchołkowe przy H).',
          '1 pkt — zapisanie odpowiedniej proporcji boków i przekształcenie jej do tezy.',
        ],
        solution: [
          'Rozważmy trójkąty prostokątne AHE (∡AEH = 90°) oraz BHD (∡BDH = 90°).',
          'Kąty ∡AHE i ∡BHD są kątami wierzchołkowymi, więc |∡AHE| = |∡BHD|.',
          'Z cechy kkk trójkąty AHE i BHD są podobne (△AHE ~ △BHD).',
          'Z podobieństwa wynika proporcja boków odpowiadających: |AH| / |BH| = |HE| / |HD|.',
          'Mnożąc obie strony przez |BH| · |HD|, otrzymujemy |AH| · |HD| = |BH| · |HE|, co kończy dowód.',
        ],
        answer: 'Dowód zakończony na podstawie podobieństwa △AHE ~ △BHD (cecha kkk).',
      },
      {
        number: 'Zadanie 11',
        points: 5,
        topic: 'Optymalizacja z rachunkiem różniczkowym',
        prompt:
          'Z prostokątnego arkusza blachy o wymiarach 18 cm × 18 cm wycięto w czterech narożnikach jednakowe kwadraty o boku x i zagięto brzegi, tworząc otwarte prostopadłościenne pudełko. Wyznacz x, dla którego objętość pudełka jest największa, oraz oblicz tę objętość.',
        rubric: [
          '1 pkt — zapisanie wzoru funkcji objętości V(x) = x(18 − 2x)².',
          '1 pkt — określenie dziedziny fizycznej x ∈ (0 ; 9).',
          '1 pkt — obliczenie pochodnej V′(x) = 12x² − 144x + 324 i wyznaczenie miejsc zerowych.',
          '1 pkt — uzasadnienie, że w x = 3 funkcja osiąga maksimum globalne w dziedzinie (analiza znaku V′).',
          '1 pkt — obliczenie największej objętości V(3) = 432 cm³.',
        ],
        solution: [
          'Podstawa pudełka jest kwadratem o boku 18 − 2x, a wysokość wynosi x. Dziedzina: 18 − 2x > 0 oraz x > 0, czyli x ∈ (0 ; 9).',
          'Objętość: V(x) = x(18 − 2x)² = 4x³ − 72x² + 324x.',
          'Pochodna: V′(x) = 12x² − 144x + 324 = 12(x² − 12x + 27) = 12(x − 3)(x − 9).',
          'W przedziale (0 ; 9) pochodna V′(x) > 0 dla x ∈ (0 ; 3) oraz V′(x) < 0 dla x ∈ (3 ; 9), więc w x = 3 funkcja V osiąga jedyne maksimum (globalne).',
          'V(3) = 3 · (18 − 6)² = 3 · 144 = 432 cm³.',
        ],
        answer: 'x = 3 cm, maksymalna objętość V_max = 432 cm³.',
      },
    ],
  },
  {
    id: 'fizyka',
    title: 'Arkusz pokazowy: Fizyka rozszerzona',
    subtitle: 'Wersja pokazowa (3 reprezentatywne zadania + schemat oceniania CKE i komentarz)',
    code: 'PPP-FIZ-2026-DEMO',
    duration: '180 minut (pełny arkusz)',
    maxPoints: 60,
    summary:
      'Zobacz, jak łączymy rysunek sił, rozumowanie fizyczne i zapis wzorów, aby zdobywać maksimum punktów bez zgadywania.',
    tasks: [
      {
        number: 'Zadanie 2',
        points: 4,
        topic: 'Bryła sztywna — toczenie bez poślizgu',
        prompt:
          'Jednorodny walec o masie m = 2 kg i promieniu R stacza się bez poślizgu z równi pochyłej o kącie nachylenia α = 30° z wysokości h = 1,5 m (bez prędkości początkowej). Oblicz prędkość środka masy walca u podstawy równi oraz wartość siły tarcia statycznego działającej podczas staczania. Przyjmij g = 9,81 m/s² oraz I = ½ mR².',
        rubric: [
          '1 pkt — zapisanie zasady zachowania energii mechanicznej: mgh = ½ mv² + ½ Iω².',
          '1 pkt — wykorzystanie warunku toczenia bez poślizgu ω = v/R oraz momentu bezwładności I = ½ mR² i wyznaczenie v.',
          '1 pkt — zapisanie równań ruchu postępowego i obrotowego: mg sin α − T = ma oraz TR = Iε (ε = a/R).',
          '1 pkt — obliczenie wartości liczbowej T z poprawną jednostką.',
        ],
        solution: [
          'Z zasady zachowania energii (tarcie statyczne w punkcie styku nie wykonuje pracy): mgh = ½ mv² + ½ (½ mR²)(v/R)² = ¾ mv².',
          'Stąd v = √(4gh / 3) = √(4 · 9,81 · 1,5 / 3) = √(19,62) ≈ 4,43 m/s.',
          'Z równań dynamiki: mg sin α − T = ma oraz TR = (½ mR²)(a/R) ⇒ T = ½ ma.',
          'Podstawiając a = 2T/m do pierwszego równania: mg sin α = 3T ⇒ T = (1/3) mg sin α.',
          'T = (1/3) · 2 · 9,81 · 0,5 = 3,27 N.',
        ],
        answer: 'v ≈ 4,43 m/s, siła tarcia statycznego T ≈ 3,27 N.',
      },
      {
        number: 'Zadanie 5',
        points: 3,
        topic: 'Grawitacja i ruch orbitalny',
        prompt:
          'Satelita porusza się po orbicie kołowej na wysokości równej promieniowi Ziemi (h = R_Z) nad jej powierzchnią. Oblicz stosunek prędkości tego satelity do pierwszej prędkości kosmicznej dla Ziemi.',
        rubric: [
          '1 pkt — zapisanie promienia orbity r = R_Z + h = 2R_Z.',
          '1 pkt — powiązanie siły grawitacji z siłą dośrodkową: GMm / r² = mv² / r.',
          '1 pkt — wyznaczenie stosunku v / v_I = 1 / √2 ≈ 0,71.',
        ],
        solution: [
          'Dla orbity kołowej o promieniu r siła grawitacji pełni rolę siły dośrodkowej: v = √(GM / r).',
          'Pierwsza prędkość kosmiczna odpowiada orbicie tuż nad powierzchnią: v_I = √(GM / R_Z).',
          'Dla wysokości h = R_Z promień orbity wynosi r = 2R_Z, więc v = √(GM / (2R_Z)) = v_I / √2.',
        ],
        answer: 'v / v_I = √2 / 2 ≈ 0,71.',
      },
      {
        number: 'Zadanie 9',
        points: 3,
        topic: 'Indukcja elektromagnetyczna',
        prompt:
          'Płaska kwadratowa ramka o boku a = 20 cm i oporze R = 0,5 Ω leży prostopadle do linii jednorodnego pola magnetycznego, którego indukcja maleje jednostajnie od B₁ = 0,8 T do zera w czasie Δt = 0,16 s. Oblicz natężenie prądu indukcyjnego w ramce oraz ładunek, który przepłynął przez jej przekrój.',
        rubric: [
          '1 pkt — obliczenie zmiany strumienia magnetycznego ΔΦ = B₁ · a².',
          '1 pkt — zastosowanie prawa Faradaya ε = |ΔΦ / Δt| oraz prawa Ohma I = ε / R.',
          '1 pkt — poprawne obliczenie ładunku q = I · Δt = ΔΦ / R z jednostkami.',
        ],
        solution: [
          'Pole powierzchni ramki: S = a² = (0,2 m)² = 0,04 m².',
          'Zmiana strumienia: |ΔΦ| = B₁ · S = 0,8 · 0,04 = 0,032 Wb.',
          'Siła elektromotoryczna indukcji: ε = |ΔΦ| / Δt = 0,032 / 0,16 = 0,2 V.',
          'Natężenie prądu: I = ε / R = 0,2 / 0,5 = 0,4 A.',
          'Całkowity ładunek: q = I · Δt = 0,4 · 0,16 = 0,064 C (64 mC).',
        ],
        answer: 'I = 0,4 A, ładunek q = 0,064 C.',
      },
    ],
  },
];

export const DAILY_PROBLEMS: DailyProblem[] = [
  {
    id: 'mat-1',
    subject: 'matematyka',
    subjectLabel: 'Matematyka rozszerzona · 4 pkt',
    topic: 'Ciągi i granice',
    points: 4,
    prompt:
      'Trzy liczby tworzą ciąg geometryczny o ilorazie q > 0. Jeśli drugą liczbę zwiększymy o 8, to otrzymamy ciąg arytmetyczny. Jeśli w otrzymanym ciągu arytmetycznym trzecią liczbę zwiększymy o 64, to znów otrzymamy ciąg geometryczny. Wyznacz wyrazy początkowego ciągu.',
    solution:
      'Oznaczmy wyrazy jako a, aq, aq². Z warunku ciągu arytmetycznego: 2(aq + 8) = a + aq² ⇒ a(q − 1)² = 16. Z drugiego ciągu geometrycznego: (aq + 8)² = a(aq² + 64) ⇒ 16aq + 64 = 64a ⇒ a(4 − q) = 4. Dzieląc równania stronami: (q − 1)² / (4 − q) = 4 ⇒ q² + 2q − 15 = 0. Ponieważ q > 0, otrzymujemy q = 3 oraz a = 4 / (4 − 3) = 4.',
    answer: 'Szukany ciąg to (4, 12, 36).',
  },
  {
    id: 'fiz-1',
    subject: 'fizyka',
    subjectLabel: 'Fizyka rozszerzona · 4 pkt',
    topic: 'Ruch po okręgu i wahadło',
    points: 4,
    prompt:
      'Małą kulkę o masie m zawieszoną na nierozciągliwej nici o długości L odchylono do poziomu (kąt 90° od pionu) i puszczono swobodnie. Wyznacz maksymalną wartość siły naciągu nici podczas ruchu kulki (wyraź ją przez m i g).',
    solution:
      'Największe napięcie nici występuje w najniższym punkcie toru, gdzie prędkość jest maksymalna, a wektor siły ciężkości jest przeciwny do naciągu. Z zasady zachowania energii: mgL = ½ mv² ⇒ v² = 2gL. W najniższym punkcie: N − mg = mv² / L = m(2gL) / L = 2mg. Stąd N_max = 3mg.',
    answer: 'N_max = 3mg (niezależnie od długości nici L).',
  },
  {
    id: 'mat-2',
    subject: 'matematyka',
    subjectLabel: 'Matematyka rozszerzona · 3 pkt',
    topic: 'Trygonometria',
    points: 3,
    prompt:
      'Rozwiąż równanie cos(2x) + 3 sin(x) = 2 w przedziale ⟨0 ; 2π⟩.',
    solution:
      'Korzystamy z tożsamości cos(2x) = 1 − 2 sin²(x). Podstawiając do równania: 1 − 2 sin²(x) + 3 sin(x) = 2 ⇒ 2 sin²(x) − 3 sin(x) + 1 = 0. Dla t = sin(x) ∈ ⟨−1 ; 1⟩ mamy (2t − 1)(t − 1) = 0, czyli sin(x) = 1/2 lub sin(x) = 1.',
    answer: 'x ∈ { π/6 , π/2 , 5π/6 }.',
  },
  {
    id: 'fiz-2',
    subject: 'fizyka',
    subjectLabel: 'Fizyka rozszerzona · 3 pkt',
    topic: 'Termodynamika',
    points: 3,
    prompt:
      'Jednoatomowy gaz doskonały pobiera w przemianie izobarycznej ciepło Q = 500 J. Oblicz pracę wykonaną przez gaz w tej przemianie oraz przyrost jego energii wewnętrznej.',
    solution:
      'Dla gazu jednoatomowego ciepło molowe przy stałym ciśnieniu wynosi C_p = (5/2)R, a przy stałej objętości C_v = (3/2)R. W przemianie izobarycznej ΔU / Q = C_v / C_p = 3/5, stąd ΔU = (3/5) · 500 J = 300 J. Z I zasady termodynamiki praca wykonana przez gaz wynosi W_gaz = Q − ΔU = 500 J − 300 J = 200 J.',
    answer: 'W_gaz = 200 J, ΔU = 300 J.',
  },
  {
    id: 'mat-3',
    subject: 'matematyka',
    subjectLabel: 'Matematyka rozszerzona · 4 pkt',
    topic: 'Rachunek prawdopodobieństwa',
    points: 4,
    prompt:
      'Ze zbioru liczb {1, 2, 3, ..., 10} losujemy jednocześnie dwie różne liczby. Oblicz prawdopodobieństwo, że ich suma jest liczbą podzielną przez 3.',
    solution:
      'Liczba wszystkich par: |Ω| = C(10, 2) = 45. Podzielmy liczby według reszty z dzielenia przez 3: reszta 0: {3, 6, 9} (3 liczby), reszta 1: {1, 4, 7, 10} (4 liczby), reszta 2: {2, 5, 8} (3 liczby). Suma dzieli się przez 3, gdy obie dają resztę 0 (C(3,2) = 3 pary) albo jedna daje resztę 1, a druga 2 (4 · 3 = 12 par). Łącznie |A| = 3 + 12 = 15.',
    answer: 'P(A) = 15 / 45 = 1/3.',
  },
  {
    id: 'fiz-3',
    subject: 'fizyka',
    subjectLabel: 'Fizyka rozszerzona · 3 pkt',
    topic: 'Zjawisko fotoelektryczne',
    points: 3,
    prompt:
      'Praca wyjścia elektronów z pewnego metalu wynosi W = 2,2 eV. Powierzchnię metalu oświetlono fotonami o energii E = 3,7 eV. Oblicz napięcie hamowania U_h, przy którym fotoprąd spada do zera.',
    solution:
      'Z równania Einsteina dla zjawiska fotoelektrycznego: E = W + E_k,max ⇒ E_k,max = 3,7 eV − 2,2 eV = 1,5 eV. Ponieważ E_k,max = e · U_h, po podzieleniu przez ładunek elementarny e otrzymujemy napięcie hamowania U_h = 1,5 V.',
    answer: 'Napięcie hamowania wynosi U_h = 1,5 V.',
  },
];

export const SUBJECT_PAGES: Record<SubjectId, SubjectPageData> = {
  matematyka: {
    id: 'matematyka',
    title: 'Matematyka rozszerzona',
    lead: 'Ćwiczymy zadania otwarte tak, jak ocenia je egzaminator: krok po kroku, punkt po punkcie.',
    bandColor: 'var(--niebieski)',
    stats: [
      { value: '37%', label: 'średni wynik w 2026 roku' },
      { value: '34%', label: 'mediana: połowa zdających miała tyle lub mniej' },
      { value: '88 856', label: 'osób pisało arkusz' },
      { value: '50', label: 'punktów do zdobycia w 180 minut' },
    ],
    medicineIntro:
      'Matematyka otwiera też drogę na kierunki, z którymi mało kto ją kojarzy. Zasady na rok 2027/2028, o ile nie zaznaczono inaczej.',
    medicinePaths: [
      {
        university: 'UMK, lekarski w Bydgoszczy',
        details:
          'Rozszerzona matematyka zastępuje biologię i ma wagę 0,55. Drugim przedmiotem może być fizyka z wagą 0,45.',
        sourceUrl:
          'https://bip.umk.pl/attachments/7603/download/rekrutacja%2520na%2520Wydziale%2520Lekarskim',
      },
      {
        university: 'PUM w Szczecinie, stomatologia',
        details: 'Wybierasz dwa z czterech rozszerzeń: biologię, chemię, fizykę lub matematykę.',
        sourceUrl: 'https://api-rekrutacja.pum.edu.pl/storage/media/2026/06/403/original.pdf',
      },
      {
        university: 'WUM, lekarski',
        details:
          'Matematyka jest trzecim przedmiotem, zamiennie z fizyką. Potrzebne są też rozszerzone biologia i chemia.',
        sourceUrl:
          'https://rekrutacja-info.wum.edu.pl/sites/rekrutacja-info.wum.edu.pl/files/uchwala_senatu_42-2026_zalacznik_zalacznik_9.pdf',
      },
      {
        university: 'Politechnika Wrocławska, lekarski',
        details: 'Obok matematyki liczą się biologia oraz chemia lub fizyka. Dane za rok 2026/2027.',
        sourceUrl:
          'https://www.otouczelnie.pl/uczelnia_dzial/4376/przedmioty-maturalne/przedmioty-maturalne',
      },
    ],
    topics: [
      'Równania i nierówności z parametrem',
      'Funkcje',
      'Wielomiany',
      'Trygonometria',
      'Ciągi i granice',
      'Pochodna i optymalizacja',
      'Planimetria i dowody',
      'Geometria analityczna',
      'Stereometria',
      'Kombinatoryka i prawdopodobieństwo',
    ],
    ckeSourceLabel: 'omówienie sprawozdania CKE z września 2026',
    ckeSourceUrl:
      'https://www.matury-online.pl/wiadomosci/sprawozdanie-cke-z-matury-z-matematyki-2026-dowod-geometryczny-i-zadanie-z-kwiet',
  },
  fizyka: {
    id: 'fizyka',
    title: 'Fizyka rozszerzona',
    lead: 'Najpierw rozumiemy zjawisko, potem dobieramy wzór. Dzięki temu zadanie nietypowe przestaje być problemem.',
    bandColor: 'var(--lila)',
    stats: [
      { value: '42%', label: 'średni wynik w 2026 roku' },
      { value: '38%', label: 'mediana: połowa zdających miała tyle lub mniej' },
      { value: '19 364', label: 'osoby pisały arkusz' },
      { value: '60', label: 'punktów do zdobycia w 180 minut' },
    ],
    medicineIntro:
      'Fizyka kojarzy się z politechniką, a bywa też biletem na medycynę. Zasady na rok 2027/2028, o ile nie zaznaczono inaczej.',
    medicinePaths: [
      {
        university: 'UMK, lekarski w Bydgoszczy',
        details:
          'Fizyka może być drugim przedmiotem z wagą 0,45. Pierwszym jest biologia lub matematyka z wagą 0,55.',
        sourceUrl:
          'https://bip.umk.pl/attachments/7603/download/rekrutacja%2520na%2520Wydziale%2520Lekarskim',
      },
      {
        university: 'PUM w Szczecinie, stomatologia',
        details: 'Wybierasz dwa z czterech rozszerzeń: biologię, chemię, fizykę lub matematykę.',
        sourceUrl: 'https://api-rekrutacja.pum.edu.pl/storage/media/2026/06/403/original.pdf',
      },
      {
        university: 'WUM, lekarski',
        details:
          'Fizyka jest trzecim przedmiotem, zamiennie z matematyką. Potrzebne są też rozszerzone biologia i chemia.',
        sourceUrl:
          'https://rekrutacja-info.wum.edu.pl/sites/rekrutacja-info.wum.edu.pl/files/uchwala_senatu_42-2026_zalacznik_zalacznik_9.pdf',
      },
      {
        university: 'Politechnika Wrocławska, lekarski',
        details: 'Fizyka może zastąpić chemię. Liczą się też matematyka i biologia. Dane za rok 2026/2027.',
        sourceUrl:
          'https://www.otouczelnie.pl/uczelnia_dzial/4376/przedmioty-maturalne/przedmioty-maturalne',
      },
    ],
    topics: [
      'Kinematyka i dynamika',
      'Praca, energia i pęd',
      'Bryła sztywna',
      'Grawitacja',
      'Drgania i fale',
      'Termodynamika',
      'Elektrostatyka',
      'Prąd elektryczny',
      'Magnetyzm i indukcja',
      'Optyka',
      'Fizyka atomowa i jądrowa',
    ],
    ckeSourceLabel: 'omówienie sprawozdania CKE z września 2026',
    ckeSourceUrl:
      'https://www.matury-online.pl/wiadomosci/sprawozdanie-cke-z-matury-z-fizyki-2026-ruch-po-okregu-i-bryla-sztywna-najtrudni',
  },
};

export const UNIVERSITIES: Record<UniversityId, UniversityInfo> = {
  pwr: {
    id: 'pwr',
    shortName: 'PWr',
    fullName: 'Politechnika Wrocławska',
    formulaDescription:
      'Dla większości kierunków inżynierskich wskaźnik rekrutacyjny to: M_podst + 2,5 × M_rozsz + 2,5 × przedmiot dodatkowy (np. Fizyka lub Informatyka R) + 0,1 × Polski + 0,1 × Język obcy (max 535 pkt). Dla kierunku lekarskiego liczą się Biologia R, Matematyka R oraz lepszy wynik z Fizyki R lub Chemii R.',
    rulesUrl: 'https://rekrutacja.pwr.edu.pl/rekrutacja-krok-po-kroku/wskaznik-rekrutacyjny/',
    thresholdsUrl: 'https://rekrutacja.pwr.edu.pl/progi-punktowe/',
  },
  pw: {
    id: 'pw',
    shortName: 'PW',
    fullName: 'Politechnika Warszawska',
    formulaDescription:
      'Na większości wydziałów PW suma punktów (max 225 pkt) to: 1,0 × Matematyka R + 1,0 × przedmiot do wyboru R (Fizyka, Informatyka lub Chemia) + 0,25 × Język obcy R (poziom podstawowy przeliczany jest z mnożnikiem 0,5).',
    rulesUrl: 'https://www.pw.edu.pl/Kandydaci/Studia-I-stopnia/Zasady-rekrutacji',
    thresholdsUrl: 'https://www.pw.edu.pl/Kandydaci/Studia-I-stopnia/Progi-punktowe',
  },
  umk: {
    id: 'umk',
    shortName: 'UMK',
    fullName: 'Uniwersytet Mikołaja Kopernika',
    formulaDescription:
      'Na kierunku lekarskim (Collegium Medicum w Bydgoszczy) wynik (max 100 pkt) to 0,55 × lepszy wynik z (Biologia R, Matematyka R) + 0,45 × lepszy wynik z (Chemia R, Fizyka R). Na kierunkach ścisłych w Toruniu wagi rozkładają się między Matematykę R a Fizykę/Informatykę R.',
    rulesUrl: 'https://www.umk.pl/kandydaci/rekrutacja/',
    thresholdsUrl: 'https://www.umk.pl/kandydaci/progi-punktowe/',
  },
};

const val = (n: number | null) => (n === null || Number.isNaN(n) ? 0 : Math.max(0, Math.min(100, n)));

const pwrLanguage = (s: AllScores) => Math.max(val(s.angP), 1.5 * val(s.angR));
const pwLanguage = (s: AllScores) => Math.max(0.5 * val(s.angP), val(s.angR));

export const MAJORS: MajorProgram[] = [
  // PWr
  {
    id: 'pwr-inf',
    university: 'pwr',
    name: 'Informatyka stosowana (WIT)',
    faculty: 'Wydział Informatyki i Telekomunikacji',
    threshold: 468,
    maxScore: 535,
    unitLabel: 'pkt',
    usesMathR: true,
    usesPhysicsR: true,
    computeScore: (s) =>
      Math.round(
        val(s.matP) +
          2.5 * s.matR +
          2.5 * Math.max(s.fizR, val(s.inf)) +
          0.1 * val(s.pol) +
          0.1 * pwrLanguage(s),
      ),
  },
  {
    id: 'pwr-ai',
    university: 'pwr',
    name: 'Sztuczna inteligencja',
    faculty: 'Wydział Informatyki i Telekomunikacji',
    threshold: 492,
    maxScore: 535,
    unitLabel: 'pkt',
    usesMathR: true,
    usesPhysicsR: true,
    computeScore: (s) =>
      Math.round(
        val(s.matP) +
          2.5 * s.matR +
          2.5 * Math.max(s.fizR, val(s.inf)) +
          0.1 * val(s.pol) +
          0.1 * pwrLanguage(s),
      ),
  },
  {
    id: 'pwr-air',
    university: 'pwr',
    name: 'Automatyka i robotyka',
    faculty: 'Wydział Elektroniki, Fotoniki i Mikrosystemów',
    threshold: 404,
    maxScore: 535,
    unitLabel: 'pkt',
    usesMathR: true,
    usesPhysicsR: true,
    computeScore: (s) =>
      Math.round(
        val(s.matP) +
          2.5 * s.matR +
          2.5 * Math.max(s.fizR, val(s.inf)) +
          0.1 * val(s.pol) +
          0.1 * pwrLanguage(s),
      ),
  },
  {
    id: 'pwr-bud',
    university: 'pwr',
    name: 'Budownictwo',
    faculty: 'Wydział Budownictwa Lądowego i Wodnego',
    threshold: 318,
    maxScore: 535,
    unitLabel: 'pkt',
    usesMathR: true,
    usesPhysicsR: true,
    computeScore: (s) =>
      Math.round(
        val(s.matP) +
          2.5 * s.matR +
          2.5 * s.fizR +
          0.1 * val(s.pol) +
          0.1 * pwrLanguage(s),
      ),
  },
  {
    id: 'pwr-lek',
    university: 'pwr',
    name: 'Kierunek lekarski',
    faculty: 'Wydział Medyczny PWr',
    threshold: 242,
    maxScore: 300,
    unitLabel: 'pkt',
    usesMathR: true,
    usesPhysicsR: true,
    computeScore: (s) =>
      Math.round(val(s.bio) + s.matR + Math.max(s.fizR, val(s.chem))),
  },
  // PW
  {
    id: 'pw-inf-eiti',
    university: 'pw',
    name: 'Informatyka (EiTI)',
    faculty: 'Wydział Elektroniki i Technik Informacyjnych',
    threshold: 205,
    maxScore: 225,
    unitLabel: 'pkt',
    usesMathR: true,
    usesPhysicsR: true,
    computeScore: (s) =>
      Math.round((s.matR + Math.max(s.fizR, val(s.inf)) + 0.25 * pwLanguage(s)) * 10) / 10,
  },
  {
    id: 'pw-inf-mini',
    university: 'pw',
    name: 'Informatyka i Systemy Informacyjne (MiNI)',
    faculty: 'Wydział Matematyki i Nauk Informacyjnych',
    threshold: 201,
    maxScore: 225,
    unitLabel: 'pkt',
    usesMathR: true,
    usesPhysicsR: true,
    computeScore: (s) =>
      Math.round((s.matR + Math.max(s.fizR, val(s.inf)) + 0.25 * pwLanguage(s)) * 10) / 10,
  },
  {
    id: 'pw-cyber',
    university: 'pw',
    name: 'Cyberbezpieczeństwo',
    faculty: 'Wydział Elektroniki i Technik Informacyjnych',
    threshold: 196,
    maxScore: 225,
    unitLabel: 'pkt',
    usesMathR: true,
    usesPhysicsR: true,
    computeScore: (s) =>
      Math.round((s.matR + Math.max(s.fizR, val(s.inf)) + 0.25 * pwLanguage(s)) * 10) / 10,
  },
  {
    id: 'pw-lot',
    university: 'pw',
    name: 'Lotnictwo i kosmonautyka',
    faculty: 'Wydział Mechaniczny Energetyki i Lotnictwa',
    threshold: 171,
    maxScore: 225,
    unitLabel: 'pkt',
    usesMathR: true,
    usesPhysicsR: true,
    computeScore: (s) =>
      Math.round((s.matR + s.fizR + 0.25 * pwLanguage(s)) * 10) / 10,
  },
  {
    id: 'pw-bud',
    university: 'pw',
    name: 'Budownictwo',
    faculty: 'Wydział Inżynierii Lądowej',
    threshold: 146,
    maxScore: 225,
    unitLabel: 'pkt',
    usesMathR: true,
    usesPhysicsR: true,
    computeScore: (s) =>
      Math.round((s.matR + s.fizR + 0.25 * pwLanguage(s)) * 10) / 10,
  },
  // UMK
  {
    id: 'umk-lek',
    university: 'umk',
    name: 'Kierunek lekarski (Bydgoszcz)',
    faculty: 'Collegium Medicum UMK',
    threshold: 81,
    maxScore: 100,
    unitLabel: 'pkt',
    usesMathR: true,
    usesPhysicsR: true,
    computeScore: (s) =>
      Math.round((0.55 * Math.max(s.matR, val(s.bio)) + 0.45 * Math.max(s.fizR, val(s.chem))) * 10) /
      10,
  },
  {
    id: 'umk-inf',
    university: 'umk',
    name: 'Informatyka (Toruń)',
    faculty: 'Wydział Matematyki i Informatyki',
    threshold: 64,
    maxScore: 100,
    unitLabel: 'pkt',
    usesMathR: true,
    usesPhysicsR: true,
    computeScore: (s) =>
      Math.round((0.6 * s.matR + 0.4 * Math.max(s.fizR, val(s.inf))) * 10) / 10,
  },
  {
    id: 'umk-mat',
    university: 'umk',
    name: 'Matematyka stosowana (Toruń)',
    faculty: 'Wydział Matematyki i Informatyki',
    threshold: 52,
    maxScore: 100,
    unitLabel: 'pkt',
    usesMathR: true,
    usesPhysicsR: true,
    computeScore: (s) =>
      Math.round((0.75 * s.matR + 0.25 * Math.max(s.fizR, val(s.inf))) * 10) / 10,
  },
  {
    id: 'umk-astro',
    university: 'umk',
    name: 'Astronomia i Fizyka techniczna',
    faculty: 'Wydział Fizyki, Astronomii i Informatyki Stosowanej',
    threshold: 46,
    maxScore: 100,
    unitLabel: 'pkt',
    usesMathR: true,
    usesPhysicsR: true,
    computeScore: (s) => Math.round((0.5 * s.matR + 0.5 * s.fizR) * 10) / 10,
  },
];

export const DEFAULT_OTHER_SCORES: OtherScores = {
  matP: 92,
  pol: 70,
  angP: 96,
  angR: 84,
  inf: null,
  chem: null,
  bio: null,
};

/**
 * CKE 2026 Matematyka rozszerzona model:
 * 88 856 zdających, średnia 37%, mediana 34% (centyl 50).
 * Między 34% a 60% każdy 1 pkt (= 2%) przesuwa średnio o ~2 centyle (~1800 osób).
 */
const PERCENTILE_ANCHORS: Array<[number, number]> = [
  [0, 1],
  [10, 14],
  [20, 29],
  [30, 44],
  [34, 50],
  [40, 58],
  [50, 69],
  [60, 78],
  [70, 86],
  [80, 92],
  [90, 97],
  [100, 100],
];

export function getMathPercentile(scorePercent: number): number {
  const clamped = Math.max(0, Math.min(100, scorePercent));
  for (let i = 0; i < PERCENTILE_ANCHORS.length - 1; i++) {
    const [x0, y0] = PERCENTILE_ANCHORS[i];
    const [x1, y1] = PERCENTILE_ANCHORS[i + 1];
    if (clamped >= x0 && clamped <= x1) {
      const t = (clamped - x0) / (x1 - x0);
      return Math.round(y0 + t * (y1 - y0));
    }
  }
  return 100;
}

export function formatPolishDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('pl-PL', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
  });
}

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface UpcomingSlot {
  subject: SubjectId;
  tutorName: string;
  date: string;
  time: string;
}

export function getUpcomingSlots(bookings: BookingRecord[], limitPerSubject = 3): UpcomingSlot[] {
  const bookedSet = new Set(bookings.map((b) => `${b.subject}|${b.date}|${b.time}`));
  const results: UpcomingSlot[] = [];
  const today = new Date();

  (['matematyka', 'fizyka'] as SubjectId[]).forEach((subject) => {
    const tutor = TUTORS[subject];
    let found = 0;
    for (let offset = 1; offset <= 21 && found < limitPerSubject; offset++) {
      const candidate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
      const iso = toIsoDate(candidate);
      if (tutor.blockedDates.includes(iso)) continue;
      const hours = tutor.weeklyHours[candidate.getDay()] ?? [];
      for (const time of hours) {
        if (found >= limitPerSubject) break;
        if (!bookedSet.has(`${subject}|${iso}|${time}`)) {
          results.push({
            subject,
            tutorName: tutor.name,
            date: iso,
            time,
          });
          found++;
        }
      }
    }
  });

  return results.sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
}
