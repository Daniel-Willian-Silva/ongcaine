import { ExternalLink } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { TRANSLATIONS } from '../i18n/translations';
import { LOGO_SRC } from './Header';

interface FooterProps {
  onNavigate: (target: string) => void;
}

export const OFFICIAL_CHANNELS = {
  whatsapp: 'https://wa.me/5581983223220',
  instagram: 'https://www.instagram.com/ongcaine/',
  facebook: 'https://www.facebook.com/ongcaineoficial',
  linktree: 'https://linktr.ee/ONGCAINE',
  reference: 'https://ongcaine.vercel.app/',
};

/**
 * Rodapé institucional com faixa do quebra-cabeça, navegação e canais oficiais verificados.
 */
export function Footer({ onNavigate }: FooterProps) {
  const { language } = usePreferences();
  const t = TRANSLATIONS[language];

  return (
    <footer className="bg-slate-100 dark:bg-[#050811] text-slate-700 dark:text-slate-300">
      <div className="h-1 w-full caine-puzzle-ribbon" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-3.5">
            <div className="flex items-center gap-3">
              <img
                src={LOGO_SRC}
                alt="ONG CAINE"
                width={36}
                height={36}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border border-slate-300 dark:border-slate-700"
              />
              <span className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                ONG CAINE
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 max-w-sm">
              {t.footer.description}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.meta.foundedText}</p>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold text-blue-700 dark:text-blue-400 mb-3.5 font-sans">
              {t.footer.navigationTitle}
            </h2>
            <ul className="space-y-2 text-sm">
              {[
                { hash: '#/', label: t.nav.home },
                { hash: '#/sobre-nos', label: t.nav.about },
                { hash: '#/projetos', label: t.nav.projects },
                { hash: '#/transparencia', label: t.nav.transparency },
                { hash: '#/como-ajudar', label: t.nav.howToHelp },
                { hash: '#/contato', label: t.nav.contact },
                { hash: '#/equipe', label: t.nav.admin },
              ].map((link) => (
                <li key={link.hash}>
                  <a
                    href={link.hash}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.hash);
                    }}
                    className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold text-teal-700 dark:text-teal-400 mb-3.5 font-sans">
              {t.footer.channelsTitle}
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href={OFFICIAL_CHANNELS.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                >
                  <span>WhatsApp (+55 81 98322-3220)</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={OFFICIAL_CHANNELS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                >
                  <span>Instagram (@ongcaine)</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={OFFICIAL_CHANNELS.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                >
                  <span>Facebook (ongcaineoficial)</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={OFFICIAL_CHANNELS.linktree}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                >
                  <span>Linktree (ONGCAINE)</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-2.5">
            <h2 className="text-xs font-semibold text-rose-700 dark:text-rose-400 font-sans">
              {t.footer.privacyTitle}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t.footer.privacyText}
            </p>
            <a
              href={OFFICIAL_CHANNELS.reference}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline pt-1"
            >
              <span>{t.footer.referenceLinkLabel}</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <p>{t.footer.copyright}</p>
          <p>{t.meta.location}</p>
        </div>
      </div>
    </footer>
  );
}
