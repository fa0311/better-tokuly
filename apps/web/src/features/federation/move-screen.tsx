import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { type federation, toDate } from "@tokuly/api";
import { typedAccount } from "@tokuly/core/federation";
import { FEDERATION_ANSWERS } from "@tokuly/core/federation/answers";
import {
  ALIAS_FIELD_OF_REASON,
  MOVE_FIELD_OF_REASON,
  MOVE_TARGET_FIELD_OF_REASON,
  remoteAccountRule,
} from "@tokuly/core/federation/rules";
import { formatDate } from "@tokuly/core/format";
import { shownAccount } from "@tokuly/core/hosts";
import { profileKeys } from "@tokuly/core/profile";
import { currentPasswordRule } from "@tokuly/core/session/rules";
import { ArrowRight } from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { UnsavedForms, useUnsavedForm } from "#/components/leave-guard";
import { Button, buttonLook } from "#/components/ui/button";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { LoadFailed } from "#/components/ui/load-failed";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { FormPasswordField } from "#/features/settings/account/password-field";
import { Group, SettingsPage } from "#/features/settings/shell/settings-page";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { AddressRow } from "./address-row";
import { federationClient, federationKeys, federationQueries } from "./data";
import { MovedToLink, movedToAddress, RemoteInitial } from "./remote-account";

/** Keeps what the server answered, and has the profiles read again: they say who moved. */
function useSaved() {
  const queryClient = useQueryClient();
  return (settings: federation.MoveSettings | undefined) => {
    queryClient.setQueryData(federationKeys.move, { settings });
    return queryClient.invalidateQueries({ queryKey: profileKeys.profiles });
  };
}

/** `/settings/move`: bringing the followers of another account here, or taking one's own to another account. */
export function MoveScreen() {
  const { t } = useTranslation("federation");
  const read = useQuery(federationQueries.move(federationClient));
  const settings = read.data?.settings;
  return (
    <SettingsPage title={t("move.title")}>
      {settings ? (
        <UnsavedForms>
          <MoveSettings settings={settings} />
        </UnsavedForms>
      ) : notRead(read) ? (
        <NotRead query={read} loading={<Skeleton className="h-96" />} />
      ) : (
        <LoadFailed error={read.error} retry={() => void read.refetch()} />
      )}
    </SettingsPage>
  );
}

function MoveSettings({ settings }: { settings: federation.MoveSettings }) {
  const { t } = useTranslation("federation");
  if (!settings.enabled && !settings.movedTo)
    return (
      <>
        <Group title={t("move.title")}>
          <p className="text-sm leading-relaxed">{t("move.off")}</p>
          <Link to="/settings/federation" className={buttonLook({ size: "sm", className: "mt-3" })}>
            {t("move.openFederation")}
          </Link>
        </Group>
        {settings.aliases.length > 0 && (
          <Group title={t("move.in.label")} flush>
            <Aliases aliases={settings.aliases} />
          </Group>
        )}
      </>
    );
  return (
    <>
      <Group title={t("move.address")} lead={t("move.addressHint")}>
        <AddressRow address={settings.address} />
      </Group>
      {/* Where the form was, so that who has just moved sees what became of it. */}
      {settings.movedTo ? (
        <Moved settings={settings} movedTo={settings.movedTo} />
      ) : (
        <MoveAway settings={settings} />
      )}
      <MoveHere settings={settings} />
    </>
  );
}

/** Where the account went, and the way back. */
function Moved({
  settings,
  movedTo,
}: {
  settings: federation.MoveSettings;
  movedTo: federation.RemoteAccountRef;
}) {
  const { t, i18n } = useTranslation("federation");
  const [asking, setAsking] = useState(false);
  const when = formatDate(i18n.language, toDate(settings.movedAt), "dateLong");
  return (
    <Group title={t("move.moved.title")}>
      <div data-testid="move-moved">
        <MovedToLink
          account={movedTo}
          className="flex min-h-11 items-center gap-2 rounded-2xl bg-surface-2 px-3 py-2.5 font-bold text-brand hover:underline"
        >
          <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
            {t("account.movedTo", { address: movedToAddress(movedTo) })}
          </span>
          <ArrowRight className="size-4 shrink-0" aria-hidden />
        </MovedToLink>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          {t("move.moved.when", { when })}
        </p>
        <Button variant="secondary" size="sm" className="mt-3" onClick={() => setAsking(true)}>
          {t("move.moved.undo")}
        </Button>
      </div>
      <OwnerDialog
        open={asking}
        onOpenChange={setAsking}
        title={t("move.moved.undoTitle")}
        description={t("move.moved.undoBody")}
        submitLabel={t("move.moved.undo")}
        send={(currentPassword) => federationClient().undoAccountMove({ currentPassword })}
        onDone={() => say(FEDERATION_ANSWERS, "move.moved.undone")}
      />
    </Group>
  );
}

