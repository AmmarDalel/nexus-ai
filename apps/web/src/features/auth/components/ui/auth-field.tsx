/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import {
  forwardRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode
} from 'react';
import { CircleX, Eye, EyeOff, Lock, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@lib/utils';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type AuthFieldProps = Omit<ComponentPropsWithoutRef<'input'>, 'id'> & {
  id: string;
  label: string;
  /** Leading icon, tinted when the field has focus. */
  icon?: LucideIcon;
  /** i18n key of the validation error. */
  error?: string;
  hint?: ReactNode;
  /** Shown next to the label (e.g. "Forgot password?"). */
  aside?: ReactNode;
  /** Explains why a read-only value cannot be changed. */
  lockedHint?: string;
  /** Rendered under the message (e.g. a strength meter). */
  children?: ReactNode;
};

/**
 * Labelled input of the auth screens: icon, show / hide password, read-only lock and inline
 * error, linked together for screen readers (aria-invalid, aria-describedby, role="alert").
 */
export const AuthField = forwardRef<HTMLInputElement, AuthFieldProps>(
  (
    {
      id,
      label,
      icon: Icon,
      error,
      hint,
      aside,
      lockedHint,
      type = 'text',
      readOnly,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const { t } = useTranslation();
    const [revealed, setRevealed] = useState(false);
    const isPassword = type === 'password';
    const messageId = `${id}-message`;
    const message = error ? t(error) : hint;

    return (
      <div className="grid gap-1.5">
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor={id} className="text-sm font-semibold">
            {label}
          </label>
          {aside}
        </div>

        <div className="group/field relative flex">
          {Icon && (
            <span
              aria-hidden
              className="pointer-events-none absolute start-[15px] top-1/2 grid -translate-y-1/2 text-muted-foreground transition-colors group-focus-within/field:text-primary"
            >
              <Icon className="size-[19px]" />
            </span>
          )}
          <input
            ref={ref}
            id={id}
            type={isPassword && revealed ? 'text' : type}
            readOnly={readOnly}
            spellCheck={false}
            aria-invalid={error ? true : undefined}
            aria-describedby={message ? messageId : undefined}
            className={cn(
              'h-[46px] w-full min-w-0 rounded-xl border border-input bg-card px-4 text-[15px] shadow-xs transition-[border-color,box-shadow] outline-none',
              'placeholder:text-muted-foreground/70 hover:border-foreground/25 focus:border-primary focus:ring-3 focus:ring-primary/20',
              'aria-invalid:border-destructive aria-invalid:focus:ring-destructive/15',
              'read-only:cursor-default read-only:bg-muted read-only:text-muted-foreground read-only:hover:border-input read-only:focus:border-input read-only:focus:ring-0',
              Icon && 'ps-[46px]',
              (isPassword || readOnly) && 'pe-12',
              className
            )}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setRevealed((v) => !v)}
              aria-controls={id}
              aria-pressed={revealed}
              aria-label={t(
                revealed
                  ? 'auth.fields.hidePassword'
                  : 'auth.fields.showPassword'
              )}
              className="absolute end-[5px] top-[5px] grid size-9 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:text-primary"
            >
              {revealed ? (
                <EyeOff className="size-[18px]" />
              ) : (
                <Eye className="size-[18px]" />
              )}
            </button>
          )}
          {readOnly && lockedHint && (
            <span
              title={lockedHint}
              className="absolute end-3.5 top-1/2 grid -translate-y-1/2 text-muted-foreground"
            >
              <Lock aria-hidden className="size-[15px]" />
              <span className="sr-only">{lockedHint}</span>
            </span>
          )}
        </div>

        {message && (
          <p
            id={messageId}
            role={error ? 'alert' : undefined}
            className={cn(
              'flex items-start gap-1.5 text-[12.5px] leading-snug',
              error ? 'text-destructive' : 'text-muted-foreground'
            )}
          >
            {error && (
              <CircleX aria-hidden className="mt-px size-3.5 shrink-0" />
            )}
            {message}
          </p>
        )}
        {children}
      </div>
    );
  }
);
AuthField.displayName = 'AuthField';
