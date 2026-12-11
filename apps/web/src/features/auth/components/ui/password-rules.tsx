/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PASSWORD_RULES, type PasswordRuleId } from '@nexus/shared';
import { cn } from '@lib/utils';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type PasswordRulesProps = {
  value: string;
  /** When given, adds the "both entries match" rule. */
  confirmation?: string;
  id?: string;
};

/** Live checklist of the shared password policy. */
export function PasswordRules({ value, confirmation, id }: PasswordRulesProps) {
  const { t } = useTranslation();

  const rules: { id: PasswordRuleId | 'match'; met: boolean }[] =
    PASSWORD_RULES.map((rule) => ({ id: rule.id, met: rule.test(value) }));
  if (confirmation !== undefined) {
    rules.push({
      id: 'match',
      met: value.length > 0 && value === confirmation
    });
  }

  return (
    <ul
      id={id}
      aria-label={t('auth.password.rulesLabel')}
      className="grid grid-cols-2 gap-x-3.5 gap-y-1.5 rounded-2xl bg-muted/70 px-4 py-2.5 text-[12.5px] text-muted-foreground"
    >
      {rules.map((rule) => (
        <li
          key={rule.id}
          className={cn(
            'flex items-center gap-[7px] transition-colors duration-200',
            rule.met && 'text-foreground',
            rule.id === 'match' && 'col-span-2'
          )}
        >
          <span
            aria-hidden
            className={cn(
              'grid size-3.5 shrink-0 place-items-center rounded-full border-[1.5px] border-foreground/25 transition-colors duration-200',
              rule.met && 'border-success bg-success text-white'
            )}
          >
            {rule.met && <Check className="size-2.5" strokeWidth={4} />}
          </span>
          {t(`auth.password.rules.${rule.id}`)}
          <span className="sr-only">
            {t(rule.met ? 'auth.password.ruleMet' : 'auth.password.ruleUnmet')}
          </span>
        </li>
      ))}
    </ul>
  );
}
