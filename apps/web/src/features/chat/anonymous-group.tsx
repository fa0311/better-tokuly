import { useQueryClient } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import {
  isAnonymous,
  manages,
  type Shown,
  SILENCE_TIMES,
  SLOW_MODE_TIMES,
} from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import {
  PERSONA_FIELD_OF_REASON,
  PERSONA_NAME_MAX,
  personaNameRule,
} from "@tokuly/core/chat/rules";
import { PERSONA_COLORS } from "@tokuly/core/identity";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import * as v from "valibot";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { Choice, ChoiceGroup } from "#/components/ui/choice-chips";
import { Dialog } from "#/components/ui/dialog";
import { refuseFields, savedWhole, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { Row } from "#/components/ui/row";
import { SelectField } from "#/components/ui/select";
import { SwitchRow } from "#/components/ui/switch";
import { cn } from "#/lib/cn";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useConversationActions } from "./actions";
import { conversationClient } from "./api";
import { putAnswer } from "./conversations";
import { EmojiDialog } from "./emoji-picker";
import { useChatSentences } from "./preview";

/** How an anonymous group is run: who posts, how often, and whether its members see who is in it. */
export function AnonymousGroupSettings({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  const { slowModeText } = useChatSentences();
  const actions = useConversationActions();
  if (!isAnonymous(conversation) || !manages(conversation.viewer?.role)) return null;
  const seconds = conversation.slowModeSeconds;
  return (
    <section data-testid="anonymous-settings">
      <Heading level={4} className="pt-3 pb-1">
        {t("group.settings")}
      </Heading>
      <div className="-mx-3">
        <SwitchRow
          label={t("anonymous.onlyManagersPost")}
          hint={t("anonymous.onlyManagersPostHint")}
          checked={conversation.onlyManagersPost}
          onChange={(onlyManagersPost) =>
            void actions.updateGroup(conversation, { onlyManagersPost })
          }
        />
        <SwitchRow
          label={t("anonymous.hideMembers")}
          hint={t("anonymous.hideMembersHint")}
          checked={conversation.membersHidden}
          onChange={(membersHidden) => void actions.updateGroup(conversation, { membersHidden })}
        />
      </div>
      <SelectField
        className="mt-2"
        label={t("anonymous.slowMode")}
        hint={t("anonymous.slowModeHint")}
        value={String(seconds)}
        onChange={(next) =>
          void actions.updateGroup(conversation, { slowModeSeconds: Number(next) })
        }
        options={SLOW_MODE_TIMES.map((time) => ({
          value: String(time),
          label: slowModeText(time),
        }))}
      />
    </section>
  );
}

/** For how long a member is kept from posting. */
export function SilenceDialog({
  member,
  onPick,
  onClose,
}: {
  member: Shown | undefined;
  /** `null`: until it is lifted. */
  onPick(member: Shown, forMs: number | null): void;
  onClose(): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  // The dialog keeps its content while it animates out.
  const [shown, setShown] = useState(member);
  if (member && member !== shown) setShown(member);
  if (!shown) return null;
  return (
    <Dialog
      open={member !== undefined}
      onOpenChange={(open) => !open && onClose()}
      title={t("anonymous.silenceTitle", { name: nameOf({ user: shown }) })}
      description={t("anonymous.silenceLead")}
    >
      <div className="flex flex-col">
        {SILENCE_TIMES.map(({ key, forMs }) => (
          <Row
            key={key}
            title={t(`anonymous.silenceTimes.${key}`)}
            onClick={() => {
              onPick(shown, forMs);
              onClose();
            }}
          />
        ))}
      </div>
    </Dialog>
  );
}

/** Who the viewer is to the others in an anonymous group, and the way to change it. */
export function ShownAs({ conversation, me }: { conversation: chat.Conversation; me: Shown }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const [editing, setEditing] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setEditing(true)}
        title={t("anonymous.editPersona")}
        className="flex min-h-11 max-w-full items-center gap-2 rounded-full bg-surface-2 px-3.5 text-sm font-bold hover:bg-surface-3"
        data-testid="shown-as"
      >
        <Avatar user={me} size="xs" />
        <span className="min-w-0 truncate">
          {t("anonymous.shownAs", { name: nameOf({ user: me }) })}
        </span>
        <Pencil className="size-4 shrink-0 text-ink-soft" />
      </button>
      <PersonaDialog conversation={conversation} me={me} open={editing} onOpenChange={setEditing} />
    </>
  );
}

function PersonaDialog({
  conversation,
  me,
  open,
  onOpenChange,
}: {
  conversation: chat.Conversation;
  me: Shown;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const [picking, setPicking] = useState(false);
  const form = useAppForm({
    defaultValues: {
      name: nameOf({ user: me }),
      emoji: me.persona?.emoji ?? "",
      color: me.persona?.color ?? 0,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        await putAnswer(queryClient, conversation.id, () =>
          conversationClient().updatePersona({
            conversationId: conversation.id,
            name: v.parse(personaNameRule, value.name),
            emoji: value.emoji,
            color: value.color,
          }),
        );
        say(CHAT_ANSWERS, "anonymous.personaSaved");
        if (savedWhole(formApi, value)) onOpenChange(false);
      } catch (refusal) {
        const error = refuseFields(formApi, refusal, PERSONA_FIELD_OF_REASON, "chat");
        if (error) toast.error(error);
      }
    },
  });
  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("anonymous.editPersona")}
        description={t("anonymous.editPersonaLead")}
        submitLabel={t("actions.save")}
      >
        <form.Subscribe selector={(state) => state.values}>
          {({ emoji, color }) => (
            <button
              type="button"
              onClick={() => setPicking(true)}
              aria-label={t("anonymous.personaEmoji")}
              className="relative mx-auto rounded-[1.6rem]"
              data-testid="persona-emoji"
            >
              <Avatar user={{ ...me, persona: { emoji, color } }} size="xl" />
              <span className="absolute -right-1.5 -bottom-1.5 grid size-8 place-items-center rounded-full bg-ink text-surface">
                <Pencil className="size-4" />
              </span>
            </button>
          )}
        </form.Subscribe>
        <form.AppField name="name" validators={{ onChange: personaNameRule }}>
          {(field) => (
            <field.TextField
              namespace="chat"
              label={t("anonymous.personaName")}
              hint={t("anonymous.personaNameHint")}
              maxLength={PERSONA_NAME_MAX}
              autoComplete="off"
            />
          )}
        </form.AppField>
        <form.AppField name="color">
          {(field) => (
            <field.Control<number>>
              {(value, change) => (
                <div>
                  <p className="pb-1.5 text-sm font-bold">{t("anonymous.personaColor")}</p>
                  <ChoiceGroup
                    label={t("anonymous.personaColor")}
                    value={value}
                    onChange={change}
                    className="grid grid-cols-6 justify-items-center gap-2"
                  >
                    {PERSONA_COLORS.map((color, index) => (
                      <Choice
                        key={color}
                        value={index}
                        aria-label={t("anonymous.personaColorNumber", { number: index + 1 })}
                        className={(checked) =>
                          cn(
                            "size-11 rounded-full border-4",
                            checked ? "border-ink" : "border-line",
                          )
                        }
                        style={{ background: color }}
                      />
                    ))}
                  </ChoiceGroup>
                </div>
              )}
            </field.Control>
          )}
        </form.AppField>
      </FormDialog>
      <EmojiDialog
        open={picking}
        onOpenChange={setPicking}
        title={t("anonymous.personaEmoji")}
        onPick={(emoji) => form.setFieldValue("emoji", emoji)}
      />
    </form.AppForm>
  );
}
