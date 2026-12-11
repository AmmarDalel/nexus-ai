/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useTranslation } from 'react-i18next';
import { PASSWORD_RULES } from '@nexus/shared';
import { cn } from '@lib/utils';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

const LEVELS = [1, 2, 3, 4] as const;

const LEVEL_COLOR: Record<number, string> = {
  1: 'bg-destructive',
  2: 'bg-warning',
  3: 'bg-success/60',
  4: 'bg-success'
};

/** Score from 1 to 4: one point per rule of the shared password policy. */
const passwordScore = (value: string) =>
  value
    ? Math.max(1, PASSWORD_RULES.filter((rule) => rule.test(value)).length)
    : 0;

/** Four bars and a word; announced politely to screen readers as it changes. */
export function PasswordStrength({ value }: { value: string }) {
  const { t } = useTranslation();
  const score = passwordScore(value);
  const label = score ? t(`auth.password.strength.${score}`) : '';

  return (
    <div className="grid grid-cols-[repeat(4,1fr)_auto] items-center gap-1.5">
      {LEVELS.map((level) => (
        <i
          key={level}
          aria-hidden
          className={cn(
            'h-1 rounded-full bg-border transition-colors duration-300',
            score >= level && LEVEL_COLOR[score]
          )}
        />
      ))}
      <span
        aria-live="polite"
        className="min-w-16 text-end text-xs font-medium text-muted-foreground"
      >
        {label && (
          <>
            <span className="sr-only">
              {t('auth.password.strengthLabel')},{' '}
            </span>
            {label}
          </>
        )}
      </span>
    </div>
  );
}
