import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { common, errorReason, identity, toMillis } from "@tokuly/api";
import { compactAge } from "@tokuly/core/format";
import { TOTP_FIELD_OF_REASON, totpOrRecoveryCodeRule } from "@tokuly/core/session/rules";
import { router } from "expo-router";
import { Fingerprint, Globe, Laptop, MonitorSmartphone, Smartphone } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { refuseFields, useAppForm, useSubmitting } from "#/components/form";
import { NotRead, notRead, Page, Row, Section } from "#/components/page";
import { FormError } from "#/components/text-field";
import { toast } from "#/components/toast";
import { currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { webScreenHref } from "#/features/web/handoff";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { useTheme } from "#/lib/theme";
import { adoptTotp } from "./data";
import { securityKeys } from "./security-keys";
import { RecentSecurityEvents } from "./security-log";

/**
 * How the account is protected: two-step verification and the devices
 * signed in to it, approving another device's sign-in, and what happened
 * to its sign-in lately, as on the web. Passkeys open on the web.
 */
export function SecurityScreen() {
  const { t } = useTranslation("settings");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  return (
    <Page testID="security-screen">
      <TotpSection />
      <SessionsSection />
      <Section>
        <Row
          testID="security-passkeys"
          icon={<Fingerprint size={20} color={colors.ink} />}
          label={t("security.passkeys.title")}
          hint={tm("security.onWeb")}
          onPress={() => router.push(webScreenHref("/settings/security") as never)}
        />
        <Row
          testID="security-device"
          icon={<MonitorSmartphone size={20} color={colors.ink} />}
          label={t("security.device.linkTitle")}
          hint={t("security.device.linkHint")}
          onPress={() => router.push("/settings/device-login")}
        />
      </Section>
      <RecentSecurityEvents />
    </Page>
  );
}

/** Two-step verification: on (set up on its own screen) or off (with a code). */
function TotpSection() {
  const { t } = useTranslation(["settings", "common"]);
  const me = useMe();
  const [disabling, setDisabling] = useState(false);
  if (!me) return null;
  const on = me.totpEnabled;
  return (
    <Section title={t("settings:security.totp.title")} lead={t("settings:security.totp.lead")}>
      <View className="gap-3 p-4">
        <View className="flex-row items-center gap-3">
          <View className={`rounded-full px-3 py-1 ${on ? "bg-mint" : "bg-surface-3"}`}>
            <Text testID="totp-state" className="text-xs font-black text-ink">
              {on ? t("settings:security.totp.on") : t("settings:security.totp.off")}
            </Text>
          </View>
          <Text className="flex-1 text-sm text-ink-soft">
            {on ? t("settings:security.totp.onHint") : t("settings:security.totp.offHint")}
          </Text>
        </View>
        {!on && (
          <Button
            testID="totp-enable"
            size="sm"
            variant="lime"
            onPress={() => router.push("/settings/totp")}
          >
            {t("settings:security.totp.enable")}
          </Button>
        )}
        {on && !disabling && (
          <Button
            testID="totp-disable"
            size="sm"
            variant="secondary"
            onPress={() => setDisabling(true)}
          >
            {t("settings:security.totp.disable")}
          </Button>
        )}
        {on && disabling && <DisableTotp onClose={() => setDisabling(false)} />}
      </View>
    </Section>
  );
}

/** Off again takes a code, of the app or one of the recovery codes. */
function DisableTotp({ onClose }: { onClose(): void }) {
  const { t } = useTranslation(["settings", "common"]);
  const [refused, setRefused] = useState<string>();
  const form = useAppForm({
    defaultValues: { code: "" },
    onSubmit: async ({ value, formApi }) => {
      setRefused(undefined);
      try {
        const done = await asAccount(async (account) => {
          await account.api
            .service(identity.AccountService)
            .disableTotp({ code: value.code.trim() });
          await adoptTotp(account, false);
          return true;
        });
        if (!done) return;
        onClose();
        toast(t("settings:security.totp.disabled"));
      } catch (error) {
        setRefused(refuseFields(formApi, error, TOTP_FIELD_OF_REASON, "settings"));
      }
    },
  });
  const { submitting } = useSubmitting(form);
  return (
    <View className="gap-3">
      <Text className="text-sm text-ink-soft">{t("settings:security.totp.disableLead")}</Text>
      <form.AppField name="code" validators={{ onChange: totpOrRecoveryCodeRule }}>
        {(field) => (
          <field.TextField
            namespace="settings"
            testID="totp-disable-code"
            label={t("settings:security.totp.disableCode")}
            autoCapitalize="none"
            autoComplete="one-time-code"
            autoCorrect={false}
            autoFocus
            hint={t("settings:security.totp.disableCodeHint")}
          />
        )}
      </form.AppField>
      <FormError>{refused}</FormError>
      <View className="flex-row justify-end gap-2">
        <Button size="sm" variant="ghost" disabled={submitting} onPress={onClose}>
          {t("common:actions.cancel")}
        </Button>
        <form.AppForm>
          <form.SubmitButton testID="totp-disable-confirm" size="sm" variant="danger">
            {t("settings:security.totp.disableConfirm")}
          </form.SubmitButton>
        </form.AppForm>
      </View>
    </View>
  );
}

function PlatformIcon({ platform, color }: { platform: common.Platform; color: string }) {
  if (platform === common.Platform.IOS || platform === common.Platform.ANDROID)
    return <Smartphone size={20} color={color} />;
  if (platform === common.Platform.DESKTOP) return <Laptop size={20} color={color} />;
  return <Globe size={20} color={color} />;
}

/** Devices signed in to the account, this one first; any other can be signed out. */
function SessionsSection() {
  const { t } = useTranslation(["settings", "common"]);
  const { colors } = useTheme();
  const query = useQueryClient();
  const read = useQuery({
    queryKey: securityKeys.sessions,
    queryFn: () => api().service(identity.AccountService).listSessions({}),
  });
  const { data } = read;
  const revoke = useMutation({
    mutationFn: async (sessions: identity.Session[]) => {
      const account = currentAccount();
      if (!account) return;
      const service = account.api.service(identity.AccountService);
      // Every one is tried, whatever happens to another; one that left meanwhile is signed out all the same.
      const results = await Promise.allSettled(
        sessions
          .filter((session) => session.id !== account.sessionId)
          .map((session) => service.revokeSession({ sessionId: session.id })),
      );
      const failed = results.find(
        (result) =>
          result.status === "rejected" && errorReason(result.reason) !== "SESSION_NOT_FOUND",
      );
      if (failed?.status === "rejected") throw failed.reason;
    },
    onSuccess: (_, sessions) =>
      toast(
        sessions.length === 1
          ? t("settings:security.sessions.revoked")
          : t("settings:security.sessions.revokedOthers"),
      ),
    onError: (error) => toast.error(errorMessage(error, { namespace: "settings" })),
    onSettled: () => query.invalidateQueries({ queryKey: securityKeys.sessions }),
  });
  const askFirst = (title: string, sessions: identity.Session[]) =>
    void confirm({
      title: title,
      description: t("settings:security.sessions.revokeBody"),
      confirmLabel: t("settings:security.sessions.revokeConfirm"),
      danger: true,
      onConfirm: () => revoke.mutate(sessions),
    });

  const sessions = [...(data?.sessions ?? [])].sort(
    (a, b) =>
      Number(b.current) - Number(a.current) || toMillis(b.lastActiveAt) - toMillis(a.lastActiveAt),
  );
  const others = sessions.filter((session) => !session.current);
  return (
    <Section
      title={t("settings:security.sessions.title")}
      lead={t("settings:security.sessions.lead")}
    >
      {/* A list that could not be read is not "no devices". */}
      {notRead(read) && <NotRead query={read} namespace="settings" compact />}
      {sessions.map((session) => {
        const name = session.client?.deviceName || t("settings:security.unknownDevice");
        const place = session.location || session.ip;
        const when = session.current
          ? t("settings:security.sessions.activeNow")
          : compactAge(i18n, toMillis(session.lastActiveAt));
        return (
          <View
            key={session.id}
            testID="session-row"
            className="flex-row items-center gap-3 border-b border-line px-4 py-3"
          >
            <PlatformIcon
              platform={session.client?.platform ?? common.Platform.UNSPECIFIED}
              color={colors.ink}
            />
            <View className="flex-1">
              <Text numberOfLines={1} className="font-bold text-ink">
                {name}
              </Text>
              {(session.addedBySwitch || session.parked) && (
                <Text className="text-xs font-bold text-ink-faint">
                  {[
                    session.addedBySwitch && t("settings:security.sessions.addedBySwitch"),
                    session.parked && t("settings:security.sessions.parked"),
                  ]
                    .filter(Boolean)
                    .join(" ・ ")}
                </Text>
              )}
              <Text className="text-xs text-ink-soft">{place ? `${place} ・ ${when}` : when}</Text>
            </View>
            {session.current ? (
              <View className="rounded-full bg-mint px-3 py-1">
                <Text className="text-xs font-black text-ink">
                  {t("settings:security.sessions.current")}
                </Text>
              </View>
            ) : (
              <Button
                testID={`session-revoke-${session.id}`}
                size="sm"
                variant="secondary"
                disabled={revoke.isPending}
                onPress={() =>
                  askFirst(t("settings:security.sessions.revokeTitle", { name }), [session])
                }
              >
                {t("settings:security.sessions.revoke")}
              </Button>
            )}
          </View>
        );
      })}
      {others.length > 1 && (
        <View className="items-start px-2 py-2">
          <Button
            testID="session-revoke-others"
            size="sm"
            variant="ghost"
            disabled={revoke.isPending}
            onPress={() => askFirst(t("settings:security.sessions.revokeOthersTitle"), others)}
          >
            {t("settings:security.sessions.revokeOthers")}
          </Button>
        </View>
      )}
    </Section>
  );
}
