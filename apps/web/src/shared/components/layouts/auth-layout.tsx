/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ReactNode } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AppLogo } from '@shared/components/brand/app-logo';
import { LanguageSwitch } from '@shared/components/layouts/parts/language-switch';

/* -------------------------------------------------------------------------- */
/*                                   Layout                                   */
/* -------------------------------------------------------------------------- */

type AuthLayoutProps = {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
};

/** Écran d'authentification en deux colonnes : promesse produit à gauche, formulaire à droite. */
export default function AuthLayout({
  title,
  description,
  children,
  footer
}: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-[oklch(0.3_0.05_186)] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 -right-32 size-[520px] rounded-full bg-[oklch(0.62_0.11_182)] opacity-30 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-48 -left-24 size-[420px] rounded-full bg-[oklch(0.75_0.12_170)] opacity-20 blur-3xl"
        />
        <AppLogo
          label="Nexus AI"
          className="relative [&>span:last-child]:text-white"
        />
        <div className="relative max-w-md">
          <h2 className="text-[32px] leading-tight font-semibold tracking-tight">
            Toutes vos conversations clients, une seule Inbox, une IA qui répond
            pour vous.
          </h2>
          <ul className="mt-8 space-y-4 text-[15px] text-white/80">
            <li className="flex gap-3">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[oklch(0.82_0.1_176)]" />
              Instagram, Messenger, WhatsApp et le chat de votre site réunis
            </li>
            <li className="flex gap-3">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[oklch(0.82_0.1_176)]" />
              Un assistant IA formé sur vos contenus, qui passe la main quand il
              le faut
            </li>
            <li className="flex gap-3">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[oklch(0.82_0.1_176)]" />
              Une équipe organisée : rôles, affectations et statistiques en
              temps réel
            </li>
          </ul>
        </div>
        <p className="relative text-xs text-white/50">
          © {new Date().getFullYear()} Nexus AI
        </p>
      </aside>

      <main className="flex flex-col px-6 py-8 sm:px-10">
        <div className="flex items-center justify-between">
          <AppLogo label="Nexus AI" className="lg:invisible" />
          <LanguageSwitch />
        </div>
        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10">
          <h1 className="text-[26px] font-semibold tracking-tight">{title}</h1>
          {description && (
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
          <div className="mt-8">{children}</div>
          {footer && (
            <div className="mt-8 text-center text-sm text-muted-foreground">
              {footer}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
