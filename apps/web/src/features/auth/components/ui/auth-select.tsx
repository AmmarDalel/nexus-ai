/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { ChevronDown, CircleX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@lib/utils';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type AuthSelectProps = Omit<ComponentPropsWithoutRef<'select'>, 'id'> & {
  id: string;
  label: string;
  options: readonly { value: string; label: string }[];
  /** i18n key of the validation error. */
  error?: string;
};

/** Native select (keyboard and mobile friendly) styled like the auth inputs. */
export const AuthSelect = forwardRef<HTMLSelectElement, AuthSelectProps>(
  ({ id, label, options, error, className, ...props }, ref) => {
    const { t } = useTranslation();
    const messageId = `${id}-message`;

    return (
      <div className={cn('grid min-w-0 gap-1.5', className)}>
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        <div className="relative">
          <select
            ref={ref}
            id={id}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? messageId : undefined}
            className={cn(
              'h-[46px] w-full cursor-pointer appearance-none truncate rounded-xl border border-input bg-card ps-4 pe-10 text-[15px] shadow-xs transition-[border-color,box-shadow] outline-none',
              'hover:border-foreground/25 focus:border-primary focus:ring-3 focus:ring-primary/20',
              'aria-invalid:border-destructive aria-invalid:focus:ring-destructive/15'
            )}
            {...props}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
        </div>
        {error && (
          <p
            id={messageId}
            role="alert"
            className="flex items-start gap-1.5 text-[12.5px] leading-snug text-destructive"
          >
            <CircleX aria-hidden className="mt-px size-3.5 shrink-0" />
            {t(error)}
          </p>
        )}
      </div>
    );
  }
);
AuthSelect.displayName = 'AuthSelect';
