import type { common, emoji as emojiApi } from "@tokuly/api";
import { shortcode } from "@tokuly/core/emoji";
import {
  draftOf,
  EMOJI_FIELD_OF_REASON,
  EMOJI_REASON_MAX,
  EMPTY_DRAFT,
  emojiReasonRule,
} from "@tokuly/core/emoji/rules";
import { useState } from "react";
import { toast } from "sonner";
import { PeopleField } from "#/components/people-picker";
import { savedWhole, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { useTranslation } from "#/lib/use-translation";
import { EmojiFields } from "../emoji-form";
import { emojiAdminClient, useAdminRefresh } from "./shared";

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
      if (!current || savedWhole(formApi, value)) onOpenChange(false);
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
          <PeopleField
            label={t("admin.credit")}
            title={t("admin.credit")}
            from="everybody"
            withMe
            single
            picked={author ? [author] : []}
            onChange={([user]) => setAuthor(user)}
          />
        </div>
      </FormDialog>
    </form.AppForm>
  );
}
