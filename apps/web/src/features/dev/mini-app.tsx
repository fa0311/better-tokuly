import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { errorReason, media } from "@tokuly/api";
import { shownAddress } from "@tokuly/core/hosts";
import { miniAppHref, miniAppKeys, miniAppQueries, reachesApi } from "@tokuly/core/miniapps";
import { ExternalLink, Hammer, Plus, Send, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useUnsavedForm } from "#/components/leave-guard";
import { SuggestingTextArea, useComposerField } from "#/components/message";
import { Button } from "#/components/ui/button";
import { Card, Chip } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Fact, Facts } from "#/components/ui/facts";
import { goesOn, showRefusal, useAppForm } from "#/components/ui/form";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { Skeleton } from "#/components/ui/page";
import { SwitchRow } from "#/components/ui/switch";
import { ShareToChat } from "#/features/chat";
import { commandSuggestions, openCommand } from "#/features/miniapps";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { dev, localized, miniAppClient } from "./api";
import { ImageField } from "./image-field";
import { Section, When } from "./parts";
import {
  COMMAND_DESCRIPTION_MAX,
  COMMAND_NAME_MAX,
  COMMAND_PATH_MAX,
  COMMANDS_MAX,
  commandProblem,
  launchUrlRule,
  MINI_APP_DESCRIPTION_MAX,
  MINI_APP_NAME_MAX,
  miniAppDescriptionRule,
  miniAppNameRule,
} from "./rules";
import { ScopePicker } from "./scope-picker";

const STATE_TONE: Record<dev.MiniAppReviewState, string> = {
  [dev.MiniAppReviewState.UNSPECIFIED]: "",
  [dev.MiniAppReviewState.DRAFT]: "",
  [dev.MiniAppReviewState.IN_REVIEW]: "bg-sun text-[#17122b]",
  [dev.MiniAppReviewState.APPROVED]: "bg-lime text-[#17122b]",
  [dev.MiniAppReviewState.REJECTED]: "bg-danger/10 text-danger",
  [dev.MiniAppReviewState.TAKEN_DOWN]: "bg-danger/10 text-danger",
};

/**
 * The mini app of an application (`docs/develop/miniapps.md`): its manifest, the
 * review it is in, and once approved a way to open it and share it to a chat.
 */
export function MiniAppSection({ app }: { app: dev.App }) {
  const { t } = useTranslation("dev");
  const review = useQuery({
    queryKey: miniAppKeys.review(app.id),
    queryFn: async () => {
      try {
        return (await miniAppClient().getMiniAppReview({ appId: app.id })).review ?? null;
      } catch (error) {
        // No manifest yet: the form starts empty.
        if (errorReason(error) === "MINI_APP_NOT_FOUND") return null;
        throw error;
      }
    },
  });
  return (
    <Section title={t("miniApp.title")}>
      <Card className="flex flex-col gap-4 p-4">
        <p className="text-sm leading-relaxed text-ink-soft">{t("miniApp.lead")}</p>
        {notRead(review) ? (
          <NotRead compact query={review} namespace="dev" loading={<Skeleton className="h-64" />} />
        ) : (
          <MiniAppEditor
            key={review.data?.revision ?? 0}
            app={app}
            review={review.data ?? undefined}
          />
        )}
      </Card>
    </Section>
  );
}

const EMPTY_COMMAND = { name: "", description: "", path: "/" };

const COMMAND_PARTS = [
  { part: "name", max: COMMAND_NAME_MAX, sample: "warikan" },
  { part: "description", max: COMMAND_DESCRIPTION_MAX, sample: undefined },
  { part: "path", max: COMMAND_PATH_MAX, sample: "/" },
] as const;

/** Where a command of the saved draft is typed as in a chat, and opens the draft as it would there. */
function DraftCommands({ appId, draft }: { appId: string; draft: dev.MiniAppManifest }) {
  const { t } = useTranslation("dev");
  const field = useComposerField({ completes: { commands: true } });
  const miniApp = {
    appId,
    name: draft.name,
    icon: draft.icon,
    origin: new URL(draft.launchUrl).origin,
    commands: draft.commands,
  };
  return (
    <div className="relative mx-3 mt-3 rounded-[1.4rem] border-2 border-line bg-bg focus-within:border-brand">
      <SuggestingTextArea
        field={field}
        label={t("miniApp.tryCommand")}
        placeholder={t("miniApp.tryCommandSample", { command: draft.commands[0]?.name ?? "" })}
        suggestions={commandSuggestions(field, [miniApp], (offered) =>
          openCommand(offered, field.text, { draft: true }),
        )}
        suggestAt="below"
        tallest={148}
        singleLine
        className="block min-h-10 w-full resize-none bg-transparent px-4 py-2 text-[15px] leading-6 outline-none placeholder:text-ink-faint"
      />
    </div>
  );
}

