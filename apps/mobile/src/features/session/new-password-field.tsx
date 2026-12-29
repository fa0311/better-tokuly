import { useStore } from "@tanstack/react-form";
import {
  loadPasswordScore,
  type PasswordOwner,
  type PasswordScore,
  passwordStrength,
} from "@tokuly/core/session/password-strength";
import { newPasswordRule } from "@tokuly/core/session/rules";
import { type ComponentProps, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import * as v from "valibot";
import { FormTextField, useFieldContext } from "#/components/form";
import { reasonText } from "#/lib/errors";
import { useAuthCapabilities } from "./auth-capabilities";

/**
 * A form's field for a new password. Under it stands its length, then, while it is typed, whether it is
 * easy to guess; help only, the server's answer decides. `owner` is what the form knows about the
 * person.
 */
export function NewPasswordField({
  owner,
  ...props
}: Omit<ComponentProps<typeof FormTextField>, "hint" | "otherHints" | "hintGood"> & {
  owner: PasswordOwner;
}) {
  const field = useFieldContext<string>();
  const value = useStore(field.store, (state) => state.value);
  const { t } = useTranslation("common");
  const least = useAuthCapabilities()?.passwordMinScore ?? 0;
  const [score, setScore] = useState<PasswordScore>();
  const typed = value !== "";
  useEffect(() => {
    if (!typed) return;
    let here = true;
    loadPasswordScore().then(
      (loaded) => here && setScore(() => loaded),
      () => {},
    );
    return () => {
      here = false;
    };
  }, [typed]);
  const strength =
    score && v.is(newPasswordRule, value)
      ? passwordStrength(score(value, owner), least)
      : undefined;
  const plain = t("newPassword.hint");
  const strong = t("newPassword.strong");
  const weak = reasonText("PASSWORD_TOO_WEAK") ?? "";
  return (
    <FormTextField
      hint={strength === "weak" ? weak : strength === "strong" ? strong : plain}
      otherHints={[plain, strong, weak]}
      hintGood={strength === "strong"}
      secureTextEntry
      autoCapitalize="none"
      autoComplete="new-password"
      textContentType="newPassword"
      importantForAutofill="yes"
      {...props}
    />
  );
}
