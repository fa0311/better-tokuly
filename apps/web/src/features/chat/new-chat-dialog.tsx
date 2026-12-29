import { useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import {
  GROUP_FIELD_OF_REASON,
  GROUP_NAME_MAX,
  groupMembersRule,
  groupNameRule,
  secretGroupNameRule,
} from "@tokuly/core/chat/rules";
import { ChevronRight, Lock, type LucideIcon, UsersRound, VenetianMask } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import * as v from "valibot";
import { PeoplePicker } from "#/components/people-picker";
import { Dialog } from "#/components/ui/dialog";
import { FieldRow } from "#/components/ui/field";
import { FormError, refuseFields, useAppForm } from "#/components/ui/form";
import { BackButton } from "#/components/ui/page";
import { cn } from "#/lib/cn";
import { loadNow } from "#/lib/load-module";
import { explain, say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { AnonymousNotice } from "./anonymous";
import { conversationClient, useCapabilities, useFeature } from "./api";
import { TalkToBotRow } from "./bot";
import { putConversation } from "./conversations";
import { errorMessage } from "./errors";
import { NewGroupFields } from "./group-form";
import { GroupIconPicker } from "./group-icon";
import { useOpenDirect } from "./open-direct";
import { secretClient } from "./secret/start";

type GroupKind = "group" | "anonymous" | "secret";

const TITLE = {
  group: "group.createTitle",
  anonymous: "anonymous.createTitle",
  secret: "secret.group.createTitle",
} as const;

/**
 * "New chat": pick a friend (or find anyone by handle) to open the direct
 * conversation with them, or switch to making a group.
 */
export function NewChatDialog({
  open,
  onOpenChange,
  onOpen,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  onOpen(conversationId: string): void;
}) {
  const { t } = useTranslation("chat");
  const [mode, setMode] = useState<"direct" | GroupKind>("direct");
  /** The foot of the dialog, below what scrolls: a group's form puts its button there. */
  const [foot, setFoot] = useState<HTMLElement | null>(null);
  // Each opening starts from the friend list again.
  useEffect(() => {
    if (open) setMode("direct");
  }, [open]);
  const done = (conversationId: string) => {
    onOpenChange(false);
    onOpen(conversationId);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={
        mode !== "direct" ? (
          <span className="flex items-center gap-1">
            <BackButton onBack={() => setMode("direct")} className="-my-2 -ms-2" />
            {t(TITLE[mode])}
          </span>
        ) : (
          t("new.title")
        )
      }
      footer={mode !== "direct" && <div ref={setFoot} className="flex-1 pt-2" />}
      className="h-[85dvh] sm:h-[min(42rem,calc(100dvh-4rem))]"
    >
      {mode === "direct" ? (
        <StartDirect onGroup={setMode} onDone={done} />
      ) : mode === "group" ? (
        <NewGroupFields
          submitLabel={t("group.create")}
          foot={foot}
          onMade={(id) => {
            say(CHAT_ANSWERS, "group.created");
            done(id);
          }}
        />
      ) : (
        <CreateGroup kind={mode} foot={foot} onDone={done} />
      )}
    </Dialog>
  );
}

function StartDirect({
  onGroup,
  onDone,
}: {
  onGroup(kind: GroupKind): void;
  onDone(conversationId: string): void;
}) {
  const { t } = useTranslation("chat");
  const [starting, setStarting] = useState(false);
  const openDirect = useOpenDirect();
  const { has: secretTalks, reading } = useFeature("secretTalkEnabled");
  const secretNotYet = secretTalks === "unknown" ? t("toast.featureUnknown") : undefined;

  const start = async (user: common.UserSummary) => {
    setStarting(true);
    const conversation = await openDirect(user.id);
    setStarting(false);
    if (conversation) onDone(conversation.id);
  };

  return (
    <PeoplePicker
      from="everybody"
      single
      picked={[]}
      onChange={([user]) => user && void start(user)}
      busy={starting}
      // Who takes no message from the viewer is not somebody to start a chat with.
      offers={({ user, reach }) => messageTo(user, reach, "web") !== undefined}
      empty="chatPeople"
      above={
        <>
          <KindButton
            icon={UsersRound}
            tint="bg-lime"
            title={t("group.createTitle")}
            lead={t("group.createLead")}
            onClick={() => onGroup("group")}
          />
          <KindButton
            icon={VenetianMask}
            tint="bg-sky"
            title={t("anonymous.createTitle")}
            lead={t("anonymous.createLead")}
            onClick={() => onGroup("anonymous")}
          />
          {secretTalks && (
            <KindButton
              icon={Lock}
              tint="bg-sun"
              title={t("secret.group.createTitle")}
              lead={t("secret.group.createLead")}
              reading={reading}
              refused={secretNotYet}
              onClick={() => onGroup("secret")}
            />
          )}
          <TalkToBotRow onOpen={onDone} />
        </>
      }
    />
  );
}

/** The way to making a kind of group. */
function KindButton({
  icon: Icon,
  tint,
  title,
  lead,
  reading = false,
  refused,
  onClick,
}: {
  icon: LucideIcon;
  tint: string;
  title: string;
  lead: string;
  /** The server has not said yet whether it has them: the room is kept, unseen. */
  reading?: boolean;
  /** Why it cannot be made now, said when it is tapped. */
  refused?: string;
  onClick(): void;
}) {
  return (
    // Drawn by hand: a way to a new group, which says why it cannot be taken.
    <button
      type="button"
      aria-disabled={refused ? true : undefined}
      aria-description={refused}
      onClick={() => (refused ? void explain(refused) : onClick())}
      className={cn(
        "pressable sticker flex items-center gap-3 rounded-2xl bg-surface px-3 py-2.5 text-left",
        reading ? "invisible" : refused && "opacity-55",
      )}
    >
      <span
        className={cn(
          "sticker-sm grid size-11 shrink-0 place-items-center rounded-[0.85rem] text-[#17122b]",
          tint,
        )}
      >
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-black">{title}</span>
        <span className="block truncate text-sm text-ink-soft">{lead}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-ink-faint" />
    </button>
  );
}

/**
 * A new anonymous or secret group, by the rules of `@tokuly/core/chat/rules`; a refusal lands under its
 * field. Into an anonymous one nobody is put: whoever comes joins by its link. A secret one has no icon, which the
 * server would read; its name, if it is given one, this browser gives it once its keys are there.
 */
function CreateGroup({
  kind,
  foot,
  onDone,
}: {
  kind: Exclude<GroupKind, "group">;
  foot: HTMLElement | null;
  onDone(conversationId: string): void;
}) {
  const formId = useId();
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const capabilities = useCapabilities();
  const myId = useMe()?.user?.id;
  const [icon, setIcon] = useState<{ assetId: string; url: string } | null>(null);
  const [error, setError] = useState<string>();
  // The creator is a member too.
  const room = capabilities.maxSecretGroupMembers - 1;
  const form = useAppForm({
    defaultValues: { name: "", members: [] as common.UserSummary[] },
    onSubmit: async ({ value, formApi }) => {
      setError(undefined);
      try {
        const { conversation } =
          kind === "secret"
            ? await secretClient().startSecretGroup({
                memberIds: value.members.map((member) => member.id),
              })
            : await conversationClient().createGroup({
                name: v.parse(groupNameRule, value.name),
                iconAssetId: icon?.assetId ?? "",
                anonymous: true,
              });
        if (!conversation) return;
        putConversation(queryClient, conversation);
        say(CHAT_ANSWERS, "group.created");
        onDone(conversation.id);
        const name = kind === "secret" && v.parse(secretGroupNameRule, value.name);
        // The group is there: that it has no name yet is said beside it.
        if (name && myId)
          loadNow(() => import("./secret/talk"))
            .then(({ secretTalks }) => secretTalks.rename(conversation.id, myId, name))
            .catch((refusal) => toast.error(errorMessage(refusal)));
      } catch (refusal) {
        setError(refuseFields(formApi, refusal, GROUP_FIELD_OF_REASON, "chat"));
      }
    },
  });

  return (
    <form.AppForm>
      <form.Form id={formId} className="flex flex-col gap-4">
        {kind === "secret" ? (
          <>
            <p className="flex items-start gap-2.5 rounded-2xl bg-surface-2 px-4 py-3 text-sm text-ink-soft">
              <Lock className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden />
              {t("secret.group.notice")}
            </p>
            <form.AppField name="name" validators={{ onChange: secretGroupNameRule }}>
              {(field) => (
                <field.TextField
                  namespace="chat"
                  label={t("secret.group.name")}
                  placeholder={t("group.namePlaceholder")}
                  maxLength={GROUP_NAME_MAX}
                />
              )}
            </form.AppField>
          </>
        ) : (
          <FieldRow className="flex items-center gap-4">
            <GroupIconPicker
              imageUrl={icon?.url}
              onUploaded={(assetId, url) => setIcon({ assetId, url })}
            />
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
          </FieldRow>
        )}
        {kind === "anonymous" ? (
          <>
            <AnonymousNotice />
            <p className="px-1 text-sm text-ink-soft">{t("anonymous.inviteLater")}</p>
          </>
        ) : (
          <form.AppField
            name="members"
            validators={{ onChange: groupMembersRule<common.UserSummary>(room) }}
          >
            {(field) => (
              <div>
                <field.Control>
                  {(members: common.UserSummary[], change) => (
                    <>
                      <p className="px-1 pb-2 text-sm font-bold text-ink-soft">
                        {t("group.members", { count: members.length })}
                      </p>
                      <PeoplePicker
                        picked={members}
                        onChange={change}
                        limit={room}
                        empty="groupPeople"
                      />
                    </>
                  )}
                </field.Control>
                <field.Errors namespace="chat" />
              </div>
            )}
          </form.AppField>
        )}
        <FormError error={error} />
      </form.Form>
      {foot &&
        createPortal(
          <form.SubmitButton block form={formId}>
            {t(TITLE[kind])}
          </form.SubmitButton>,
          foot,
        )}
    </form.AppForm>
  );
}
