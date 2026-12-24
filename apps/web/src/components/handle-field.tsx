import { useStore } from "@tanstack/react-form";
import {
  type HandleCheck,
  handleInput,
  handleRefusal,
  handleValidators,
} from "@tokuly/core/profile/rules";
import { Check, X } from "lucide-react";
import { useState } from "react";
import { FormTextField, useFieldContext } from "#/components/ui/form";
import { Spinner } from "#/components/ui/spinner";
import { authClient } from "#/lib/api";
import { cn } from "#/lib/cn";

/** Whether an account may take the handle: a person's (and a bot's). */
const accountHandle: HandleCheck = async (handle, signal) => {
  const result = await authClient().checkHandle({ handle }, { signal });
  return result.available ? undefined : handleRefusal(result.reason);
};

/**
 * `handleValidators` for a field, and `available`: the last handle the server said is free, for
 * `HandleField` to say so. `current` is the handle already held.
 */
export function useHandleValidators(current?: string, check: HandleCheck = accountHandle) {
  const [available, setAvailable] = useState<string>();
  return { validators: handleValidators({ current, check, onFree: setAvailable }), available };
}

/** A handle field: lower-cased as typed, with the check's answer next to it. */
export function HandleField({
  label,
  hint,
  availableHint,
  available,
  autoComplete,
  placeholder,
  namespace,
}: {
  label: string;
  hint: string;
  /** Said under the field instead of `hint` when the handle is free. */
  availableHint: string;
  /** From `useHandleValidators`. */
  available: string | undefined;
  /** `username` on sign-up; `off` where the account already has one. */
  autoComplete: string;
  placeholder?: string;
  /** The i18n namespace its reasons are looked up in first. */
  namespace?: string;
}) {
  const field = useFieldContext<string>();
  const { isValidating, isTouched, errors } = useStore(field.store, (state) => state.meta);
  const value = useStore(field.store, (state) => state.value);
  const refused = errors.length > 0;
  const free = !isValidating && !refused && value === available;
  return (
    <FormTextField
      live
      namespace={namespace}
      placeholder={placeholder}
      input={handleInput}
      label={label}
      hint={
        // One over the other: the field below stays where it is when the check has its answer.
        <span className="grid *:[grid-area:1/1]">
          <span className={cn(free && "invisible")}>{hint}</span>
          <span className={cn("font-bold text-success", !free && "invisible")}>
            {availableHint}
          </span>
        </span>
      }
      autoComplete={autoComplete}
      autoCapitalize="none"
      spellCheck={false}
      maxLength={24}
      trailing={
        isValidating ? (
          <Spinner className="mr-2 size-5 text-ink-faint" />
        ) : free ? (
          <Check className="mr-2 size-5 text-success" aria-hidden />
        ) : refused && isTouched ? (
          <X className="mr-2 size-5 text-danger" aria-hidden />
        ) : null
      }
    />
  );
}
