/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { WorkspaceRole } from '@nexus/shared';
import { cn } from '@shared/components/ui';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type RoleOptionsProps = {
  legend: string;
  roles: readonly WorkspaceRole[];
  value: WorkspaceRole | null;
  onChange: (role: WorkspaceRole) => void;
  disabled?: boolean;
};

/** Native radio buttons laid out as cards: arrow keys, labels and forms work out of the box. */
export function RoleOptions({
  legend,
  roles,
  value,
  onChange,
  disabled
}: RoleOptionsProps) {
  const { t } = useTranslation();
  const name = useId();

  return (
    <fieldset className="grid gap-2.5" disabled={disabled}>
      <legend className="mb-2.5 text-[13px] font-semibold">{legend}</legend>
      {roles.map((role) => {
        const checked = value === role;
        return (
          <label
            key={role}
            className={cn(
              'flex cursor-pointer items-start gap-3 rounded-[14px] border bg-card px-[18px] py-4 transition-[border-color,box-shadow]',
              'hover:border-foreground/25 has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/40',
              // A 2px border without moving the content: the extra pixel is drawn inside.
              checked &&
                'border-foreground shadow-[inset_0_0_0_1px_var(--foreground)] hover:border-foreground'
            )}
          >
            <input
              type="radio"
              name={name}
              value={role}
              checked={checked}
              onChange={() => onChange(role)}
              className="mt-0.5 size-[18px] shrink-0 cursor-pointer accent-foreground"
            />
            <span className="grid min-w-0 flex-1 gap-0.5">
              <span className="text-[14px] font-semibold">
                {t(`team.roles.${role}`)}
              </span>
              <span className="text-[13px] leading-[1.5] text-muted-foreground">
                {t(`team.roleDescriptions.${role}`)}
              </span>
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
