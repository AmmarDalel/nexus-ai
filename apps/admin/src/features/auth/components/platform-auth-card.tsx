/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import logoIcon from '@assets/brand/logo-icon.png';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

/**
 * Internal console entrance: a dark card on a teal glow, whatever the theme, so it can never be
 * mistaken for a customer workspace.
 */
export function PlatformAuthCard({ children }: { children: ReactNode }) {
  const { t } = useTranslation();

  return (
    <div className="grid min-h-dvh place-items-center bg-[#08100e] bg-[radial-gradient(800px_420px_at_50%_-10%,rgb(45_212_191/0.16),transparent_70%)] p-6 text-[#dbe7e4] [color-scheme:dark]">
      <main className="grid w-full max-w-[420px] gap-[18px] rounded-[20px] border border-[#1d2f2b] bg-[#0e1a17] p-8 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.7)] max-sm:p-6">
        <div className="flex items-center gap-2.5">
          <img
            src={logoIcon}
            alt=""
            width={28}
            height={28}
            className="size-7"
          />
          <b className="text-base text-white">Nexus AI</b>
          <span className="ms-auto rounded-full border border-[#fbbf24]/25 bg-[#fbbf24]/12 px-2.5 py-[3px] text-[11px] font-bold text-[#fbbf24]">
            {t('auth.tag')}
          </span>
        </div>

        {children}

        <footer className="flex flex-wrap justify-between gap-2.5 border-t border-[#1d2f2b] pt-3.5 text-[11.5px] text-[#5f746f]">
          <span className="flex items-center gap-1.5">
            <i aria-hidden className="size-[7px] rounded-full bg-[#10b981]" />
            {t('auth.secure')}
          </span>
          <span>{t('auth.audited')}</span>
        </footer>
      </main>
    </div>
  );
}
