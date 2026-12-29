import React, { useMemo, useState } from 'react';
import { CheckCircle2, ChevronDown, ExternalLink, MinusCircle } from 'lucide-react';
import type { NavOptions, PageRoute } from '../components/Layout';
import {
  DEFAULT_OTHER_SCORES,
  MAJORS,
  UNIVERSITIES,
  type AllScores,
  type MajorProgram,
  type OtherScores,
  type UniversityId,
} from '../data/siteData';

interface KalkulatorPageProps {
  onNavigate: (page: PageRoute, options?: NavOptions) => void;
}

const OTHER_FIELDS: Array<{ key: keyof OtherScores; id: string; label: string }> = [
  { key: 'matP', id: 'k-matP', label: 'Matematyka podstawowa' },
  { key: 'pol', id: 'k-pol', label: 'Polski, lepszy poziom' },
  { key: 'angP', id: 'k-angP', label: 'Język obcy podstawowy' },
  { key: 'angR', id: 'k-angR', label: 'Język obcy rozszerzony' },
  { key: 'inf', id: 'k-inf', label: 'Informatyka' },
  { key: 'chem', id: 'k-chem', label: 'Chemia' },
  { key: 'bio', id: 'k-bio', label: 'Biologia' },
];

// Quadratic Bézier helpers for the bridge arch
const P0 = { x: 40, y: 266 };
const P1 = { x: 320, y: -96 };
const P2 = { x: 600, y: 266 };

function quadPoint(t: number): { x: number; y: number } {
  const mt = 1 - t;
  return {
    x: mt * mt * P0.x + 2 * mt * t * P1.x + t * t * P2.x,
    y: mt * mt * P0.y + 2 * mt * t * P1.y + t * t * P2.y,
  };
}

