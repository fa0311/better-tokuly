import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { media } from "@tokuly/api";
import { bioRule, DISPLAY_NAME_MAX, displayNameRule } from "@tokuly/core/profile/rules";
import { ChevronRight, Plus, Trash2, Webhook } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { HandleField, useHandleValidators } from "#/components/handle-field";
import { UserLink, UserName, UserRow, useHandleOf, useNameOf } from "#/components/identity";
import { useLeaveGuard } from "#/components/leave-guard";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Card, Chip } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { refuseFields, useAppForm, withForm } from "#/components/ui/form";
import { Held } from "#/components/ui/held";
import { NewButton } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { SwitchRow } from "#/components/ui/switch";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { botClient, type dev, keys } from "./api";
import { BotTransferInbox, HandOverSection } from "./bot-transfers";
import { ImageField } from "./image-field";
import { type RevealedSecret, SecretDialog, Section, useSecretAction } from "./parts";
import { TokenCard, type TokenDraft, TokenFormDialog } from "./tokens";
import { UsagePanel } from "./usage";

function BotChips({ bot }: { bot: dev.Bot }) {
  const { t } = useTranslation("dev");
  return (
    <>
      {bot.suspended ? (
        <Chip className="bg-danger/15 text-danger">{t("bots.suspended")}</Chip>
      ) : (
        bot.disabled && <Chip>{t("bots.off")}</Chip>
      )}
    </>
  );
}

/** Which field a refusal of the server belongs under. */
const FIELD_OF_REASON = {
  DISPLAY_NAME_INVALID: "displayName",
  HANDLE_INVALID: "handle",
  HANDLE_RESERVED: "handle",
  HANDLE_TAKEN: "handle",
  BIO_TOO_LONG: "bio",
} as const;

/** A bot's name and bio, the rules of a person's profile. */
const BotProfileFields = withForm({
  defaultValues: { handle: "", displayName: "", bio: "" },
  render: function BotProfileFieldsRender({ form }) {
    const { t } = useTranslation("dev");
    return (
      <>
        <form.AppField name="displayName" validators={{ onChange: displayNameRule }}>
          {(field) => (
            <field.TextField
              live
              label={t("bots.displayName")}
              autoComplete="off"
              maxLength={DISPLAY_NAME_MAX}
            />
          )}
        </form.AppField>
        <form.AppField name="bio" validators={{ onChange: bioRule }}>
          {(field) => <field.TextArea live label={t("bots.bio")} />}
        </form.AppField>
      </>
    );
  },
});

/** `/developers/bots`: the caller's bots. */
export function BotsScreen() {
  const { t } = useTranslation("dev");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [creating, setCreating] = useState(false);
  const handle = useHandleValidators();

  const bots = useQuery({ queryKey: keys.bots, queryFn: () => botClient().listBots({}) });

  const form = useAppForm({
    defaultValues: { handle: "", displayName: "", bio: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await botClient().createBot(value);
        setCreating(false);
        formApi.reset();
        await queryClient.invalidateQueries({ queryKey: keys.bots });
        const botId = response.bot?.user?.id;
        if (botId) await navigate({ to: "/developers/bots/$botId", params: { botId } });
      } catch (error) {
        const text = refuseFields(formApi, error, FIELD_OF_REASON, "dev");
        if (text) toast.error(text);
      }
    },
  });

  const rows = bots.data?.bots ?? [];
  const full = bots.data !== undefined && rows.length >= bots.data.maxBots;
  const newButton = (
    <NewButton disabled={full} onClick={() => setCreating(true)}>
      {t("bots.new")}
    </NewButton>
  );
  return (
    <Page title={t("bots.title")} back="/developers" actions={newButton}>
      <p className="mb-4 px-1 text-sm leading-relaxed text-ink-soft">{t("bots.lead")}</p>
      <BotTransferInbox />
      {notRead(bots) ? (
        <NotRead
          query={bots}
          namespace="dev"
          loading={
            <Held>
              <Skeleton className="h-40" />
            </Held>
          }
        />
      ) : rows.length === 0 ? (
        <EmptyState
          emoji="🤖"
          title={t("bots.empty")}
          body={t("bots.emptyBody")}
          action={<Button onClick={() => setCreating(true)}>{t("bots.new")}</Button>}
        />
      ) : (
        <>
          <Card className="p-2">
            <ul>
              {rows.map((bot) => (
                <li key={bot.user?.id}>
                  <UserRow
                    user={bot.user}
                    onClick={() =>
                      navigate({
                        to: "/developers/bots/$botId",
                        params: { botId: bot.user?.id ?? "" },
                      })
                    }
                    badges={<BotChips bot={bot} />}
                    detail={t("bots.tokenCount", { count: bot.tokenCount })}
                  >
                    <ChevronRight className="size-5 shrink-0 text-ink-faint" />
                  </UserRow>
                </li>
              ))}
            </ul>
          </Card>
          <p className="mt-2 px-1 text-xs font-bold text-ink-faint">
            {t("bots.allowance", { count: rows.length, max: bots.data.maxBots })}
          </p>
        </>
      )}

      <form.AppForm>
        <Dialog
          open={creating}
          onOpenChange={setCreating}
          title={t("bots.newTitle")}
          description={t("bots.newLead")}
          footer={<form.SubmitButton form="dev-bot-form">{t("bots.create")}</form.SubmitButton>}
        >
          <form.Form id="dev-bot-form" className="flex flex-col gap-4">
            <form.AppField name="handle" validators={handle.validators}>
              {() => (
                <HandleField
                  label={t("bots.handle")}
                  hint={t("bots.handleHint")}
                  availableHint={t("bots.handleAvailable")}
                  available={handle.available}
                  autoComplete="off"
                />
              )}
            </form.AppField>
            <BotProfileFields form={form} />
          </form.Form>
        </Dialog>
      </form.AppForm>
    </Page>
  );
}

