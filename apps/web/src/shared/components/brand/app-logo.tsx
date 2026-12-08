import { cn } from '@lib/utils';

type AppLogoProps = { className?: string; withLabel?: boolean; label?: string };

/** Logo Nexus AI (repris de la maquette). */
export function AppLogo({
  className,
  withLabel = true,
  label = 'Nexus AI'
}: AppLogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-[oklch(0.62_0.11_182)] text-primary-foreground shadow-sm">
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 18V6l12 12V6" />
        </svg>
      </span>
      {withLabel && (
        <span className="text-[15px] font-semibold tracking-tight">
          {label}
        </span>
      )}
    </span>
  );
}
