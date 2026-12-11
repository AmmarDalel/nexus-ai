/* -------------------------------------------------------------------------- */
/*                              Top bar controls                              */
/* -------------------------------------------------------------------------- */

/** Raised surface of the top bar (design v2): card background, hairline border, soft shadow. */
export const topBarSurfaceClass =
  'border border-foreground/[0.07] bg-card text-foreground shadow-[0_1px_2px_rgb(9_30_26/0.04),0_6px_16px_-12px_rgb(9_50_44/0.3)]';

/** Round control of the top bar. */
export const topBarControlClass = `h-[42px] rounded-full ${topBarSurfaceClass} transition-colors hover:bg-muted [&_svg]:size-5 [&_svg]:stroke-[1.6]`;

/** Hairline that separates groups of the top bar. */
export const topBarDividerClass = 'h-7 w-px shrink-0 bg-foreground/[0.07]';

/* -------------------------------------------------------------------------- */
/*                                 Navigation                                 */
/* -------------------------------------------------------------------------- */

/** Focus ring of the sidebar and mobile bar entries. */
export const navFocusClass =
  'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';