/** The accounts that may move here. */
function MoveHere({ settings }: { settings: federation.MoveSettings }) {
  const { t } = useTranslation("federation");
  const saved = useSaved();
  const form = useAppForm({
    defaultValues: { account: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const answer = await federationClient().addAccountAlias({
          account: typedAccount(value.account),
        });
        formApi.reset();
        say(FEDERATION_ANSWERS, "move.in.added");
        await saved(answer.settings);
      } catch (error) {
        showRefusal(formApi, error, ALIAS_FIELD_OF_REASON, "federation");
      }
    },
  });
  const typed = useStore(form.store, (state) => state.values.account.trim() !== "");
  useUnsavedForm(typed);
  return (
    <Group title={t("move.in.title")} lead={t("move.in.lead")}>
      <form.AppForm>
        <form.Form className="flex flex-col gap-3">
          <form.AppField name="account" validators={{ onChange: remoteAccountRule }}>
            {(field) => <field.TextField label={t("move.in.label")} {...ACCOUNT_FIELD(t)} />}
          </form.AppField>
          <form.SubmitButton
            size="sm"
            className="self-start"
            disabled={!typed || !settings.enabled}
          >
            {t("move.in.add")}
          </form.SubmitButton>
        </form.Form>
      </form.AppForm>
      <div className="mt-4 border-t-2 border-line pt-3">
        <p className="text-right text-xs font-bold text-ink-soft">
          {t("move.in.count", { count: settings.aliases.length, max: settings.maxAliases })}
        </p>
        {settings.aliases.length > 0 ? (
          <Aliases aliases={settings.aliases} />
        ) : (
          <p className="py-2 text-sm text-ink-soft">{t("move.in.empty")}</p>
        )}
      </div>
    </Group>
  );
}

function Aliases({ aliases }: { aliases: federation.AccountAlias[] }) {
  const { t } = useTranslation("federation");
  const saved = useSaved();
  const remove = useMutation({
    mutationFn: (actorUrl: string) => federationClient().removeAccountAlias({ actorUrl }),
    onSuccess: (answer) => {
      say(FEDERATION_ANSWERS, "move.in.removed");
      return saved(answer.settings);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "federation" })),
  });
  return (
    <ul>
      {aliases.map((alias) => {
        const address = shownAccount(alias.address);
        return (
          <li
            key={alias.actorUrl}
            data-testid="account-alias"
            className="flex min-h-11 items-center gap-3"
          >
            <span className="min-w-0 flex-1 text-sm font-bold [overflow-wrap:anywhere]">
              {address}
            </span>
            <Button
              variant="ghost"
              size="sm"
              aria-label={t("move.in.removeLabel", { address })}
              disabled={remove.isPending}
              onClick={() => remove.mutate(alias.actorUrl)}
            >
              {t("move.in.remove")}
            </Button>
          </li>
        );
      })}
    </ul>
  );
}

