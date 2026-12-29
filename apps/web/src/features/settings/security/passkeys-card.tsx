import { browserSupportsWebAuthn, startRegistration } from "@simplewebauthn/browser";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type identity, toDate } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { currentPasswordRule } from "@tokuly/core/session/rules";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { KeyRound, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { accountClient, authClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { FormPasswordField } from "../account/password-field";
import { keys, refreshMe, useAuthCapabilities, usePasskeysAvailable } from "../data";
import { Group } from "../shell/settings-page";

/** A starting name for a new passkey, from what the browser says it runs on. */
function suggestedName(fallback: string): string {
  const agent = navigator.userAgent;
  const system = /iPhone/.test(agent)
    ? "iPhone"
    : /iPad/.test(agent)
      ? "iPad"
      : /Android/.test(agent)
        ? "Android"
        : /Mac OS X/.test(agent)
          ? "Mac"
          : /Windows/.test(agent)
            ? "Windows"
            : /Linux/.test(agent)
              ? "Linux"
              : "";
  return system || fallback;
}

/** Passkeys of the account: list, add one for this device, remove. */
export function PasskeysCard({ me }: { me: identity.Me }) {
  const { t, i18n } = useTranslation("settings");
  const queryClient = useQueryClient();
  const read = useQuery({
    queryKey: keys.passkeys,
    queryFn: () => accountClient().listPasskeys({}),
  });
  const { data } = read;
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<{ passkey: identity.Passkey | null; open: boolean }>({
    passkey: null,
    open: false,
  });
  const supported = browserSupportsWebAuthn();
  // Passkeys added before the server moved to an IP address stay listed, so
  // they can still be removed.
  const available = usePasskeysAvailable();
  // Unread is quiet: only a hint about adding one hangs on it.
  const capabilities = useAuthCapabilities();
  const reading = read.isPending || capabilities.isLoading;

  // The account carries the passkey count and whether a password exists.
  const changed = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: keys.passkeys }),
      queryClient.invalidateQueries({ queryKey: keys.securityEvents }),
      refreshMe().catch(() => {}),
    ]);

  const remove = useMutation({
    mutationFn: (passkeyId: string) => accountClient().deletePasskey({ passkeyId }),
    onSuccess: async () => {
      setRemoving((current) => ({ ...current, open: false }));
      say(SETTINGS_ANSWERS, "security.passkeys.removed");
      await changed();
    },
    onError: (error) => {
      setRemoving((current) => ({ ...current, open: false }));
      toast.error(errorMessage(error, { namespace: "settings" }));
    },
  });

  const date = (timestamp: identity.Passkey["createdAt"]) =>
    formatDate(i18n.language, toDate(timestamp), "date");
  const passkeys = data?.passkeys ?? [];

  return (
    <Group title={t("security.passkeys.title")} lead={t("security.passkeys.lead")} flush>
      {notRead(read) || reading ? (
        <NotRead
          compact
          query={capabilities.isLoading ? [read, capabilities] : read}
          loading={
            <Held>
              <Skeleton className="m-1 h-14" />
            </Held>
          }
        />
      ) : passkeys.length === 0 ? (
        <p className="px-3 py-3 text-sm text-ink-soft">{t("security.passkeys.empty")}</p>
      ) : (
        <ul>
          {passkeys.map((passkey) => (
            <li key={passkey.id}>
              <Row
                leading={
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl border-2 border-ink bg-sun text-[#17122b]">
                    <KeyRound className="size-5" />
                  </span>
                }
                title={passkey.name}
                note={
                  passkey.lastUsedAt
                    ? t("security.passkeys.addedAndUsed", {
                        added: date(passkey.createdAt),
                        used: date(passkey.lastUsedAt),
                      })
                    : t("security.passkeys.added", { added: date(passkey.createdAt) })
                }
              >
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={t("security.passkeys.remove", { name: passkey.name })}
                  onClick={() => setRemoving({ passkey, open: true })}
                >
                  <Trash2 className="size-4" />
                </Button>
              </Row>
            </li>
          ))}
        </ul>
      )}
      <div className="px-2 pt-2 pb-1">
        {!available ? (
          <p className="px-1 text-sm text-ink-soft">{t("security.passkeys.unavailable")}</p>
        ) : (
          <>
            <Button
              size="sm"
              variant="secondary"
              icon={<Plus className="size-4" />}
              disabled={!supported}
              onClick={() => setAdding(true)}
            >
              {t("security.passkeys.add")}
            </Button>
            {!supported && (
              <p className="mt-2 px-1 text-sm text-ink-soft">
                {t("security.passkeys.unsupported")}
              </p>
            )}
          </>
        )}
      </div>

      {adding && <AddPasskeyDialog me={me} onClose={() => setAdding(false)} onAdded={changed} />}
      <ConfirmDialog
        open={removing.open}
        onOpenChange={(open) => !open && setRemoving((current) => ({ ...current, open: false }))}
        title={t("security.passkeys.removeTitle", { name: removing.passkey?.name ?? "" })}
        description={t("security.passkeys.removeBody")}
        confirmLabel={t("security.passkeys.removeConfirm")}
        danger
        loading={remove.isPending}
        onConfirm={() => removing.passkey && remove.mutate(removing.passkey.id)}
      />
    </Group>
  );
}

function AddPasskeyDialog({
  me,
  onClose,
  onAdded,
}: {
  me: identity.Me;
  onClose(): void;
  onAdded(): Promise<unknown>;
}) {
  const { t } = useTranslation(["settings", "common"]);
  const form = useAppForm({
    // A new way to sign in takes the password, not just this session.
    defaultValues: {
      name: suggestedName(t("settings:security.passkeys.defaultName")),
      password: "",
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const begin = await authClient().beginPasskeyRegistration({
          name: value.name.trim(),
          currentPassword: value.password,
        });
        const credential = await startRegistration({ optionsJSON: JSON.parse(begin.optionsJson) });
        await authClient().finishPasskeyRegistration({
          challengeId: begin.challengeId,
          credentialJson: JSON.stringify(credential),
        });
        say(SETTINGS_ANSWERS, "security.passkeys.addedToast");
        await onAdded();
        onClose();
      } catch (error) {
        const name = error instanceof Error ? error.name : "";
        // Closing the browser's passkey sheet is a decision, not a failure.
        if (name === "NotAllowedError" || name === "AbortError") return;
        // The authenticator already holds a passkey for this account.
        if (name === "InvalidStateError") say(SETTINGS_ANSWERS, "errors:PASSKEY_EXISTS");
        else showRefusal(formApi, error, { INVALID_CREDENTIALS: "password" }, "settings");
      }
    },
  });

  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={t("settings:security.passkeys.addTitle")}
        description={t("settings:security.passkeys.addLead")}
        submitLabel={t("settings:security.passkeys.create")}
        submitProps={{ icon: <KeyRound className="size-4" /> }}
      >
        <form.AppField name="name">
          {(field) => (
            <field.TextField
              label={t("settings:security.passkeys.name")}
              hint={t("settings:security.passkeys.nameHint")}
              maxLength={60}
              autoComplete="off"
              autoFocus
            />
          )}
        </form.AppField>
        {me.hasPassword && (
          <form.AppField name="password" validators={{ onChange: currentPasswordRule }}>
            {() => (
              <FormPasswordField
                namespace="settings"
                label={t("settings:account.password.current")}
                autoComplete="current-password"
                required
              />
            )}
          </form.AppField>
        )}
      </FormDialog>
    </form.AppForm>
  );
}
