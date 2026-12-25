import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { common, spaces } from "@tokuly/api";
import { answerHangout, rememberHangout, spacesKeys } from "@tokuly/core/spaces";
import {
  HANGOUT_FIELD_OF_REASON,
  HANGOUT_NAME_MAX,
  hangoutNameRule,
} from "@tokuly/core/spaces/rules";
import { Plus, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { FriendPicker } from "#/components/friend-picker";
import { UserName, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { FieldRow } from "#/components/ui/field";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { SwitchRow } from "#/components/ui/switch";
import { EmojiPicker } from "#/features/emoji";
import { noteMade } from "#/features/engagement/next-step";
import { useTranslation } from "#/lib/use-translation";
import { hangoutClient } from "../api";

const DEFAULT_EMOJI = "🛋️";

/** Creates a hangout, or changes its name, emoji and who may invite (the owner's settings). */
export function HangoutForm({
  open,
  onOpenChange,
  hangout,
  invited = [],
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  /** The hangout being changed; without it the form creates one. */
  hangout?: spaces.Hangout;
  /** Who a new one is started with: chosen already, and still to change. */
  invited?: common.UserSummary[];
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [picking, setPicking] = useState(false);
  const form = useAppForm({
    defaultValues: {
      name: hangout?.name ?? "",
      emoji: hangout?.emoji || DEFAULT_EMOJI,
      membersCanInvite: hangout?.membersCanInvite ?? true,
      invitees: invited,
    },
    onSubmit: async ({ value, formApi }) => {
      const { emoji, membersCanInvite, invitees } = value;
      const fields = { name: value.name.trim(), emoji, membersCanInvite };
      try {
        const { hangout: saved } = hangout
          ? await answerHangout(
              queryClient,
              hangout.id,
              hangoutClient().updateHangout({ hangoutId: hangout.id, ...fields }),
            )
          : await hangoutClient().createHangout({
              ...fields,
              inviteeIds: invitees.map((user) => user.id),
            });
        // A hangout just made: nothing reads it yet (an edit's answer was stored as it came).
        if (!hangout) rememberHangout(queryClient, saved);
        void queryClient.invalidateQueries({ queryKey: spacesKeys.hangouts });
        onOpenChange(false);
        if (hangout) return void toast.success(t("toast.saved"));
        // Its page says that it was made, with what can be done next.
        if (!saved) return;
        noteMade(saved.id);
        void navigate({ to: "/spaces/hangouts/$hangoutId", params: { hangoutId: saved.id } });
      } catch (error) {
        showRefusal(formApi, error, HANGOUT_FIELD_OF_REASON, "spaces");
      }
    },
  });
  const { emoji, invitees } = useStore(form.store, (state) => state.values);
  const setInvitees = (users: common.UserSummary[]) => form.setFieldValue("invitees", users);

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t(hangout ? "hangoutForm.editTitle" : "hangoutForm.createTitle")}
        description={hangout ? undefined : t("hangoutForm.body")}
        cancelLabel={false}
        submitLabel={t(hangout ? "form.save" : "hangoutForm.create")}
        submitProps={{ block: true, size: "lg" }}
        formClassName="flex flex-col gap-5"
      >
        <FieldRow className="flex items-end gap-3">
          <EmojiPicker
            unicodeOnly
            side="bottom"
            onPick={(picked) => form.setFieldValue("emoji", picked)}
            trigger={
              <button
                type="button"
                aria-label={t("hangoutForm.emoji")}
                className="pressable sticker grid size-12 shrink-0 place-items-center rounded-2xl bg-surface text-2xl leading-none"
              >
                {emoji}
              </button>
            }
          />
          <form.AppField name="name" validators={{ onChange: hangoutNameRule }}>
            {(field) => (
              <field.TextField
                className="min-w-0 flex-1"
                namespace="spaces"
                label={t("hangoutForm.name")}
                placeholder={t("hangoutForm.namePlaceholder")}
                maxLength={HANGOUT_NAME_MAX}
                autoFocus={!hangout}
              />
            )}
          </form.AppField>
        </FieldRow>
        <form.AppField name="membersCanInvite">
          {(field) => (
            <field.Control>
              {(checked: boolean, change) => (
                <SwitchRow
                  label={t("hangoutForm.membersCanInvite")}
                  hint={t("hangoutForm.membersCanInviteHint")}
                  checked={checked}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
        {!hangout && (
          <div className="flex flex-col gap-1.5">
            <p className="px-1 text-sm font-bold text-ink-soft">{t("hangoutForm.invitees")}</p>
            <div className="flex flex-wrap items-center gap-2">
              {invitees.map((user) => (
                <span
                  key={user.id}
                  className="inline-flex h-10 max-w-full items-center gap-2 rounded-full border-2 border-line bg-surface pr-1 pl-1.5"
                >
                  <Avatar user={user} size="xs" />
                  <span className="truncate text-sm font-bold">
                    <UserName user={user} link={false} />
                  </span>
                  <button
                    type="button"
                    aria-label={t("picker.remove", { name: nameOf({ user }) })}
                    onClick={() => setInvitees(invitees.filter((other) => other.id !== user.id))}
                    className="grid size-7 shrink-0 place-items-center rounded-full text-ink-faint hover:bg-surface-2 hover:text-ink"
                  >
                    <X className="size-4" />
                  </button>
                </span>
              ))}
              <button
                type="button"
                onClick={() => setPicking(true)}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border-2 border-dashed border-ink-faint px-4 text-sm font-bold text-ink-soft hover:border-ink hover:text-ink"
              >
                <Plus className="size-4" />
                {t("form.addInvitees")}
              </button>
            </div>
            <FriendPicker
              open={picking}
              onOpenChange={setPicking}
              title={t("hangoutForm.pickInvitees")}
              initial={invitees.map((user) => user.id)}
              confirmLabel={t("picker.confirm")}
              onConfirm={(users) => {
                setInvitees(users);
                setPicking(false);
              }}
            />
          </div>
        )}
      </FormDialog>
    </form.AppForm>
  );
}