/** Naming the new account, having it checked, and then the question whether to move. */
function MoveAway({ settings }: { settings: federation.MoveSettings }) {
  const { t, i18n } = useTranslation("federation");
  // Kept while its dialog closes, so that nothing in it changes on the way out.
  const [target, setTarget] = useState<federation.MoveTarget>();
  const [asking, setAsking] = useState(false);
  const form = useAppForm({
    defaultValues: { account: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const answer = await federationClient().checkMoveTarget({
          account: typedAccount(value.account),
        });
        setTarget(answer.target);
        setAsking(true);
      } catch (error) {
        showRefusal(formApi, error, MOVE_TARGET_FIELD_OF_REASON, "federation");
      }
    },
  });
  const typed = useStore(form.store, (state) => state.values.account.trim() !== "");
  useUnsavedForm(typed);
  const next = toDate(settings.nextMoveAt);
  return (
    <Group title={t("move.out.title")} lead={t("move.out.lead")}>
      <Consequences cooldownDays={settings.cooldownDays} />
      {next ? (
        <p data-testid="move-wait" className="mt-4 rounded-2xl bg-surface-2 px-4 py-3 font-bold">
          {t("move.out.wait", {
            when: formatDate(i18n.language, next, "dateTimeLong"),
          })}
        </p>
      ) : (
        <form.AppForm>
          <form.Form className="mt-4 flex flex-col gap-3">
            <form.AppField name="account" validators={{ onChange: remoteAccountRule }}>
              {(field) => <field.TextField label={t("move.out.label")} {...ACCOUNT_FIELD(t)} />}
            </form.AppField>
            <form.SubmitButton size="sm" className="self-start" disabled={!typed}>
              {t("move.out.check")}
            </form.SubmitButton>
          </form.Form>
        </form.AppForm>
      )}
      {target && (
        <ConfirmMove
          target={target}
          cooldownDays={settings.cooldownDays}
          open={asking}
          onOpenChange={setAsking}
        />
      )}
    </Group>
  );
}

/** What a move does and what of it cannot be taken back: said before it, on the page and in the question. */
function Consequences({ cooldownDays }: { cooldownDays: number }) {
  const { t } = useTranslation("federation");
  return (
    <ul className="flex list-disc flex-col gap-1 pl-5 text-sm leading-relaxed">
      <li>{t("move.out.goes")}</li>
      <li>{t("move.out.after")}</li>
      <li>{t("move.out.undo")}</li>
      {cooldownDays > 0 && <li>{t("move.out.cooldown", { count: cooldownDays })}</li>}
    </ul>
  );
}

function ConfirmMove({
  target,
  cooldownDays,
  open,
  onOpenChange,
}: {
  target: federation.MoveTarget;
  cooldownDays: number;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t } = useTranslation("federation");
  return (
    <OwnerDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("move.confirm.title")}
      submitLabel={t("move.confirm.submit")}
      danger
      send={(currentPassword) =>
        federationClient().moveAccount({ account: target.actorUrl, currentPassword })
      }
      onDone={() => say(FEDERATION_ANSWERS, "move.confirm.done")}
    >
      <Row
        className="bg-surface-2"
        leading={<RemoteInitial account={target} />}
        // biome-ignore lint/plugin: the account may be of another server, which is no Tokuly person.
        title={target.displayName}
        note={<span className="[overflow-wrap:anywhere]">{shownAccount(target.address)}</span>}
      />
      <Consequences cooldownDays={cooldownDays} />
    </OwnerDialog>
  );
}

/** A question only the account's owner answers: with the password, when the account has one. */
function OwnerDialog({
  send,
  onDone,
  children,
  ...dialog
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: string;
  description?: string;
  submitLabel: string;
  danger?: boolean;
  send(currentPassword: string): Promise<{ settings?: federation.MoveSettings }>;
  /** Says it, once the server has done it. */
  onDone(): void;
  children?: ReactNode;
}) {
  const { t } = useTranslation("federation");
  const me = useMe();
  const saved = useSaved();
  const form = useAppForm({
    defaultValues: { password: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const answer = await send(value.password);
        dialog.onOpenChange(false);
        onDone();
        await saved(answer.settings);
      } catch (error) {
        showRefusal(formApi, error, MOVE_FIELD_OF_REASON, "federation");
      }
    },
  });
  return (
    <form.AppForm>
      <FormDialog {...dialog}>
        {children}
        {me?.hasPassword && (
          <form.AppField name="password" validators={{ onChange: currentPasswordRule }}>
            {() => (
              <FormPasswordField
                namespace="settings"
                label={t("move.confirm.password")}
                autoComplete="current-password"
              />
            )}
          </form.AppField>
        )}
      </FormDialog>
    </form.AppForm>
  );
}

const ACCOUNT_FIELD = (t: (key: "following.placeholder") => string) => ({
  namespace: "federation",
  placeholder: t("following.placeholder"),
  autoCapitalize: "none",
  autoCorrect: "off",
  spellCheck: false,
});
