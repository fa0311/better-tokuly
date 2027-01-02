import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type Api, federation, toDate } from "@tokuly/api";
import { federationKeys, federationQueries, typedAccount } from "@tokuly/core/federation";
import { FEDERATION_ANSWERS } from "@tokuly/core/federation/answers";
import {
  ALIAS_FIELD_OF_REASON,
  MOVE_FIELD_OF_REASON,
  MOVE_TARGET_FIELD_OF_REASON,
  remoteAccountRule,
} from "@tokuly/core/federation/rules";
import { formatDate } from "@tokuly/core/format";
import { ownAccount, shownAccount } from "@tokuly/core/hosts";
import { profileKeys } from "@tokuly/core/profile";
import { currentPasswordRule } from "@tokuly/core/session/rules";
import { router } from "expo-router";
import { Share2 } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, Share, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import {
  refuseFields,
  sentFields,
  showRefusal,
  useAppForm,
  useSubmitting,
} from "#/components/form";
import { UserFace } from "#/components/identity";
import { UnsavedForms, useUnsavedForm } from "#/components/leave-guard";
import { NotRead, Page, Row, RowBlock, Section } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { FormError } from "#/components/text-field";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { MovedToRow } from "./remote-account";

const service = (from: Api) => from.service(federation.FederationService);

/** Keeps what the server answered, and has the profiles read again: they say who moved. */
function useSaved() {
  const query = useQueryClient();
  return (settings: federation.MoveSettings | undefined) => {
    query.setQueryData(federationKeys.move, { settings });
    void query.invalidateQueries({ queryKey: profileKeys.profiles });
  };
}

/** Bringing the followers of another account here, or taking one's own to another account, as on the web (`settings/move`). */
export function MoveScreen() {
  const { t } = useTranslation("federation");
  const { colors } = useTheme();
  const read = useQuery(federationQueries.move(() => service(api())));
  const settings = read.data?.settings;
  if (!settings) return <NotRead query={read} />;
  if (!settings.enabled && !settings.movedTo)
    return (
      <Page testID="move-screen">
        <Section title={t("move.title")}>
          <Text className="px-4 pt-3 pb-1 text-sm text-ink">{t("move.off")}</Text>
          <Row
            testID="move-open-federation"
            title={t("move.openFederation")}
            onPress={() => router.push("/settings/federation")}
          />
        </Section>
        {settings.aliases.length > 0 && (
          <Section title={t("move.in.label")}>
            <Aliases aliases={settings.aliases} />
          </Section>
        )}
      </Page>
    );
  return (
    <Page testID="move-screen">
      <Section title={t("move.address")} lead={t("move.addressHint")}>
        <Text selectable className="px-4 pt-3 font-mono text-base font-bold text-ink">
          {ownAccount(settings.address)}
        </Text>
        <Row
          testID="move-share"
          leading={<Share2 size={20} color={colors.ink} />}
          title={t("address.share")}
          onPress={() => void Share.share({ message: settings.address })}
        />
      </Section>
      <UnsavedForms>
        {/* Where the form was, so that who has just moved sees what became of it. */}
        {settings.movedTo ? (
          <Moved settings={settings} movedTo={settings.movedTo} />
        ) : (
          <MoveAway settings={settings} />
        )}
        <MoveHere settings={settings} />
      </UnsavedForms>
    </Page>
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
    <Section title={t("move.moved.title")}>
      <View testID="move-moved" className="gap-3 p-4">
        <MovedToRow movedTo={movedTo} testID="move-moved-to" />
        <Text className="text-sm text-ink-soft">{t("move.moved.when", { when })}</Text>
        <View className="items-start">
          <Button testID="move-undo" size="sm" variant="secondary" onPress={() => setAsking(true)}>
            {t("move.moved.undo")}
          </Button>
        </View>
      </View>
      <OwnerSheet
        visible={asking}
        onClose={() => setAsking(false)}
        testID="move-undo-sheet"
        title={t("move.moved.undoTitle")}
        submitLabel={t("move.moved.undo")}
        send={(from, currentPassword) => service(from).undoAccountMove({ currentPassword })}
        onDone={() => say(FEDERATION_ANSWERS, "move.moved.undone")}
      >
        <Text className="text-sm text-ink">{t("move.moved.undoBody")}</Text>
      </OwnerSheet>
    </Section>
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
        const answer = await asAccount((account) =>
          service(account.api).addAccountAlias({ account: typedAccount(value.account) }),
        );
        if (!answer) return;
        sentFields(formApi, value, ["account"]);
        say(FEDERATION_ANSWERS, "move.in.added");
        saved(answer.settings);
      } catch (error) {
        showRefusal(formApi, error, ALIAS_FIELD_OF_REASON, "federation");
      }
    },
  });
  const typed = useStore(form.store, (state) => state.values.account.trim() !== "");
  useUnsavedForm(typed);
  return (
    <Section title={t("move.in.title")} lead={t("move.in.lead")}>
      <View className="gap-3 p-4">
        <form.AppField name="account" validators={{ onChange: remoteAccountRule }}>
          {(field) => (
            <field.TextField
              testID="move-alias"
              label={t("move.in.label")}
              placeholder={t("following.placeholder")}
              {...ACCOUNT_FIELD}
            />
          )}
        </form.AppField>
        <form.AppForm>
          <form.SubmitButton
            testID="move-alias-add"
            variant="secondary"
            disabled={!typed || !settings.enabled}
          >
            {t("move.in.add")}
          </form.SubmitButton>
        </form.AppForm>
      </View>
      <Text className="px-4 text-right text-xs font-bold text-ink-soft">
        {t("move.in.count", { count: settings.aliases.length, max: settings.maxAliases })}
      </Text>
      {settings.aliases.length > 0 ? (
        <Aliases aliases={settings.aliases} />
      ) : (
        <Text className="px-4 pt-1 pb-3 text-sm text-ink-soft">{t("move.in.empty")}</Text>
      )}
    </Section>
  );
}

