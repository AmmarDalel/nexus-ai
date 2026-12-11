/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Link, Outlet, useRouterState } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import heroImage from '@assets/auth/auth-hero.jpg';
import { AppLogo } from '@shared/components/brand/app-logo';
import { LanguageSwitch } from '@shared/components/layouts/parts/language-switch';
import { ThemeToggle } from '@shared/components/layouts/parts/theme-toggle';
import { LEGAL_LINKS } from '@shared/constants/legal';
import { AUTH_ROUTES } from '@shared/constants/routes';
import { cn } from '@lib/utils';
import '../../styles/auth.css';

/* -------------------------------------------------------------------------- */
/*                                   Layout                                   */
/* -------------------------------------------------------------------------- */

const FOCUS_RING =
  'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';

const FOOTER_LINKS = [
  { href: LEGAL_LINKS.privacy, label: 'auth.layout.privacy' },
  { href: LEGAL_LINKS.terms, label: 'auth.layout.terms' },
  { href: LEGAL_LINKS.help, label: 'auth.layout.help' }
] as const;

/**
 * Auth pages: a framed card filling the viewport, the form column on one side and the brand image
 * on the other (hidden under 1024 px, where the form takes the whole screen).
 */
export function AuthLayout() {
  const { t } = useTranslation();
  // Replays the entrance animation on every screen change.
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-dvh bg-card lg:h-dvh lg:overflow-hidden lg:bg-[oklch(0.96_0.008_175)] lg:p-4 dark:lg:bg-[oklch(0.15_0.01_175)]">
      {/* Links in these pages carry one-time tokens: never leak the URL to other sites. */}
      <Helmet>
        <meta name="referrer" content="no-referrer" />
      </Helmet>

      <div className="grid min-h-dvh bg-card lg:h-full lg:min-h-0 lg:grid-cols-[minmax(460px,42%)_minmax(0,1fr)] lg:overflow-hidden lg:rounded-3xl lg:shadow-[0_0_0_1px_rgb(5_30_25/0.05),0_24px_48px_-24px_rgb(5_30_25/0.18)] dark:lg:shadow-[0_0_0_1px_rgb(255_255_255/0.06)]">
        <div className="flex min-h-dvh flex-col px-[clamp(24px,4.2vw,72px)] pt-6 pb-5 lg:min-h-0 lg:pt-8 lg:pb-6">
          <header className="flex items-center justify-between gap-4">
            <Link
              to={AUTH_ROUTES.signIn}
              aria-label={t('auth.layout.home')}
              className={cn('rounded-md', FOCUS_RING)}
            >
              <AppLogo />
            </Link>
            <div className="flex items-center gap-1.5">
              <LanguageSwitch />
              <ThemeToggle className="size-[38px] rounded-full border bg-card shadow-xs" />
            </div>
          </header>

          <main className="flex flex-1 flex-col items-center justify-center-safe py-8 [scrollbar-width:none] lg:min-h-0 lg:overflow-y-auto [&::-webkit-scrollbar]:hidden">
            <div key={pathname} className="flex w-full justify-center">
              <Outlet />
            </div>
          </main>

          <footer>
            <nav
              aria-label={t('auth.layout.legalNav')}
              className="flex flex-wrap justify-center text-[13px] text-muted-foreground"
            >
              {FOOTER_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    'border-s px-3.5 transition-colors first:border-s-0 first:ps-0 last:pe-0 hover:text-foreground',
                    FOCUS_RING,
                    'rounded-sm'
                  )}
                >
                  {t(link.label)}
                </a>
              ))}
            </nav>
          </footer>
        </div>

        <div aria-hidden className="relative hidden bg-muted lg:block">
          <img
            src={heroImage}
            alt=""
            decoding="async"
            className="absolute inset-0 size-full object-cover object-[82%_50%]"
          />
        </div>
      </div>
    </div>
  );
}
