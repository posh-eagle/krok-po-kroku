import React from 'react';
import { ExternalLink } from 'lucide-react';
import { MathBridgeHeroSvg, PhysicsOrbitHeroSvg } from '../components/BrandIcons';
import type { NavOptions, PageRoute } from '../components/Layout';
import { SUBJECT_PAGES, TUTORS, type SubjectId } from '../data/siteData';

interface SubjectPageProps {
  subject: SubjectId;
  onNavigate: (page: PageRoute, options?: NavOptions) => void;
}

export const SubjectPage: React.FC<SubjectPageProps> = ({ subject, onNavigate }) => {
  const data = SUBJECT_PAGES[subject];
  const tutor = TUTORS[subject];

  return (
    <div>
      {/* Hero section on subject band color */}
      <section
        className="py-16 md:py-24 border-b border-[#14211e]/10"
        style={{ backgroundColor: data.bandColor }}
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div className="space-y-6">
            <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold text-[#14211e]">
              {data.title}
            </h1>
            <p className="text-lg sm:text-xl text-[#14211e]/85 leading-relaxed max-w-xl">
              {data.lead}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('zapisy', { tutor: subject })}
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

          <div className="w-full max-w-[520px] mx-auto lg:ml-auto">
            {subject === 'matematyka' ? <MathBridgeHeroSvg /> : <PhysicsOrbitHeroSvg />}
          </div>
        </div>
      </section>

      {/* CKE 2026 numbers */}
      <section className="bg-[var(--papier)] py-16 md:py-24 border-b border-[#14211e]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          <h2 className="text-3xl sm:text-4xl font-bold">Matura rozszerzona w liczbach</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {data.stats.map((item) => (
              <div
                key={item.label}
                className="bg-white border border-[#14211e]/10 rounded-2xl p-6 space-y-2"
              >
                <div className="font-display font-extrabold text-4xl sm:text-5xl tabular-nums text-[#14211e]">
                  {item.value}
                </div>
                <p className="text-[0.95rem] text-[#3d4f4a] leading-snug">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Medicine admissions paths */}
      <section className="bg-[var(--roz)] py-16 md:py-24 border-b border-[#14211e]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-3xl sm:text-4xl font-bold">Przydaje się także na medycynie</h2>
            <p className="text-lg text-[#3d4f4a] leading-relaxed">{data.medicineIntro}</p>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.medicinePaths.map((item) => (
              <li
                key={item.university}
                className="bg-[var(--papier)] border border-[#14211e]/12 rounded-2xl p-6 sm:p-7 space-y-3"
              >
                <h3 className="text-xl font-bold">{item.university}</h3>
                <p className="text-[#3d4f4a] leading-relaxed">
                  {item.details}{' '}
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#0b8a6f] underline underline-offset-4 hover:text-[#14211e]"
                  >
                    <span>Źródło</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </p>
              </li>
            ))}
          </ul>

          <p className="text-sm text-[#3d4f4a]">
            Zasady rekrutacji zmieniają się co roku. Przed wyborem rozszerzeń sprawdź uchwałę uczelni.
          </p>
        </div>
      </section>

      {/* Curriculum topics */}
      <section className="bg-[var(--papier)] py-16 md:py-24 border-b border-[#14211e]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          <h2 className="text-3xl sm:text-4xl font-bold">Co przerabiamy</h2>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.topics.map((topic, idx) => (
              <li
                key={topic}
                className="bg-white border border-[#14211e]/10 rounded-xl px-5 py-4 flex items-baseline gap-3.5"
              >
                <span className="font-display font-bold text-sm tabular-nums text-[#3d4f4a]">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <span className="font-medium text-[#14211e]">{topic}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Assigned Tutor */}
      <section className="bg-[var(--roz)] py-16 md:py-24">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <h2 className="text-3xl sm:text-4xl font-bold">Twój korepetytor</h2>

          <article className="max-w-2xl bg-[var(--papier)] border border-[#14211e]/12 rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-[#3d4f4a]">{tutor.subjectLabel}</div>
                <h3 className="text-2xl sm:text-3xl font-bold mt-1">{tutor.name}</h3>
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
            <p className="text-sm text-[#3d4f4a]">{tutor.experience}</p>
            <div className="pt-4 border-t border-[#14211e]/10 flex flex-wrap items-center justify-between gap-4">
              <div className="tabular-nums text-sm text-[#3d4f4a]">
                <strong className="font-display text-xl text-[#14211e]">{tutor.rate} zł</strong> / 60 min (przykładowo)
              </div>
              <button
                type="button"
                onClick={() => onNavigate('zapisy', { tutor: subject })}
                className="btn-primary"
              >
                Umów lekcję z {tutor.name.split(' ')[0]}em
              </button>
            </div>
          </article>

          <p className="text-sm text-[#3d4f4a]">
            Dane o wynikach:{' '}
            <a
              href={data.ckeSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-[#14211e]"
            >
              {data.ckeSourceLabel}
            </a>
            .
          </p>
        </div>
      </section>
    </div>
  );
};
