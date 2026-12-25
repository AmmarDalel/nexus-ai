/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

/** Card of the workspace pages (template v50: 18px radius, faint line, soft drop). */
export const workspaceCardClass =
  'rounded-[18px] border border-[color-mix(in_srgb,var(--border)_70%,transparent)] bg-card p-6 shadow-[0_1px_2px_rgb(9_20_17/0.03),0_10px_30px_-24px_rgb(9_50_44/0.3)] max-sm:p-[18px]';

/** Title and subtitle of a card header. */
export const cardTitleClass = 'text-[16px] font-semibold tracking-[-0.01em]';
export const cardSubtitleClass = 'mt-1 text-[13px] text-muted-foreground';

/** Filled field of the settings form: tinted at rest, outlined on hover, ringed on focus. */
export const settingsInputClass =
  'h-11 w-full min-w-0 rounded-[11px] border border-transparent bg-[color-mix(in_srgb,var(--background)_85%,var(--card))] px-3.5 text-[14px] font-medium text-foreground shadow-none outline-none transition-[border-color,background-color,box-shadow] duration-150 hover:border-border focus:border-primary focus:bg-card focus:ring-3 focus:ring-primary/15 aria-invalid:border-destructive aria-invalid:focus:ring-destructive/15 motion-reduce:transition-none';

/** Label above a settings field. */
export const settingsLabelClass =
  'text-[12.5px] font-medium text-muted-foreground';

/** Soft accent button ("Changer"), template `.ws-soft`. */
export const softButtonClass =
  'border-[color-mix(in_srgb,var(--primary)_22%,transparent)] bg-[color-mix(in_srgb,var(--primary)_10%,var(--card))] text-primary hover:bg-[color-mix(in_srgb,var(--primary)_16%,var(--card))] hover:text-primary';

/** Buttons of the cards (36px, 10px radius). */
export const cardButtonClass =
  'h-9 rounded-[10px] px-4 text-[13.5px] font-medium shadow-none';
