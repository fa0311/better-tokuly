import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { common, errorReason, identity, toMillis } from "@tokuly/api";
import { compactDuration } from "@tokuly/core/format";
import { Laptop, MonitorSmartphone, Smartphone } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { EmptyState, LoadFailed, Page, Skeleton } from "#/components/page";
import { FormError, TextField } from "#/components/text-field";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { INK_ON_BRIGHT } from "#/lib/theme";
import { securityKeys } from "./security-keys";

const PLATFORMS: Partial<Record<common.Platform, "web" | "ios" | "android" | "desktop">> = {
  [common.Platform.WEB]: "web",
  [common.Platform.IOS]: "ios",
  [common.Platform.ANDROID]: "android",
  [common.Platform.DESKTOP]: "desktop",
};

/**
 * `/settings/security/device`: lets an app without a browser session (Studio, a TV, a command
 * line) sign in. It shows a code; here the signed-in person sees which device is asking and
 * approves or refuses it. `linked` is the code of the link that opened the screen: it only fills
 * in the question, nothing is approved without the button.
 */
export function DeviceLoginScreen({ linked }: { linked: string }) {
  const [code, setCode] = useState(linked);
  return (
    <Page testID="device-login-screen">
      {code ? (
        <DeviceRequest key={code} code={code} onOtherCode={() => setCode("")} />
      ) : (
        <CodeForm onSubmit={setCode} />
      )}
    </Page>
  );
}

function CodeForm({ onSubmit }: { onSubmit(code: string): void }) {
  const { t } = useTranslation("settings");
  const [value, setValue] = useState("");
  const submit = () => {
    if (value.trim()) onSubmit(value.trim());
  };
  return (
    <View className="gap-4 rounded-card bg-surface p-5">
      <Text className="text-5xl">📲</Text>
      <View className="gap-1">
        <Text accessibilityRole="header" className="text-xl font-black text-ink">
          {t("security.device.enterTitle")}
        </Text>
        <Text className="text-sm leading-relaxed text-ink-soft">
          {t("security.device.enterLead")}
        </Text>
      </View>
      <TextField
        testID="device-login-code"
        label={t("security.device.code")}
        value={value}
        onChangeText={(text) => setValue(text.toUpperCase())}
        placeholder="ABCD-2345"
        autoCapitalize="characters"
        autoComplete="off"
        autoCorrect={false}
        maxLength={12}
        returnKeyType="done"
        autoFocus
        onSubmitEditing={submit}
      />
      <Button testID="device-login-check" block disabled={!value.trim()} onPress={submit}>
        {t("security.device.check")}
      </Button>
    </View>
  );
}

