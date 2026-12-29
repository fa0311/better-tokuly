import { useStore } from "@tanstack/react-form";
import {
  loadPasswordScore,
  type PasswordOwner,
  type PasswordScore,
  passwordStrength,
} from "@tokuly/core/session/password-strength";
import { newPasswordRule } from "@tokuly/core/session/rules";
import { useEffect, useState } from "react";
import * as v from "valibot";
import { useFieldContext } from "#/components/ui/form";
import { SteadyText } from "#/components/ui/steady-text";
import { useAuthCapabilities } from "#/features/settings";
import { cn } from "#/lib/cn";
import { useErrorWords } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";

/**
 * The hint of a field for a new password (`hint`): its length, then, while it is
 * typed, whether it is easy to guess, in the room of the longest it says. Help only; the server's answer decides. `owner` is what the
 * form knows about the person.
 */
export function NewPasswordHint({ owner = {} }: { owner?: PasswordOwner }) {
  const { t } = useTranslation("common");
  const errorWords = useErrorWords();
  const field = useFieldContext<string>();
  const password = useStore(field.store, (state) => state.value);
  const { data } = useAuthCapabilities();
  const least = data?.capabilities?.passwordMinScore ?? 0;
  const [score, setScore] = useState<PasswordScore>();
  const typed = password !== "";
  useEffect(() => {
    if (!typed) return;
    let here = true;
    // Without the estimator (offline) the hint stays as it is.
    loadPasswordScore().then(
      (loaded) => here && setScore(() => loaded),
      () => {},
    );
    return () => {
      here = false;
    };
  }, [typed]);
  const strength =
    score && v.is(newPasswordRule, password)
      ? passwordStrength(score(password, owner), least)
      : undefined;
  const plain = t("newPassword.hint");
  const strong = t("newPassword.strong");
  const weak = errorWords.reason("PASSWORD_TOO_WEAK") ?? "";
  return (
    <span
      role="status"
      className={cn(strength && "font-bold", strength === "strong" && "text-success")}
    >
      <SteadyText others={[plain, strong, weak]}>
        {strength === "weak" ? weak : strength === "strong" ? strong : plain}
      </SteadyText>
    </span>
  );
}
