import React, { useEffect, useState } from 'react';
import { Printer, X } from 'lucide-react';
import {
  BrandLogoSvg,
  CalculatorNavIcon,
  MathNavIcon,
  PhysicsNavIcon,
  SheetsNavIcon,
  TutorsNavIcon,
} from './BrandIcons';
import { CONTACT_EMAIL, type SampleSheet } from '../data/siteData';

export type PageRoute = 'home' | 'matematyka' | 'fizyka' | 'arkusze' | 'kalkulator' | 'zapisy';

export interface NavOptions {
  anchor?: string;
  tutor?: 'matematyka' | 'fizyka';
  date?: string;
  time?: string;
}

interface LayoutProps {
  currentPage: PageRoute;
  cartCount: number;
  onNavigate: (page: PageRoute, options?: NavOptions) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: string;
  page: PageRoute;
  anchor?: string;
  desktopLabel: string;
  mobileLabel: string;
  accent: string;
  icon: React.FC<{ className?: string }>;
}> = [
  {
    id: 'matematyka',
    page: 'matematyka',
    desktopLabel: 'Matematyka',
    mobileLabel: 'Matma',
    accent: 'var(--niebieski-deep)',
    icon: MathNavIcon,
  },
  {
    id: 'fizyka',
    page: 'fizyka',
    desktopLabel: 'Fizyka',
    mobileLabel: 'Fizyka',
    accent: 'var(--lila-deep)',
    icon: PhysicsNavIcon,
  },
  {
    id: 'arkusze',
    page: 'arkusze',
    desktopLabel: 'Arkusze',
    mobileLabel: 'Arkusze',
    accent: 'var(--pomarancz-accent)',
    icon: SheetsNavIcon,
  },
  {
    id: 'korepetytorzy',
    page: 'home',
    anchor: 'korepetytorzy',
    desktopLabel: 'Korepetytorzy',
    mobileLabel: 'O nas',
    accent: 'var(--morski)',
    icon: TutorsNavIcon,
  },
  {
    id: 'kalkulator',
    page: 'kalkulator',
    desktopLabel: 'Kalkulator',
    mobileLabel: 'Kalkulator',
    accent: 'var(--mieta-deep)',
    icon: CalculatorNavIcon,
  },
];

