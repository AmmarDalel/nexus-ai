/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent
} from 'react';
import { Search, SearchX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MemberAvatar } from '@shared/components/member/member-avatar';
import { Spinner, cn } from '@shared/components/ui';
import {
  isModifierShortcut,
  modifierShortcutLabel
} from '@shared/helpers/keyboard.helper';
import { useStore } from '@shared/store';
import { SignOutDialog } from '../sign-out-dialog';
import { topBarSurfaceClass } from '../styles';
import { HighlightedText } from './highlighted-text';
import { useSearchResults, type SearchItem } from './use-search-results';

/* -------------------------------------------------------------------------- */
/*                                  Component                                 */
/* -------------------------------------------------------------------------- */

const SHORTCUT_KEY = 'k';

/** DOM id of the option at `index`: the field points at it (aria-activedescendant). */
const optionId = (listId: string, index: number) => `${listId}-option-${index}`;

const kbdClass =
  'inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border bg-popover px-1 font-mono text-[10.5px] leading-none shadow-[0_1px_0_var(--border)]';

/**
 * Search field of the top bar (Ctrl K / ⌘ K): goes to a page, runs an action or opens a member.
 * ARIA combobox: the focus stays in the field, ↑ ↓ move through the options, Enter opens one,
 * Escape clears then closes. The list opens on typing, on click or with ↓ (not on Tab focus).
 */
