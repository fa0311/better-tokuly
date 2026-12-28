import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import {
  GROUP_FIELD_OF_REASON,
  GROUP_NAME_MAX,
  groupMembersRule,
  groupNameRule,
  secretGroupNameRule,
} from "@tokuly/core/chat/rules";
import { ChevronRight, Lock, type LucideIcon, UsersRound, VenetianMask } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import * as v from "valibot";
import { UserRow } from "#/components/identity";
import { Dialog } from "#/components/ui/dialog";
import { FieldRow } from "#/components/ui/field";
import { FormError, refuseFields, useAppForm } from "#/components/ui/form";
import { BackButton, EmptyState, Skeleton } from "#/components/ui/page";
import { SearchField } from "#/components/ui/search-field";
import { Nothing } from "#/features/create/nothing";
import { profileClient } from "#/lib/api";
import { cn } from "#/lib/cn";
import { loadNow } from "#/lib/load-module";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { AnonymousNotice } from "./anonymous";
import { conversationClient, useCapabilities, useFeature } from "./api";
import { TalkToBotRow } from "./bot";
import { putConversation } from "./conversations";
import { errorMessage } from "./errors";
import { FriendPicker } from "./friend-picker";
import { GroupIconPicker } from "./group-icon";
import { useOpenDirect } from "./open-direct";
import { SectionTitle } from "./parts";
import { useFriends } from "./people";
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
      className="sm:h-[min(42rem,calc(100dvh-4rem))]"
    >
      {mode === "direct" ? (
        <StartDirect onGroup={setMode} onDone={done} />
      ) : (
        <CreateGroup kind={mode} onDone={done} />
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
  const me = useMe();
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [starting, setStarting] = useState(false);
  const openDirect = useOpenDirect();
  const { has: secretTalks, reading } = useFeature("secretTalkEnabled");
  const secretNotYet = secretTalks === "unknown" ? t("toast.featureUnknown") : undefined;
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
    <button
      type="button"
      aria-disabled={refused ? true : undefined}
      aria-description={refused}
      onClick={() => (refused ? void toast(refused) : onClick())}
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
 * A new group, by the rules of `@tokuly/core/chat/rules`; a refusal lands under its field. Into an
 * anonymous one nobody is put: whoever comes joins by its link. A secret one has no icon, which the
 * server would read; its name, if it is given one, this browser gives it once its keys are there.
 */
function CreateGroup({ kind, onDone }: { kind: GroupKind; onDone(conversationId: string): void }) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const capabilities = useCapabilities();
  const myId = useMe()?.user?.id;
  const [icon, setIcon] = useState<{ assetId: string; url: string } | null>(null);
  const [error, setError] = useState<string>();
  // The creator is a member too.
  const room =
    (kind === "secret" ? capabilities.maxSecretGroupMembers : capabilities.maxGroupMembers) - 1;
  const form = useAppForm({
    defaultValues: { name: "", members: [] as common.UserSummary[] },
    onSubmit: async ({ value, formApi }) => {
      setError(undefined);
      try {
        const memberIds = value.members.map((member) => member.id);
        const { conversation } =
          kind === "secret"
            ? await secretClient().startSecretGroup({ memberIds })
            : await conversationClient().createGroup({
                name: v.parse(groupNameRule, value.name),
                memberIds,
                iconAssetId: icon?.assetId ?? "",
                anonymous: kind === "anonymous",
              });
        if (!conversation) return;
        putConversation(queryClient, conversation);
        toast.success(t("group.created"));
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
      <form.Form className="flex flex-col gap-4">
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
            {t(kind === "group" ? "group.create" : TITLE[kind])}
          </form.SubmitButton>
        </div>
      </form.Form>
    </form.AppForm>
  );
}
