import * as React from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { Select as SelectPrimitive } from 'radix-ui';
import { cn } from '../lib/utils';

/**
 * Listbox select: a styled trigger and a floating list. Radix handles the keyboard (arrows,
 * typeahead, Home/End), focus return, screen readers and collisions with the viewport edges.
 * Radix forbids "" as an item value: give "all"-like choices their own value.
 */
const Select = SelectPrimitive.Root;
const SelectGroup = SelectPrimitive.Group;
const SelectValue = SelectPrimitive.Value;

const TRIGGER_SIZES = {
  default: 'h-[42px] rounded-[12px] px-3.5 text-[13.5px]',
  sm: 'h-8 rounded-[9px] px-2.5 text-[12.5px]',
} as const;

type SelectTriggerProps = React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger> & {
  size?: keyof typeof TRIGGER_SIZES;
};

const SelectTrigger = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.Trigger>,
  SelectTriggerProps
>(({ className, size = 'default', children, ...props }, ref) => (
  <SelectPrimitive.Trigger
    ref={ref}
    data-slot="select-trigger"
    className={cn(
      'group/select inline-flex min-w-0 cursor-pointer items-center justify-between gap-2 border border-input bg-card font-medium whitespace-nowrap text-foreground outline-none',
      'transition-[border-color,box-shadow,background-color] duration-150 hover:border-foreground/20',
      'focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15',
      'data-[state=open]:border-primary data-[state=open]:ring-4 data-[state=open]:ring-primary/15',
      'disabled:cursor-not-allowed disabled:opacity-55 [&>span]:min-w-0 [&>span]:truncate',
      TRIGGER_SIZES[size],
      className,
    )}
    {...props}
  >
    {children}
    <SelectPrimitive.Icon asChild>
      <ChevronDown
        aria-hidden
        className="size-3.5 shrink-0 text-muted-foreground transition-[transform,color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-[state=open]/select:rotate-180 group-data-[state=open]/select:text-primary motion-reduce:transition-none"
      />
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
));
SelectTrigger.displayName = 'SelectTrigger';

/** The floating list: at least as wide as its trigger, opened below it (above near the edge). */
const SelectContent = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = 'popper', sideOffset = 6, ...props }, ref) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Content
      ref={ref}
      data-slot="select-content"
      position={position}
      sideOffset={sideOffset}
      className={cn(
        'relative z-50 max-h-(--radix-select-content-available-height) min-w-[max(180px,var(--radix-select-trigger-width))] max-w-[min(360px,calc(100vw-16px))] overflow-hidden',
        'rounded-[12px] border bg-popover p-1.5 text-popover-foreground shadow-[0_2px_6px_rgb(5_25_20/0.06),0_24px_48px_-16px_rgb(5_25_20/0.32)]',
        'origin-(--radix-select-content-transform-origin) data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-97 data-[state=open]:duration-200',
        'data-[side=bottom]:slide-in-from-top-1.5 data-[side=top]:slide-in-from-bottom-1.5',
        'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-97 data-[state=closed]:duration-[120ms]',
        className,
      )}
      {...props}
    >
      <SelectPrimitive.Viewport className="grid max-h-[280px] gap-px overscroll-contain">
        {children}
      </SelectPrimitive.Viewport>
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
));
SelectContent.displayName = 'SelectContent';

/** An option: highlighted on hover and with the arrows, bold with a check once chosen. */
const SelectItem = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    data-slot="select-item"
    className={cn(
      'flex min-h-[34px] cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 py-[7px] text-[13px] text-foreground outline-none select-none transition-colors duration-100',
      'data-[highlighted]:bg-muted data-[state=checked]:font-semibold data-[state=checked]:text-primary data-[state=checked]:data-[highlighted]:bg-primary/10',
      'data-[disabled]:pointer-events-none data-[disabled]:opacity-45',
      className,
    )}
    {...props}
  >
    <span className="min-w-0 flex-1 truncate">
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </span>
    <span aria-hidden className="grid size-[15px] shrink-0 place-items-center">
      <SelectPrimitive.ItemIndicator className="animate-in zoom-in-50 duration-200 motion-reduce:animate-none">
        <Check className="size-[15px] stroke-[2.25]" />
      </SelectPrimitive.ItemIndicator>
    </span>
  </SelectPrimitive.Item>
));
SelectItem.displayName = 'SelectItem';

const SelectLabel = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    data-slot="select-label"
    className={cn(
      'px-2.5 pt-2 pb-1 text-[10px] font-semibold tracking-[0.08em] text-muted-foreground uppercase',
      className,
    )}
    {...props}
  />
));
SelectLabel.displayName = 'SelectLabel';

export { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue };
