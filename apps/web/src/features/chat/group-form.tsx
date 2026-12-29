import { useStore } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import type { common } from "@tokuly/api";
import {
  createGroupRequest,
  membersCanInviteWords,
  newGroupDraft,
  newGroupMembersRule,
  OWNERS_SWITCHES,
} from "@tokuly/core/chat/group-form";
import { GROUP_FIELD_OF_REASON, GROUP_NAME_MAX, groupNameRule } from "@tokuly/core/chat/rules";
import { SmilePlus } from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import { createPortal } from "react-dom";
import { PeopleField } from "#/components/people-picker";
import { FieldRow } from "#/components/ui/field";
import { FormError, refuseFields, useAppForm } from "#/components/ui/form";
import { SwitchRow } from "#/components/ui/switch";
import { EmojiPicker } from "#/features/emoji";
import { noteMade } from "#/features/engagement/next-step";
import { useGroupCalls } from "#/features/spaces/hangout/data";
import { useTranslation } from "#/lib/use-translation";
import { useCapabilities } from "./api";
import { GroupIconPicker } from "./group-icon";
import { groupPage } from "./opening";

/**
 * The one form of a new group: its icon or emoji, its name, who is in it and how it is run. What it
 * starts with is `newGroupDraft`'s to say; a refusal lands under its field.
 */
export function NewGroupFields({
  together = false,
  invited,
  submitLabel,
  foot,
  onMade,
}: {
  /** It opens as a たまり場: every switch on. */
  together?: boolean;
  /** Who is chosen already. */
  invited?: common.UserSummary[];
  submitLabel: ReactNode;
  /** Where the button goes, when that is not the form's own end (a dialog's foot, once it is there). */
  foot?: HTMLElement | null;
  onMade(conversationId: string): void;
}) {
  const formId = useId();
  const { t } = useTranslation("chat");
  const calls = useGroupCalls();
  // The creator is a member too.
  const room = useCapabilities().maxGroupMembers - 1;
  const [icon, setIcon] = useState<{ assetId: string; url: string }>();
  const [error, setError] = useState<string>();
  const form = useAppForm({
    defaultValues: newGroupDraft(together, invited),
    onSubmit: async ({ value, formApi }) => {
      setError(undefined);
      try {
        const made = await calls.make(createGroupRequest(value, icon?.assetId));
        if (made) onMade(made.id);
      } catch (refusal) {
        setError(refuseFields(formApi, refusal, GROUP_FIELD_OF_REASON, "chat"));
      }
    },
  });
  const { emoji, asksFirst } = useStore(form.store, ({ values }) => values);
  const membersCanInvite = membersCanInviteWords(asksFirst);
  const submit = (
    <form.SubmitButton size="lg" block form={formId}>
      {submitLabel}
    </form.SubmitButton>
  );
  return (
    <form.AppForm>
      <form.Form id={formId} className="flex flex-col gap-5" data-testid="group-form">
        <FieldRow className="flex items-center gap-4">
          <GroupIconPicker
            imageUrl={icon?.url}
            standIn={emoji ? <span className="text-4xl leading-none">{emoji}</span> : undefined}
            onUploaded={(assetId, url) => setIcon({ assetId, url })}
          />
          <div className="flex min-w-0 flex-1 items-end gap-2">
            <form.AppField name="name" validators={{ onChange: groupNameRule }}>
              {(field) => (
                <field.TextField
                  namespace="chat"
                  className="min-w-0 flex-1"
                  label={t("group.name")}
                  placeholder={t("group.namePlaceholder")}
                  maxLength={GROUP_NAME_MAX}
                />
              )}
            </form.AppField>
            <EmojiPicker
              unicodeOnly
              side="bottom"
              onPick={(picked) => form.setFieldValue("emoji", picked)}
              trigger={
                <button
                  type="button"
                  aria-label={t("group.emoji")}
                  className="pressable sticker grid size-12 shrink-0 place-items-center rounded-2xl bg-surface text-2xl leading-none"
                >
                  {emoji || <SmilePlus className="size-5 text-ink-soft" />}
                </button>
              }
            />
          </div>
        </FieldRow>
        <form.AppField
          name="members"
          validators={{
            onChangeListenTo: ["asksFirst"],
            onChange: newGroupMembersRule(room, asksFirst),
          }}
        >
          {(field) => (
            <div>
              <field.Control>
                {(members: common.UserSummary[], change) => (
                  <PeopleField
                    label={t("group.people")}
                    picked={members}
                    onChange={change}
                    limit={room}
                    empty="groupPeople"
                    addLabel={t("group.addPeople")}
                    title={t("group.pickPeople")}
                  />
                )}
              </field.Control>
              <field.Errors namespace="chat" />
            </div>
          )}
        </form.AppField>
        <div className="-mx-3">
          <form.AppField name="membersCanInvite">
            {(field) => (
              <field.Control>
                {(checked: boolean, change) => (
                  <SwitchRow
                    label={t(membersCanInvite.label)}
                    hint={t(membersCanInvite.hint)}
                    checked={checked}
                    onChange={change}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
          {OWNERS_SWITCHES.map(({ key, label, hint }) => (
            <form.AppField key={key} name={key}>
              {(field) => (
                <field.Control>
                  {(checked: boolean, change) => (
                    <SwitchRow
                      label={t(label)}
                      hint={t(hint)}
                      checked={checked}
                      onChange={change}
                    />
                  )}
                </field.Control>
              )}
            </form.AppField>
          ))}
        </div>
        <FormError error={error} />
        {foot === undefined && submit}
      </form.Form>
      {foot && createPortal(submit, foot)}
    </form.AppForm>
  );
}

/** Makes a たまり場, which is a group with its voice room, and goes to its page. */
export function NewTogetherGroup({
  invited,
  onDone,
}: {
  invited?: common.UserSummary[];
  onDone(): void;
}) {
  const { t } = useTranslation("spaces");
  const navigate = useNavigate();
  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-ink-soft">{t("hangout.formLead")}</p>
      <NewGroupFields
        together
        invited={invited}
        submitLabel={t("hangouts.create")}
        onMade={(id) => {
          onDone();
          // Its page says that it was made, with what can be done next.
          noteMade(id);
          void navigate(groupPage(id));
        }}
      />
    </div>
  );
}
