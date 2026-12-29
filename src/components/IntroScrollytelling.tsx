import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { getMathPercentile } from '../data/siteData';
import type { NavOptions, PageRoute } from './Layout';

interface IntroScrollytellingProps {
  onNavigate: (page: PageRoute, options?: NavOptions) => void;
}

interface DotPoint {
  /** Score percentage 0..100 */
  score: number;
  /** Normalized x on bell curve [0..1] */
  nx: number;
  /** Normalized y height within bell column [0..1] */
  ny: number;
  /** Initial floating angle & radius for frames 0..2 */
  seedAngle: number;
  seedRadius: number;
  seedPhase: number;
}

const FRAME_LABELS = [
  'Start',
  'Matematyka 37%',
  'Fizyka 42%',
  '1 pkt = 1800 osób',
  'Kalkulator',
];

/**
 * Generate 889 deterministic points representing 88 856 students (1 dot = 100 students)
 * following the 2026 CKE extended math score distribution (mean 37%, median 34%).
 */
function generateDistributionDots(count: number): DotPoint[] {
  // Deterministic PRNG (Mulberry32)
  let seed = 20260515;
  const rand = () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // Distribution bin weights across 50 bins (0%..100% by 2%)
  const bins = 50;
  const weights: number[] = [];
  let weightSum = 0;
  for (let i = 0; i < bins; i++) {
    const pct = (i + 0.5) * 2;
    // Skewed realistic CKE extended math curve peaking near 28–34%, tailing toward 98%
    const left = Math.exp(-Math.pow((pct - 26) / 21, 2));
    const right = 0.52 * Math.exp(-Math.pow((pct - 58) / 25, 2));
    const w = Math.max(0.06, left + right);
    weights.push(w);
    weightSum += w;
  }

  const binCounts = weights.map((w) => Math.max(1, Math.round((w / weightSum) * count)));
  const maxBin = Math.max(...binCounts);
  const points: DotPoint[] = [];

  for (let b = 0; b < bins; b++) {
    const nInBin = binCounts[b];
    for (let k = 0; k < nInBin; k++) {
      const score = b * 2 + (rand() * 1.8);
      points.push({
        score,
        nx: (b + 0.5 + (rand() - 0.5) * 0.6) / bins,
        ny: (k + 0.5) / maxBin,
        seedAngle: rand() * Math.PI * 2,
        seedRadius: 0.14 + Math.sqrt(rand()) * 0.42,
        seedPhase: rand() * Math.PI * 2,
      });
    }
  }

  return points;
}

