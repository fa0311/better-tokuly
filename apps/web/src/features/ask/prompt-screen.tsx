import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type ask, toMillis } from "@tokuly/api";
import {
  askKeys,
  promptQueries,
  questionSubject,
  RESPONSE_FILTERS,
  type ResponseTab,
  receivedSubject,
  responseTabs,
} from "@tokuly/core/ask";
import { ASK_ANSWERS } from "@tokuly/core/ask/answers";
import { draftKey } from "@tokuly/core/drafts";
import { Flag, Lock, MoreHorizontal, ShieldBan, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { UserLink, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { LoadMore } from "#/components/ui/load-more";
import { Menu } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { Tabs } from "#/components/ui/tabs";
import { ReportButton, ReportDialog } from "#/features/engagement";
import { compactAge } from "#/lib/format";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import {
  boxClient,
  promptClient,
  refreshPrompt,
  useBox,
  usePrompt,
  usePromptResponses,
} from "./api";
import { Picture, Sender, toastError } from "./parts";
import { PromptState } from "./prompt-card";
import { SendForm } from "./send-form";

/** A prompt's page: its owner collects and publishes responses here, their friends respond and read what was published. */
export function PromptScreen({ promptId }: { promptId: string }) {
  const { t } = useTranslation("ask");
  const me = useMe();
  const read = usePrompt(promptId);
  const prompt = read.data?.prompt;

  if (!prompt?.owner) {
    return (
      <Page title={t("prompts.title")} back="/ask/prompts">
        <NotRead
          query={read}
          loading={
            <>
              <Skeleton className="h-32" />
              <Skeleton className="mt-4 h-40" />
            </>
          }
          namespace="ask"
        />
      </Page>
    );
  }
  return prompt.owner.id === me?.user?.id ? (
    <OwnerView prompt={prompt} />
  ) : (
    <FriendView prompt={prompt} myResponse={read.data?.myResponse} />
  );
}

function PromptHeader({ prompt }: { prompt: ask.Prompt }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("ask");
  const owner = prompt.owner!;
  return (
    <div
      className="sticker rounded-card bg-sun px-5 pt-4 pb-5 text-[#17122b]"
      data-testid="prompt-header"
    >
      <div className="flex items-center gap-2">
        <UserLink
          user={owner}
          className="inline-flex min-w-0 items-center gap-1.5 text-sm font-black"
        >
          <Avatar user={owner} size="xs" outlined />
          <span className="truncate">{t("prompts.by", { name: nameOf({ user: owner }) })}</span>
        </UserLink>
        <span className="flex-1" />
        <PromptState prompt={prompt} className="border-2 border-ink bg-surface text-ink" />
      </div>
      <p className="mt-3 text-2xl leading-snug font-black break-words whitespace-pre-wrap">
        {prompt.emoji && <span className="mr-2">{prompt.emoji}</span>}
        {prompt.text}
      </p>
    </div>
  );
}

// ───────────────────────────── The owner's side ─────────────────────────────

function OwnerView({ prompt }: { prompt: ask.Prompt }) {
  const { t } = useTranslation("ask");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [tab, setTab] = useState<ResponseTab>("received");
  const [confirm, setConfirm] = useState<"close" | "delete" | null>(null);
  const query = usePromptResponses(prompt.id, RESPONSE_FILTERS[tab], true);
  const responses = query.data?.pages.flatMap((page) => page.responses) ?? [];

  // Listing the received responses marks them as seen: the counters elsewhere follow.
  const listedAt = tab === "received" ? query.dataUpdatedAt : 0;
  useEffect(() => {
    if (!listedAt) return;
    void queryClient.invalidateQueries({ queryKey: askKeys.promptsAll });
  }, [listedAt, queryClient]);

  const close = useMutation({
    mutationFn: () => promptClient().closePrompt({ promptId: prompt.id }),
    onSuccess: () => {
      refreshPrompt(queryClient, prompt.id);
      say(ASK_ANSWERS, "prompts.page.closedToast");
      setConfirm(null);
    },
    onError: toastError,
  });
  const remove = useMutation({
    mutationFn: () => promptClient().deletePrompt({ promptId: prompt.id }),
    onSuccess: async () => {
      say(ASK_ANSWERS, "prompts.page.deletedToast");
      await navigate({ to: "/ask/prompts", replace: true });
      queryClient.removeQueries({ queryKey: askKeys.prompt(prompt.id) });
      void queryClient.invalidateQueries({ queryKey: askKeys.promptsAll });
    },
    onError: toastError,
  });

  const tabs = responseTabs(prompt, tab);
  const emptyKey =
    tab === "received" ? "emptyReceived" : tab === "published" ? "emptyPublished" : "emptyHeld";

  return (
    <Page
      title={t("prompts.title")}
      back="/ask/prompts"
      actions={
        <Menu
          title={prompt.text}
          trigger={
            <Button size="icon-sm" variant="ghost" aria-label={t("inbox.actions.more")}>
              <MoreHorizontal className="size-5" />
            </Button>
          }
          actions={[
            ...(prompt.open
              ? [
                  {
                    label: t("prompts.page.close"),
                    icon: <Lock />,
                    onSelect: () => setConfirm("close"),
                  },
                ]
              : []),
            {
              label: t("prompts.page.delete"),
              icon: <Trash2 />,
              danger: true,
              onSelect: () => setConfirm("delete"),
            },
          ]}
        />
      }
    >
      <PromptHeader prompt={prompt} />
      <p className="mt-3 px-1 text-xs leading-relaxed text-ink-soft">
        🔒 {t("prompts.page.ownerNote")}
      </p>

      <Tabs<ResponseTab>
        className="mt-4"
        value={tab}
        onChange={setTab}
        items={tabs.map((value) => ({
          value,
          label: t(`prompts.page.tabs.${value}`),
          badge:
            value === "received"
              ? prompt.unseenCount
              : value === "held"
                ? prompt.heldCount
                : undefined,
        }))}
      />
      <div className="mt-4 flex flex-col gap-3" data-testid="responses">
        {notRead(query) ? (
          <NotRead query={query} loading={<Skeleton className="h-24" />} />
        ) : responses.length === 0 ? (
          <EmptyState
            emoji={tab === "received" ? "📭" : tab === "published" ? "📌" : "🧹"}
            title={t(`prompts.page.${emptyKey}`)}
            body={tab === "held" ? undefined : t(`prompts.page.${emptyKey}Body`)}
          />
        ) : (
          <>
            {responses.map((response) => (
              <OwnerResponse key={response.id} response={response} />
            ))}
            <LoadMore query={query} />
          </>
        )}
      </div>

      <ConfirmDialog
        open={confirm === "close"}
        onOpenChange={() => setConfirm(null)}
        title={t("prompts.page.confirmClose.title")}
        description={t("prompts.page.confirmClose.body")}
        confirmLabel={t("prompts.page.confirmClose.confirm")}
        loading={close.isPending}
        onConfirm={() => close.mutate()}
      />
      <ConfirmDialog
        open={confirm === "delete"}
        onOpenChange={() => setConfirm(null)}
        title={t("prompts.page.confirmDelete.title")}
        description={t("prompts.page.confirmDelete.body")}
        confirmLabel={t("prompts.page.confirmDelete.confirm")}
        danger
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </Page>
  );
}

function OwnerResponse({ response }: { response: ask.PromptResponse }) {
  const { t, i18n } = useTranslation("ask");
  const queryClient = useQueryClient();
  const [dialog, setDialog] = useState<"delete" | "block" | "report" | null>(null);
  const refresh = () => refreshPrompt(queryClient, response.promptId);

  const publish = useMutation({
    mutationFn: (published: boolean) =>
      promptClient().setResponsePublished({ responseId: response.id, published }),
    onSuccess: refresh,
    onError: toastError,
  });
  const release = useMutation({
    mutationFn: () => promptClient().releaseResponse({ responseId: response.id }),
    onSuccess: refresh,
    onError: toastError,
  });
  const remove = useMutation({
    mutationFn: () => promptClient().deleteResponse({ responseId: response.id }),
    onSuccess: () => {
      refresh();
      say(ASK_ANSWERS, "prompts.page.responseDeleted");
      setDialog(null);
    },
    onError: toastError,
  });
  const block = useMutation({
    mutationFn: () =>
      boxClient().blockSender({ target: { case: "promptResponseId", value: response.id } }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: askKeys.blocks });
      say(ASK_ANSWERS, "inbox.toast.blocked");
      setDialog(null);
    },
    onError: toastError,
  });

  return (
    <article
      className="sticker rounded-card bg-surface px-4 pt-3.5 pb-3"
      data-testid="response-row"
    >
      <div className="flex items-center gap-2">
        <Sender anonymous={response.anonymous} user={response.responder} />
        {response.published && (
          <span className="rounded-full bg-lime px-2 py-0.5 text-[11px] font-black text-[#17122b]">
            📌 {t("prompts.page.publishedBadge")}
          </span>
        )}
        {/* After the other: it goes once it was seen. */}
        {!response.seen && !response.held && (
          <span className="rounded-full bg-pink px-2 py-0.5 text-[11px] font-black text-white">
            {t("prompts.page.new")}
          </span>
        )}
        <span className="flex-1" />
        <time className="text-xs font-bold text-ink-faint">
          {compactAge(i18n, toMillis(response.createdAt))}
        </time>
      </div>
      <p className="mt-2 text-lg leading-snug font-black break-words whitespace-pre-wrap">
        {response.text}
      </p>
      {response.image && <Picture image={response.image} className="mt-2 max-w-xs" />}
      <div className="mt-3 flex items-center gap-2">
        {response.held ? (
          <Button size="sm" loading={release.isPending} onClick={() => release.mutate()}>
            {t("prompts.page.release")}
          </Button>
        ) : response.keptOffPage ? (
          <p className="min-w-0 text-sm font-bold text-ink-soft">{t("prompts.page.keptOff")}</p>
        ) : (
          <Button
            size="sm"
            variant={response.published ? "secondary" : "lime"}
            loading={publish.isPending}
            onClick={() => publish.mutate(!response.published)}
            labels={[t("prompts.page.unpublish"), t("prompts.page.publish")]}
          >
            {response.published ? t("prompts.page.unpublish") : t("prompts.page.publish")}
          </Button>
        )}
        <span className="flex-1" />
        <Menu
          title={response.text}
          trigger={
            <Button size="icon-sm" variant="ghost" aria-label={t("inbox.actions.more")}>
              <MoreHorizontal className="size-5" />
            </Button>
          }
          actions={[
            {
              label: t("inbox.actions.block"),
              icon: <ShieldBan />,
              onSelect: () => setDialog("block"),
            },
            {
              label: t("inbox.actions.report"),
              icon: <Flag />,
              onSelect: () => setDialog("report"),
            },
            {
              label: t("inbox.actions.delete"),
              icon: <Trash2 />,
              danger: true,
              onSelect: () => setDialog("delete"),
            },
          ]}
        />
      </div>
      <ConfirmDialog
        open={dialog === "delete"}
        onOpenChange={() => setDialog(null)}
        title={t("prompts.page.confirmDeleteResponse.title")}
        description={t("prompts.page.confirmDeleteResponse.body")}
        confirmLabel={t("prompts.page.confirmDeleteResponse.confirm")}
        danger
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
      <ConfirmDialog
        open={dialog === "block"}
        onOpenChange={() => setDialog(null)}
        title={t("inbox.confirmBlock.title")}
        description={t("inbox.confirmBlock.body")}
        confirmLabel={t("inbox.confirmBlock.confirm")}
        danger
        loading={block.isPending}
        onConfirm={() => block.mutate()}
      />
      <ReportDialog
        subject={receivedSubject(response.id)}
        open={dialog === "report"}
        onOpenChange={(open) => !open && setDialog(null)}
        label={response.text}
      />
    </article>
  );
}

