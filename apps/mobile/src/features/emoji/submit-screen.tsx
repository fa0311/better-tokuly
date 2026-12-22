import { useMutation, useQueryClient } from "@tanstack/react-query";
import { emoji } from "@tokuly/api";
import { emojiKeys, emojiPageParam, shortcode } from "@tokuly/core/emoji";
import { type Href, router } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { useLeaveGuard } from "#/components/leave-guard";
import { EmptyState, LoadFailed, Page, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { mediaUrl } from "#/lib/config";
import { errorMessage, notThere } from "#/lib/errors";
import { syncCatalog } from "./catalog";
import { NS, useEmojiDetail, useSubmitterProfile } from "./data";
import { draftReady, EMPTY_DRAFT, type EmojiDraft, EmojiForm } from "./emoji-form";

/** The form's draft; leaving with something in it asks first, and `leave` goes on once it was sent. */
function useDraft(initial: EmojiDraft) {
  const { t } = useTranslation(NS);
  const [draft, setDraft] = useState(initial);
  const [next, setNext] = useState<Href>();
  useLeaveGuard(
    draft !== initial && !next,
    (leave) =>
      void confirm({
        title: t("common:unsaved.title"),
        confirmLabel: t("common:unsaved.leave"),
        cancelLabel: t("common:unsaved.keep"),
        danger: true,
        onConfirm: leave,
      }),
  );
  // In an effect: the guard above has to be off by then.
  useEffect(() => {
    if (next) router.dismissTo(next);
  }, [next]);
  return {
    draft,
    change: (patch: Partial<EmojiDraft>) => setDraft((current) => ({ ...current, ...patch })),
    leave: setNext,
  };
}

/** Under 16 the catalogue takes no emoji (`PUBLISHING_NOT_ALLOWED`): said instead of a form that would be refused. */
function KeptFromCatalog() {
  const { t } = useTranslation(NS);
  return (
    <Page testID="emoji-kept">
      <EmptyState emoji="🎂" title={t("submit.keptTitle")} body={t("submit.keptBody")} />
    </Page>
  );
}

/** `/emoji/new-emoji`: a picture, its name and words, sent to the moderators. */
export function SubmitScreen() {
  return useMe()?.publicPostingLimited ? <KeptFromCatalog /> : <SubmitForm />;
}

function SubmitForm() {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const profile = useSubmitterProfile();
  const limits = profile.data;
  const { draft, change, leave } = useDraft(EMPTY_DRAFT);

  const submit = useMutation({
    mutationFn: () =>
      asAccount((account) =>
        account.api.service(emoji.EmojiSubmissionService).submitEmoji({
          name: draft.name,
          assetId: draft.assetId ?? "",
          category: draft.category,
          aliases: draft.aliases,
          license: draft.license.trim(),
          sensitive: draft.sensitive,
        }),
      ),
    onSuccess: (answer) => {
      if (!answer) return;
      void queryClient.invalidateQueries({ queryKey: emojiKeys.submissions });
      void queryClient.invalidateQueries({ queryKey: emojiKeys.submitter });
      const sent = answer.emoji;
      if (sent?.state === emoji.EmojiState.APPROVED && sent.emoji) {
        // A trusted submitter's emoji is in the catalogue already: bring this phone's copy along.
        void syncCatalog();
        toast.success(t("submit.added", { code: shortcode(sent.emoji.name) }));
        leave({
          pathname: "/emoji/[name]",
          params: { name: emojiPageParam(sent.emoji.name) },
        });
      } else {
        toast.success(t("submit.sent"));
        leave("/emoji/submissions");
      }
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });

  if (limits && !limits.trusted && limits.pendingCount >= limits.maxPending && !submit.isSuccess)
    return (
      <Page testID="emoji-queue-full">
        <EmptyState
          emoji="🚦"
          title={t("submit.fullTitle")}
          body={t("submit.fullBody", { max: limits.maxPending })}
          action={
            <Button onPress={() => router.dismissTo("/emoji/submissions")}>
              {t("submissions.title")}
            </Button>
          }
        />
      </Page>
    );
  return (
    <Page testID="emoji-submit">
      {limits?.trusted ? (
        <Text className="rounded-2xl bg-lime px-4 py-3 text-sm font-bold text-[#17122b]">
          {t("submit.trusted")}
        </Text>
      ) : (
        <Text className="text-sm leading-5 text-ink-soft">
          {t("submit.lead")}
          {limits &&
            ` ${t("submit.pending", { count: limits.pendingCount, max: limits.maxPending })}`}
        </Text>
      )}
      <EmojiForm
        draft={draft}
        onChange={change}
        maxImageBytes={limits ? Number(limits.maxImageBytes) : undefined}
        maxAliases={limits?.maxAliases || undefined}
      />
      <Button
        testID="emoji-send"
        block
        loading={submit.isPending}
        disabled={!draftReady(draft) || !draft.assetId}
        onPress={() => submit.mutate()}
      >
        {t(limits?.trusted ? "submit.sendTrusted" : "submit.send")}
      </Button>
      <Text className="text-center text-xs text-ink-soft">{t("submit.rules")}</Text>
    </Page>
  );
}

/** `/emoji/submissions/<id>`: changing one that waits or was declined; a declined one is sent again by saving. */
export function EditSubmissionScreen({ emojiId }: { emojiId: string }) {
  const { t } = useTranslation(NS);
  const detail = useEmojiDetail(emojiId);
  const limited = useMe()?.publicPostingLimited;
  if (detail.isPending) return <Spinner />;
  if (detail.isLoadingError && !notThere(detail.error))
    return <LoadFailed error={detail.error} namespace={NS} retry={() => void detail.refetch()} />;
  if (!detail.data?.emoji || !detail.data.canEdit)
    return (
      <Page testID="emoji-not-editable">
        <EmptyState
          emoji="🔒"
          title={t("submissions.notEditable")}
          body={t("submissions.notEditableBody")}
        />
      </Page>
    );
  // Saving a declined one submits it again.
  if (limited && detail.data.state === emoji.EmojiState.REJECTED) return <KeptFromCatalog />;
  return <EditForm detail={detail.data} current={detail.data.emoji} />;
}

function EditForm({ detail, current }: { detail: emoji.EmojiDetail; current: emoji.CustomEmoji }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const limits = useSubmitterProfile().data;
  const rejected = detail.state === emoji.EmojiState.REJECTED;
  const [initial] = useState<EmojiDraft>(() => ({
    name: current.name,
    pictureUrl: mediaUrl(current.image?.url),
    category: current.category,
    aliases: [...current.aliases],
    license: detail.license,
    sensitive: current.sensitive,
  }));
  const { draft, change, leave } = useDraft(initial);

  const save = useMutation({
    mutationFn: () =>
      asAccount((account) =>
        account.api.service(emoji.EmojiSubmissionService).updateSubmission({
          emojiId: current.id,
          name: draft.name,
          assetId: draft.assetId,
          category: draft.category,
          aliases: { aliases: draft.aliases },
          license: draft.license.trim(),
          sensitive: draft.sensitive,
        }),
      ),
    onSuccess: (answer) => {
      if (!answer) return;
      toast.success(t(rejected ? "submissions.resubmitted" : "submissions.saved"));
      void queryClient.invalidateQueries({ queryKey: emojiKeys.all });
      leave("/emoji/submissions");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });

  return (
    <Page testID="emoji-edit">
      {rejected && (
        <View className="gap-1 rounded-2xl border-2 border-danger bg-surface px-4 py-3">
          <Text className="font-black text-danger">{t("submissions.rejectedTitle")}</Text>
          {detail.reviewNote !== "" && <Text className="text-ink">{detail.reviewNote}</Text>}
          <Text className="text-sm text-ink-soft">{t("submissions.rejectedBody")}</Text>
        </View>
      )}
      <EmojiForm
        draft={draft}
        onChange={change}
        // A declined emoji no longer holds its name: it is checked like a new one.
        currentName={rejected ? undefined : current.name}
        maxImageBytes={limits ? Number(limits.maxImageBytes) : undefined}
        maxAliases={limits?.maxAliases || undefined}
      />
      <Button
        testID="emoji-save"
        block
        loading={save.isPending}
        disabled={!draftReady(draft)}
        onPress={() => save.mutate()}
      >
        {t(rejected ? "submissions.resubmit" : "submissions.save")}
      </Button>
    </Page>
  );
}
