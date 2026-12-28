import { useStore } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { emoji as emojiApi } from "@tokuly/api";
import { emojiKeys, emojiPageParam, shortcode } from "@tokuly/core/emoji";
import { EMOJI_ANSWERS } from "@tokuly/core/emoji/answers";
import { EMOJI_FIELD_OF_REASON } from "@tokuly/core/emoji/rules";
import { BadgeCheck, Send } from "lucide-react";
import { useLeaveGuard } from "#/components/leave-guard";
import { showRefusal, useAppForm, useHeld } from "#/components/ui/form";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { submissionClient, useEmojiDetail } from "./api";
import { syncCatalog } from "./catalog";
import { draftOf, EMPTY_DRAFT, EmojiFields } from "./emoji-form";

/** The caller as a submitter: whether their emoji skip review, how many wait, and the limits. */
export function useSubmitterProfile() {
  return useQuery({
    queryKey: emojiKeys.submitter,
    queryFn: async () => (await submissionClient().getSubmitterProfile({})).profile ?? null,
  });
}

/** "Make an emoji": upload a picture, name it, describe it, send it to the moderators. */
export function SubmitScreen() {
  const { t } = useTranslation("emoji");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  // Unread is quiet: the numbers above the form are left out, and the server still says what it takes.
  const profile = useSubmitterProfile();
  const limits = profile.data;
  const full = limits ? !limits.trusted && limits.pendingCount >= limits.maxPending : false;

  const form = useAppForm({
    defaultValues: EMPTY_DRAFT,
    onSubmit: async ({ value, formApi }) => {
      let sent: emojiApi.EmojiDetail | undefined;
      try {
        const response = await submissionClient().submitEmoji({
          name: value.name,
          assetId: value.picture.assetId ?? "",
          category: value.category,
          aliases: value.aliases,
          license: value.license.trim(),
          sensitive: value.sensitive,
          adultsOnly: value.adultsOnly,
        });
        sent = response.emoji;
      } catch (error) {
        return showRefusal(formApi, error, EMOJI_FIELD_OF_REASON, "emoji");
      }
      await queryClient.invalidateQueries({ queryKey: emojiKeys.submissions });
      await queryClient.invalidateQueries({ queryKey: emojiKeys.submitter });
      if (sent?.state === emojiApi.EmojiState.APPROVED && sent.emoji) {
        // A trusted submitter's emoji is in the catalogue already: bring this browser's copy along.
        await syncCatalog();
        say(EMOJI_ANSWERS, "submit.added", { code: shortcode(sent.emoji.name) });
        const params = { name: emojiPageParam(sent.emoji.name) };
        await guard.leave(() => navigate({ to: "/emoji/$name", params }));
      } else {
        say(EMOJI_ANSWERS, "submit.sent");
        await guard.leave(() => navigate({ to: "/emoji/submissions" }));
      }
    },
  });
  const changed = useStore(form.store, (state) => state.isDirty);
  const uploading = useHeld(form);
  const guard = useLeaveGuard(changed || uploading);

  return (
    <Page title={t("submit.title")} back="/emoji">
      {guard.question}
      {profile.isLoading && <Held />}
      {limits?.trusted ? (
        <p className="mb-4 flex items-center gap-2 rounded-2xl bg-lime px-4 py-3 text-sm font-bold text-[#17122b]">
          <BadgeCheck className="size-5 shrink-0" />
          {t("submit.trusted")}
        </p>
      ) : (
        <p className="mb-4 text-sm leading-relaxed text-ink-soft">
          {t("submit.lead")}
          {limits &&
            ` ${t("submit.pending", { count: limits.pendingCount, max: limits.maxPending })}`}
        </p>
      )}
      {full ? (
        <EmptyState
          emoji="🚦"
          title={t("submit.fullTitle")}
          body={t("submit.fullBody", { max: limits?.maxPending ?? 0 })}
          action={
            <Link
              to="/emoji/submissions"
              className="pressable sticker inline-flex h-11 items-center rounded-full bg-brand px-5 font-bold text-on-brand"
            >
              {t("submissions.title")}
            </Link>
          }
        />
      ) : (
        <form.AppForm>
          <form.Form className="rounded-card bg-surface p-4">
            <EmojiFields
              form={form}
              maxImageBytes={limits ? Number(limits.maxImageBytes) : undefined}
              maxAliases={limits?.maxAliases || undefined}
            />
            <form.SubmitButton block size="lg" className="mt-6" icon={<Send className="size-5" />}>
              {t(limits?.trusted ? "submit.sendTrusted" : "submit.send")}
            </form.SubmitButton>
            <p className="mt-3 text-center text-xs text-ink-faint">{t("submit.rules")}</p>
          </form.Form>
        </form.AppForm>
      )}
    </Page>
  );
}

