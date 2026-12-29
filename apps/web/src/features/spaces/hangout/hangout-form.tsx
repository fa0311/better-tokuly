import { useStore } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import type { common } from "@tokuly/api";
import { GROUP_NAME_MAX, groupNameRule, RENAME_FIELD_OF_REASON } from "@tokuly/core/chat/rules";
import type { Hangout } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { PeopleField } from "#/components/people-picker";
import { FieldRow } from "#/components/ui/field";
import { showRefusal, useAppForm, withForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { SwitchRow } from "#/components/ui/switch";
import { EmojiPicker } from "#/features/emoji";
import { noteMade } from "#/features/engagement/next-step";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useHangoutCalls } from "./data";

const DEFAULT_EMOJI = "🛋️";

interface Draft {
  name: string;
  emoji: string;
  membersCanInvite: boolean;
  invitees: common.UserSummary[];
}

/** Changes a hangout's name, emoji and who may invite (its owner's and admins' to set). */
export function HangoutForm({
  open,
  onOpenChange,
  hangout,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  hangout: Hangout;
}) {
  const { t } = useTranslation("spaces");
  const calls = useHangoutCalls();
  const form = useAppForm({
    defaultValues: {
      name: hangout.name,
      emoji: hangout.emoji || DEFAULT_EMOJI,
      membersCanInvite: hangout.membersCanInvite,
      invitees: [],
    } as Draft,
    onSubmit: async ({ value: { name, emoji, membersCanInvite }, formApi }) => {
      const fields = { name: name.trim(), emoji, membersCanInvite };
      try {
        await calls.change(hangout.id, fields);
        onOpenChange(false);
        say(SPACES_ANSWERS, "toast.saved");
      } catch (error) {
        showRefusal(formApi, error, RENAME_FIELD_OF_REASON, "spaces");
      }
    },
  });
  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("hangoutForm.editTitle")}
        cancelLabel={false}
        submitLabel={t("form.save")}
        submitProps={{ block: true, size: "lg" }}
        formClassName="flex flex-col gap-5"
      >
        <HangoutFields form={form} />
      </FormDialog>
    </form.AppForm>
  );
}

/** Makes a hangout with friends, those in `invited` chosen already, and goes to it. */
export function NewHangoutFields({
  invited = [],
  onDone,
}: {
  invited?: common.UserSummary[];
  onDone(): void;
}) {
  const { t } = useTranslation("spaces");
  const calls = useHangoutCalls();
  const navigate = useNavigate();
  const form = useAppForm({
    defaultValues: {
      name: "",
      emoji: DEFAULT_EMOJI,
      membersCanInvite: true,
      invitees: invited,
    } as Draft,
    onSubmit: async ({ value: { name, emoji, membersCanInvite, invitees }, formApi }) => {
      try {
        const made = await calls.make(
          { name: name.trim(), emoji, membersCanInvite },
          invitees.map((user) => user.id),
        );
        onDone();
        // Its page says that it was made, with what can be done next.
        if (!made) return;
        noteMade(made.id);
        void navigate({ to: "/spaces/hangouts/$hangoutId", params: { hangoutId: made.id } });
      } catch (error) {
        showRefusal(formApi, error, RENAME_FIELD_OF_REASON, "spaces");
      }
    },
  });
  const invitees = useStore(form.store, (state) => state.values.invitees);
  return (
    <form.AppForm>
      <form.Form className="flex flex-col gap-5">
        <p className="text-sm text-ink-soft">{t("hangoutForm.body")}</p>
        <HangoutFields form={form} />
        <PeopleField
          label={t("hangoutForm.invitees")}
          picked={invitees}
          onChange={(users) => form.setFieldValue("invitees", users)}
          addLabel={t("form.addInvitees")}
          title={t("hangoutForm.pickInvitees")}
        />
        <form.SubmitButton size="lg" block>
          {t("hangoutForm.create")}
        </form.SubmitButton>
      </form.Form>
    </form.AppForm>
  );
}

/** A hangout's emoji, its name and whether its members invite: to make one and to change one. */
const HangoutFields = withForm({
  defaultValues: {} as Draft,
  render: function HangoutFieldsRender({ form }) {
    const { t } = useTranslation("spaces");
    const emoji = useStore(form.store, (state) => state.values.emoji);
    return (
      <>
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
          <form.AppField name="name" validators={{ onChange: groupNameRule }}>
            {(field) => (
              <field.TextField
                className="min-w-0 flex-1"
                namespace="spaces"
                label={t("hangoutForm.name")}
                placeholder={t("hangoutForm.namePlaceholder")}
                maxLength={GROUP_NAME_MAX}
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
      </>
    );
  },
});