// ───────────────────────────── A friend's side ─────────────────────────────

function FriendView({
  prompt,
  myResponse,
}: {
  prompt: ask.Prompt;
  myResponse: ask.PromptResponse | undefined;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("ask");
  const queryClient = useQueryClient();
  const owner = prompt.owner!;
  // Whether the owner takes pictures is a setting of their box.
  const box = useBox(owner.id);
  const published = useInfiniteQuery(promptQueries.published(promptClient, prompt.id));
  const responses = published.data?.pages.flatMap((page) => page.responses) ?? [];

  return (
    <Page
      title={t("prompts.title")}
      back="/ask/prompts"
      actions={<ReportButton subject={questionSubject(prompt.id)} label={prompt.text} />}
    >
      <PromptHeader prompt={prompt} />

      {myResponse ? (
        <Card className="mt-5" data-testid="my-response">
          <p className="text-sm font-black text-ink-soft">
            {myResponse.anonymous ? "🙈" : "🙋"} {t("prompts.page.yourResponse")}
          </p>
          <p className="mt-1.5 text-lg leading-snug font-black break-words whitespace-pre-wrap">
            {myResponse.text}
          </p>
          {myResponse.image && <Picture image={myResponse.image} className="mt-2 max-w-xs" />}
          <p className="mt-2 text-xs text-ink-soft">
            {myResponse.published
              ? `📌 ${t("prompts.page.publishedBadge")}`
              : t("prompts.page.yourResponseNote", { name: nameOf({ user: owner }) })}
          </p>
        </Card>
      ) : prompt.canRespond ? (
        <Card className="mt-5">
          <SendForm
            recipientName={nameOf({ user: owner })}
            allowSigned
            allowImages={box.data?.allowImages ?? false}
            placeholder={t("prompts.page.respondPlaceholder")}
            submitLabel={t("prompts.page.respondSubmit")}
            draft={draftKey.prompt(prompt.id)}
            onSend={async (input) => {
              await promptClient().respondToPrompt({ promptId: prompt.id, ...input });
              say(ASK_ANSWERS, "prompts.page.responded");
              refreshPrompt(queryClient, prompt.id);
            }}
          />
        </Card>
      ) : (
        !prompt.open && (
          <p className="mt-5 rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold text-ink-soft">
            🔒 {t("prompts.page.closedNote")}
          </p>
        )
      )}

      <Heading oneLine className="mt-7 mb-3 px-1">
        {t("prompts.page.publishedTitle")}
      </Heading>
      {notRead(published) ? (
        <NotRead query={published} loading={<Skeleton className="h-24" />} />
      ) : responses.length === 0 ? (
        <p className="rounded-card bg-surface px-4 py-6 text-center text-sm font-bold text-ink-soft">
          🫧 {t("prompts.page.publishedEmpty")}
        </p>
      ) : (
        <div className="flex flex-col gap-3" data-testid="published-responses">
          {responses.map((response) => (
            <article key={response.id} className="sticker rounded-card bg-surface px-4 py-3.5">
              <Sender anonymous={response.anonymous} user={response.responder} />
              <p className="mt-1.5 text-lg leading-snug font-black break-words whitespace-pre-wrap">
                {response.text}
              </p>
              {response.image && <Picture image={response.image} className="mt-2 max-w-xs" />}
            </article>
          ))}
          <LoadMore query={published} />
        </div>
      )}
    </Page>
  );
}
