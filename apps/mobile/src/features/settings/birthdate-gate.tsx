import { useQueryClient } from "@tanstack/react-query";
import { identity } from "@tokuly/api";
import { todayYmd } from "@tokuly/core/plans";
import { asksForBirthdateNow } from "@tokuly/core/session";
import { birthdateRule } from "@tokuly/core/session/rules";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BirthdateField } from "#/components/birthdate-field";
import { Button } from "#/components/button";
import { ErrorNote, Page } from "#/components/page";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { refusal, ruleProblem } from "#/lib/field-error";
import { deviceZone } from "#/platform/device";
import { settingsKeys } from "./data";

/**
 * Asks an account made before sign-up asked for a birthdate for it, in place
 * of the screens (`children`). 「あとで」 holds while the account stays signed
 * in (`asksForBirthdateNow`): it is forgotten at sign-out or when another
 * account becomes active, so the next sign-in asks again.
 */
export function BirthdateGate({ children }: { children: ReactNode }) {
  const me = useMe();
  const userId = me?.user?.id ?? null;
  const [later, setLater] = useState<string | null>(null);
  useEffect(() => {
    if (!userId) setLater(null);
  }, [userId]);
  if (!asksForBirthdateNow(me, later)) return children;
  return <BirthdatePrompt onLater={() => setLater(userId)} />;
}

function BirthdatePrompt({ onLater }: { onLater: () => void }) {
  const { t } = useTranslation("settings");
  const query = useQueryClient();
  const [birthdate, setBirthdate] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ field?: "birthdate"; message: string } | null>(null);

  async function submit() {
    const problem = ruleProblem(birthdateRule(todayYmd(deviceZone())), birthdate);
    if (problem) return setError({ field: "birthdate", message: problem });
    const account = api();
    setBusy(true);
    setError(null);
    try {
      const response = await account.service(identity.AccountService).setBirthdate({ birthdate });
      if (response.settings) query.setQueryData(settingsKeys.settings, response.settings);
      if (response.me) account.session.updateMe(response.me);
      // Under 13: the next token is one that reaches only what such an account may.
      if (response.me?.tooYoung) await account.session.refresh();
    } catch (e) {
      setError(refusal<"birthdate">(e, { BIRTHDATE_INVALID: "birthdate" }));
      setBusy(false);
    }
  }

  return (
    // No header above it: the gate stands in for the whole stack.
    <SafeAreaView edges={["top"]} className="flex-1 bg-bg">
      <Page testID="birthdate-screen">
        <Text className="pt-4 text-2xl font-black text-ink">{t("birthdate.title")}</Text>
        <Text className="text-sm leading-relaxed text-ink-soft">{t("birthdate.lead")}</Text>
        <BirthdateField
          testID="birthdate-input"
          label={t("birthdate.label")}
          hint={t("birthdate.hint")}
          error={error?.field && error.message}
          value={birthdate}
          onChange={(value) => {
            setBirthdate(value);
            setError(null);
          }}
        />
        {error && !error.field && <ErrorNote>{error.message}</ErrorNote>}
        <Button testID="birthdate-submit" size="lg" block loading={busy} onPress={submit}>
          {t("birthdate.submit")}
        </Button>
        <Button testID="birthdate-later" variant="ghost" block disabled={busy} onPress={onLater}>
          {t("birthdate.later")}
        </Button>
        <Text className="text-center text-xs text-ink-soft">{t("birthdate.laterHint")}</Text>
      </Page>
    </SafeAreaView>
  );
}
