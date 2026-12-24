import { useStore } from "@tanstack/react-form";
import {
  type HandleCheck,
  handleInput,
  handleRefusal,
  handleValidators,
} from "@tokuly/core/profile/rules";
import { type ComponentProps, useState } from "react";
import { FormTextField, useFieldContext } from "#/components/form";
import { authClient } from "#/lib/api";

/** Whether an account may take the handle. */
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

/** A handle field: lower-cased as typed, and under it whether the handle is free. */
export function HandleField({
  hint,
  availableHint,
  available,
  ...props
}: Omit<ComponentProps<typeof FormTextField>, "otherHints" | "input" | "live"> & {
  hint: string;
  /** Said instead of `hint` when the handle is free. */
  availableHint: string;
  /** From `useHandleValidators`. */
  available: string | undefined;
}) {
  const field = useFieldContext<string>();
  const value = useStore(field.store, (state) => state.value);
  return (
    <FormTextField
      live
      input={handleInput}
      hint={value === available ? availableHint : hint}
      otherHints={[availableHint, hint]}
      autoCapitalize="none"
      autoCorrect={false}
      maxLength={24}
      {...props}
    />
  );
}
