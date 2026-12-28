import { checkServer, type VersionMismatch } from "@tokuly/api";
import { ownAddress } from "@tokuly/core/hosts";
import { serverAddress } from "@tokuly/core/server";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { submitForm, useAppForm } from "#/components/form";
import { Page } from "#/components/page";
import { FormError } from "#/components/text-field";
import { ALLOW_LOCAL_HTTP, OFFERED_SERVER, SERVER_URL } from "#/lib/config";
import { switchServer } from "./session";

/** What asking the server said. */
type Problem = "unreachable" | "notTokuly" | "failed" | VersionMismatch;

/**
 * Which Tokuly server this phone talks to, asked on first launch and from
 * the welcome screen and settings, as Misskey and Mastodon apps do:
 * `tokuly.example` or a full address. It is checked to be a Tokuly server
 * before the app moves there (`switchServer`).
 */
export function ServerScreen({
  address: offered = SERVER_URL || OFFERED_SERVER,
  onBack = () => router.back(),
}: {
  /** What stands in the field. */
  address?: string;
  onBack?: () => void;
}) {
  const { t } = useTranslation("mobile");
  const [problem, setProblem] = useState<Problem | null>(null);
  const addressOf = (typed: string) => serverAddress(typed, { allowLocalHttp: ALLOW_LOCAL_HTTP });
  const form = useAppForm({
    defaultValues: { address: ownAddress(offered) },
    onSubmit: async ({ value }) => {
      const address = addressOf(value.address);
      if ("problem" in address) return;
      if (address.origin === SERVER_URL) return onBack();
      setProblem(null);
      try {
        const check = await checkServer(address.origin);
        if (check !== "ok") return setProblem(check);
        await switchServer(address.origin);
      } catch {
        setProblem("failed");
      }
    },
  });

  return (
    <Page testID="server-screen">
      <Text className="text-2xl font-black text-ink">{t("server.title")}</Text>
      <Text className="text-sm text-ink-soft">{t("server.lead")}</Text>
      <form.AppField
        name="address"
        validators={{
          onChange: ({ value }) => {
            const address = addressOf(value);
            return "problem" in address ? t(`server.${address.problem}`) : undefined;
          },
        }}
      >
        {(field) => (
          <field.TextField
            testID="server-input"
            label={t("server.label")}
            placeholder="tokuly.example"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            textContentType="URL"
            onSubmitEditing={() => void submitForm(form)}
          />
        )}
      </form.AppField>
      {SERVER_URL ? <Text className="text-xs text-ink-soft">{t("server.switchNote")}</Text> : null}
      <FormError testID="server-problem">
        {problem &&
          (problem === "CLIENT_OUTDATED" || problem === "SERVER_OUTDATED"
            ? t(`errors:${problem}`)
            : t(`server.${problem}`))}
      </FormError>
      <form.AppForm>
        <form.SubmitButton testID="server-submit" size="lg" block>
          {t("server.submit")}
        </form.SubmitButton>
      </form.AppForm>
    </Page>
  );
}