export function GlobalSearch({ className }: { className?: string }) {
  const { t } = useTranslation();
  const workspaceName = useStore((s) => s.session?.workspace.name ?? '');
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [signingOut, setSigningOut] = useState(false);

  const openSignOut = useCallback(() => setSigningOut(true), []);
  const { sections, searchingMembers } = useSearchResults(query, {
    onSignOut: openSignOut
  });

  const items = sections.flatMap((section) => section.items);
  const activeIndex = Math.min(active, items.length - 1);
  // Position of each section's first option in the flat list the keyboard walks through.
  const offsets = sections.map((_, i) =>
    sections.slice(0, i).reduce((sum, s) => sum + s.items.length, 0)
  );
  const term = query.trim();

  const show = () => setOpen(true);
  const close = () => {
    setOpen(false);
    setActive(0);
  };

  const run = (item: SearchItem) => {
    const origin = inputRef.current;
    close();
    setQuery('');
    origin?.blur();
    item.run(origin);
  };

  const move = (step: 1 | -1) => {
    if (!open) return show();
    if (items.length === 0) return;
    setActive((activeIndex + step + items.length) % items.length);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault();
        move(event.key === 'ArrowDown' ? 1 : -1);
        break;
      case 'Enter':
        if (open && items[activeIndex]) {
          event.preventDefault();
          run(items[activeIndex]);
        }
        break;
      case 'Escape':
        event.preventDefault();
        if (query) {
          setQuery('');
          setActive(0);
        } else if (open) close();
        else event.currentTarget.blur();
        break;
    }
  };

  // Ctrl K / ⌘ K from anywhere, unless a modal hides the top bar.
  useEffect(() => {
    const onShortcut = (event: globalThis.KeyboardEvent) => {
      const input = inputRef.current;
      if (!input || !isModifierShortcut(event, SHORTCUT_KEY)) return;
      if (input.closest('[aria-hidden="true"], [inert]')) return;
      event.preventDefault();
      input.focus();
      input.select();
      setOpen(true);
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, []);

  // Keeps the option reached with the keyboard in view.
  useEffect(() => {
    if (open && activeIndex >= 0) {
      document
        .getElementById(optionId(listId, activeIndex))
        ?.scrollIntoView({ block: 'nearest' });
    }
  }, [open, activeIndex, listId]);

  return (
    <div className={cn('relative min-w-0', className)}>
      <label
        className={cn(
          topBarSurfaceClass,
          'group flex h-[42px] w-full cursor-text items-center gap-2.5 rounded-full px-4 transition-[border-color,box-shadow] hover:border-primary/25',
          'focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12 focus-within:hover:border-primary'
        )}
      >
        <Search
          aria-hidden
          className="size-[18px] shrink-0 stroke-[1.8] text-foreground/75"
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          value={query}
          placeholder={t('search.placeholder')}
          aria-label={t('search.label')}
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            open && activeIndex >= 0 ? optionId(listId, activeIndex) : undefined
          }
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
          maxLength={100}
          className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            show();
          }}
          onClick={show}
          onKeyDown={onKeyDown}
          onBlur={close}
        />
        <kbd
          aria-hidden
          className="hidden shrink-0 font-sans text-[12.5px] font-medium tracking-[0.02em] whitespace-nowrap text-muted-foreground transition-opacity group-focus-within:opacity-0 sm:block"
        >
          {modifierShortcutLabel(SHORTCUT_KEY)}
        </kbd>
      </label>

      {open && (
        <div
          // The focus stays in the field while an option is clicked.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute start-0 top-[calc(100%+8px)] z-40 w-[min(max(100%,440px),calc(100vw_-_2rem))] animate-in overflow-hidden rounded-[14px] border bg-popover text-popover-foreground shadow-[0_24px_48px_-16px_rgb(9_20_17/0.22),0_4px_12px_-4px_rgb(9_20_17/0.08)] duration-150 fade-in-0 slide-in-from-top-1"
        >
          <div
            id={listId}
            role="listbox"
            aria-label={t('search.results')}
            className="max-h-[min(400px,60vh)] overflow-y-auto overscroll-contain p-1.5"
          >
            {sections.map((section, sectionIndex) => (
              <div
                key={section.group}
                role="group"
                aria-labelledby={`${listId}-${section.group}`}
              >
                <div
                  id={`${listId}-${section.group}`}
                  className="px-2.5 pt-2.5 pb-1 text-[10.5px] font-semibold tracking-[0.06em] text-muted-foreground uppercase"
                >
                  {t(`search.groups.${section.group}`)}
                </div>
                {section.items.map((item, itemIndex) => {
                  const position = offsets[sectionIndex] + itemIndex;
                  return (
                    <SearchOption
                      key={item.id}
                      id={optionId(listId, position)}
                      item={item}
                      query={term}
                      selected={position === activeIndex}
                      onHover={() => setActive(position)}
                      onPick={() => run(item)}
                    />
                  );
                })}
              </div>
            ))}

            {searchingMembers && (
              <div className="flex h-[38px] items-center gap-2.5 px-2.5 text-[12.5px] text-muted-foreground">
                <Spinner aria-hidden className="size-3.5" />
                {t('search.searching')}
              </div>
            )}

            {items.length === 0 && !searchingMembers && (
              <div className="grid justify-items-center gap-1 px-5 py-7 text-center text-[12.5px] text-muted-foreground">
                <SearchX aria-hidden className="mb-1.5 size-[22px]" />
                <b className="text-[13px] font-semibold text-foreground">
                  <bdi>{t('search.emptyTitle', { query: term })}</bdi>
                </b>
                <span>{t('search.emptyHint')}</span>
              </div>
            )}
          </div>

          <div
            aria-hidden
            className="hidden h-[38px] items-center justify-center gap-5 border-t bg-muted/50 px-3.5 text-[11px] text-muted-foreground sm:flex"
          >
            <span className="inline-flex items-center gap-1.5">
              <kbd className={kbdClass}>↑</kbd>
              <kbd className={kbdClass}>↓</kbd>
              {t('search.keys.navigate')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className={kbdClass}>{t('search.keys.enter')}</kbd>
              {t('search.keys.open')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className={kbdClass}>{t('search.keys.escape')}</kbd>
              {t('search.keys.close')}
            </span>
          </div>
        </div>
      )}

      {/* Result count for screen readers, announced as the text changes. */}
      <span aria-live="polite" className="sr-only">
        {open && term && !searchingMembers
          ? t('search.count', { count: items.length })
          : ''}
      </span>

      <SignOutDialog
        open={signingOut}
        onOpenChange={setSigningOut}
        workspaceName={workspaceName}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Option                                   */
/* -------------------------------------------------------------------------- */

type SearchOptionProps = {
  id: string;
  item: SearchItem;
  query: string;
  selected: boolean;
  onHover: () => void;
  onPick: () => void;
};

function SearchOption({
  id,
  item,
  query,
  selected,
  onHover,
  onPick
}: SearchOptionProps) {
  const { t } = useTranslation();
  const Icon = item.icon;

  return (
    <div
      id={id}
      role="option"
      aria-selected={selected}
      // mousemove, not mouseenter: scrolling the list under a still pointer moves nothing.
      onMouseMove={selected ? undefined : onHover}
      onClick={onPick}
      className="group/option flex h-[38px] cursor-pointer items-center gap-2.5 rounded-[9px] px-2.5 text-[13px] aria-selected:bg-muted"
    >
      {item.avatar ? (
        <MemberAvatar
          id={item.avatar.id}
          name={item.avatar.name}
          className="size-[26px] shrink-0 text-[10px]"
        />
      ) : (
        Icon && (
          <span className="grid size-[26px] shrink-0 place-items-center rounded-[7px] bg-muted text-muted-foreground group-aria-selected/option:bg-primary/15 group-aria-selected/option:text-primary">
            <Icon aria-hidden className="size-3.5" />
          </span>
        )
      )}
      <span className="flex min-w-0 flex-1 items-baseline gap-2">
        <span className="truncate">
          <HighlightedText text={item.label} query={query} />
        </span>
        {item.detail && (
          <bdi className="truncate text-[12px] text-muted-foreground">
            <HighlightedText text={item.detail} query={query} />
          </bdi>
        )}
      </span>
      <small className="shrink-0 text-[11px] text-muted-foreground opacity-0 group-aria-selected/option:opacity-100">
        {t(`search.kinds.${item.kind}`)}
      </small>
    </div>
  );
}