/** `/developers/bots/<id>`: one bot: its profile, switch, tokens, webhooks and usage. */
export function BotScreen({ botId }: { botId: string }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("dev");
  const bot = useQuery({
    queryKey: keys.bot(botId),
    queryFn: async () => (await botClient().getBot({ botId })).bot,
  });
  return (
    <Page title={nameOf({ user: bot.data?.user }) || t("bots.title")} back="/developers/bots">
      {notRead(bot) || !bot.data ? (
        <NotRead
          query={bot}
          namespace="dev"
          loading={
            <Held>
              <Skeleton className="h-96" />
            </Held>
          }
        />
      ) : (
        <BotDetail bot={bot.data} />
      )}
    </Page>
  );
}

const valuesOf = (bot: dev.Bot) => ({
  // biome-ignore lint/plugin: the form edits the bot's name as written.
  displayName: bot.user?.displayName ?? "",
  handle: bot.user?.handle ?? "",
  bio: bot.bio,
});

function BotDetail({ bot }: { bot: dev.Bot }) {
  const handleOf = useHandleOf();
  const nameOf = useNameOf();
  const { t } = useTranslation("dev");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const botId = bot.user?.id ?? "";
  const handle = useHandleValidators(bot.user?.handle);
  const [avatar, setAvatar] = useState<string>();
  const [deleting, setDeleting] = useState(false);

  const store = (next: dev.Bot | undefined) => {
    if (next) queryClient.setQueryData(keys.bot(botId), next);
    void queryClient.invalidateQueries({ queryKey: keys.bots });
  };
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: "dev" }));

  const form = useAppForm({
    defaultValues: valuesOf(bot),
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await botClient().updateBot({
          botId,
          // biome-ignore lint/plugin: the form edits the bot's name as written.
          displayName: value.displayName,
          bio: value.bio,
          // A handle can only be changed a few times a week: send it when it changed.
          handle: value.handle === bot.user?.handle ? undefined : value.handle,
          avatarAssetId: avatar,
        });
        store(response.bot);
        setAvatar(undefined);
        // As it was stored (it trims).
        if (response.bot) formApi.reset(valuesOf(response.bot), { keepDefaultValues: true });
        toast.success(t("bots.saved"));
      } catch (error) {
        const text = refuseFields(formApi, error, FIELD_OF_REASON, "dev");
        if (text) toast.error(text);
      }
    },
  });
  // biome-ignore lint/plugin: the form edits the bot's name as written.
  const displayName = useStore(form.store, (state) => state.values.displayName);

  const changed = useStore(form.store, (state) => !state.isDefaultValue);
  const guard = useLeaveGuard(changed || avatar !== undefined);

  const toggle = useMutation({
    mutationFn: (disabled: boolean) => botClient().setBotDisabled({ botId, disabled }),
    onSuccess: (response) => store(response.bot),
    onError,
  });

  const remove = useMutation({
    mutationFn: () => botClient().deleteBot({ botId }),
    onSuccess: async () => {
      toast.success(t("bots.deleted"));
      queryClient.removeQueries({ queryKey: keys.bot(botId) });
      await queryClient.invalidateQueries({ queryKey: keys.bots });
      await guard.leave(() => navigate({ to: "/developers/bots", replace: true }));
    },
    onError,
  });

  return (
    <>
      <Card className="flex items-center gap-4">
        <Avatar user={bot.user} size="lg" outlined />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 text-xl font-black">
            <span className="min-w-0 break-words">
              <UserName user={bot.user} link={false} />
            </span>
            <BotChips bot={bot} />
          </p>
          <UserLink
            user={{ handle: bot.user?.handle ?? "" }}
            className="text-sm font-bold text-ink-soft underline-offset-2 hover:underline"
          >
            {handleOf({ user: bot.user })}
          </UserLink>
        </div>
      </Card>
      {bot.suspended && (
        <Notice tone="danger" className="mt-3">
          {t("bots.suspendedBody")}
        </Notice>
      )}

      <Card className="mt-3 p-1.5">
        <SwitchRow
          label={t("bots.enabled")}
          hint={t("bots.enabledHint")}
          checked={!bot.disabled}
          disabled={toggle.isPending || bot.suspended}
          onChange={(enabled) => toggle.mutate(!enabled)}
        />
      </Card>

      <Section title={t("bots.tokens")}>
        <BotTokens botId={botId} />
      </Section>

      <Section title={t("webhooks.title")}>
        <Link
          to="/developers/webhooks"
          search={{ bot: botId }}
          className="pressable sticker flex items-center gap-3 rounded-card bg-surface p-4"
        >
          <Webhook className="size-5 shrink-0" />
          <span className="min-w-0 flex-1 text-sm font-bold">{t("bots.webhooksLead")}</span>
          <ChevronRight className="size-5 shrink-0 text-ink-faint" />
        </Link>
      </Section>

      <Section title={t("bots.profile")}>
        <Card className="p-4">
          <form.AppForm>
            <form.Form className="flex flex-col gap-4">
              <ImageField
                label={t("bots.avatar")}
                name={displayName}
                current={bot.user?.avatar}
                purpose={media.AssetPurpose.AVATAR}
                value={avatar}
                onChange={setAvatar}
              />
              <form.AppField name="handle" validators={handle.validators}>
                {() => (
                  <HandleField
                    label={t("bots.handle")}
                    hint={t("bots.handleChangeHint")}
                    availableHint={t("bots.handleAvailable")}
                    available={handle.available}
                    autoComplete="off"
                  />
                )}
              </form.AppField>
              <BotProfileFields form={form} />
              <form.SubmitButton>{t("bots.save")}</form.SubmitButton>
            </form.Form>
          </form.AppForm>
        </Card>
      </Section>

      <Section title={t("usage.title")}>
        <Card className="p-4">
          <UsagePanel subject={{ kind: "bot", id: botId }} />
        </Card>
      </Section>

      <HandOverSection bot={bot} />

      <Section title={t("bots.danger")}>
        <Card className="flex flex-wrap items-center gap-3 p-4">
          <p className="min-w-0 flex-1 basis-56 text-sm leading-relaxed text-ink-soft">
            {bot.suspended ? t("bots.deleteBlocked") : t("bots.deleteLead")}
          </p>
          <Button
            variant="danger"
            size="sm"
            icon={<Trash2 className="size-4" />}
            disabled={bot.suspended}
            onClick={() => setDeleting(true)}
          >
            {t("bots.delete")}
          </Button>
        </Card>
      </Section>

      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={t("bots.deleteTitle", { name: nameOf({ user: bot.user }) })}
        description={t("bots.deleteBody")}
        confirmLabel={t("bots.delete")}
        danger
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
      {guard.question}
    </>
  );
}

