/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

/** Floating menus of the team pages: rows, summary cells. */
export const teamMenuContentClass =
  'w-[220px] rounded-[12px] p-1.5 shadow-[0_24px_60px_-16px_rgb(5_15_12/0.35)]';

export const teamMenuItemClass =
  'min-h-9 gap-2.5 px-3 py-1.5 text-[13px] font-medium [&_svg]:size-4';

/* -------------------------------------------------------------------------- */
/*                                 Stat cards                                 */
/* -------------------------------------------------------------------------- */

/** Row of stat cards: one column on phones, two on tablets, four from 1280px. */
export const statGridClass =
  'grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3.5 xl:grid-cols-4';

/**
 * A stat card. `--stat-surface` is its current background, so what sits on it (the ring of
 * the avatars) follows the selected tint.
 */
export const statCardClass =
  'group/stat relative flex flex-col rounded-[16px] border border-border/90 bg-(--stat-surface) px-[22px] py-5 [--stat-surface:var(--card)] shadow-[0_1px_2px_rgb(9_20_17/0.04),0_6px_16px_-12px_rgb(9_20_17/0.12)] transition-[border-color,box-shadow,background-color] duration-150 motion-reduce:transition-none max-sm:p-4';

/** A card that is itself a link or a filter: it answers the pointer as one block. */
export const statCardInteractiveClass =
  'hover:border-[color-mix(in_srgb,var(--foreground)_16%,var(--border))] hover:shadow-[0_1px_2px_rgb(9_20_17/0.05),0_10px_24px_-14px_rgb(9_20_17/0.2)] has-[>[data-stat-cover]:active]:[--stat-surface:color-mix(in_srgb,var(--foreground)_2%,var(--card))]';

/** The card whose figure filters the list below. */
export const statCardSelectedClass =
  '[--stat-surface:color-mix(in_srgb,var(--primary)_5%,var(--card))] border-[color-mix(in_srgb,var(--primary)_55%,var(--border))] shadow-[0_0_0_3px_color-mix(in_srgb,var(--primary)_12%,transparent)] hover:border-[color-mix(in_srgb,var(--primary)_55%,var(--border))] hover:shadow-[0_0_0_3px_color-mix(in_srgb,var(--primary)_12%,transparent)]';

/**
 * Covers the whole card (stretched control): the card is one big target, while the controls of
 * the footer and the menu, raised above it with `statRaisedClass`, keep their own clicks.
 * Its outline is the card's focus ring.
 */
export const statCoverClass =
  'absolute inset-0 cursor-pointer rounded-[inherit] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

/** Lifts a control of the card above its cover. */
export const statRaisedClass = 'relative z-10';

/** Small outlined button of a card footer ("Renvoyer", "Réactiver"). */
export const statActionClass = `${statRaisedClass} inline-flex h-[30px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[9px] border bg-card px-3 text-[12.5px] font-[550] whitespace-nowrap transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-60`;