function Aliases({ aliases }: { aliases: federation.AccountAlias[] }) {
  const { t } = useTranslation("federation");
  const saved = useSaved();
  const remove = useMutation({
    mutationFn: (actorUrl: string) =>
      asAccount((account) => service(account.api).removeAccountAlias({ actorUrl })),
    onSuccess: (answer) => {
      if (!answer) return;
      say(FEDERATION_ANSWERS, "move.in.removed");
      saved(answer.settings);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "federation" })),
  });
  return aliases.map((alias) => {
    const address = shownAccount(alias.address);
    return (
      <View
        key={alias.actorUrl}
        testID="account-alias"
        className="min-h-14 flex-row items-center gap-3 px-4 py-2"
      >
        <Text className="min-w-0 flex-1 text-sm font-bold text-ink">{address}</Text>
        <Button
          testID="move-alias-remove"
          variant="ghost"
          size="sm"
          accessibilityLabel={t("move.in.removeLabel", { address })}
          disabled={remove.isPending}
          onPress={() => remove.mutate(alias.actorUrl)}
        >
          {t("move.in.remove")}
        </Button>
      </View>
    );
  });
}

/** Naming the new account, having it checked, and then the question whether to move. */
function MoveAway({ settings }: { settings: federation.MoveSettings }) {
  const { t, i18n } = useTranslation("federation");
  // Kept while its sheet closes, so that nothing in it changes on the way out.
  const [target, setTarget] = useState<federation.MoveTarget>();
  const [asking, setAsking] = useState(false);
  const form = useAppForm({
    defaultValues: { account: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const answer = await asAccount((account) =>
          service(account.api).checkMoveTarget({ account: typedAccount(value.account) }),
        );
        if (!answer) return;
        // The form goes with the move: a field left in focus would hand it, and the keyboard, to the next one.
        Keyboard.dismiss();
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
    <Section title={t("move.out.title")} lead={t("move.out.lead")}>
      <View className="gap-4 p-4">
        <Consequences cooldownDays={settings.cooldownDays} />
        {next ? (
          <Text
            testID="move-wait"
            className="rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold text-ink"
          >
            {t("move.out.wait", {
              when: formatDate(i18n.language, next, "dateTimeLong"),
            })}
          </Text>
        ) : (
          <View className="gap-3">
            <form.AppField name="account" validators={{ onChange: remoteAccountRule }}>
              {(field) => (
                <field.TextField
                  testID="move-target"
                  label={t("move.out.label")}
                  placeholder={t("following.placeholder")}
                  {...ACCOUNT_FIELD}
                />
              )}
            </form.AppField>
            <form.AppForm>
              <form.SubmitButton testID="move-check" variant="secondary" disabled={!typed}>
                {t("move.out.check")}
              </form.SubmitButton>
            </form.AppForm>
          </View>
        )}
      </View>
      {target && (
        <ConfirmMove
          target={target}
          cooldownDays={settings.cooldownDays}
          visible={asking}
          onClose={() => setAsking(false)}
        />
      )}
    </Section>
  );
}

/** What a move does and what of it cannot be taken back: said before it, on the page and in the question. */
function Consequences({ cooldownDays }: { cooldownDays: number }) {
  const { t } = useTranslation("federation");
  const points = [t("move.out.goes"), t("move.out.after"), t("move.out.undo")];
  if (cooldownDays > 0) points.push(t("move.out.cooldown", { count: cooldownDays }));
  return (
    <View className="gap-1.5">
      {points.map((point) => (
        <View key={point} className="flex-row gap-2">
          <Text className="text-sm text-ink">・</Text>
          <Text className="flex-1 text-sm text-ink">{point}</Text>
        </View>
      ))}
    </View>
  );
}

function ConfirmMove({
  target,
  cooldownDays,
  visible,
  onClose,
}: {
  target: federation.MoveTarget;
  cooldownDays: number;
  visible: boolean;
  onClose(): void;
}) {
  const { t } = useTranslation("federation");
  const address = shownAccount(target.address);
  return (
    <OwnerSheet
      visible={visible}
      onClose={onClose}
      testID="move-sheet"
      title={t("move.confirm.title")}
      submitLabel={t("move.confirm.submit")}
      danger
      send={(from, currentPassword) =>
        service(from).moveAccount({ account: target.actorUrl, currentPassword })
      }
      onDone={() => say(FEDERATION_ANSWERS, "move.confirm.done")}
    >
      <RowBlock card quiet>
        <Row
          leading={
            <UserFace
              link={false}
              user={{
                id: target.actorUrl,
                handle: target.address.replace(/^@/, ""),
                // biome-ignore lint/plugin: the account may be of another server; the identity component shows it.
                displayName: target.displayName || address,
                deleted: false,
                bot: false,
                avatar: target.avatar,
              }}
              size="md"
            />
          }
          // biome-ignore lint/plugin: the account may be of another server, which is no Tokuly person.
          title={target.displayName}
          note={address}
        />
      </RowBlock>
      <Consequences cooldownDays={cooldownDays} />
    </OwnerSheet>
  );
}

/** A question only the account's owner answers: with the password, when the account has one. */
function OwnerSheet({
  visible,
  onClose,
  testID,
  title,
  submitLabel,
  danger,
  send,
  onDone,
  children,
}: {
  visible: boolean;
  onClose(): void;
  testID: string;
  title: string;
  submitLabel: string;
  danger?: boolean;
  send(from: Api, currentPassword: string): Promise<{ settings?: federation.MoveSettings }>;
  /** Says it, once the server has done it. */
  onDone(): void;
  children: ReactNode;
}) {
  const { t } = useTranslation(["federation", "common"]);
  const me = useMe();
  const saved = useSaved();
  const [refused, setRefused] = useState<string>();
  const form = useAppForm({
    defaultValues: { password: "" },
    onSubmit: async ({ value, formApi }) => {
      setRefused(undefined);
      try {
        const answer = await asAccount((account) => send(account.api, value.password));
        if (!answer) return;
        close();
        onDone();
        saved(answer.settings);
      } catch (error) {
        setRefused(refuseFields(formApi, error, MOVE_FIELD_OF_REASON, "federation"));
      }
    },
  });
  const { submitting } = useSubmitting(form);
  // The next opening starts without the password and without what was said of the last try.
  const close = () => {
    form.reset();
    setRefused(undefined);
    onClose();
  };
  return (
    <Sheet visible={visible} onClose={close} dismissible={!submitting} testID={testID}>
      <FormScrollView
        contentContainerClassName="gap-4 px-4 pt-2 pb-6"
        footer={
          <View className="flex-row justify-end gap-2">
            <Button variant="ghost" onPress={close} disabled={submitting}>
              {t("common:actions.cancel")}
            </Button>
            <form.AppForm>
              <form.SubmitButton testID="move-submit" variant={danger ? "danger" : "primary"}>
                {submitLabel}
              </form.SubmitButton>
            </form.AppForm>
          </View>
        }
      >
        <Heading>{title}</Heading>
        {children}
        {me?.hasPassword && (
          <form.AppField name="password" validators={{ onChange: currentPasswordRule }}>
            {(field) => (
              <field.TextField
                kind="password"
                reveals
                namespace="settings"
                testID="move-password"
                label={t("federation:move.confirm.password")}
              />
            )}
          </form.AppField>
        )}
        <FormError>{refused}</FormError>
      </FormScrollView>
    </Sheet>
  );
}

const ACCOUNT_FIELD = {
  namespace: "federation",
  kind: "account",
} as const;