/** The tokens that act as a bot. */
function BotTokens({ botId }: { botId: string }) {
  const { t } = useTranslation("dev");
  const queryClient = useQueryClient();
  const [creating, setCreating] = useState(false);
  const [revealed, setRevealed] = useState<RevealedSecret | null>(null);

  const tokens = useQuery({
    queryKey: keys.botTokens(botId),
    queryFn: async () => (await botClient().listBotTokens({ botId })).tokens,
  });
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: keys.botTokens(botId) });
    void queryClient.invalidateQueries({ queryKey: keys.bot(botId) });
    void queryClient.invalidateQueries({ queryKey: keys.bots });
  };

  const create = useSecretAction(
    (draft: TokenDraft) => botClient().createBotToken({ botId, ...draft }),
    (response) => {
      setCreating(false);
      setRevealed({
        title: t("bots.tokenCreatedTitle"),
        lead: t("tokens.createdLead"),
        secret: response.secret,
      });
      refresh();
    },
  );
  const revoke = useMutation({
    mutationFn: (tokenId: string) => botClient().revokeBotToken({ tokenId }),
    onSuccess: () => {
      toast.success(t("tokens.revoked"));
      refresh();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "dev" })),
  });

  return (
    <>
      {notRead(tokens) ? (
        <NotRead
          compact
          query={tokens}
          namespace="dev"
          loading={
            <Held>
              <Skeleton className="h-24" />
            </Held>
          }
        />
      ) : tokens.data.length === 0 ? (
        <Notice>{t("bots.noTokens")}</Notice>
      ) : (
        <ul className="flex flex-col gap-3">
          {tokens.data.map((token) => (
            <li key={token.id}>
              <TokenCard
                token={token}
                revoking={revoke.isPending && revoke.variables === token.id}
                onRevoke={() => revoke.mutate(token.id)}
              />
            </li>
          ))}
        </ul>
      )}
      <Button
        variant="secondary"
        size="sm"
        className="mt-3"
        icon={<Plus className="size-4" />}
        onClick={() => setCreating(true)}
      >
        {t("bots.newToken")}
      </Button>
      {creating && (
        <TokenFormDialog
          open
          onOpenChange={setCreating}
          title={t("bots.newTokenTitle")}
          lead={t("bots.newTokenLead")}
          onSubmit={create.run}
          offered={(scope) => scope.forBots}
        />
      )}
      <SecretDialog revealed={revealed} onClose={() => setRevealed(null)} />
    </>
  );
}
