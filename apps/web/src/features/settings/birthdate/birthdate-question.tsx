import { useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { Button } from "#/components/ui/button";
import { TextField } from "#/components/ui/field";
import { accountClient, api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { adoptMe, keys } from "../data";

/** The first answer: the form of the question (`BirthdateScreen`), and of the page while none was given. */
export function BirthdateQuestion({ onLater }: { onLater?: () => void }) {
  const { t } = useTranslation("settings");
  const queryClient = useQueryClient();
  const [birthdate, setBirthdate] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      const response = await accountClient().setBirthdate({ birthdate });
      if (response.settings) queryClient.setQueryData(keys.settings, response.settings);
      void queryClient.invalidateQueries({ queryKey: keys.birthdate });
      adoptMe(response.me);
      // Under 13: the next token is one that reaches only what such an account may.
      if (response.me?.tooYoung) await api().session.refresh();
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  return (
    <form method="post" onSubmit={submit} className="flex flex-col gap-4">
      <TextField
        label={t("birthdate.label")}
        hint={t("birthdate.hint")}
        type="date"
        value={birthdate}
        onChange={(e) => setBirthdate(e.target.value)}
        autoComplete="bday"
        required
      />
      {error && (
        <p
          role="alert"
          className="rounded-2xl bg-danger/10 px-4 py-3 text-sm font-bold text-danger"
        >
          {error}
        </p>
      )}
      <Button type="submit" size="lg" block loading={busy}>
        {t("birthdate.submit")}
      </Button>
      {onLater && (
        <>
          <Button variant="ghost" block onClick={onLater} disabled={busy}>
            {t("birthdate.later")}
          </Button>
          <p className="text-center text-xs text-ink-soft">{t("birthdate.laterHint")}</p>
        </>
      )}
    </form>
  );
}
