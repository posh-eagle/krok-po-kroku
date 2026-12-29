import React, { useMemo, useState } from 'react';
import { IntroScrollytelling } from '../components/IntroScrollytelling';
import type { NavOptions, PageRoute } from '../components/Layout';
import {
  DAILY_PROBLEMS,
  PACKAGES,
  TUTORS,
  formatPolishDate,
  getUpcomingSlots,
  type BookingRecord,
  type SampleSheet,
  type SubjectId,
} from '../data/siteData';

interface HomePageProps {
  bookings: BookingRecord[];
  onNavigate: (page: PageRoute, options?: NavOptions) => void;
  onAddToCart: (packageId: string) => void;
  onOpenSample: (subject: SampleSheet['id']) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  bookings,
  onNavigate,
  onAddToCart,
  onOpenSample,
}) => {
  // Deterministic initial problem based on day of year
  const initialProblemIndex = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86_400_000);
    return dayOfYear % DAILY_PROBLEMS.length;
  }, []);

  const [problemIndex, setProblemIndex] = useState(initialProblemIndex);
  const [showSolution, setShowSolution] = useState(false);

  const problem = DAILY_PROBLEMS[problemIndex];
  const featuredPackages = PACKAGES.filter((p) => p.featured);
  const upcomingSlots = useMemo(() => getUpcomingSlots(bookings, 3), [bookings]);

  const handleNextProblem = () => {
    setProblemIndex((prev) => (prev + 1) % DAILY_PROBLEMS.length);
    setShowSolution(false);
  };

  return (
    <div>
      {/* 5-frame scrollytelling hero */}
      <IntroScrollytelling onNavigate={onNavigate} />

      {/* Section: Arkusze preview */}
      <section id="arkusze" className="bg-[var(--papier)] py-20 md:py-28 border-t border-[#14211e]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl space-y-4">
            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold">
              Arkusze, które piszemy sami
            </h2>
            <p className="text-lg text-[#3d4f4a] leading-relaxed">
              Kupujesz raz, drukujesz tyle razy, ile chcesz. Każdy arkusz ma pełne rozwiązania i zasady oceniania.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('arkusze', { anchor: 'probne' })}
                className="btn-secondary"
              >
                Pobierz arkusz pokazowy
              </button>
              <button
                type="button"
                onClick={() => onOpenSample('matematyka')}
                className="text-sm font-semibold text-[#0b8a6f] underline underline-offset-4 hover:text-[#14211e] px-2 py-2 cursor-pointer"
              >
                Podgląd matematyki
              </button>
              <button
                type="button"
                onClick={() => onOpenSample('fizyka')}
                className="text-sm font-semibold text-[#2a1250] underline underline-offset-4 hover:text-[#14211e] px-2 py-2 cursor-pointer"
              >
                Podgląd fizyki
              </button>
            </div>
          </div>

          <div
            id="pakiety-start"
            className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {featuredPackages.map((pkg) => (
              <article
                key={pkg.id}
                className="flex flex-col justify-between bg-white border border-[#14211e]/12 rounded-2xl p-6 sm:p-7 gap-6"
              >
                <div className="space-y-3">
                  <div className="text-sm text-[#3d4f4a]">
                    <span>{pkg.subjectLabel}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="tabular-nums">{pkg.sheetsCount}</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold leading-snug">
                    {pkg.title}
                  </h3>
                  <p className="text-[0.95rem] text-[#3d4f4a] leading-relaxed">
                    {pkg.description}
                  </p>
                </div>

                <div className="pt-5 border-t border-[#14211e]/10 flex items-center justify-between gap-4">
                  <div className="tabular-nums">
                    <span className="font-display font-bold text-2xl text-[#14211e]">
                      {pkg.price} zł
                    </span>
                    {pkg.oldPrice && (
                      <span className="ml-2 text-sm text-[#3d4f4a] line-through">
                        {pkg.oldPrice} zł
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(pkg.id);
                      onNavigate('arkusze', { anchor: 'koszyk' });
                    }}
                    className="btn-primary text-sm px-4"
                  >
                    Do koszyka
                  </button>
                </div>
              </article>
            ))}
          </div>

          <p className="mt-7 text-sm text-[#3d4f4a]">
            Zawartość i ceny pakietów są przykładowe.
          </p>
        </div>
      </section>

      {/* Section: Korepetytorzy & upcoming slots */}
      <section id="korepetytorzy" className="bg-[var(--roz)] py-20 md:py-28 border-t border-[#14211e]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold">
              Uczymy we dwóch, każdy swojego przedmiotu
            </h2>
          </div>

          <div id="osoby" className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {(['matematyka', 'fizyka'] as SubjectId[]).map((id) => {
              const tutor = TUTORS[id];
              return (
                <article
                  key={tutor.id}
                  className="bg-[var(--papier)] border border-[#14211e]/12 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-medium text-[#3d4f4a]">
                          {tutor.subjectLabel}
                        </div>
                        <h3 className="text-2xl sm:text-3xl font-bold mt-1">
                          {tutor.name}
                        </h3>
                      </div>
                      <div
                        className="w-14 h-14 rounded-xl flex items-center justify-center font-display font-extrabold text-xl shrink-0"
                        style={{ backgroundColor: tutor.accentBg, color: tutor.accentInk }}
                        aria-hidden="true"
                      >
                        {tutor.name
                          .split(' ')
                          .map((p) => p[0])
                          .join('')}
                      </div>
                    </div>

                    <p className="font-medium text-[#14211e]">{tutor.role}</p>
                    <p className="text-[#3d4f4a] leading-relaxed">{tutor.bio}</p>
                    <p className="text-sm text-[#3d4f4a] leading-relaxed">{tutor.experience}</p>
                  </div>

                  <div className="pt-5 border-t border-[#14211e]/10 flex flex-wrap items-center justify-between gap-4">
                    <div className="tabular-nums text-sm text-[#3d4f4a]">
                      <strong className="font-display text-xl text-[#14211e]">
                        {tutor.rate} zł
                      </strong>{' '}
                      / 60 min (przykładowo)
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onNavigate(tutor.id)}
                        className="text-sm font-semibold text-[#14211e] underline underline-offset-4 hover:text-[#0b8a6f] cursor-pointer"
                      >
                        Program
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('zapisy', { tutor: tutor.id })}
                        className="btn-primary text-sm px-4"
                      >
                        Umów lekcję
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Upcoming free slots */}
          <div className="mt-16 md:mt-20 space-y-6">
            <h3 className="text-2xl sm:text-3xl font-bold">Najbliższe wolne terminy</h3>
            <div id="terminy" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {upcomingSlots.map((slot) => {
                const isMath = slot.subject === 'matematyka';
                return (
                  <button
                    key={`${slot.subject}-${slot.date}-${slot.time}`}
                    type="button"
                    onClick={() =>
                      onNavigate('zapisy', {
                        tutor: slot.subject,
                        date: slot.date,
                        time: slot.time,
                      })
                    }
                    className="group text-left bg-[var(--papier)] hover:bg-white border border-[#14211e]/12 hover:border-[#14211e]/35 rounded-xl p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer transition-all duration-150"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="text-xs font-medium text-[#3d4f4a]">
                        <span>{isMath ? 'Matematyka' : 'Fizyka'}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{slot.tutorName}</span>
                      </div>
                      <div className="font-semibold text-[#14211e] truncate">
                        {formatPolishDate(slot.date)}
                      </div>
                    </div>
                    <div
                      className="font-display font-bold text-lg tabular-nums px-3 py-1.5 rounded-lg shrink-0"
                      style={{
                        backgroundColor: isMath ? 'var(--niebieski)' : 'var(--lila)',
                        color: isMath ? 'var(--niebieski-deep)' : 'var(--lila-deep)',
                      }}
                    >
                      {slot.time}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('zapisy')}
                className="btn-primary"
              >
                Otwórz kalendarz
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section: Zadanie dnia */}
      <section id="zadanie" className="bg-[var(--papier)] py-20 md:py-28 border-t border-[#14211e]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] gap-10 lg:gap-14 items-start">
          <div className="space-y-4">
            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold">
              Zadanie dnia
            </h2>
            <p className="text-lg text-[#3d4f4a] leading-relaxed">
              Jedno zadanie na dziś. Spróbuj sam, zanim zajrzysz do rozwiązania.
            </p>
            <p className="text-sm text-[#3d4f4a] tabular-nums">
              Zadanie {problemIndex + 1} z {DAILY_PROBLEMS.length} · {problem.topic}
            </p>
          </div>

          <div className="bg-white border border-[#14211e]/12 rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="font-semibold text-sm text-[#0b8a6f]" id="zad-p">
              {problem.subjectLabel}
            </div>
            <p id="zad-tresc" className="text-lg leading-relaxed text-[#14211e]">
              {problem.prompt}
            </p>

            {showSolution && (
              <div
                id="zad-odp"
                className="bg-[var(--papier)] border border-[#14211e]/10 rounded-xl p-5 space-y-2.5 text-[0.97rem] leading-relaxed text-[#14211e]"
              >
                <div className="font-semibold text-sm text-[#3d4f4a]">Rozwiązanie krok po kroku</div>
                <p>{problem.solution}</p>
                <p className="font-semibold pt-2 border-t border-[#14211e]/10">
                  {problem.answer}
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                id="zad-btn"
                type="button"
                aria-controls="zad-odp"
                aria-expanded={showSolution}
                onClick={() => setShowSolution((s) => !s)}
                className="btn-primary"
              >
                {showSolution ? 'Ukryj rozwiązanie' : 'Pokaż rozwiązanie'}
              </button>
              <button
                id="zad-inne"
                type="button"
                onClick={handleNextProblem}
                className="btn-secondary"
              >
                Inne zadanie
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