function buildBridgeGeometry(progressRaw: number) {
  const p = Math.max(0.02, Math.min(1, progressRaw));
  const pt = quadPoint(p);

  // De Casteljau split at t = p
  const qLeft = {
    x: (1 - p) * P0.x + p * P1.x,
    y: (1 - p) * P0.y + p * P1.y,
  };
  const qRight = {
    x: (1 - p) * P1.x + p * P2.x,
    y: (1 - p) * P1.y + p * P2.y,
  };

  const builtArc = `M ${P0.x} ${P0.y} Q ${qLeft.x.toFixed(1)} ${qLeft.y.toFixed(1)} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
  const remainingArc =
    p >= 0.999
      ? ''
      : `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)} Q ${qRight.x.toFixed(1)} ${qRight.y.toFixed(1)} ${P2.x} ${P2.y}`;

  // Vertical hangers along built part of the bridge
  const hangerPaths: string[] = [];
  const totalHangers = 15;
  for (let i = 1; i < totalHangers; i++) {
    const u = i / totalHangers;
    if (u <= p) {
      const hPt = quadPoint(u);
      hangerPaths.push(`M ${hPt.x.toFixed(1)} ${hPt.y.toFixed(1)} V 266`);
    }
  }

  const deckWidth = p >= 0.999 ? 700 : Math.max(60, pt.x + 20);

  return {
    builtArc,
    remainingArc,
    hangers: hangerPaths.join(' '),
    deckWidth,
    dotX: pt.x,
    dotY: pt.y,
  };
}

function findNeededRawPoints(
  major: MajorProgram,
  currentMathPts: number,
  currentFizPts: number,
  otherScores: OtherScores,
  subject: 'mat' | 'fiz',
): number {
  const maxRaw = subject === 'mat' ? 50 : 60;
  const currentRaw = subject === 'mat' ? currentMathPts : currentFizPts;

  const evalScore = (mPts: number, fPts: number) =>
    major.computeScore({
      ...otherScores,
      matR: Math.round((mPts / 50) * 100),
      fizR: Math.round((fPts / 60) * 100),
    });

  if (evalScore(currentMathPts, currentFizPts) >= major.threshold) return 0;

  // Check if subject actually affects the score at all
  const maxPossibleWithSubject =
    subject === 'mat'
      ? evalScore(50, currentFizPts)
      : evalScore(currentMathPts, 60);
  if (maxPossibleWithSubject <= evalScore(currentMathPts, currentFizPts)) {
    return 0;
  }

  for (let candidate = currentRaw + 1; candidate <= maxRaw; candidate++) {
    const score =
      subject === 'mat'
        ? evalScore(candidate, currentFizPts)
        : evalScore(currentMathPts, candidate);
    if (score >= major.threshold) {
      return candidate - currentRaw;
    }
  }
  return maxRaw - currentRaw;
}

export const KalkulatorPage: React.FC<KalkulatorPageProps> = ({ onNavigate }) => {
  const [selectedUni, setSelectedUni] = useState<UniversityId>('pwr');
  const [selectedMajorId, setSelectedMajorId] = useState<string>('pwr-inf');
  const [filterUni, setFilterUni] = useState<'all' | UniversityId>('all');

  // Raw exam points: Math 0..50 (start 32 pts = 64%), Physics 0..60 (start 36 pts = 60%)
  const [mathPts, setMathPts] = useState<number>(32);
  const [fizPts, setFizPts] = useState<number>(36);
  const [otherScores, setOtherScores] = useState<OtherScores>(DEFAULT_OTHER_SCORES);

  const mathPct = Math.round((mathPts / 50) * 100);
  const fizPct = Math.round((fizPts / 60) * 100);

  const allScores: AllScores = useMemo(
    () => ({
      ...otherScores,
      matR: mathPct,
      fizR: fizPct,
    }),
    [otherScores, mathPct, fizPct],
  );

  const uniMajors = useMemo(
    () => MAJORS.filter((m) => m.university === selectedUni),
    [selectedUni],
  );

  const activeMajor = useMemo(
    () => MAJORS.find((m) => m.id === selectedMajorId) ?? uniMajors[0],
    [selectedMajorId, uniMajors],
  );

  const currentScore = activeMajor.computeScore(allScores);
  const diff = Math.round((currentScore - activeMajor.threshold) * 10) / 10;
  const reached = diff >= 0;
  const progress = activeMajor.threshold > 0 ? currentScore / activeMajor.threshold : 1;

  const neededMathPts = useMemo(
    () => findNeededRawPoints(activeMajor, mathPts, fizPts, otherScores, 'mat'),
    [activeMajor, mathPts, fizPts, otherScores],
  );
  const neededFizPts = useMemo(
    () => findNeededRawPoints(activeMajor, mathPts, fizPts, otherScores, 'fiz'),
    [activeMajor, mathPts, fizPts, otherScores],
  );

  const bridge = useMemo(() => buildBridgeGeometry(progress), [progress]);

  const evaluatedMajors = useMemo(() => {
    const list = MAJORS.map((m) => {
      const score = m.computeScore(allScores);
      const delta = Math.round((score - m.threshold) * 10) / 10;
      return { major: m, score, delta, passed: delta >= 0 };
    });
    const filtered =
      filterUni === 'all' ? list : list.filter((item) => item.major.university === filterUni);
    return filtered.sort((a, b) => Number(b.passed) - Number(a.passed) || b.delta - a.delta);
  }, [allScores, filterUni]);

  const passedCount = evaluatedMajors.filter((m) => m.passed).length;

  const handleSelectUni = (uni: UniversityId) => {
    setSelectedUni(uni);
    const first = MAJORS.find((m) => m.university === uni);
    if (first) setSelectedMajorId(first.id);
  };

  const handleOtherChange = (key: keyof OtherScores, raw: string) => {
    if (raw.trim() === '') {
      setOtherScores((prev) => ({ ...prev, [key]: null }));
      return;
    }
    const parsed = Math.max(0, Math.min(100, Number(raw)));
    if (!Number.isNaN(parsed)) {
      setOtherScores((prev) => ({ ...prev, [key]: parsed }));
    }
  };

  const activeUniInfo = UNIVERSITIES[activeMajor.university];

  return (
    <div>
      {/* Main Interactive Calculator Stage */}
      <section className="bg-[var(--mieta)] py-12 md:py-16 border-b border-[#14211e]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          {/* Top split: controls + bridge SVG */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-8 lg:gap-12 items-center">
            <div className="space-y-6">
              <h1 className="text-4xl sm:text-5xl font-extrabold text-[#14211e]">
                Ile punktów do celu?
              </h1>

              {/* University segmented buttons + Major select */}
              <div className="space-y-3">
                <div
                  id="k-uczelnie"
                  role="group"
                  aria-label="Uczelnia"
                  className="inline-flex p-1 bg-[#14211e]/8 rounded-xl gap-1"
                >
                  {(['pwr', 'pw', 'umk'] as UniversityId[]).map((u) => {
                    const active = selectedUni === u;
                    return (
                      <button
                        key={u}
                        type="button"
                        onClick={() => handleSelectUni(u)}
                        aria-pressed={active}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#14211e] text-white'
                            : 'text-[#14211e]/75 hover:text-[#14211e]'
                        }`}
                      >
                        {UNIVERSITIES[u].shortName}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <select
                    id="k-kierunek"
                    aria-label="Kierunek"
                    value={activeMajor.id}
                    onChange={(e) => setSelectedMajorId(e.target.value)}
                    className="w-full max-w-md h-12 px-4 rounded-xl bg-white border border-[#14211e]/25 text-[#14211e] font-medium text-base cursor-pointer"
                  >
                    {uniMajors.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} (próg {m.threshold} {m.unitLabel})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Live Result Readout */}
              <div className="space-y-2 pt-1" aria-live="polite">
                <strong
                  id="k-duzy"
                  className="block font-display font-extrabold text-3xl sm:text-4xl text-[#14211e] tabular-nums"
                >
                  {reached
                    ? `Masz próg (+${diff} ${activeMajor.unitLabel})`
                    : `Brakuje ${Math.abs(diff)} ${activeMajor.unitLabel}`}
                </strong>
                <p id="k-maly" className="text-base text-[#14211e]/80 leading-relaxed">
                  {reached ? (
                    <>
                      Twój wynik to <strong className="tabular-nums">{currentScore}</strong> na{' '}
                      <strong className="tabular-nums">{activeMajor.threshold}</strong>{' '}
                      {activeMajor.unitLabel} progu z 2026 roku ({activeMajor.name}).
                    </>
                  ) : (
                    <>
                      Masz <strong className="tabular-nums">{currentScore}</strong> z{' '}
                      <strong className="tabular-nums">{activeMajor.threshold}</strong>{' '}
                      {activeMajor.unitLabel}.
                      {neededMathPts > 0 && (
                        <>
                          {' '}
                          Z samej matematyki wystarczy poprawić{' '}
                          <strong className="tabular-nums text-[#c2410c]">
                            +{neededMathPts} pkt
                          </strong>{' '}
                          z arkusza
                          {neededFizPts > 0 ? (
                            <>
                              {' '}
                              albo{' '}
                              <strong className="tabular-nums text-[#c2410c]">
                                +{neededFizPts} pkt
                              </strong>{' '}
                              z fizyki.
                            </>
                          ) : (
                            '.'
                          )}
                        </>
                      )}
                      {neededMathPts === 0 && neededFizPts > 0 && (
                        <>
                          {' '}
                          Z fizyki wystarczy poprawić{' '}
                          <strong className="tabular-nums text-[#c2410c]">
                            +{neededFizPts} pkt
                          </strong>{' '}
                          z arkusza.
                        </>
                      )}
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Interactive SVG Bridge (#k-most) */}
            <div className="bg-[#e8f8ee] border border-[#14211e]/10 rounded-2xl p-3 sm:p-4 overflow-hidden">
              <svg
                id="k-most"
                viewBox="0 20 660 330"
                preserveAspectRatio="xMidYMax meet"
                role="img"
                aria-label={`Wizualizacja postępu do progu: ${currentScore} z ${activeMajor.threshold} punktów`}
                className="w-full h-auto block"
              >
                <circle cx="455" cy="150" r="72" fill="#f9ac6c" />
                <path
                  d="M-30 300q70-34 140-10t140-4 140 8 140-10 170 4v60H-30z"
                  fill="#6cbf95"
                />
                <path d="M-30 312H700v40H-30z" fill="#7f9ae4" />
                <path
                  d="M60 330h70M190 341h110M350 328h80M470 341h120"
                  stroke="#dbe5ff"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path d="M26 270h28v64H26zM586 270h28v64h-28z" fill="#182f80" />
                {bridge.remainingArc && (
                  <path
                    id="m-reszta"
                    d={bridge.remainingArc}
                    fill="none"
                    stroke="#2342a8"
                    strokeWidth="4"
                    strokeDasharray="2 12"
                    strokeLinecap="round"
                  />
                )}
                <path
                  id="m-wieszaki"
                  d={bridge.hangers}
                  fill="none"
                  stroke="#2342a8"
                  strokeWidth="3"
                />
                <rect
                  id="m-jezdnia"
                  x="-20"
                  y="266"
                  width={bridge.deckWidth}
                  height="14"
                  fill="#2342a8"
                />
                <path
                  id="m-luk"
                  d={bridge.builtArc}
                  fill="none"
                  stroke="#2342a8"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <circle
                  id="m-punkt"
                  cx={bridge.dotX}
                  cy={bridge.dotY}
                  r="17"
                  fill={reached ? '#0b8a6f' : '#14211e'}
                />
                <text
                  id="m-ty"
                  x="14"
                  y="50"
                  fill="#14211e"
                  fontSize="18"
                  fontWeight="700"
                  fontFamily="Gabarito, sans-serif"
                >
                  Ty: {currentScore} {activeMajor.unitLabel}
                </text>
                <text
                  id="m-cel"
                  x="646"
                  y="50"
                  textAnchor="end"
                  fill="#14211e"
                  fontSize="18"
                  fontWeight="700"
                  fontFamily="Gabarito, sans-serif"
                >
                  Próg: {activeMajor.threshold} {activeMajor.unitLabel}
                </text>
              </svg>
            </div>
          </div>

          {/* Interactive Dot-Matrix Sliders (50 dots Math, 60 dots Physics) */}
          <div className="bg-[var(--papier)] border border-[#14211e]/12 rounded-2xl p-5 sm:p-8 space-y-7">
            {/* Matematyka slider */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label htmlFor="k-m" className="font-display font-bold text-xl text-[#14211e]">
                  Matematyka rozszerzona
                </label>
                <div className="flex items-baseline gap-3 tabular-nums">
                  <span id="k-m-ile" className="text-sm text-[#3d4f4a]">
                    {mathPts} / 50 pkt
                  </span>
                  <strong id="k-m-proc" className="font-display text-2xl text-[#14211e]">
                    {mathPct}%
                  </strong>
                </div>
              </div>

              <div className="relative py-2">
                <div
                  id="k-m-kropki"
                  aria-hidden="true"
                  className="grid gap-1 sm:gap-1.5"
                  style={{ gridTemplateColumns: 'repeat(25, minmax(0, 1fr))' }}
                >
                  {Array.from({ length: 50 }, (_, idx) => {
                    const isOwned = idx < mathPts;
                    const isNeeded = !isOwned && idx < mathPts + neededMathPts;
                    return (
                      <span
                        key={idx}
                        className="aspect-square rounded-full transition-colors duration-100"
                        style={{
                          backgroundColor: isOwned
                            ? 'var(--atrament)'
                            : isNeeded
                              ? '#e8590c'
                              : 'rgba(20, 33, 30, 0.14)',
                        }}
                      />
                    );
                  })}
                </div>
                <input
                  type="range"
                  id="k-m"
                  min={0}
                  max={50}
                  step={1}
                  value={mathPts}
                  onChange={(e) => setMathPts(Number(e.target.value))}
                  aria-label="Punkty z matury rozszerzonej z matematyki (0 do 50)"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                />
              </div>
            </div>

            {/* Fizyka slider */}
            <div className="space-y-3 pt-2 border-t border-[#14211e]/10">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label htmlFor="k-f" className="font-display font-bold text-xl text-[#14211e]">
                  Fizyka rozszerzona
                </label>
                <div className="flex items-baseline gap-3 tabular-nums">
                  <span id="k-f-ile" className="text-sm text-[#3d4f4a]">
                    {fizPts} / 60 pkt
                  </span>
                  <strong id="k-f-proc" className="font-display text-2xl text-[#14211e]">
                    {fizPct}%
                  </strong>
                </div>
              </div>

              <div className="relative py-2">
                <div
                  id="k-f-kropki"
                  aria-hidden="true"
                  className="grid gap-1 sm:gap-1.5"
                  style={{ gridTemplateColumns: 'repeat(30, minmax(0, 1fr))' }}
                >
                  {Array.from({ length: 60 }, (_, idx) => {
                    const isOwned = idx < fizPts;
                    const isNeeded = !isOwned && idx < fizPts + neededFizPts;
                    return (
                      <span
                        key={idx}
                        className="aspect-square rounded-full transition-colors duration-100"
                        style={{
                          backgroundColor: isOwned
                            ? 'var(--atrament)'
                            : isNeeded
                              ? '#e8590c'
                              : 'rgba(20, 33, 30, 0.14)',
                        }}
                      />
                    );
                  })}
                </div>
                <input
                  type="range"
                  id="k-f"
                  min={0}
                  max={60}
                  step={1}
                  value={fizPts}
                  onChange={(e) => setFizPts(Number(e.target.value))}
                  aria-label="Punkty z matury rozszerzonej z fizyki (0 do 60)"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                />
              </div>
            </div>

            {/* Legend matching attached HTML */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 border-t border-[#14211e]/10 text-sm text-[#3d4f4a]">
              <span className="inline-flex items-center gap-2">
                <i
                  className="inline-block w-3 h-3 rounded-full"
                  style={{ backgroundColor: 'var(--atrament)' }}
                  aria-hidden="true"
                />
                punkty, które masz
              </span>
              <span className="inline-flex items-center gap-2">
                <i
                  className="inline-block w-3 h-3 rounded-full"
                  style={{ backgroundColor: '#e8590c' }}
                  aria-hidden="true"
                />
                punkty, których brakuje
              </span>
              <span>
                Przeciągnij po kropkach. Jedna to jeden punkt z arkusza rozszerzonego.
              </span>
            </div>

            {/* Expandable other subjects */}
            <details className="pt-2 border-t border-[#14211e]/10 group">
              <summary className="list-none flex items-center justify-between cursor-pointer py-2 font-semibold text-[#14211e] select-none">
                <span>Dolicz pozostałe przedmioty</span>
                <ChevronDown className="w-5 h-5 transition-transform duration-150 group-open:rotate-180" />
              </summary>
              <div className="pt-3 space-y-4">
                <p className="text-sm text-[#3d4f4a]">
                  Wpisane wyniki są przykładowe. Podaj swoje, w procentach. Jeśli czegoś nie zdajesz, zostaw puste.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {OTHER_FIELDS.map((field) => (
                    <label
                      key={field.key}
                      htmlFor={field.id}
                      className="flex flex-col gap-1.5 text-sm font-medium text-[#14211e]"
                    >
                      <span>{field.label} (%)</span>
                      <input
                        id={field.id}
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={100}
                        value={otherScores[field.key] ?? ''}
                        onChange={(e) => handleOtherChange(field.key, e.target.value)}
                        placeholder="—"
                        className="h-11 px-3.5 rounded-xl bg-white border border-[#14211e]/20 text-base tabular-nums text-[#14211e]"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </details>
          </div>
        </div>
      </section>

      {/* Majors Eligibility List */}
      <section className="bg-[var(--papier)] py-16 md:py-24 border-b border-[#14211e]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="k-nad" className="text-3xl sm:text-4xl font-bold max-w-xl">
              Dostajesz się na {passedCount} z {evaluatedMajors.length} kierunków
            </h2>

            <select
              id="k-filtr"
              aria-label="Pokaż uczelnię"
              value={filterUni}
              onChange={(e) => setFilterUni(e.target.value as 'all' | UniversityId)}
              className="h-11 px-4 rounded-xl bg-white border border-[#14211e]/25 text-sm font-medium text-[#14211e] cursor-pointer"
            >
              <option value="all">Wszystkie uczelnie</option>
              <option value="pwr">Politechnika Wrocławska (PWr)</option>
              <option value="pw">Politechnika Warszawska (PW)</option>
              <option value="umk">Uniwersytet Mikołaja Kopernika (UMK)</option>
            </select>
          </div>

          <ul id="k-lista" className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {evaluatedMajors.map(({ major, score, delta, passed }) => {
              const isSelected = major.id === activeMajor.id;
              return (
                <li key={major.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedUni(major.university);
                      setSelectedMajorId(major.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`w-full text-left rounded-2xl p-5 border transition-all duration-150 flex items-center justify-between gap-4 cursor-pointer ${
                      isSelected
                        ? 'bg-white border-[#14211e] shadow-sm'
                        : 'bg-white/80 hover:bg-white border-[#14211e]/12 hover:border-[#14211e]/35'
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="text-xs font-medium text-[#3d4f4a]">
                        <span>{UNIVERSITIES[major.university].shortName}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{major.faculty}</span>
                      </div>
                      <div className="font-display font-bold text-lg text-[#14211e] truncate">
                        {major.name}
                      </div>
                      <div className="text-sm text-[#3d4f4a] tabular-nums">
                        Twój wynik: <strong>{score}</strong> / próg {major.threshold}{' '}
                        {major.unitLabel}
                      </div>
                    </div>

                    <div
                      className={`shrink-0 flex items-center gap-1.5 text-sm font-semibold tabular-nums ${
                        passed ? 'text-[#0b8a6f]' : 'text-[#c2410c]'
                      }`}
                    >
                      {passed ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <MinusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>
                        {passed ? `+${delta} ${major.unitLabel}` : `${delta} ${major.unitLabel}`}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Methodology & CTA */}
      <section className="bg-[var(--roz)] py-16 md:py-24">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-10 lg:gap-14 items-start">
          <div className="space-y-4">
            <h2 className="text-3xl sm:text-4xl font-bold">Jak to liczymy</h2>
            <h3 id="k-opis-u" className="text-xl font-bold text-[#14211e]">
              {activeUniInfo.fullName}
            </h3>
            <p id="k-opis" className="text-[#3d4f4a] leading-relaxed">
              {activeUniInfo.formulaDescription}
            </p>
            <div className="flex flex-col gap-1.5 pt-1 text-sm">
              <a
                id="k-wzor"
                href={activeUniInfo.rulesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-[#0b8a6f] underline underline-offset-4 hover:text-[#14211e] w-fit"
              >
                <span>Zasady rekrutacji 2027/2028</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <a
                id="k-progi"
                href={activeUniInfo.thresholdsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-[#0b8a6f] underline underline-offset-4 hover:text-[#14211e] w-fit"
              >
                <span>Progi z rekrutacji 2026/2027</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
            <p className="text-sm text-[#3d4f4a] pt-2 leading-relaxed">
              Porównujemy Twój wynik z progiem z pierwszej tury w lipcu 2026. W 2027 roku próg może być wyższy albo niższy, a w kolejnych turach też się zmienia, więc to wskazówka, nie gwarancja przyjęcia.
            </p>
          </div>

          <div className="bg-[var(--mieta)] border border-[#14211e]/12 rounded-2xl p-6 sm:p-8 space-y-5">
            <h3 className="text-2xl sm:text-3xl font-bold">Zdobądź brakujące punkty z nami</h3>
            <p className="text-[#14211e]/85 leading-relaxed">
              Powiedz, jaki masz cel. Zaczniemy od zadań, które dadzą Ci najwięcej.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('zapisy')}
                className="btn-primary"
              >
                Umów lekcję
              </button>
              <button
                type="button"
                onClick={() => onNavigate('arkusze')}
                className="btn-secondary"
              >
                Zobacz arkusze
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
