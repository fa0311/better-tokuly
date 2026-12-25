import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type chat, type groupInvites, toMillis } from "@tokuly/api";
import {
  canInvite,
  chatKeys,
  GROUP_INVITE_EXPIRIES,
  GROUP_INVITE_EXPIRY_DEFAULT,
  GROUP_INVITE_USES,
  groupInviteExpiryKey,
  groupInviteQueries,
  groupInviteSubject,
  isAnonymous,
  manages,
  putAnswer,
} from "@tokuly/core/chat";
import { ownAddress } from "@tokuly/core/hosts";
import { router } from "expo-router";
import { Copy, Plus, RefreshCw, Share2, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { UserRow, useNameOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead, Page, Row, Section } from "#/components/page";
import { toast } from "#/components/toast";
import { useShareSheet } from "#/features/engagement/share-sheet";
import { canCopy, copyText } from "#/lib/clipboard";
import { errorMessage, notThere } from "#/lib/errors";
import { sticker, useTheme } from "#/lib/theme";
import { conversationClient, inviteClient, useConversation } from "./data";
import { dateTime } from "./text";

const failed = (error: unknown) => toast.error(errorMessage(error, { namespace: "chat" }));

const useInvites = (conversationId: string) =>
  useQuery(groupInviteQueries.invites(inviteClient, conversationId));

/**
 * What an invite allows, in words: how many used it (not told in an anonymous group, where it would
 * say who a persona is), and until when it works.
 */
function useTerms(conversation: chat.Conversation | undefined) {
  const { t } = useTranslation("chat");
  return (invite: groupInvites.GroupInvite) => {
    const uses =
      invite.maxUses > 0
        ? t("invite.usesOf", { count: invite.useCount, max: invite.maxUses })
        : t("invite.uses", { count: invite.useCount });
    const until = !invite.active
      ? t("invite.ended")
      : invite.expiresAt
        ? t("invite.expires", { time: dateTime(toMillis(invite.expiresAt)) })
        : t("invite.noExpiry");
    return conversation && isAnonymous(conversation) ? until : `${uses} · ${until}`;
  };
}

/**
 * The links of a group, as the web's dialog: make one, open one, and (for managers) who may make
 * them and how people get in.
 */
export function GroupInvitesScreen({ conversationId }: { conversationId: string }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const conversation = useConversation(conversationId);
  const terms = useTerms(conversation.data);
  const invites = useInvites(conversationId);
  const [expiry, setExpiry] = useState(String(GROUP_INVITE_EXPIRY_DEFAULT));
  const [uses, setUses] = useState("0");
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: chatKeys.invites(conversationId) });
  const open = (inviteId: string) =>
    router.push({
      pathname: "/chat/[id]/invites/[invite]",
      params: { id: conversationId, invite: inviteId },
    });

  const create = useMutation({
    mutationFn: () =>
      inviteClient().createGroupInvite({
        conversationId,
        expiresInSeconds: Number(expiry),
        maxUses: Number(uses),
      }),
    onSuccess: ({ invite }) => {
      if (!invite) return;
      queryClient.setQueryData<groupInvites.GroupInvite[]>(
        chatKeys.invites(conversationId),
        (list) => [invite, ...(list ?? [])],
      );
      open(invite.id);
    },
    onError: failed,
  });
  const settings = useMutation({
    mutationFn: (change: { joinApproval?: boolean; membersCanInvite?: boolean }) =>
      putAnswer(queryClient, conversationId, () =>
        conversationClient().updateGroup({ conversationId, ...change }),
      ),
    // Turning the members' links off ends those there are.
    onSuccess: () => refresh(),
    onError: failed,
  });

  if (notRead(conversation)) return <NotRead query={conversation} namespace="chat" />;
  if (notRead(invites)) return <NotRead query={invites} namespace="chat" />;
  const group = conversation.data;
  if (notThere(conversation.error) || !group || !canInvite(group))
    return <EmptyState emoji="🚪" title={t("gone.title")} body={t("gone.body")} />;
  const asked = settings.isPending ? settings.variables : undefined;

  return (
    <Page testID="group-invites" refresh={refresh}>
      <Text className="px-1 text-sm leading-5 text-ink-soft">{t("invite.lead")}</Text>
      {manages(group.viewer?.role) && (
        <Section>
          <SwitchRow
            testID="invites-approval"
            label={t("invite.approval")}
            hint={t("invite.approvalHint")}
            value={asked?.joinApproval ?? group.joinApproval}
            disabled={settings.isPending}
            onChange={(joinApproval) => settings.mutate({ joinApproval })}
          />
          {!isAnonymous(group) && (
            <SwitchRow
              testID="invites-members-can"
              label={t("invite.membersCan")}
              hint={t("invite.membersCanHint")}
              value={asked?.membersCanInvite ?? group.membersCanInvite}
              disabled={settings.isPending}
              onChange={(membersCanInvite) => settings.mutate({ membersCanInvite })}
            />
          )}
        </Section>
      )}
      <Section>
        <SelectField
          testID="invite-expiry"
          label={t("invite.expiry")}
          value={expiry}
          onChange={setExpiry}
          options={GROUP_INVITE_EXPIRIES.map((seconds) => ({
            value: String(seconds),
            label: t(groupInviteExpiryKey(seconds)),
          }))}
        />
        {!isAnonymous(group) && (
          <SelectField
            testID="invite-uses"
            label={t("invite.maxUses")}
            value={uses}
            onChange={setUses}
            options={GROUP_INVITE_USES.map((count) => ({
              value: String(count),
              label: count === 0 ? t("invite.unlimited") : t("invite.people", { count }),
            }))}
          />
        )}
      </Section>
      <Button
        testID="invite-create"
        block
        icon={<Plus size={18} color={colors["on-brand"]} />}
        loading={create.isPending}
        onPress={() => create.mutate()}
      >
        {t("invite.create")}
      </Button>
      {invites.data?.length ? (
        <Section>
          {invites.data.map((invite) => (
            <Row
              key={invite.id}
              testID={`invite-${invite.code}`}
              label={invite.code}
              hint={
                invite.creator
                  ? `${nameOf({ user: invite.creator })} · ${terms(invite)}`
                  : terms(invite)
              }
              onPress={() => open(invite.id)}
            />
          ))}
        </Section>
      ) : (
        <EmptyState emoji="💌" title={t("invite.empty")} body={t("invite.emptyBody")} />
      )}
    </Page>
  );
}

