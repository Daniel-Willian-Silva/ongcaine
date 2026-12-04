import gsap from 'gsap';
import { useState } from 'react';

export type PuzzleColorKey = 'blue' | 'yellow' | 'red' | 'teal';

export const PUZZLE_PALETTE: Record<
  PuzzleColorKey,
  {
    fill: string;
    bgSolid: string;
    bgHover: string;
    bgSoft: string;
    border: string;
    textOnSolid: string;
    accentText: string;
    topBar: string;
  }
> = {
  blue: {
    fill: '#2563EB',
    bgSolid: 'bg-blue-600 dark:bg-blue-600',
    bgHover: 'hover:bg-blue-700',
    bgSoft: 'bg-blue-50 dark:bg-blue-950/60',
    border: 'border-blue-300 dark:border-blue-700',
    textOnSolid: 'text-white',
    accentText: 'text-blue-700 dark:text-blue-300',
    topBar: 'bg-blue-600',
  },
  yellow: {
    fill: '#F59E0B',
    bgSolid: 'bg-amber-400 dark:bg-amber-400',
    bgHover: 'hover:bg-amber-500',
    bgSoft: 'bg-amber-50 dark:bg-amber-950/45',
    border: 'border-amber-300 dark:border-amber-700',
    textOnSolid: 'text-slate-950',
    accentText: 'text-amber-800 dark:text-amber-300',
    topBar: 'bg-amber-400',
  },
  red: {
    fill: '#E11D48',
    bgSolid: 'bg-rose-600 dark:bg-rose-600',
    bgHover: 'hover:bg-rose-700',
    bgSoft: 'bg-rose-50 dark:bg-rose-950/50',
    border: 'border-rose-300 dark:border-rose-700',
    textOnSolid: 'text-white',
    accentText: 'text-rose-700 dark:text-rose-300',
    topBar: 'bg-rose-600',
  },
  teal: {
    fill: '#0D9488',
    bgSolid: 'bg-teal-600 dark:bg-teal-600',
    bgHover: 'hover:bg-teal-700',
    bgSoft: 'bg-teal-50 dark:bg-teal-950/50',
    border: 'border-teal-300 dark:border-teal-700',
    textOnSolid: 'text-white',
    accentText: 'text-teal-700 dark:text-teal-300',
    topBar: 'bg-teal-600',
  },
};

export const PUZZLE_CYCLE: PuzzleColorKey[] = ['blue', 'yellow', 'red', 'teal'];

/**
 * Peça vetorial de quebra-cabeça inspirada nos símbolos de inclusão e autismo.
 */
export function PuzzlePieceIcon({
  color = 'blue',
  className = 'w-10 h-10',
}: {
  color?: PuzzleColorKey;
  className?: string;
}) {
  const fill = PUZZLE_PALETTE[color].fill;

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M20 22 H40 C40 12 60 12 60 22 H78 V40 C88 40 88 60 78 60 V78 H60 C60 68 40 68 40 78 H20 V60 C10 60 10 40 20 40 Z"
        fill={fill}
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Decoração flutuante com peças de quebra-cabeça em movimento suave via GSAP (`[data-puzzle-float]`).
 * Totalmente decorativa (`aria-hidden="true"`) e sem obstruir textos ou imagens.
 */
export function FloatingPuzzleDecor() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden"
    >
      <div
        data-puzzle-float="1"
        className="absolute -top-3 left-6 opacity-80 dark:opacity-55"
      >
        <PuzzlePieceIcon color="yellow" className="w-12 h-12 sm:w-14 sm:h-14 -rotate-12" />
      </div>
      <div
        data-puzzle-float="2"
        className="hidden md:block absolute top-14 right-8 opacity-75 dark:opacity-50"
      >
        <PuzzlePieceIcon color="red" className="w-14 h-14 rotate-12" />
      </div>
      <div
        data-puzzle-float="3"
        className="hidden lg:block absolute bottom-8 left-[42%] opacity-70 dark:opacity-45"
      >
        <PuzzlePieceIcon color="teal" className="w-11 h-11 rotate-6" />
      </div>
    </div>
  );
}

export interface PuzzleValueItem {
  id: string;
  color: PuzzleColorKey;
  title: string;
  summary: string;
}

/**
 * Mosaico interativo de 4 peças coloridas de quebra-cabeça:
 * ao clicar ou focar qualquer peça, ela faz um encaixe animado (GSAP) e exibe o resumo correspondente.
 */
export function InteractivePuzzleStrip({ items }: { items: PuzzleValueItem[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  const triggerBounce = (el: HTMLElement | null) => {
    if (!el || typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(
      el,
      { scale: 0.94, rotation: -3 },
      { scale: 1, rotation: 0, duration: 0.42, ease: 'back.out(2)', clearProps: 'transform' },
    );
  };

  const activeItem = items[activeIndex] || items[0];

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="Pilares da inclusão ONG CAINE"
        className="grid grid-cols-2 sm:grid-cols-4 gap-3"
      >
        {items.map((item, idx) => {
          const palette = PUZZLE_PALETTE[item.color];
          const isActive = idx === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`puzzle-pillar-detail-${item.id}`}
              onClick={(e) => {
                setActiveIndex(idx);
                triggerBounce(e.currentTarget);
              }}
              className={`group flex items-center gap-2.5 px-3.5 py-2.5 min-h-[48px] rounded-xl border-2 text-left transition-transform duration-150 ${
                isActive
                  ? `${palette.bgSolid} ${palette.textOnSolid} border-slate-900/20 dark:border-white/30 shadow-sm -translate-y-0.5`
                  : `bg-white dark:bg-slate-900 ${palette.border} text-slate-900 dark:text-slate-100 hover:-translate-y-0.5`
              }`}
            >
              <PuzzlePieceIcon color={item.color} className="w-7 h-7 shrink-0 drop-shadow-xs" />
              <span className="text-xs sm:text-sm font-semibold leading-tight truncate">
                {item.title}
              </span>
            </button>
          );
        })}
      </div>

      {activeItem && (
        <div
          id={`puzzle-pillar-detail-${activeItem.id}`}
          role="tabpanel"
          className={`rounded-xl border ${PUZZLE_PALETTE[activeItem.color].border} ${PUZZLE_PALETTE[activeItem.color].bgSoft} px-4 py-3 text-sm text-slate-800 dark:text-slate-100 flex items-center gap-3`}
        >
          <PuzzlePieceIcon color={activeItem.color} className="w-6 h-6 shrink-0" />
          <p className="leading-snug">{activeItem.summary}</p>
        </div>
      )}
    </div>
  );
}
