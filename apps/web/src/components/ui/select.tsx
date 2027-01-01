import { Select as BaseSelect } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import { cn } from "#/lib/cn";
import { useWideWhileOpen } from "#/lib/media-query";
import { useBackToClose } from "#/lib/overlay-history";
import { ChoiceSheet, sheetChoiceClass } from "./choice-sheet";
import { FieldMessage } from "./field";
import { FitText } from "./fit-text";
import { PlainButton, useInFlight } from "./plain-button";

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  /** Second line explaining the choice. */
  hint?: string;
}

interface SelectFieldProps<T extends string> {
  label?: ReactNode;
  hint?: ReactNode;
  /**
   * What is wrong with the choice (what was chosen is gone). A field given it, `undefined` while
   * nothing is wrong, keeps a line for it from the start, as a `TextField` does.
   */
  error?: ReactNode;
  value: T;
  onChange(value: T): void;
  options: SelectOption<T>[];
  disabled?: boolean;
  /** What was chosen is on its way: it takes no other choice meanwhile, and is not off (`Button`). */
  sending?: boolean;
  className?: string;
  /** The layer (`z-…`) of its list: above a dialog that stands over a full-screen layer such as a call. */
  layer?: string;
}

/** What is chosen, on the field: read whole, smaller where the field is narrow. */
function Chosen({ children }: { children?: ReactNode }) {
  return (
    <span dir="auto" className="min-w-0 flex-1">
      <FitText as="span" smallest={11}>
        {children}
      </FitText>
    </span>
  );
}

const TRIGGER =
  "flex h-12 w-full items-center gap-2 rounded-2xl border-2 border-line bg-surface px-4 text-start font-bold outline-none transition-colors hover:border-ink-faint focus-visible:border-brand data-[popup-open]:border-brand disabled:opacity-50 aria-disabled:opacity-50 aria-invalid:border-danger";

/**
 * A labelled single choice for settings with more than a few options: a list
 * under the field on a wide screen, a `Sheet` named after it on a phone.
 */
export function SelectField<T extends string>(props: SelectFieldProps<T>) {
  const [open, setOpen] = useState(false);
  const Form = useWideWhileOpen(open) ? SelectList : SelectSheet;
  return <Form {...props} open={open} setOpen={setOpen} fallible={"error" in props} />;
}

type FormProps<T extends string> = SelectFieldProps<T> & {
  /** Whether it was given an `error`, set or not. */
  fallible: boolean;
  open: boolean;
  setOpen(open: boolean): void;
};

function SelectSheet<T extends string>({
  label,
  hint,
  error,
  fallible,
  value,
  onChange,
  options,
  disabled,
  sending,
  className,
  layer,
  open,
  setOpen,
}: FormProps<T>) {
  const labelId = useId();
  const id = useId();
  const chosen = options.find((option) => option.value === value)?.label ?? "";
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <span id={labelId} className="px-1 text-sm font-bold">
          {label}
        </span>
      )}
      <ChoiceSheet
        role="listbox"
        layer={layer}
        open={open}
        onOpenChange={setOpen}
        title={label ?? chosen}
        trigger={
          <PlainButton
            sending={sending}
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-labelledby={label ? labelId : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            disabled={disabled}
            className={TRIGGER}
          >
            <Chosen>{chosen}</Chosen>
            <ChevronDown className="size-5 text-ink-soft" aria-hidden />
          </PlainButton>
        }
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="option"
            aria-selected={option.value === value}
            onClick={() => {
              if (option.value !== value) onChange(option.value);
              setOpen(false);
            }}
            className={sheetChoiceClass}
          >
            <span className="min-w-0 flex-1">
              <span dir="auto" className="block">
                {option.label}
              </span>
              {option.hint && (
                <span className="block text-sm font-normal text-ink-soft">{option.hint}</span>
              )}
            </span>
            {option.value === value && <Check className="size-5 shrink-0 text-brand" aria-hidden />}
          </button>
        ))}
      </ChoiceSheet>
      {fallible ? (
        <FieldMessage id={id} hint={hint} error={error} />
      ) : (
        hint && <p className="px-1 text-sm text-ink-soft">{hint}</p>
      )}
    </div>
  );
}

function SelectList<T extends string>({
  label,
  hint,
  error,
  fallible,
  value,
  onChange,
  options,
  disabled,
  sending,
  className,
  layer,
  open,
  setOpen,
}: FormProps<T>) {
  const id = useId();
  const inFlight = useInFlight(sending);
  const items = options.map((option) => ({ value: option.value, label: option.label }));
  useBackToClose(open, () => setOpen(false));
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <BaseSelect.Root
        items={items}
        open={open}
        onOpenChange={(next) => setOpen(next && !inFlight)}
        value={value}
        onValueChange={(next) => next !== null && onChange(next as T)}
        disabled={disabled}
        readOnly={inFlight}
      >
        {label && <BaseSelect.Label className="px-1 text-sm font-bold">{label}</BaseSelect.Label>}
        <BaseSelect.Trigger
          aria-disabled={inFlight || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={TRIGGER}
        >
          <BaseSelect.Value render={<Chosen />}>
            {(chosen: T) => items.find((item) => item.value === chosen)?.label}
          </BaseSelect.Value>
          <BaseSelect.Icon>
            <ChevronDown className="size-5 text-ink-soft" />
          </BaseSelect.Icon>
        </BaseSelect.Trigger>
        <BaseSelect.Portal>
          <BaseSelect.Positioner
            sideOffset={6}
            alignItemWithTrigger={false}
            className={cn(layer ?? "z-50", "outline-none")}
          >
            <BaseSelect.Popup className="sticker max-h-[min(24rem,var(--available-height))] min-w-[var(--anchor-width)] overflow-y-auto rounded-2xl bg-surface p-1.5 outline-none transition-opacity duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0">
              {options.map((option) => (
                // Drawn by hand: a choice of the field.
                <BaseSelect.Item
                  key={option.value}
                  value={option.value}
                  className="flex cursor-default select-none items-center gap-2 rounded-xl px-3 py-2.5 outline-none data-[highlighted]:bg-surface-2"
                >
                  <span className="min-w-0 flex-1">
                    <BaseSelect.ItemText dir="auto" className="block font-bold">
                      {option.label}
                    </BaseSelect.ItemText>
                    {option.hint && (
                      <span className="block text-sm text-ink-soft">{option.hint}</span>
                    )}
                  </span>
                  <BaseSelect.ItemIndicator>
                    <Check className="size-5 text-brand" />
                  </BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>
      {fallible ? (
        <FieldMessage id={id} hint={hint} error={error} />
      ) : (
        hint && <p className="px-1 text-sm text-ink-soft">{hint}</p>
      )}
    </div>
  );
}
