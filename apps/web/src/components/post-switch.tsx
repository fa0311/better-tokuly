import { Switch } from "@base-ui/react/switch";
import type { LucideIcon } from "lucide-react";
import { cn } from "#/lib/cn";
import { SteadyText } from "./ui/steady-text";

/** A line above the button that posts, with a switch: the same in every composer. */
export function PostSwitch({
  icon: Icon,
  label,
  hint,
  otherHints = [],
  checked,
  onChange,
  disabled = false,
  dark = false,
  className,
  ...rest
}: {
  icon: LucideIcon;
  label: string;
  hint: string;
  /** What the hint may become while the composer is open: nothing around it moves then. */
  otherHints?: readonly string[];
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  /** Over a picture. */
  dark?: boolean;
  className?: string;
  "data-testid"?: string;
}) {
  return (
    // Drawn by hand: the switch of a composer.
    // biome-ignore lint/a11y/noLabelWithoutControl: the switch renders the control inside this label.
    <label
      {...rest}
      className={cn(
        "flex min-h-12 items-center gap-3 rounded-2xl px-3 py-1.5",
        dark ? "border border-white/25 bg-black/55" : "bg-surface-2",
        className,
      )}
    >
      <Icon className={cn("size-5 shrink-0", dark ? "text-white" : "text-coral")} />
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block text-sm font-black">{label}</span>
        <SteadyText
          others={otherHints}
          className={cn("text-xs", dark ? "text-white" : "text-ink-soft")}
        >
          {hint}
        </SteadyText>
      </span>
      <Switch.Root
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled}
        // As `SwitchRow`: the words stay as they are, since they say why it is off.
        className="relative h-7 w-12 shrink-0 rounded-full border-2 border-ink bg-surface-3 transition-colors data-[checked]:bg-lime data-[disabled]:opacity-50"
      >
        <Switch.Thumb className="block size-5 translate-x-0.5 rounded-full border-2 border-ink bg-surface transition-transform duration-200 ease-bounce data-[checked]:translate-x-[1.35rem]" />
      </Switch.Root>
    </label>
  );
}