export const Layout: React.FC<LayoutProps> = ({
  currentPage,
  cartCount,
  onNavigate,
  children,
}) => {
  return (
    <div className="min-h-screen flex flex-col pb-[62px] md:pb-0">
      <a className="skip-link" href="#tresc">
        Przejdź do treści
      </a>

      {/* Top Bar: 3-zone contract on desktop, clean 2-end bar on mobile */}
      <header className="sticky top-0 z-40 bg-[#ffe6ea]/92 backdrop-blur-md border-b border-[#14211e]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 md:h-[72px] flex items-center justify-between gap-6 md:gap-8">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            aria-label="Punkt po punkcie, strona główna"
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer group"
          >
            <BrandLogoSvg className="w-8 h-8 md:w-9 md:h-9 shrink-0 transition-transform duration-150 group-hover:scale-[1.03]" />
            <span className="font-display font-bold text-lg md:text-xl tracking-tight text-[#14211e] whitespace-nowrap shrink-0">
              Punkt po punkcie
            </span>
          </button>

          {/* Zone 2: 5 concise single-line nav links (desktop) */}
          <nav aria-label="Główne menu" className="hidden md:flex items-center gap-6 lg:gap-7">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.anchor === undefined && currentPage === item.page;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.page, item.anchor ? { anchor: item.anchor } : undefined)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative inline-flex items-center gap-1.5 py-2 text-[0.95rem] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                    isActive
                      ? 'text-[#14211e] font-semibold'
                      : 'text-[#14211e]/75 hover:text-[#14211e]'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span>{item.desktopLabel}</span>
                  {item.id === 'arkusze' && cartCount > 0 && (
                    <span className="tabular-nums text-xs font-semibold text-[#e8590c]">
                      ({cartCount})
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 -bottom-0.5 h-[2.5px] rounded-full transition-opacity duration-150 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{ backgroundColor: item.accent }}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('zapisy')}
              className="btn-primary text-sm md:text-[0.95rem] px-4 md:px-5"
            >
              Zapisz się
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="tresc" className="flex-1">
        {children}
      </main>

      {/* Footer matching exact structure of attached HTML */}
      <footer className="bg-[#14211e] text-[#f4f7f5] py-14 md:py-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr] gap-10 md:gap-12">
          <div className="flex flex-col gap-4 max-w-sm">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2.5 text-left w-fit cursor-pointer"
            >
              <BrandLogoSvg className="w-9 h-9 shrink-0" />
              <span className="font-display font-bold text-xl tracking-tight text-white">
                Punkt po punkcie
              </span>
            </button>
            <p className="text-[#f4f7f5]/75 text-[0.95rem] leading-relaxed">
              Korepetycje online i arkusze do matury rozszerzonej z matematyki i fizyki.
            </p>
            <p className="text-[0.95rem]">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="text-[#a9e0bd] underline underline-offset-4 hover:text-white transition-colors"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>

          <nav aria-label="Menu w stopce" className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => onNavigate('matematyka')}
              className="text-left text-[#f4f7f5]/80 hover:text-white transition-colors w-fit cursor-pointer"
            >
              Matematyka
            </button>
            <button
              type="button"
              onClick={() => onNavigate('fizyka')}
              className="text-left text-[#f4f7f5]/80 hover:text-white transition-colors w-fit cursor-pointer"
            >
              Fizyka
            </button>
            <button
              type="button"
              onClick={() => onNavigate('arkusze')}
              className="text-left text-[#f4f7f5]/80 hover:text-white transition-colors w-fit cursor-pointer"
            >
              Arkusze
            </button>
          </nav>

          <nav aria-label="Menu w stopce, dalej" className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => onNavigate('home', { anchor: 'korepetytorzy' })}
              className="text-left text-[#f4f7f5]/80 hover:text-white transition-colors w-fit cursor-pointer"
            >
              Korepetytorzy
            </button>
            <button
              type="button"
              onClick={() => onNavigate('zapisy')}
              className="text-left text-[#f4f7f5]/80 hover:text-white transition-colors w-fit cursor-pointer"
            >
              Zapisy na zajęcia
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home', { anchor: 'zadanie' })}
              className="text-left text-[#f4f7f5]/80 hover:text-white transition-colors w-fit cursor-pointer"
            >
              Zadanie dnia
            </button>
            <button
              type="button"
              onClick={() => onNavigate('kalkulator')}
              className="text-left text-[#f4f7f5]/80 hover:text-white transition-colors w-fit cursor-pointer"
            >
              Kalkulator wyniku
            </button>
          </nav>
        </div>
      </footer>

      {/* Mobile Bottom Dock (compact <= 58px to respect mobile sticky budget) */}
      <nav
        aria-label="Menu mobilne"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#fcfaf6]/95 backdrop-blur-md border-t border-[#14211e]/12 px-1"
      >
        <div className="grid grid-cols-5 h-[58px]">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.anchor === undefined && currentPage === item.page;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.page, item.anchor ? { anchor: item.anchor } : undefined)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer transition-colors ${
                  isActive ? 'text-[#14211e] font-semibold' : 'text-[#14211e]/65'
                }`}
              >
                <Icon className="w-[19px] h-[19px]" />
                <span className="truncate max-w-full">{item.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

interface SampleSheetModalProps {
  sheet: SampleSheet | null;
  onClose: () => void;
}

export const SampleSheetModal: React.FC<SampleSheetModalProps> = ({ sheet, onClose }) => {
  const [showSolutions, setShowSolutions] = useState(true);

  useEffect(() => {
    if (!sheet) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sheet, onClose]);

  if (!sheet) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#14211e]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sample-modal-title"
      onClick={onClose}
    >
      <div
        className="printable-sheet relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white text-[#14211e] rounded-2xl shadow-2xl border border-[#14211e]/15"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-4 bg-[#fcfaf6] border-b border-[#14211e]/12">
          <div className="text-sm text-[#3d4f4a]">
            <span>{sheet.code}</span>
            <span aria-hidden="true"> · </span>
            <span>{sheet.duration}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSolutions((v) => !v)}
              className="btn-secondary text-sm px-3.5 py-1.5 min-h-[38px]"
            >
              {showSolutions ? 'Ukryj rozwiązania' : 'Pokaż rozwiązania'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-primary text-sm px-3.5 py-1.5 min-h-[38px]"
            >
              <Printer className="w-4 h-4" />
              <span>Drukuj / PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Zamknij podgląd arkusza"
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg hover:bg-[#14211e]/8 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-9 space-y-8">
          <div className="border-b border-[#14211e]/15 pb-6 space-y-2">
            <div className="text-sm text-[#3d4f4a]">
              Punkt po punkcie · Arkusz pokazowy · Maks. {sheet.maxPoints} pkt w pełnej wersji
            </div>
            <h2 id="sample-modal-title" className="text-2xl sm:text-3xl font-bold">
              {sheet.title}
            </h2>
            <p className="text-[#3d4f4a]">{sheet.subtitle}</p>
          </div>

          <div className="space-y-8">
            {sheet.tasks.map((task) => (
              <article
                key={task.number}
                className="space-y-4 pb-8 border-b border-[#14211e]/10 last:border-b-0 last:pb-0"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-xl font-bold">{task.number}</h3>
                  <div className="text-sm text-[#3d4f4a] tabular-nums">
                    <span>{task.topic}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-semibold text-[#14211e]">0–{task.points} pkt</span>
                  </div>
                </div>
                <p className="text-[1.03rem] leading-relaxed">{task.prompt}</p>

                {showSolutions && (
                  <div className="bg-[#fcfaf6] border border-[#14211e]/10 rounded-xl p-5 space-y-4">
                    <div>
                      <h4 className="font-semibold text-sm text-[#0b8a6f] mb-2">
                        Zasady oceniania (CKE)
                      </h4>
                      <ul className="list-disc pl-5 space-y-1 text-sm text-[#14211e]/85">
                        {task.rubric.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-[#14211e] mb-2">
                        Wzorcowe rozwiązanie
                      </h4>
                      <ol className="list-decimal pl-5 space-y-1.5 text-sm leading-relaxed text-[#14211e]/90">
                        {task.solution.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ol>
                      <p className="mt-3 pt-3 border-t border-[#14211e]/10 text-sm font-semibold">
                        Odpowiedź: {task.answer}
                      </p>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
