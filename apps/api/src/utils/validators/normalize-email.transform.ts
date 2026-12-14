import { Transform } from 'class-transformer';

/** Emails are compared and stored lowercase. */
export const NormalizeEmail = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  );
