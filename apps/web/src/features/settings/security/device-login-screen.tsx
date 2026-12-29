import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { common, errorReason, identity, toMillis } from "@tokuly/api";
import { deviceCodeRule } from "@tokuly/core/session/rules";
import { Laptop, MonitorSmartphone, Smartphone } from "lucide-react";
import { useState } from "react";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { FormError, useAppForm } from "#/components/ui/form";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { authClient } from "#/lib/api";
import { useErrorWords } from "#/lib/errors";
import { compactDuration } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";
import { keys } from "../data";
import { SettingsPage } from "../shell/settings-page";

const PLATFORM_KEYS: Record<number, "web" | "ios" | "android" | "desktop"> = {
  [common.Platform.WEB]: "web",
  [common.Platform.IOS]: "ios",
  [common.Platform.ANDROID]: "android",
  [common.Platform.DESKTOP]: "desktop",
};

/**
 * `/settings/security/device`: lets an app without a browser session (Studio,
 * a TV, a command line) sign in. It shows a code; here the signed-in person
 * sees which device is asking and approves or refuses it.
 */
export function DeviceLoginScreen({
  code,
  onCodeChange,
}: {
  /** The code from the address, if any. */ code: string | undefined;
  onCodeChange(code: string | undefined): void;
}) {
  const { t } = useTranslation("settings");
  return (
    <SettingsPage title={t("security.device.title")} back="/settings/security">
      {code ? (
        <DeviceRequest key={code} code={code} onOtherCode={() => onCodeChange(undefined)} />
      ) : (
        <CodeForm onSubmit={onCodeChange} />
      )}
    </SettingsPage>
  );
}

function CodeForm({ onSubmit }: { onSubmit(code: string): void }) {
  const { t } = useTranslation("settings");
  const form = useAppForm({
    defaultValues: { code: "" },
    onSubmit: ({ value }) => onSubmit(value.code.trim()),
  });
  return (
    <Card>
      <div className="text-5xl">📲</div>
      <Heading className="mt-3" lead={t("security.device.enterLead")}>
        {t("security.device.enterTitle")}
      </Heading>
      <form.AppForm>
        <form.Form className="mt-5 flex flex-col gap-4">
          <form.AppField name="code" validators={{ onChange: deviceCodeRule }}>
            {(field) => (
              <field.TextField
                label={t("security.device.code")}
                input={(text) => text.toUpperCase()}
                placeholder="ABCD-2345"
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                maxLength={12}
                autoFocus
                required
              />
            )}
          </form.AppField>
          <form.SubmitButton>{t("security.device.check")}</form.SubmitButton>
        </form.Form>
      </form.AppForm>
    </Card>
  );
}

function DeviceRequest({ code, onOtherCode }: { code: string; onOtherCode(): void }) {
  const { t, i18n } = useTranslation("settings");
  const errorWords = useErrorWords();
  const queryClient = useQueryClient();
  const [answer, setAnswer] = useState<"approved" | "denied" | null>(null);
  const request = useQuery({
    queryKey: ["identity", "device-login", code],
    queryFn: () => authClient().getDeviceLogin({ userCode: code }),
    retry: false,
    gcTime: 0,
  });

  const respond = useMutation({
    mutationFn: (approve: boolean) => authClient().approveDeviceLogin({ userCode: code, approve }),
    onSuccess: (_, approve) => {
      setAnswer(approve ? "approved" : "denied");
      // The answer is in the security log, and an approved device is a new session.
      void queryClient.invalidateQueries({ queryKey: keys.securityEvents });
      void queryClient.invalidateQueries({ queryKey: keys.sessions });
    },
  });

  const another = (
    <Button variant="secondary" onClick={onOtherCode}>
      {t("security.device.otherCode")}
    </Button>
  );

  if (answer === "approved")
    return (
      <EmptyState
        emoji="🎉"
        title={t("security.device.approved")}
        body={t("security.device.approvedBody")}
        action={another}
      />
    );
  if (answer === "denied")
    return (
      <EmptyState
        emoji="🙅"
        title={t("security.device.denied")}
        body={t("security.device.deniedBody")}
        action={another}
      />
    );
  // No such code: the way on is another one. Anything else (no connection) is tried again.
  if (errorReason(request.error) === "DEVICE_CODE_INVALID")
    return (
      <EmptyState
        emoji="🤔"
        title={errorWords.message(request.error, { namespace: "settings" })}
        body={t("security.device.invalidBody")}
        action={another}
      />
    );
  if (notRead(request))
    return <NotRead namespace="settings" query={request} loading={<Skeleton className="h-72" />} />;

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

  const platform = PLATFORM_KEYS[client?.platform ?? common.Platform.UNSPECIFIED];
  const DeviceIcon =
    platform === "ios" || platform === "android"
      ? Smartphone
      : platform === "desktop"
        ? Laptop
        : MonitorSmartphone;
  const details = [
    platform ? t(`security.device.platforms.${platform}`) : "",
    client?.appVersion ? `v${client.appVersion}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const remaining = toMillis(expiresAt) - Date.now();

  return (
    <Card>
      <Heading lead={t("security.device.questionLead")}>{t("security.device.question")}</Heading>

      <Row
        className="mt-5 bg-surface-2"
        leading={
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-sky text-[#17122b]">
            <DeviceIcon className="size-6" />
          </span>
        }
        title={
          <span data-testid="device-name">{client?.deviceName || t("security.unknownDevice")}</span>
        }
        note={details}
      />

      <p className="mt-5 text-center text-sm font-bold text-ink-soft">
        {t("security.device.codeOnDevice")}
      </p>
      <p
        className="mt-1 text-center font-mono text-3xl font-black tracking-[0.2em]"
        data-testid="device-code"
      >
        {code.toUpperCase()}
      </p>
      {remaining > 0 && (
        <p className="mt-1 text-center text-xs font-bold text-ink-faint">
          {t("security.device.expiresIn", { duration: compactDuration(i18n.language, remaining) })}
        </p>
      )}

      <div className="mt-3">
        <FormError
          error={
            respond.error ? errorWords.message(respond.error, { namespace: "settings" }) : undefined
          }
        />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Button
          variant="secondary"
          disabled={respond.isPending}
          loading={respond.isPending && respond.variables === false}
          onClick={() => respond.mutate(false)}
        >
          {t("security.device.deny")}
        </Button>
        <Button
          variant="lime"
          disabled={respond.isPending}
          loading={respond.isPending && respond.variables === true}
          onClick={() => respond.mutate(true)}
        >
          {t("security.device.approve")}
        </Button>
      </div>
      <p className="mt-4 text-center text-xs leading-relaxed text-ink-faint">
        {t("security.device.warning")}
      </p>
    </Card>
  );
}