/** One invite: its QR code and link to pass on, changing or ending it, and who joined by it. */
export function GroupInviteDetailScreen({
  conversationId,
  inviteId,
}: {
  conversationId: string;
  inviteId: string;
}) {
  const { t } = useTranslation("chat");
  const conversation = useConversation(conversationId);
  const invites = useInvites(conversationId);
  if (notRead(conversation)) return <NotRead query={conversation} namespace="chat" />;
  if (notRead(invites)) return <NotRead query={invites} namespace="chat" />;
  const invite = invites.data?.find((each) => each.id === inviteId);
  if (notThere(conversation.error) || !conversation.data || !invite)
    return <EmptyState emoji="💔" title={t("invite.ended")} />;
  return <InviteDetail conversation={conversation.data} invite={invite} />;
}

function InviteDetail({
  conversation,
  invite,
}: {
  conversation: chat.Conversation;
  invite: groupInvites.GroupInvite;
}) {
  const { t } = useTranslation(["chat", "common"]);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const terms = useTerms(conversation);
  const share = useShareSheet(groupInviteSubject(invite), { title: conversation.name });
  const which = { conversationId: conversation.id, inviteId: invite.id };
  const key = chatKeys.invites(conversation.id);

  const reset = useMutation({
    mutationFn: () => inviteClient().resetGroupInvite(which),
    onSuccess: ({ invite: next }) => {
      if (!next) return;
      queryClient.setQueryData<groupInvites.GroupInvite[]>(key, (list) => [next, ...(list ?? [])]);
      void queryClient.invalidateQueries({ queryKey: key });
      router.setParams({ invite: next.id });
      toast.success(t("invite.resetDone"));
    },
    onError: failed,
  });
  const revoke = useMutation({
    mutationFn: () => inviteClient().revokeGroupInvite(which),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: key });
      toast.success(t("invite.revoked"));
      router.back();
    },
    onError: failed,
  });
  const copy = async () => {
    try {
      await copyText(invite.url);
      toast.success(t("invite.copied"));
    } catch {
      toast.error(t("common:actions.copyFailed"));
    }
  };

  return (
    <Page testID="group-invite-detail">
      {invite.active && (
        <View className="items-center gap-4">
          <Text className="text-center text-sm text-ink-soft">{t("invite.qrBody")}</Text>
          {/* Dark on white whatever the theme: that is what a camera reads. */}
          <View
            testID="invite-qr"
            accessible
            accessibilityRole="image"
            accessibilityLabel={t("invite.qrAlt")}
            className="size-56 items-center justify-center rounded-3xl bg-white p-3"
            style={sticker(colors, "sm")}
          >
            <QRCode
              value={invite.url}
              size={200}
              color="#17122b"
              backgroundColor="#ffffff"
              quietZone={4}
            />
          </View>
          <Text selectable testID="invite-url" className="text-center text-sm font-bold text-ink">
            {ownAddress(invite.url)}
          </Text>
        </View>
      )}
      <Text testID="invite-terms" className="text-center text-sm text-ink-soft">
        {terms(invite)}
      </Text>
      {invite.active && (
        <>
          <View className="flex-row flex-wrap justify-center gap-2">
            {canCopy() && (
              <Button
                testID="invite-copy"
                variant="secondary"
                icon={<Copy size={16} color={colors.ink} />}
                onPress={() => void copy()}
              >
                {t("invite.copy")}
              </Button>
            )}
            <Button
              testID="invite-share"
              variant="lime"
              icon={<Share2 size={16} color="#17122b" />}
              onPress={share.open}
            >
              {t("common:actions.share")}
            </Button>
          </View>
          <Section>
            <Row
              testID="invite-reset"
              icon={<RefreshCw size={20} color={colors.ink} />}
              label={t("invite.reset")}
              onPress={() =>
                void confirm({
                  title: t("invite.resetTitle"),
                  description: t("invite.resetBody"),
                  confirmLabel: t("invite.reset"),
                  danger: true,
                  onConfirm: () => reset.mutate(),
                })
              }
            />
            <Row
              testID="invite-revoke"
              icon={<Trash2 size={20} color={colors.danger} />}
              label={t("invite.revoke")}
              danger
              onPress={() =>
                void confirm({
                  title: t("invite.revokeTitle"),
                  description: t("invite.revokeBody"),
                  confirmLabel: t("invite.revokeAction"),
                  danger: true,
                  onConfirm: () => revoke.mutate(),
                })
              }
            />
          </Section>
        </>
      )}
      {/* Who came by which link would tell a manager who a persona is. */}
      {manages(conversation.viewer?.role) && !isAnonymous(conversation) && (
        <InviteUses key={invite.id} conversationId={conversation.id} inviteId={invite.id} />
      )}
      {share.sheet}
    </Page>
  );
}

/** Who joined by an invite. */
function InviteUses({ conversationId, inviteId }: { conversationId: string; inviteId: string }) {
  const { t } = useTranslation("chat");
  const uses = useInfiniteQuery(groupInviteQueries.uses(inviteClient, conversationId, inviteId));
  const rows = uses.data?.pages.flatMap((page) => page.uses) ?? [];
  return (
    <View testID="invite-joined">
      <Section title={t("invite.joined")}>
        {notRead(uses) ? (
          <NotRead query={uses} namespace="chat" compact />
        ) : rows.length === 0 ? (
          <Text className="px-4 py-4 text-sm text-ink-soft">{t("invite.joinedNone")}</Text>
        ) : (
          rows.map((use) => (
            <UserRow key={use.user?.id} user={use.user} detail={dateTime(toMillis(use.joinedAt))} />
          ))
        )}
      </Section>
      <LoadMore query={uses} button />
    </View>
  );
}
