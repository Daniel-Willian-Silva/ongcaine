import { useState, type ReactNode } from 'react';
import { resolveProjectPhoto } from '../assets/mediaCatalog';
import type { ProjectCategory } from '../services/firestoreData';

/**
 * Moldura fotográfica de galeria com fallback vetorial resiliente (política zero-imagem-quebrada).
 * Permite sobreposição medida (scrim ≥ 4.5:1) opcional na base da fotografia.
 */
export function EditorialPhotoFrame({
  src,
  alt,
  caption,
  aspectClass = 'aspect-[4/3]',
  priority = false,
  className = '',
  overlay,
}: {
  src: string;
  alt: string;
  caption?: string;
  aspectClass?: string;
  priority?: boolean;
  className?: string;
  overlay?: ReactNode;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`flex flex-col ${className}`}>
      <div
        className={`relative w-full ${aspectClass} overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900`}
      >
        {!failed ? (
          <img
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-100 dark:bg-slate-900">
            <svg viewBox="0 0 120 60" className="w-24 h-12 mb-3" aria-hidden="true">
              <path
                d="M10 50 C 30 15, 90 15, 110 50"
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M24 52 C 42 26, 78 26, 96 52"
                fill="none"
                stroke="#0F766E"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 max-w-[24ch]">
              {alt}
            </p>
          </div>
        )}

        {overlay && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent pt-16 pb-5 px-5 sm:px-6 text-white">
            {overlay}
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-xs font-display italic text-slate-500 dark:text-slate-400 leading-relaxed">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Capa visual para vitrines e arquivos de projetos.
 * Prioriza foto personalizada do Firestore, seguida pelo acervo documental e SVG geométrico de respaldo.
 */
export function ProjectVisualBanner({
  projectId,
  category,
  title,
  image,
  aspectClass = 'aspect-[16/10]',
}: {
  projectId?: string;
  category: ProjectCategory;
  title: string;
  image?: string;
  aspectClass?: string;
}) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = image || resolveProjectPhoto(projectId, category);

  if (resolvedSrc && !failed) {
    return (
      <div
        className={`${aspectClass} w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900`}
      >
        <img
          src={resolvedSrc}
          alt={title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const paletteMap: Record<ProjectCategory, { bg: string; accent: string; secondary: string }> = {
    esporte_inclusivo: { bg: '#EFF6FF', accent: '#1D4ED8', secondary: '#0F766E' },
    neurodiversidade: { bg: '#F0FDFA', accent: '#0F766E', secondary: '#1D4ED8' },
    comunitario: { bg: '#F8FAFC', accent: '#1E40AF', secondary: '#D97706' },
    saude: { bg: '#ECFDF5', accent: '#0F766E', secondary: '#1D4ED8' },
    educacao: { bg: '#EFF6FF', accent: '#1D4ED8', secondary: '#B45309' },
  };
  const colors = paletteMap[category] || paletteMap.comunitario;

  return (
    <div
      className={`${aspectClass} w-full rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex items-center justify-center p-4`}
      style={{ backgroundColor: colors.bg }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 320 180" className="w-full h-full">
        <circle cx="84" cy="90" r="46" fill={colors.accent} opacity="0.14" />
        <circle cx="236" cy="76" r="52" fill={colors.secondary} opacity="0.16" />
        <path
          d="M42 132 Q 160 40 278 132"
          fill="none"
          stroke={colors.accent}
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M72 142 Q 160 72 248 142"
          fill="none"
          stroke={colors.secondary}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="160" cy="64" r="12" fill={colors.secondary} />
      </svg>
    </div>
  );
}