export const IntroScrollytelling: React.FC<IntroScrollytellingProps> = ({ onNavigate }) => {
  const containerRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [activeFrame, setActiveFrame] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [manualScore, setManualScore] = useState<number | null>(null);

  const dots = useMemo(() => generateDistributionDots(889), []);

  // Derived score on Frame 3: either user-scrubbed or driven by scroll inside frame 3
  const autoScore = useMemo(() => {
    // Frame 3 covers scrollProgress roughly 0.58 -> 0.86
    const localT = Math.max(0, Math.min(1, (scrollProgress - 0.58) / 0.25));
    return Math.round((34 + localT * 26) / 2) * 2; // 34% -> 60% in 2% steps
  }, [scrollProgress]);

  const displayedScore = manualScore ?? autoScore;
  const displayedPercentile = getMathPercentile(displayedScore);
  const isDarkFrame = activeFrame === 2 || activeFrame === 3;

  // Scroll listener tracking continuous progress & active narrative frame
  useEffect(() => {
    let rafId = 0;

    const updateFromScroll = () => {
      const section = containerRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      const raw = -rect.top / scrollable;
      const clamped = Math.max(0, Math.min(1, raw));
      setScrollProgress(clamped);

      const frameIndex = Math.min(4, Math.max(0, Math.floor(clamped * 4.999)));
      setActiveFrame(frameIndex);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateFromScroll);
    };

    updateFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Canvas animation renderer synced to activeFrame & displayedScore
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (timeMs: number) => {
      resize();
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const t = reducedMotion ? 0 : timeMs * 0.001;

      ctx.clearRect(0, 0, w, h);

      // Right-biased focal center on wide screens so text on left stays super clean
      const cx = w >= 900 ? w * 0.67 : w * 0.5;
      const cy = w >= 900 ? h * 0.52 : h * 0.68;
      const scale = Math.min(w, h);

      if (activeFrame === 0) {
        // Frame 0: Geometric points + subtle parabolic trajectory on blush canvas
        ctx.save();
        ctx.strokeStyle = 'rgba(20, 33, 30, 0.12)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const span = Math.min(w * 0.56, 560);
        const startX = cx - span / 2;
        const baseY = cy + scale * 0.22;
        ctx.moveTo(startX, baseY);
        ctx.quadraticCurveTo(cx, cy - scale * 0.48, startX + span, baseY);
        ctx.stroke();

        // Orbiting geometric constellation points
        for (let i = 0; i < 64; i++) {
          const d = dots[i * 12];
          const angle = d.seedAngle + t * (0.14 + (i % 5) * 0.03);
          const rx = span * 0.44 * d.seedRadius;
          const ry = scale * 0.3 * d.seedRadius;
          const x = cx + Math.cos(angle) * rx;
          const y = cy + Math.sin(angle) * ry;
          ctx.beginPath();
          ctx.arc(x, y, i % 7 === 0 ? 5.5 : 3.2, 0, Math.PI * 2);
          ctx.fillStyle =
            i % 9 === 0
              ? '#0b8a6f'
              : i % 7 === 0
                ? '#e8590c'
                : 'rgba(20, 33, 30, 0.22)';
          ctx.fill();
        }

        // Focal ink point riding the parabola
        const u = 0.5 + 0.34 * Math.sin(t * 0.7);
        const px = (1 - u) * (1 - u) * startX + 2 * (1 - u) * u * cx + u * u * (startX + span);
        const py =
          (1 - u) * (1 - u) * baseY +
          2 * (1 - u) * u * (cy - scale * 0.48) +
          u * u * baseY;
        ctx.beginPath();
        ctx.arc(px, py, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#14211e';
        ctx.fill();
        ctx.restore();
      } else if (activeFrame === 1) {
        // Frame 1: Mathematics blue parabolic arch + 37% benchmark
        ctx.save();
        const span = Math.min(w * 0.56, 560);
        const x0 = cx - span / 2;
        const y0 = cy + scale * 0.22;
        const apexY = cy - scale * 0.38;

        // Vertical hangers
        ctx.strokeStyle = 'rgba(35, 66, 168, 0.28)';
        ctx.lineWidth = 2;
        for (let i = 1; i <= 11; i++) {
          const u = i / 12;
          const x = x0 + u * span;
          const yArc = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * apexY + u * u * y0;
          ctx.beginPath();
          ctx.moveTo(x, yArc);
          ctx.lineTo(x, y0);
          ctx.stroke();
        }

        // Parabolic arch
        ctx.strokeStyle = '#2342a8';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(cx, apexY, x0 + span, y0);
        ctx.stroke();

        // Deck
        ctx.fillStyle = '#182f80';
        ctx.fillRect(x0 - 14, y0, span + 28, 10);

        // Moving dot climbing above 37%
        const u = 0.37 + 0.26 * (0.5 + 0.5 * Math.sin(t * 0.8));
        const px = x0 + u * span;
        const py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * apexY + u * u * y0;
        ctx.beginPath();
        ctx.arc(px, py, 11, 0, Math.PI * 2);
        ctx.fillStyle = '#14211e';
        ctx.fill();
        ctx.restore();
      } else if (activeFrame === 2) {
        // Frame 2: Physics orbital ellipses & velocity vector on deep dark ink
        ctx.save();
        const planetR = Math.min(scale * 0.14, 72);
        const rx = planetR * 2.3;
        const ry = planetR * 0.78;

        // Back orbit arc
        ctx.translate(cx, cy);
        ctx.rotate(-0.28);

        ctx.strokeStyle = 'rgba(222, 208, 251, 0.32)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, Math.PI, Math.PI * 2);
        ctx.stroke();

        // Planet body
        ctx.beginPath();
        ctx.arc(0, 0, planetR, 0, Math.PI * 2);
        ctx.fillStyle = '#8ea6ea';
        ctx.fill();

        // Soft emerald surface band
        ctx.beginPath();
        ctx.arc(-planetR * 0.22, -planetR * 0.15, planetR * 0.42, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(169, 224, 189, 0.75)';
        ctx.fill();

        // Front orbit arc
        ctx.strokeStyle = '#ded0fb';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI);
        ctx.stroke();

        // Orbiting satellite + orange tangent velocity vector
        const theta = 0.55 + t * 0.65;
        const sx = Math.cos(theta) * rx;
        const sy = Math.sin(theta) * ry;
        const vx = -Math.sin(theta) * rx;
        const vy = Math.cos(theta) * ry;
        const vLen = Math.hypot(vx, vy) || 1;
        const vecLen = 58;
        const ex = sx + (vx / vLen) * vecLen;
        const ey = sy + (vy / vLen) * vecLen;

        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(sx, sy, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.restore();
      } else if (activeFrame === 3) {
        // Frame 3: 889 dots CKE 2026 distribution (each dot = 100 students)
        ctx.save();
        const plotW = w >= 900 ? Math.min(w * 0.46, 560) : Math.min(w * 0.88, 520);
        const plotH = w >= 900 ? Math.min(h * 0.52, 340) : Math.min(h * 0.34, 240);
        const left = w >= 900 ? w * 0.48 : (w - plotW) / 2;
        const bottom = w >= 900 ? h * 0.76 : h * 0.87;

        // Baseline axis
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(left, bottom + 8);
        ctx.lineTo(left + plotW, bottom + 8);
        ctx.stroke();

        // Threshold vertical line
        const threshX = left + (displayedScore / 100) * plotW;
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(threshX, bottom - plotH - 18);
        ctx.lineTo(threshX, bottom + 8);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw all 889 dots
        const radius = w >= 900 ? 3.2 : 2.3;
        for (let i = 0; i < dots.length; i++) {
          const d = dots[i];
          const x = left + d.nx * plotW;
          const y = bottom - d.ny * plotH;
          const passed = d.score <= displayedScore;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fillStyle = passed ? '#e8590c' : 'rgba(244, 247, 245, 0.32)';
          ctx.fill();
        }

        // Axis labels
        ctx.fillStyle = 'rgba(244, 247, 245, 0.62)';
        ctx.font = '500 12px Figtree, sans-serif';
        ctx.fillText('0%', left, bottom + 26);
        ctx.fillText('34% (mediana)', left + plotW * 0.34 - 36, bottom + 26);
        ctx.fillText('100%', left + plotW - 28, bottom + 26);
        ctx.restore();
      } else {
        // Frame 4: Mint horizon stepping toward target
        ctx.save();
        const span = Math.min(w * 0.56, 540);
        const startX = cx - span / 2;
        const baseY = cy + scale * 0.16;

        ctx.strokeStyle = 'rgba(20, 33, 30, 0.25)';
        ctx.lineWidth = 3;
        ctx.setLineDash([4, 10]);
        ctx.beginPath();
        ctx.moveTo(startX, baseY);
        ctx.quadraticCurveTo(cx, cy - scale * 0.36, startX + span, baseY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Solid built arch segment
        ctx.strokeStyle = '#0b8a6f';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(startX, baseY);
        ctx.quadraticCurveTo(startX + span * 0.35, cy - scale * 0.24, cx + span * 0.12, cy - scale * 0.08);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx + span * 0.12, cy - scale * 0.08, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#14211e';
        ctx.fill();
        ctx.restore();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [activeFrame, displayedScore, dots]);

  const jumpToFrame = (idx: number) => {
    const target = frameRefs.current[idx];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const bgByFrame = ['#ffe6ea', '#c8d8fc', '#14211e', '#14211e', '#c4f0d4'];

  return (
    <section
      ref={containerRef}
      aria-label="Wprowadzenie"
      className="relative"
      style={{
        backgroundColor: bgByFrame[activeFrame],
        transition: 'background-color 350ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Sticky full-viewport interactive canvas behind the scrolling story frames */}
      <div className="sticky top-16 md:top-[72px] h-[calc(100vh-64px)] md:h-[calc(100vh-72px)] overflow-hidden pointer-events-none">
        <canvas
          ref={canvasRef}
          id="rysunek"
          aria-hidden="true"
          className="w-full h-full block"
        />

        {/* Chapter jump navigation (clickable) */}
        <div className="pointer-events-auto hidden md:flex flex-col gap-2 absolute right-6 top-1/2 -translate-y-1/2 z-20">
          {FRAME_LABELS.map((label, idx) => {
            const active = activeFrame === idx;
            return (
              <button
                key={label}
                type="button"
                onClick={() => jumpToFrame(idx)}
                aria-label={`Przejdź do sekcji: ${label}`}
                aria-current={active ? 'step' : undefined}
                className={`group flex items-center justify-end gap-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                  isDarkFrame
                    ? active
                      ? 'text-white'
                      : 'text-white/45 hover:text-white/80'
                    : active
                      ? 'text-[#14211e]'
                      : 'text-[#14211e]/45 hover:text-[#14211e]/85'
                }`}
              >
                <span className="hidden lg:inline">{label}</span>
                <span
                  className={`block h-2 rounded-full transition-all duration-200 ${
                    active
                      ? isDarkFrame
                        ? 'w-7 bg-[#f97316]'
                        : 'w-7 bg-[#14211e]'
                      : isDarkFrame
                        ? 'w-2 bg-white/35'
                        : 'w-2 bg-[#14211e]/30'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Narrative frames positioned cleanly over the sticky canvas */}
      <div className="relative z-10 -mt-[calc(100vh-64px)] md:-mt-[calc(100vh-72px)]">
        {/* Frame 0 */}
        <div
          ref={(el) => {
            frameRefs.current[0] = el;
          }}
          className="min-h-[calc(100vh-72px)] max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col justify-between py-12 md:py-20"
        >
          <div className="my-auto max-w-xl space-y-6">
            <h1 className="text-5xl sm:text-6xl lg:text-[4.25rem] font-extrabold text-[#14211e]">
              Punkt po punkcie
            </h1>
            <p className="text-lg sm:text-xl text-[#14211e]/85 leading-relaxed max-w-lg">
              Korepetycje online z matematyki i fizyki oraz autorskie arkusze do matury rozszerzonej.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('zapisy')}
                className="btn-primary"
              >
                Umów lekcję
              </button>
              <button
                type="button"
                onClick={() => onNavigate('home', { anchor: 'arkusze' })}
                className="btn-secondary"
              >
                Zobacz arkusze
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => jumpToFrame(1)}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#14211e]/70 hover:text-[#14211e] w-fit cursor-pointer"
          >
            <ArrowDown className="w-4 h-4" />
            <span>Przewiń, aby zobaczyć dane CKE 2026</span>
          </button>
        </div>

        {/* Frame 1: Mathematics 37% */}
        <div
          ref={(el) => {
            frameRefs.current[1] = el;
          }}
          className="min-h-[85vh] max-w-[1200px] mx-auto px-4 sm:px-6 flex items-center py-16"
        >
          <div className="max-w-lg space-y-5 bg-[#c8d8fc]/80 md:bg-transparent backdrop-blur-xs md:backdrop-blur-none p-5 md:p-0 rounded-2xl">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#14211e]">
              Dokąd prowadzi matematyka?
            </h2>
            <div
              id="l-mat"
              className="font-display font-extrabold text-6xl sm:text-7xl text-[#2342a8] tabular-nums"
            >
              37%
            </div>
            <p className="text-base sm:text-lg font-medium text-[#14211e]">
              Tyle wyniosła średnia z matury rozszerzonej w 2026 roku.
            </p>
            <p className="text-base text-[#14211e]/80 leading-relaxed">
              Informatyka, ekonomia, budownictwo. Tam, gdzie liczy się rozszerzenie, każdy punkt ponad średnią przesuwa Cię w górę listy.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('matematyka')}
                className="btn-secondary"
              >
                Zobacz matematykę
              </button>
            </div>
          </div>
        </div>

        {/* Frame 2: Physics 42% (Dark) */}
        <div
          ref={(el) => {
            frameRefs.current[2] = el;
          }}
          className="min-h-[85vh] max-w-[1200px] mx-auto px-4 sm:px-6 flex items-center py-16"
        >
          <div className="max-w-lg space-y-5 text-[#f4f7f5] bg-[#14211e]/85 md:bg-transparent p-5 md:p-0 rounded-2xl">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
              Co otwiera przed Tobą fizyka?
            </h2>
            <div
              id="l-fiz"
              className="font-display font-extrabold text-6xl sm:text-7xl text-[#ded0fb] tabular-nums"
            >
              42%
            </div>
            <p className="text-base sm:text-lg font-medium text-white">
              Średnia z matury rozszerzonej w 2026 roku.
            </p>
            <p className="text-base text-[#f4f7f5]/80 leading-relaxed tracking-[0.01em]">
              Otwiera nie tylko politechnikę. Na lekarskim UMK w Bydgoszczy wystarczą rozszerzona matematyka i fizyka, bez biologii i chemii.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('fizyka')}
                className="btn-secondary-dark"
              >
                Zobacz fizykę
              </button>
            </div>
          </div>
        </div>

        {/* Frame 3: 1 point = ~1800 students (Dark + Interactive CKE Distribution) */}
        <div
          ref={(el) => {
            frameRefs.current[3] = el;
          }}
          className="min-h-[95vh] max-w-[1200px] mx-auto px-4 sm:px-6 flex items-start md:items-center py-16"
        >
          <div className="max-w-md space-y-5 text-[#f4f7f5] bg-[#14211e]/85 md:bg-transparent p-5 md:p-0 rounded-2xl">
            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-white">
              Jeden punkt to około 1800 osób
            </h2>

            <div className="flex items-baseline gap-8 pt-1">
              <div>
                <div
                  id="o-wynik"
                  className="font-display font-extrabold text-5xl sm:text-6xl text-[#f97316] tabular-nums"
                >
                  {displayedScore}%
                </div>
                <div className="text-sm text-[#f4f7f5]/70 mt-1">wynik</div>
              </div>
              <div>
                <div
                  id="o-centyl"
                  className="font-display font-extrabold text-5xl sm:text-6xl text-white tabular-nums"
                >
                  {displayedPercentile}
                </div>
                <div className="text-sm text-[#f4f7f5]/70 mt-1">centyl</div>
              </div>
            </div>

            <div className="pt-1 space-y-2">
              <label
                htmlFor="intro-score-slider"
                className="flex items-center justify-between text-xs text-[#f4f7f5]/75"
              >
                <span>Przesuń, aby sprawdzić swój wynik</span>
                <span className="tabular-nums font-semibold text-white">
                  {Math.round(displayedScore / 2)} / 50 pkt
                </span>
              </label>
              <input
                id="intro-score-slider"
                type="range"
                min={10}
                max={96}
                step={2}
                value={displayedScore}
                onChange={(e) => setManualScore(Number(e.target.value))}
                className="w-full accent-[#e8590c] cursor-pointer"
              />
            </div>

            <p className="text-base text-[#f4f7f5]/85 leading-relaxed tracking-[0.01em]">
              Każda kropka to jedna na sto osób, które pisały rozszerzoną matematykę w 2026 roku. Pomarańczowe masz już za sobą.
            </p>
            <p className="text-xs text-[#f4f7f5]/60 leading-relaxed">
              Średnio między wynikiem 34% a 60%. Centyle: CKE. Kształt krzywej jest modelem.
            </p>
          </div>
        </div>

        {/* Frame 4: Calculator Bridge CTA */}
        <div
          ref={(el) => {
            frameRefs.current[4] = el;
          }}
          className="min-h-[75vh] max-w-[1200px] mx-auto px-4 sm:px-6 flex items-center py-16"
        >
          <div className="max-w-lg space-y-6">
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#14211e]">
              Ile zmieni jeden punkt?
            </h2>
            <p className="text-lg text-[#14211e]/80 leading-relaxed">
              Sprawdź, ilu punktów z arkusza brakuje Ci do wymarzonego kierunku na PWr, PW lub UMK.
            </p>
            <div>
              <button
                type="button"
                onClick={() => onNavigate('kalkulator')}
                className="btn-primary text-base px-7 py-3.5"
              >
                Oblicz swój wynik
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
