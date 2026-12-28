import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { emoji } from "@tokuly/api";
import { emojiKeys, emojiPageParam, shortcode } from "@tokuly/core/emoji";
import { EMOJI_ANSWERS } from "@tokuly/core/emoji/answers";
import { EMOJI_FIELD_OF_REASON } from "@tokuly/core/emoji/rules";
import { type Href, router } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { useLeaveGuard } from "#/components/leave-guard";
import { EmptyState, LoadFailed, Page, Spinner } from "#/components/page";
import { asAccount } from "#/features/session/as-account";
import { mediaUrl } from "#/lib/config";
import { notThere } from "#/lib/errors";
import { say } from "#/lib/say";
import { syncCatalog } from "./catalog";
import { NS, useEmojiDetail, useSubmitterProfile } from "./data";
import { EMPTY_DRAFT, type EmojiDraft, EmojiFields } from "./emoji-form";

/** Leaving with something in the form asks first; `leave` goes on once it was sent. */
function useLeaving(unsaved: boolean) {
  const { t } = useTranslation(NS);
  const [next, setNext] = useState<Href>();
  useLeaveGuard(
    unsaved && !next,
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
  return { leave: setNext, left: next !== undefined };
}

/** `/emoji/new-emoji`: a picture, its name and words, sent to the moderators. */
export function SubmitScreen() {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const profile = useSubmitterProfile();
  const limits = profile.data;
  const [uploading, setUploading] = useState(false);
  const form = useAppForm({
    defaultValues: EMPTY_DRAFT,
    onSubmit: async ({ value, formApi }) => {
      try {
        const answer = await asAccount((account) =>
          account.api.service(emoji.EmojiSubmissionService).submitEmoji({
            name: value.name,
            assetId: value.picture.assetId ?? "",
            category: value.category,
            aliases: value.aliases,
            license: value.license.trim(),
            sensitive: value.sensitive,
            adultsOnly: value.adultsOnly,
          }),
        );
        if (answer) sent(answer.emoji);
      } catch (error) {
        showRefusal(formApi, error, EMOJI_FIELD_OF_REASON, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const changed = useStore(form.store, (state) => state.isDirty);
  const { leave, left } = useLeaving(changed || uploading);
  const sent = (made: emoji.EmojiDetail | undefined) => {
    void queryClient.invalidateQueries({ queryKey: emojiKeys.submissions });
    void queryClient.invalidateQueries({ queryKey: emojiKeys.submitter });
    if (made?.state === emoji.EmojiState.APPROVED && made.emoji) {
      // A trusted submitter's emoji is in the catalogue already: bring this phone's copy along.
      void syncCatalog();
      say(EMOJI_ANSWERS, "submit.added", { code: shortcode(made.emoji.name) });
      leave({ pathname: "/emoji/[name]", params: { name: emojiPageParam(made.emoji.name) } });
    } else {
      say(EMOJI_ANSWERS, "submit.sent");
      leave("/emoji/submissions");
    }
  };

  if (limits && !limits.trusted && limits.pendingCount >= limits.maxPending && !left)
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
      <SentFields sending={submitting}>
        <EmojiFields
          form={form}
          uploading={uploading}
          onUploading={setUploading}
          maxImageBytes={limits ? Number(limits.maxImageBytes) : undefined}
          maxAliases={limits?.maxAliases || undefined}
        />
      </SentFields>
      <form.AppForm>
        <form.SubmitButton testID="emoji-send" block disabled={uploading}>
          {t(limits?.trusted ? "submit.sendTrusted" : "submit.send")}
        </form.SubmitButton>
      </form.AppForm>
      <Text className="text-center text-xs text-ink-soft">{t("submit.rules")}</Text>
    </Page>
  );
}

/** `/emoji/submissions/<id>`: changing one that waits or was declined; a declined one is sent again by saving. */
export function EditSubmissionScreen({ emojiId }: { emojiId: string }) {
  const { t } = useTranslation(NS);
  const detail = useEmojiDetail(emojiId);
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
  return <EditForm detail={detail.data} current={detail.data.emoji} />;
}

function EditForm({ detail, current }: { detail: emoji.EmojiDetail; current: emoji.CustomEmoji }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const limits = useSubmitterProfile().data;
  const rejected = detail.state === emoji.EmojiState.REJECTED;
  const [initial] = useState<EmojiDraft>(() => ({
    name: current.name,
    picture: { url: mediaUrl(current.image?.url) },
    category: current.category,
    aliases: [...current.aliases],
    license: detail.license,
    sensitive: current.sensitive,
    adultsOnly: current.adultsOnly,
  }));
  const [uploading, setUploading] = useState(false);
  const form = useAppForm({
    defaultValues: initial,
    onSubmit: async ({ value, formApi }) => {
      try {
        const answer = await asAccount((account) =>
          account.api.service(emoji.EmojiSubmissionService).updateSubmission({
            emojiId: current.id,
            name: value.name,
            assetId: value.picture.assetId,
            category: value.category,
            aliases: { aliases: value.aliases },
            license: value.license.trim(),
            sensitive: value.sensitive,
            adultsOnly: value.adultsOnly,
          }),
        );
        if (!answer) return;
        say(EMOJI_ANSWERS, rejected ? "submissions.resubmitted" : "submissions.saved");
        void queryClient.invalidateQueries({ queryKey: emojiKeys.all });
        leave("/emoji/submissions");
      } catch (error) {
        showRefusal(formApi, error, EMOJI_FIELD_OF_REASON, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const changed = useStore(form.store, (state) => state.isDirty);
  const { leave } = useLeaving(changed || uploading);

  return (
    <Page testID="emoji-edit">
      {rejected && (
        <View className="gap-1 rounded-2xl border-2 border-danger bg-surface px-4 py-3">
          <Text className="font-black text-danger">{t("submissions.rejectedTitle")}</Text>
          {detail.reviewNote !== "" && <Text className="text-ink">{detail.reviewNote}</Text>}
          <Text className="text-sm text-ink-soft">{t("submissions.rejectedBody")}</Text>
        </View>
      )}
      <SentFields sending={submitting}>
        <EmojiFields
          form={form}
          // A declined emoji no longer holds its name: it is checked like a new one.
          currentName={rejected ? undefined : current.name}
          uploading={uploading}
          onUploading={setUploading}
          maxImageBytes={limits ? Number(limits.maxImageBytes) : undefined}
          maxAliases={limits?.maxAliases || undefined}
        />
      </SentFields>
      <form.AppForm>
        <form.SubmitButton testID="emoji-save" block disabled={uploading}>
          {t(rejected ? "submissions.resubmit" : "submissions.save")}
        </form.SubmitButton>
      </form.AppForm>
    </Page>
  );
}