function DeviceRequest({ code, onOtherCode }: { code: string; onOtherCode(): void }) {
  const { t, i18n } = useTranslation("settings");
  const queryClient = useQueryClient();
  const [answer, setAnswer] = useState<"approved" | "denied">();
  const request = useQuery({
    queryKey: ["identity", "device-login", code],
    queryFn: () => api().service(identity.AuthService).getDeviceLogin({ userCode: code }),
    retry: false,
    gcTime: 0,
  });
  const respond = useMutation({
    mutationFn: (approve: boolean) =>
      asAccount((account) =>
        account.api.service(identity.AuthService).approveDeviceLogin({ userCode: code, approve }),
      ),
    onSuccess: (done, approve) => {
      if (!done) return;
      setAnswer(approve ? "approved" : "denied");
      // The answer is in the security log, and an approved device is a new session.
      void queryClient.invalidateQueries({ queryKey: securityKeys.events });
      void queryClient.invalidateQueries({ queryKey: securityKeys.sessions });
    },
  });
  const another = (
    <Button testID="device-login-other" variant="secondary" onPress={onOtherCode}>
      {t("security.device.otherCode")}
    </Button>
  );

  if (answer)
    return (
      <EmptyState
        emoji={answer === "approved" ? "🎉" : "🙅"}
        title={t(`security.device.${answer}`)}
        body={t(`security.device.${answer}Body`)}
        action={another}
      />
    );
  if (request.isPending) return <Skeleton className="h-72 w-full" />;
  if (request.isError) {
    // No such code: the way on is another one. Anything else (no connection) is tried again.
    if (errorReason(request.error) !== "DEVICE_CODE_INVALID")
      return (
        <LoadFailed
          testID="device-login-failed"
          namespace="settings"
          error={request.error}
          retry={() => void request.refetch()}
        />
      );
    return (
      <EmptyState
        emoji="🤔"
        title={errorMessage(request.error, { namespace: "settings" })}
        body={t("security.device.invalidBody")}
        action={another}
      />
    );
  }

  const { client, status, expiresAt } = request.data;
  if (status !== identity.DeviceLoginStatus.PENDING) {
    const expired = status === identity.DeviceLoginStatus.EXPIRED;
    return (
      <EmptyState
        emoji={expired ? "⌛" : "🔁"}
        title={expired ? t("security.device.expired") : t("security.device.used")}
        body={t("security.device.invalidBody")}
        action={another}
      />
    );
  }

  const platform = PLATFORMS[client?.platform ?? common.Platform.UNSPECIFIED];
  const Icon =
    platform === "ios" || platform === "android"
      ? Smartphone
      : platform === "desktop"
        ? Laptop
        : MonitorSmartphone;
  const details = [
    platform && t(`security.device.platforms.${platform}`),
    client?.appVersion && `v${client.appVersion}`,
  ]
    .filter(Boolean)
    .join(" ・ ");
  const remaining = toMillis(expiresAt) - Date.now();
  return (
    <View className="gap-5 rounded-card bg-surface p-5">
      <View className="gap-1">
        <Text accessibilityRole="header" className="text-xl font-black text-ink">
          {t("security.device.question")}
        </Text>
        <Text className="text-sm leading-relaxed text-ink-soft">
          {t("security.device.questionLead")}
        </Text>
      </View>
      <View className="flex-row items-center gap-3 rounded-2xl bg-surface-2 p-4">
        <View className="size-12 items-center justify-center rounded-2xl border-2 border-ink bg-sky">
          <Icon size={24} color={INK_ON_BRIGHT} />
        </View>
        <View className="min-w-0 flex-1">
          <Text
            testID="device-login-name"
            numberOfLines={1}
            className="text-lg font-black text-ink"
          >
            {client?.deviceName || t("security.unknownDevice")}
          </Text>
          {details !== "" && (
            <Text numberOfLines={1} className="text-sm text-ink-soft">
              {details}
            </Text>
          )}
        </View>
      </View>
      <View className="items-center gap-1">
        <Text className="text-sm font-bold text-ink-soft">{t("security.device.codeOnDevice")}</Text>
        <Text className="font-mono text-3xl font-black text-ink" style={{ letterSpacing: 4 }}>
          {code.toUpperCase()}
        </Text>
        {remaining > 0 && (
          <Text className="text-xs font-bold text-ink-faint">
            {t("security.device.expiresIn", {
              duration: compactDuration(i18n.language, remaining),
            })}
          </Text>
        )}
      </View>
      <FormError>
        {respond.isError ? errorMessage(respond.error, { namespace: "settings" }) : undefined}
      </FormError>
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Button
            testID="device-login-deny"
            variant="secondary"
            block
            disabled={respond.isPending}
            loading={respond.isPending && !respond.variables}
            onPress={() => respond.mutate(false)}
          >
            {t("security.device.deny")}
          </Button>
        </View>
        <View className="flex-1">
          <Button
            testID="device-login-approve"
            variant="lime"
            block
            disabled={respond.isPending}
            loading={respond.isPending && respond.variables}
            onPress={() => respond.mutate(true)}
          >
            {t("security.device.approve")}
          </Button>
        </View>
      </View>
      <Text className="text-center text-xs leading-relaxed text-ink-faint">
        {t("security.device.warning")}
      </Text>
    </View>
  );
}
