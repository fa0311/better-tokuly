import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import { GROUP_NAME_MAX, groupMembersRule, groupNameRule } from "@tokuly/core/chat/rules";
import { ChevronRight, type LucideIcon, UsersRound, VenetianMask } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import * as v from "valibot";
import { UserRow } from "#/components/identity";
import { Dialog } from "#/components/ui/dialog";
import { FieldRow } from "#/components/ui/field";
import { FormError, refuseFields, useAppForm } from "#/components/ui/form";
import { BackButton, EmptyState, Skeleton } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import { profileClient } from "#/lib/api";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { AnonymousNotice } from "./anonymous";
import { conversationClient, useCapabilities } from "./api";
import { TalkToBotRow } from "./bot";
import { putConversation } from "./conversations";
import { FriendPicker } from "./friend-picker";
import { GroupIconPicker } from "./group-icon";
import { useOpenDirect } from "./open-direct";
import { SearchField, SectionTitle } from "./parts";
import { useFriends } from "./people";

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
  const [mode, setMode] = useState<"direct" | "group" | "anonymous">("direct");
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
            {t(mode === "group" ? "group.createTitle" : "anonymous.createTitle")}
          </span>
        ) : (
          t("new.title")
        )
      }
      className="sm:h-[min(42rem,calc(100dvh-4rem))]"
    >
      {mode === "direct" ? (
        <StartDirect onGroup={setMode} onDone={done} />
      ) : (
        <CreateGroup anonymous={mode === "anonymous"} onDone={done} />
      )}
    </Dialog>
  );
}

function StartDirect({
  onGroup,
  onDone,
}: {
  onGroup(kind: "group" | "anonymous"): void;
  onDone(conversationId: string): void;
}) {
  const { t } = useTranslation("chat");
  const me = useMe();
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [starting, setStarting] = useState(false);
  const openDirect = useOpenDirect();
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim().replace(/^@/, "")), 250);
    return () => clearTimeout(timer);
  }, [query]);

  const friends = useFriends(debounced);
  const friendsFound = friends.data?.friends ?? [];
  // Who takes no message from the viewer is not somebody to start a chat with.
  const friendUsers = friendsFound.flatMap(({ user, reach }) =>
    user && messageTo(user, reach, "web") ? [user] : [],
  );
  // Anyone can be found by handle.
  const others = useQuery({
    queryKey: ["identity", "search", debounced],
    queryFn: () => profileClient().searchUsers({ query: debounced }),
    enabled: debounced.length >= 2,
  });
  const strangers = (others.data?.results ?? []).flatMap((result) =>
    result.user &&
    result.user.id !== me?.user?.id &&
    messageTo(result.user, result.reach, "web") &&
    !friendUsers.some((friend) => friend.id === result.user!.id)
      ? [result.user]
      : [],
  );

  const start = async (user: common.UserSummary) => {
    setStarting(true);
    const conversation = await openDirect(user.id);
    setStarting(false);
    if (conversation) onDone(conversation.id);
  };

  return (
    <div className="flex flex-col gap-3">
      <SearchField value={query} onChange={setQuery} placeholder={t("new.search")} />
      {!debounced && (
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
        </>
      )}
      {!debounced && <TalkToBotRow onOpen={onDone} />}
      {friends.isPending ? (
        <div className="flex flex-col gap-2">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-14" />
          ))}
        </div>
      ) : (
        <>
          {friendUsers.length > 0 && (
            <div className="-mx-2">
              <SectionTitle>{t("new.friends")}</SectionTitle>
              {friendUsers.map((user) => (
                <UserRow
                  key={user.id}
                  user={user}
                  outlined
                  disabled={starting}
                  onClick={() => void start(user)}
                />
              ))}
            </div>
          )}
          {strangers.length > 0 && (
            <div className="-mx-2">
              <SectionTitle>{t("new.others")}</SectionTitle>
              {strangers.map((user) => (
                <UserRow
                  key={user.id}
                  user={user}
                  outlined
                  disabled={starting}
                  onClick={() => void start(user)}
                />
              ))}
            </div>
          )}
          {/* With friends of whom none takes messages, "no friends yet" would be wrong. */}
          {friendUsers.length === 0 &&
            strangers.length === 0 &&
            !others.isFetching &&
            (debounced || friendsFound.length === 0) &&
            (debounced ? (
              <EmptyState emoji="🔍" title={t("new.noMatch")} body={t("new.noMatchBody")} />
            ) : (
              <Nothing of="chatPeople" />
            ))}
        </>
      )}
    </div>
  );
}

/** The way to making a kind of group. */
function KindButton({
  icon: Icon,
  tint,
  title,
  lead,
  onClick,
}: {
  icon: LucideIcon;
  tint: string;
  title: string;
  lead: string;
  onClick(): void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="pressable sticker flex items-center gap-3 rounded-2xl bg-surface px-3 py-2.5 text-left"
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

/** Which field a refusal of the server belongs under. */
const GROUP_FIELD_OF_REASON = {
  GROUP_NAME_INVALID: "name",
  NO_MEMBERS: "members",
  TOO_MANY_MEMBERS: "members",
} as const;

/**
 * A new group, by the rules of `@tokuly/core/chat/rules`; a refusal lands under its field. Into an
 * anonymous one nobody is put: whoever comes joins by its link.
 */
function CreateGroup({
  anonymous,
  onDone,
}: {
  anonymous: boolean;
  onDone(conversationId: string): void;
}) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const capabilities = useCapabilities();
  const [icon, setIcon] = useState<{ assetId: string; url: string } | null>(null);
  const [error, setError] = useState<string>();
  // The creator is a member too.
  const room = capabilities.maxGroupMembers - 1;
  const form = useAppForm({
    defaultValues: { name: "", members: [] as common.UserSummary[] },
    onSubmit: async ({ value, formApi }) => {
      setError(undefined);
      try {
        const { conversation } = await conversationClient().createGroup({
          name: v.parse(groupNameRule, value.name),
          memberIds: value.members.map((member) => member.id),
          iconAssetId: icon?.assetId ?? "",
          anonymous,
        });
        if (!conversation) return;
        putConversation(queryClient, conversation);
        toast.success(t("group.created"));
        onDone(conversation.id);
      } catch (refusal) {
        setError(refuseFields(formApi, refusal, GROUP_FIELD_OF_REASON, "chat"));
      }
    },
  });

  return (
    <form.AppForm>
      <form.Form className="flex flex-col gap-4">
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
        {anonymous ? (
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
                      <FriendPicker selected={members} onChange={change} limit={room} />
                    </>
                  )}
                </field.Control>
                <field.Errors namespace="chat" />
              </div>
            )}
          </form.AppField>
        )}
        <FormError error={error} />
        <div className="sticky bottom-0 -mx-6 -mb-5 bg-surface px-6 pt-2 pb-5">
          <form.SubmitButton block>
            {t(anonymous ? "anonymous.createTitle" : "group.create")}
          </form.SubmitButton>
        </div>
      </form.Form>
    </form.AppForm>
  );
}
