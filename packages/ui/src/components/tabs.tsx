import * as React from 'react';
import { Tabs as TabsPrimitive } from 'radix-ui';
import { cn } from '../lib/utils';

/** Underlined tabs: arrow keys move between tabs, the panel follows the selection. */
const Tabs = TabsPrimitive.Root;

/**
 * Row of tabs, shared with the route tabs of a page section. It scrolls sideways on narrow
 * screens without showing a scrollbar. The baseline is an inset shadow, not a border: the active
 * tab's underline covers it without overflowing the row (which would make it scroll vertically).
 */
const tabListClass =
  'flex gap-7 overflow-x-auto shadow-[inset_0_-1px_0_var(--border)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

const TabsList = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    data-slot="tabs-list"
    className={cn(tabListClass, className)}
    {...props}
  />
));
TabsList.displayName = 'TabsList';

/**
 * Shared with the route tabs of a page section (router links), so both read as one component.
 * Active: data-state="active" (Radix tabs) or data-status="active" (TanStack Router links).
 */
const tabTriggerClass = cn(
  "relative inline-flex h-12 shrink-0 cursor-pointer items-center gap-[9px] border-b-2 border-transparent px-0.5 text-[14.5px] font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg:not([class*='size-'])]:size-[18px] [&_svg]:stroke-[1.7]",
  'data-[state=active]:border-primary data-[state=active]:font-semibold data-[state=active]:text-foreground',
  'data-[status=active]:border-primary data-[status=active]:font-semibold data-[status=active]:text-foreground',
);

const TabsTrigger = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    data-slot="tabs-trigger"
    className={cn(tabTriggerClass, className)}
    {...props}
  />
));
TabsTrigger.displayName = 'TabsTrigger';

const TabsContent = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    data-slot="tabs-content"
    className={cn('outline-none', className)}
    {...props}
  />
));
TabsContent.displayName = 'TabsContent';

export { Tabs, TabsContent, TabsList, TabsTrigger, tabListClass, tabTriggerClass };
