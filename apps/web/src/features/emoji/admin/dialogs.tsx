import type { common, emoji as emojiApi } from "@tokuly/api";
import { shortcode } from "@tokuly/core/emoji";
import { EMOJI_FIELD_OF_REASON, EMOJI_REASON_MAX, emojiReasonRule } from "@tokuly/core/emoji/rules";
import { X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { useTranslation } from "#/lib/use-translation";
import { draftOf, EMPTY_DRAFT, EmojiFields } from "../emoji-form";
import { emojiAdminClient, UserLine, UserSearch, useAdminRefresh } from "./shared";

/** Asks for the reason of a rejection or of taking an emoji out of the catalogue; the author reads it. */
export function ReasonDialog({
  open,
  onOpenChange,
  title,
  confirmLabel,
  onConfirm,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: string;
  confirmLabel: string;
  /** Rejects when the server refuses it: the dialog stays and says why. */
  onConfirm(reason: string): Promise<unknown>;
}) {
  const { t } = useTranslation("emoji");
  const form = useAppForm({
    defaultValues: { reason: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await onConfirm(value.reason.trim());
      } catch (error) {
        showRefusal(formApi, error, { REASON_INVALID: "reason" }, "emoji");
      }
    },
  });
  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={title}
        description={t("admin.reasonLead")}
        submitLabel={confirmLabel}
        danger
      >
        <form.AppField name="reason" validators={{ onChange: emojiReasonRule }}>
          {(field) => (
            <field.TextArea
              namespace="emoji"
              label={t("admin.reason")}
              maxLength={EMOJI_REASON_MAX}
              placeholder={t("admin.reasonPlaceholder")}
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}

/**
 * A moderator's form for one emoji: adding one straight to the catalogue
 * (`detail` unset) or changing any field of an existing one, including who
 * is credited for it.
 */
export function EmojiEditDialog({
  detail,
  open,
  onOpenChange,
}: {
  detail?: emojiApi.EmojiDetail;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t } = useTranslation("emoji");
  const refresh = useAdminRefresh();
  const current = detail?.emoji;
  /** Who is credited: picked from a search, sent by their ID. */
  const [author, setAuthor] = useState<common.UserSummary | undefined>(
    detail?.author && !detail.author.deleted ? detail.author : undefined,
  );
  const form = useAppForm({
    defaultValues: current ? draftOf(current, detail.license) : EMPTY_DRAFT,
    onSubmit: async ({ value, formApi }) => {
      const fields = {
        name: value.name,
        category: value.category,
        license: value.license.trim(),
        sensitive: value.sensitive,
        adultsOnly: value.adultsOnly,
        localOnly: value.localOnly,
        authorId: author?.id ?? "",
      };
      let saved: emojiApi.EmojiDetail | undefined;
      try {
        const response = current
          ? await emojiAdminClient().updateEmoji({
              emojiId: current.id,
              ...fields,
              assetId: value.picture.assetId,
              aliases: { aliases: value.aliases },
            })
          : await emojiAdminClient().addEmoji({
              ...fields,
              assetId: value.picture.assetId ?? "",
              aliases: value.aliases,
            });
        saved = response.emoji;
      } catch (error) {
        return showRefusal(formApi, error, EMOJI_FIELD_OF_REASON, "emoji");
      }
      toast.success(
        t(current ? "admin.saved" : "admin.added", {
          code: shortcode(saved?.emoji?.name ?? value.name),
        }),
      );
      onOpenChange(false);
      await refresh();
    },
  });

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={
          current ? t("admin.editTitle", { code: shortcode(current.name) }) : t("admin.addTitle")
        }
        submitLabel={t(current ? "admin.save" : "admin.add")}
        formClassName=""
      >
        <EmojiFields form={form} currentName={current?.name} staff />
        <div className="mt-5">
          {author ? (
            <div>
              <p className="px-1 text-sm font-bold text-ink-soft">{t("admin.credit")}</p>
              <div className="mt-1.5 flex h-12 items-center gap-2 rounded-control border-2 border-line px-3 text-sm">
                <span className="min-w-0 flex-1 truncate">
                  <UserLine user={author} />
                </span>
                <button
                  type="button"
                  aria-label={t("admin.removeCredit")}
                  onClick={() => setAuthor(undefined)}
                  className="grid size-7 shrink-0 place-items-center rounded-full hover:bg-surface-2"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>
          ) : (
            <UserSearch label={t("admin.credit")} onPick={setAuthor} />
          )}
        </div>
      </FormDialog>
    </form.AppForm>
  );
}
