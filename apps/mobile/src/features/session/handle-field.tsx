import { useStore } from "@tanstack/react-form";
import {
  accountHandle,
  type HandleCheck,
  handleInput,
  handleValidators,
} from "@tokuly/core/profile/rules";
import { type ComponentProps, useState } from "react";
import { FormTextField, useFieldContext } from "#/components/form";
import { authClient } from "#/lib/api";

/**
 * `handleValidators` for a field, and `available`: the last handle the server said is free, for
 * `HandleField` to say so. `current` is the handle already held.
 */
export function useHandleValidators(
  current?: string,
  check: HandleCheck = accountHandle(authClient),
) {
  const [available, setAvailable] = useState<string>();
  return { validators: handleValidators({ current, check, onFree: setAvailable }), available };
}

/** A handle field: lower-cased as typed, and under it whether the handle is free. */
export function HandleField({
  hint,
  availableHint,
  available,
  ...props
}: Omit<ComponentProps<typeof FormTextField>, "otherHints" | "hintGood" | "input" | "live"> & {
  hint: string;
  /** Said instead of `hint` when the handle is free. */
  availableHint: string;
  /** From `useHandleValidators`. */
  available: string | undefined;
}) {
  const field = useFieldContext<string>();
  const value = useStore(field.store, (state) => state.value);
  const free = value === available;
  return (
    <FormTextField
      live
      input={handleInput}
      hint={free ? availableHint : hint}
      hintGood={free}
      otherHints={[availableHint, hint]}
      autoCapitalize="none"
      autoCorrect={false}
      maxLength={24}
      {...props}
    />
  );
}