/** Changing a submission that waits or was declined; a declined one is submitted again by saving. */
export function EditSubmissionScreen({ emojiId }: { emojiId: string }) {
  const { t } = useTranslation("emoji");
  const detail = useEmojiDetail(emojiId);
  const data = detail.data;
  if (notRead(detail)) {
    return (
      <Page title={t("submissions.editTitle")} back="/emoji/submissions">
        <NotRead query={detail} namespace="emoji" loading={<Skeleton className="h-96" />} />
      </Page>
    );
  }
  if (!data?.emoji || !data.canEdit) {
    return (
      <Page title={t("submissions.editTitle")} back="/emoji/submissions">
        <EmptyState
          emoji="🔒"
          title={t("submissions.notEditable")}
          body={t("submissions.notEditableBody")}
        />
      </Page>
    );
  }
  return <EditForm detail={data} />;
}

function EditForm({ detail }: { detail: emojiApi.EmojiDetail }) {
  const { t } = useTranslation("emoji");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const profile = useSubmitterProfile();
  const current = detail.emoji as emojiApi.CustomEmoji;
  const rejected = detail.state === emojiApi.EmojiState.REJECTED;
  const form = useAppForm({
    defaultValues: draftOf(current, detail.license),
    onSubmit: async ({ value, formApi }) => {
      try {
        await submissionClient().updateSubmission({
          emojiId: current.id,
          name: value.name,
          assetId: value.picture.assetId,
          category: value.category,
          aliases: { aliases: value.aliases },
          license: value.license.trim(),
          sensitive: value.sensitive,
          adultsOnly: value.adultsOnly,
        });
      } catch (error) {
        return showRefusal(formApi, error, EMOJI_FIELD_OF_REASON, "emoji");
      }
      say(EMOJI_ANSWERS, rejected ? "submissions.resubmitted" : "submissions.saved");
      await queryClient.invalidateQueries({ queryKey: emojiKeys.all });
      await navigate({ to: "/emoji/submissions" });
    },
  });

  return (
    <Page title={t("submissions.editTitle")} back="/emoji/submissions">
      {rejected && (
        <div className="mb-4 rounded-2xl border-2 border-danger bg-surface px-4 py-3 text-sm">
          <p className="font-black text-danger">{t("submissions.rejectedTitle")}</p>
          {detail.reviewNote && (
            <p className="mt-1 whitespace-pre-wrap break-words">{detail.reviewNote}</p>
          )}
          <p className="mt-1 text-ink-soft">{t("submissions.rejectedBody")}</p>
        </div>
      )}
      <form.AppForm>
        <form.Form className="rounded-card bg-surface p-4">
          <EmojiFields
            form={form}
            // A declined emoji no longer holds its name: it is checked like a new one.
            currentName={rejected ? undefined : current.name}
            maxImageBytes={profile.data ? Number(profile.data.maxImageBytes) : undefined}
            maxAliases={profile.data?.maxAliases || undefined}
          />
          <form.SubmitButton block size="lg" className="mt-6">
            {t(rejected ? "submissions.resubmit" : "submissions.save")}
          </form.SubmitButton>
        </form.Form>
      </form.AppForm>
    </Page>
  );
}
