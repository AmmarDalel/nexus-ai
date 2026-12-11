/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import {
  Fragment,
  forwardRef,
  useImperativeHandle,
  useRef,
  type ClipboardEvent,
  type KeyboardEvent
} from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@lib/utils';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

export type OtpInputHandle = { focus: () => void };

type OtpInputProps = {
  value: string;
  onChange: (value: string) => void;
  /** Called once every digit is filled (typed or pasted). */
  onComplete?: (value: string) => void;
  length: number;
  invalid?: boolean;
  disabled?: boolean;
  describedBy?: string;
};

const onlyDigits = (value: string) => value.replace(/\D/g, '');

/**
 * One box per digit, in two groups: typing moves forward, Backspace and arrows move back, and a
 * pasted code fills every box. The first box carries autocomplete="one-time-code" for the
 * operating system's code suggestions.
 */
export const OtpInput = forwardRef<OtpInputHandle, OtpInputProps>(
  (
    { value, onChange, onComplete, length, invalid, disabled, describedBy },
    ref
  ) => {
    const { t } = useTranslation();
    const inputs = useRef<(HTMLInputElement | null)[]>([]);
    // Latest value for focus handlers that fire before React re-renders (fast typing).
    const latest = useRef(value);
    latest.current = value;
    const digits = Array.from({ length }, (_, i) => value[i] ?? '');
    const half = Math.ceil(length / 2);

    const focusAt = (index: number) => {
      const target = inputs.current[Math.max(0, Math.min(index, length - 1))];
      target?.focus();
      target?.select();
    };

    useImperativeHandle(ref, () => ({
      focus: () => focusAt(Math.min(value.length, length - 1))
    }));

    const update = (next: string) => {
      latest.current = next;
      onChange(next);
    };

    /** Writes `chunk` from `index` on, then moves the focus after it. */
    const fill = (index: number, chunk: string) => {
      const next = (
        value.slice(0, index) +
        chunk +
        value.slice(index + chunk.length)
      ).slice(0, length);
      update(next);
      focusAt(index + chunk.length);
      if (next.length === length) onComplete?.(next);
    };

    const handleChange = (index: number, raw: string) => {
      const chunk = onlyDigits(raw);
      if (!chunk) return;
      // A box receives the last typed digit; autofill may deliver the whole code at once.
      fill(index, chunk.length > 1 ? chunk.slice(0, length - index) : chunk);
    };

    const handleKeyDown = (
      index: number,
      event: KeyboardEvent<HTMLInputElement>
    ) => {
      const rtl = document.documentElement.dir === 'rtl';
      if (event.key === 'Backspace') {
        event.preventDefault();
        if (digits[index]) {
          update(value.slice(0, index) + value.slice(index + 1));
        } else if (index > 0) {
          update(value.slice(0, index - 1) + value.slice(index));
          focusAt(index - 1);
        }
      } else if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) {
        event.preventDefault();
        focusAt(index - 1);
      } else if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) {
        event.preventDefault();
        focusAt(index + 1);
      }
    };

    const handlePaste = (
      index: number,
      event: ClipboardEvent<HTMLInputElement>
    ) => {
      const pasted = onlyDigits(event.clipboardData.getData('text'));
      if (!pasted) return;
      event.preventDefault();
      fill(index, pasted.slice(0, length - index));
    };

    return (
      <div
        role="group"
        aria-label={t('auth.codeLabel')}
        aria-describedby={describedBy}
        dir="ltr"
        className="flex items-center gap-2"
      >
        {digits.map((digit, index) => (
          <Fragment key={index}>
            {index === half && (
              <span
                aria-hidden
                className="h-0.5 w-3 shrink-0 rounded-full bg-[#2a3f3a]"
              />
            )}
            <input
              ref={(el) => {
                inputs.current[index] = el;
              }}
              value={digit}
              onChange={(event) => handleChange(index, event.target.value)}
              onKeyDown={(event) => handleKeyDown(index, event)}
              onPaste={(event) => handlePaste(index, event)}
              // The code is typed in order: an empty box further on sends the focus back.
              onFocus={(event) =>
                index > latest.current.length
                  ? focusAt(latest.current.length)
                  : event.target.select()
              }
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={length}
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              aria-label={t('auth.digit', { index: index + 1, count: length })}
              aria-invalid={invalid || undefined}
              disabled={disabled}
              className={cn(
                'h-[54px] w-full min-w-0 rounded-[10px] border border-[#2a3f3a] bg-[#0b1513] p-0 text-center font-mono text-[22px] font-semibold text-white caret-[#2dd4bf] transition-[border-color,box-shadow] outline-none',
                'hover:border-[#3a524c] focus:border-[#2dd4bf] focus:ring-3 focus:ring-[#2dd4bf]/20 disabled:opacity-60',
                'aria-invalid:border-[#fda4af]'
              )}
            />
          </Fragment>
        ))}
      </div>
    );
  }
);
OtpInput.displayName = 'OtpInput';
