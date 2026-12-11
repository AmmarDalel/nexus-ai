/* -------------------------------------------------------------------------- */
/*                                  Keyboard                                  */
/* -------------------------------------------------------------------------- */

/** macOS and iOS use ⌘ where other systems use Ctrl. */
export const isApplePlatform = () =>
  /Mac|iPhone|iPad/.test(
    (navigator as Navigator & { userAgentData?: { platform: string } })
      .userAgentData?.platform ?? navigator.userAgent
  );

/** Label of the « modifier + key » shortcut as the user's keyboard prints it: ⌘ K or Ctrl K. */
export const modifierShortcutLabel = (key: string) =>
  `${isApplePlatform() ? '⌘' : 'Ctrl'} ${key.toUpperCase()}`;

/** True for « Ctrl + key » (⌘ + key on Apple devices), without Shift or Alt. */
export const isModifierShortcut = (event: KeyboardEvent, key: string) =>
  event.key.toLowerCase() === key &&
  (isApplePlatform() ? event.metaKey : event.ctrlKey) &&
  !event.shiftKey &&
  !event.altKey;