/** Opens the saved draft, for its owner only; dimmed while there is none or developer mode is off. */
function DraftLink({ appId, draft }: { appId: string; draft: dev.MiniAppManifest | undefined }) {
  const { t } = useTranslation("dev");
  const look =
    "pressable sticker ml-3 inline-flex h-11 items-center gap-1.5 rounded-full bg-surface px-4 text-sm font-black";
  const content = (
    <>
      <Hammer className="size-4" />
      {t("miniApp.openDraft")}
    </>
  );
  if (!draft)
    return (
      <button type="button" disabled className={cn(look, "opacity-50")}>
        {content}
      </button>
    );
  return (
    <a
      href={miniAppHref(appId, { draft: true, origin: new URL(draft.launchUrl).origin })}
      className={look}
    >
      {content}
    </a>
  );
}

function MiniAppEditor({ app, review }: { app: dev.App; review: dev.MiniAppReview | undefined }) {
  const { t, i18n } = useTranslation("dev");
  const queryClient = useQueryClient();
  const [sharing, setSharing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const scopes = useQuery(miniAppQueries.scopes(miniAppClient));
  const store = (next: dev.MiniAppReview | undefined | null) => {
    queryClient.setQueryData(miniAppKeys.review(app.id), next ?? null);
    void queryClient.invalidateQueries({ queryKey: miniAppKeys.copies(app.id) });
  };
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: "dev" }));

  const mode = useQuery(miniAppQueries.developerMode(miniAppClient));
  const switchMode = useMutation({
    mutationFn: (on: boolean) => miniAppClient().setDeveloperMode({ on }),
    onSuccess: ({ on }) => {
      queryClient.setQueryData(miniAppKeys.developerMode, on);
      // A draft that did not open may now, and the other way round.
      void queryClient.invalidateQueries({ queryKey: miniAppKeys.copies(app.id) });
    },
    onError,
  });
  const manifest = review?.draft;
  const form = useAppForm({
    defaultValues: {
      name: manifest?.name ?? app.name.slice(0, MINI_APP_NAME_MAX),
      description: manifest?.description ?? "",
      launchUrl: manifest?.launchUrl ?? "",
      scopes: [...(manifest?.scopes ?? [])],
      commands: (manifest?.commands ?? []).map(({ name, description, path }) => ({
        name,
        description,
        path,
      })),
      adultsOnly: manifest?.adultsOnly ?? false,
      /** `undefined` keeps the saved icon, `""` removes it. */
      iconAssetId: undefined as string | undefined,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await miniAppClient().setMiniAppManifest({
          appId: app.id,
          name: value.name.trim(),
          description: value.description.trim(),
          launchUrl: value.launchUrl.trim(),
          scopes: value.scopes,
          commands: {
            commands: value.commands.map(({ name, description, path }) => ({
              name: name.trim(),
              description: description.trim(),
              path: path.trim(),
            })),
          },
          adultsOnly: value.adultsOnly,
          iconAssetId: value.iconAssetId,
        });
        store(response.review);
        goesOn(formApi, value, { ...value, iconAssetId: undefined }, { keepDefaultValues: true });
        toast.success(t("miniApp.saved"));
      } catch (error) {
        showRefusal(
          formApi,
          error,
          {
            MINI_APP_NAME_INVALID: "name",
            MINI_APP_DESCRIPTION_TOO_LONG: "description",
            LAUNCH_URL_INVALID: "launchUrl",
          },
          "dev",
        );
      }
    },
  });
  const commands = useStore(form.store, (state) => state.values.commands);
  useUnsavedForm(useStore(form.store, (state) => !state.isDefaultValue));
  const submit = useMutation({
    mutationFn: () => miniAppClient().submitMiniApp({ appId: app.id }),
    onSuccess: (response) => {
      store(response.review);
      toast.success(t("miniApp.submitted"));
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: () => miniAppClient().deleteMiniApp({ appId: app.id }),
    onSuccess: () => {
      store(null);
      toast.success(t("miniApp.deleted"));
    },
    onError,
  });

  const state = review?.state ?? dev.MiniAppReviewState.DRAFT;
  const live = review?.live;
  const liveOrigin = live ? new URL(live.launchUrl).origin : "";

  return (
    <>
      {review && (
        <div className="flex flex-col gap-2">
          <p className="flex flex-wrap items-center gap-2 text-sm font-bold">
            <Chip className={cn(STATE_TONE[state])} data-testid="mini-app-state">
              {t(`miniApp.states.${state}`)}
            </Chip>
            {review.submittedAt && state === dev.MiniAppReviewState.IN_REVIEW && (
              <span className="text-xs text-ink-soft">
                {t("miniApp.submittedAt")} <When at={review.submittedAt} />
              </span>
            )}
          </p>
          {state === dev.MiniAppReviewState.REJECTED && (
            <Notice tone="danger">{t("miniApp.rejected", { note: review.reviewNote })}</Notice>
          )}
          {state === dev.MiniAppReviewState.TAKEN_DOWN && (
            <Notice tone="danger">{t("miniApp.takenDown", { note: review.reviewNote })}</Notice>
          )}
        </div>
      )}
      {live && (
        <div className="rounded-2xl border-2 border-line p-3">
          <Facts>
            <Fact label={t("miniApp.live")}>
              <span className="break-all font-mono text-xs">{shownAddress(live.launchUrl)}</span>
            </Fact>
            {review?.approvedAt && (
              <Fact label={t("miniApp.approvedAt")}>
                <When at={review.approvedAt} />
              </Fact>
            )}
          </Facts>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button size="sm" icon={<Send className="size-4" />} onClick={() => setSharing(true)}>
              {t("miniApp.share")}
            </Button>
            <a
              href={miniAppHref(app.id, { origin: liveOrigin })}
              className="pressable sticker inline-flex h-9 items-center gap-1.5 rounded-full bg-surface px-4 text-sm font-black"
            >
              <ExternalLink className="size-4" />
              {t("miniApp.open")}
            </a>
          </div>
        </div>
      )}

      <div className="rounded-2xl border-2 border-line pb-3" data-testid="developer-mode">
        <SwitchRow
          label={t("miniApp.developerMode")}
          hint={t("miniApp.developerModeHint")}
          checked={mode.data ?? false}
          disabled={!mode.isSuccess}
          sending={switchMode.isPending}
          onChange={(on) => switchMode.mutate(on)}
        />
        {/* Its place is there from the start; it opens what was saved last. */}
        <DraftLink appId={app.id} draft={mode.data ? review?.draft : undefined} />
        {mode.data && review?.draft && review.draft.commands.length > 0 && (
          <DraftCommands appId={app.id} draft={review.draft} />
        )}
      </div>

      <form.AppForm>
        <form.Form className="flex flex-col gap-4">
          <form.Subscribe selector={(state) => state.values.name}>
            {(name) => (
              <form.AppField name="iconAssetId">
                {(field) => (
                  <ImageField
                    label={t("miniApp.icon")}
                    name={name}
                    current={manifest?.icon}
                    purpose={media.AssetPurpose.CHANNEL_ICON}
                    value={field.state.value}
                    onChange={field.handleChange}
                  />
                )}
              </form.AppField>
            )}
          </form.Subscribe>
          <form.AppField name="name" validators={{ onChange: miniAppNameRule }}>
            {(field) => (
              <field.TextField
                namespace="dev"
                label={t("miniApp.name")}
                hint={t("miniApp.nameHint")}
                maxLength={MINI_APP_NAME_MAX}
                autoComplete="off"
              />
            )}
          </form.AppField>
          <form.AppField name="description" validators={{ onChange: miniAppDescriptionRule }}>
            {(field) => (
              <field.TextArea
                namespace="dev"
                label={t("miniApp.description")}
                hint={t("miniApp.descriptionHint")}
                maxLength={MINI_APP_DESCRIPTION_MAX}
              />
            )}
          </form.AppField>
          <form.AppField name="launchUrl" validators={{ onChange: launchUrlRule }}>
            {(field) => (
              <field.TextField
                kind="url"
                namespace="dev"
                label={t("miniApp.launchUrl")}
                hint={t("miniApp.launchUrlHint")}
                placeholder="https://"
              />
            )}
          </form.AppField>

          <fieldset className="flex flex-col gap-3" data-testid="command-fields">
            <legend className="mb-1.5 px-1 text-sm font-bold text-ink-soft">
              {t("miniApp.commands")}
            </legend>
            <p className="px-1 text-xs leading-relaxed text-ink-faint">
              {t("miniApp.commandsHint")}
            </p>
            <form.AppField name="commands" mode="array">
              {(list) => (
                <>
                  {commands.map((_, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-1 rounded-2xl border-2 border-line p-3"
                    >
                      <div className="flex min-w-0 flex-1 flex-col gap-2">
                        {COMMAND_PARTS.map(({ part, max, sample }) => (
                          <form.AppField
                            key={part}
                            name={`commands[${index}].${part}`}
                            validators={{
                              onChangeListenTo:
                                part === "name"
                                  ? commands.map((_, other) => `commands[${other}].name` as const)
                                  : [],
                              onChange: ({ value, fieldApi }) =>
                                commandProblem(
                                  part,
                                  value,
                                  fieldApi.form.state.values.commands
                                    .slice(0, index)
                                    .map(({ name }) => name.trim()),
                                ),
                            }}
                          >
                            {(field) => (
                              <field.TextField
                                namespace="dev"
                                label={t(`miniApp.command.${part}`)}
                                placeholder={sample ?? t("miniApp.command.descriptionSample")}
                                maxLength={max}
                                autoComplete="off"
                              />
                            )}
                          </form.AppField>
                        ))}
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={t("miniApp.command.remove")}
                        onClick={() => list.removeValue(index)}
                      >
                        <X className="size-5" />
                      </Button>
                    </div>
                  ))}
                  {commands.length < (COMMANDS_MAX ?? 0) && (
                    <Button
                      type="button"
                      variant="secondary"
                      className="self-start"
                      icon={<Plus className="size-4" />}
                      onClick={() => list.pushValue(EMPTY_COMMAND)}
                    >
                      {t("miniApp.command.add")}
                    </Button>
                  )}
                </>
              )}
            </form.AppField>
          </fieldset>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1.5 px-1 text-sm font-bold text-ink-soft">
              {t("miniApp.scopes")}
            </legend>
            <form.AppField name="scopes">
              {(field) => (
                <>
                  {/* What the bridge hands over comes first; the rest is what a token of the API may do. */}
                  {(scopes.data ?? [])
                    .filter((scope) => !reachesApi(scope))
                    .map((scope) => (
                      <label
                        key={scope.scope}
                        className="flex items-start gap-3 rounded-2xl border-2 border-line px-3 py-2.5"
                      >
                        <input
                          type="checkbox"
                          checked={field.state.value.includes(scope.scope)}
                          onChange={() =>
                            field.handleChange((chosen) =>
                              chosen.includes(scope.scope)
                                ? chosen.filter((one) => one !== scope.scope)
                                : [...chosen, scope.scope],
                            )
                          }
                          className="mt-1 size-4 accent-brand"
                        />
                        <span className="min-w-0">
                          <span className="block font-mono text-xs font-bold">{scope.scope}</span>
                          <span className="block text-sm text-ink-soft">
                            {localized(scope.description, i18n.language)}
                          </span>
                        </span>
                      </label>
                    ))}
                  <p className="mt-1 px-1 text-xs leading-relaxed text-ink-faint">
                    {t("miniApp.apiScopesHint")}
                  </p>
                  <ScopePicker value={field.state.value} onChange={field.handleChange} />
                </>
              )}
            </form.AppField>
          </fieldset>
          <div className="rounded-2xl border-2 border-line">
            <form.AppField name="adultsOnly">
              {(field) => (
                <SwitchRow
                  label={t("miniApp.adultsOnly")}
                  hint={t(
                    review?.markedAdultsOnly
                      ? "miniApp.adultsOnlyMarked"
                      : "miniApp.adultsOnlyHint",
                  )}
                  checked={field.state.value || (review?.markedAdultsOnly ?? false)}
                  disabled={review?.markedAdultsOnly}
                  onChange={field.handleChange}
                />
              )}
            </form.AppField>
          </div>
          <p className="px-1 text-xs leading-relaxed text-ink-faint">{t("miniApp.reviewHint")}</p>
          <div className="flex flex-wrap gap-2">
            <form.SubmitButton>{t("miniApp.save")}</form.SubmitButton>
            {review && state === dev.MiniAppReviewState.DRAFT && (
              <Button
                type="button"
                variant="secondary"
                loading={submit.isPending}
                onClick={() => submit.mutate()}
              >
                {t("miniApp.submit")}
              </Button>
            )}
            {review && (
              <Button
                type="button"
                variant="ghost"
                icon={<Trash2 className="size-4" />}
                onClick={() => setDeleting(true)}
              >
                {t("miniApp.delete")}
              </Button>
            )}
          </div>
        </form.Form>
      </form.AppForm>

      {live && (
        <ShareToChat
          open={sharing}
          onOpenChange={setSharing}
          share={{ url: `${window.location.origin}${miniAppHref(app.id)}` }}
          title={live.name}
        />
      )}
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={t("miniApp.deleteTitle")}
        description={t("miniApp.deleteLead")}
        confirmLabel={t("miniApp.delete")}
        danger
        send={() => remove.mutateAsync()}
      />
    </>
  );
}
