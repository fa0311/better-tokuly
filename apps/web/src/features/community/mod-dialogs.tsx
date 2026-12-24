import { useMutation, useQuery } from "@tanstack/react-query";
import type { community } from "@tokuly/api";
import { communityQueries, currentText, STAFF_REASON_LENGTH } from "@tokuly/core/community";
import { staffReasonRule } from "@tokuly/core/community/rules";
import { Eye } from "lucide-react";
import { useId } from "react";
import { UserRow } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { Skeleton } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { EmojiText } from "#/features/emoji";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { moderationClient, NS } from "./api";
import { Notice, RoleChip, useDurationLabel, useWhen } from "./parts";

/** Where the server's word about a reason goes. */
const REASON_FIELDS = { REASON_REQUIRED: "reason", REASON_TOO_LONG: "reason" } as const;

/** A confirmation that takes a reason (deleting someone's post, banning, cancelling an event). */
export function ReasonDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  required = false,
  danger = true,
  lengths,
  onConfirm,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: string;
  description?: string;
  confirmLabel: string;
  /** The reason must be given. */
  required?: boolean;
  danger?: boolean;
  /** How long it lasts, in seconds, where that is chosen too. */
  lengths?: { offered: readonly number[]; initial: number };
  /** Rejects when the server refuses it: the dialog stays and says why. */
  onConfirm(reason: string, seconds: number): Promise<unknown>;
}) {
  const { t } = useTranslation(NS);
  const durationLabel = useDurationLabel();
  const form = useAppForm({
    defaultValues: { reason: "", seconds: String(lengths?.initial ?? 0) },
    onSubmit: async ({ value, formApi }) => {
      try {
        await onConfirm(value.reason.trim(), Number(value.seconds));
      } catch (error) {
        showRefusal(formApi, error, REASON_FIELDS, NS);
      }
    },
  });
  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={title}
        description={description}
        submitLabel={confirmLabel}
        danger={danger}
        formClassName="flex flex-col gap-3"
      >
        {lengths && (
          <form.AppField name="seconds">
            {(field) => (
              <field.Control>
                {(value: string, change) => (
                  <SelectField
                    label={t("members.length")}
                    value={value}
                    onChange={change}
                    options={lengths.offered.map((seconds) => ({
                      value: String(seconds),
                      label: durationLabel(seconds),
                    }))}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
        )}
        <form.AppField name="reason" validators={{ onChange: staffReasonRule(required) }}>
          {(field) => (
            <field.TextArea
              namespace="community"
              label={required ? t("reason.required") : t("reason.optional")}
              maxLength={STAFF_REASON_LENGTH}
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}

/**
 * Looking up who wrote an anonymous post. The staff member gives a reason;
 * the lookup is logged and announced to the rest of the staff. The answer is
 * shown here once and kept nowhere: closing the dialog forgets it.
 */
export function RevealAuthorDialog({
  post,
  onClose,
}: {
  /** The post to look up; the dialog is open while this is set. */
  post: community.PostRef["post"] | undefined;
  onClose(): void;
}) {
  const { t } = useTranslation(NS);
  const formId = useId();
  const reveal = useMutation({
    // Forgotten with the dialog: by default a finished mutation keeps its answer for minutes.
    gcTime: 0,
    mutationFn: (reason: string) =>
      moderationClient().revealAuthor({ post: { post: post ?? { case: undefined } }, reason }),
  });
  const form = useAppForm({
    defaultValues: { reason: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await reveal.mutateAsync(value.reason.trim());
      } catch (error) {
        showRefusal(formApi, error, REASON_FIELDS, NS);
      }
    },
  });
  const close = () => {
    form.reset();
    reveal.reset();
    onClose();
  };
  const result = reveal.data;
  return (
    <form.AppForm>
      <Dialog
        open={Boolean(post)}
        onOpenChange={(next) => !next && close()}
        dismissible={!reveal.isPending}
        title={t("reveal.title")}
        footer={
          result ? (
            <Button variant="secondary" onClick={close}>
              {t("close")}
            </Button>
          ) : (
            <form.SubmitButton form={formId} icon={<Eye className="size-4" />}>
              {t("reveal.confirm")}
            </form.SubmitButton>
          )
        }
      >
        {result ? (
          <div className="flex flex-col gap-3">
            <UserRow user={result.author} link={false} className="rounded-2xl bg-surface-2 p-3">
              {result.role ? <RoleChip role={result.role} /> : null}
            </UserRow>
            {!result.role && <p className="text-sm text-ink-soft">{t("reveal.notMember")}</p>}
            <Notice>{t("reveal.shownOnce")}</Notice>
          </div>
        ) : (
          <form.Form id={formId} className="flex flex-col gap-3">
            <Notice tone="warn">{t("reveal.warning")}</Notice>
            <form.AppField name="reason" validators={{ onChange: staffReasonRule(true) }}>
              {(field) => (
                <field.TextArea
                  namespace="community"
                  label={t("reveal.reason")}
                  maxLength={STAFF_REASON_LENGTH}
                />
              )}
            </form.AppField>
          </form.Form>
        )}
      </Dialog>
    </form.AppForm>
  );
}

/**
 * A thread, a reply or an event as the staff may read it: what it says now
 * (also after it was removed, while it is retained) and what it said before
 * each edit. Authors of anonymous posts stay pseudonyms.
 */
export function ContentHistoryDialog({
  content,
  onClose,
}: {
  content: community.ContentRef["content"] | undefined;
  onClose(): void;
}) {
  const { t } = useTranslation(NS);
  const when = useWhen();
  const query = useQuery({
    ...communityQueries.contentHistory(moderationClient, content ?? { case: undefined }),
    enabled: Boolean(content?.case),
  });
  const now = query.data && currentText(query.data.current);
  const removedAt = query.data?.removedAt ? Number(query.data.removedAt.seconds) * 1000 : 0;
  return (
    <Dialog
      open={Boolean(content)}
      onOpenChange={(next) => !next && onClose()}
      title={t("history.title")}
    >
      {query.isPending ? (
        <Skeleton className="h-32" />
      ) : query.error ? (
        <p className="text-sm text-danger">{errorMessage(query.error, { namespace: NS })}</p>
      ) : (
        <ol className="flex flex-col gap-3">
          <li className="rounded-2xl border-2 border-line p-3">
            <p className="text-xs font-black text-brand">
              {removedAt ? t("history.removedAt", { time: when(removedAt) }) : t("history.now")}
            </p>
            <Revision title={now?.title ?? ""} body={now?.body ?? ""} />
          </li>
          {[...(query.data?.revisions ?? [])].reverse().map((revision, index) => (
            <li key={index} className="rounded-2xl bg-surface-2 p-3">
              <p className="text-xs font-black text-ink-soft">
                {t("history.until", {
                  time: when(Number(revision.replacedAt?.seconds ?? 0n) * 1000),
                })}
              </p>
              <Revision title={revision.title} body={revision.body} />
            </li>
          ))}
          {query.data?.revisions.length === 0 && (
            <li className="text-sm text-ink-faint">{t("history.noEdits")}</li>
          )}
        </ol>
      )}
    </Dialog>
  );
}

function Revision({ title, body }: { title: string; body: string }) {
  const { t } = useTranslation(NS);
  return (
    <>
      {title && (
        <p className="mt-1 font-bold">
          <EmojiText text={title} />
        </p>
      )}
      <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed">
        {body ? (
          <EmojiText text={body} />
        ) : (
          <span className="text-ink-faint">{t("history.noText")}</span>
        )}
      </p>
    </>
  );
}
