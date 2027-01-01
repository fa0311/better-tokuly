import type { chat, common } from "@tokuly/api";
import { canWrite, isAnonymous, isGroup, peerOf, viewerShown } from "@tokuly/core/chat";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useIncomingShare } from "expo-sharing";
import { FileText, Film, PenLine, Search, Sparkles } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserName, useNameOf } from "#/components/identity";
import { EmptyState, NotRead, notRead, Page, Section, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { ConversationAvatar } from "#/features/chat/conversation-row";
import { useConversationList, useWho } from "#/features/chat/data";
import { FindChat } from "#/features/chat/find-chat";
import { useTitleOf } from "#/features/chat/text";
import { composeHref } from "#/features/notes/compose-href";
import { useMe } from "#/features/session/store";
import { useTheme } from "#/lib/theme";
import { keepShared } from "./keep";
import { isEmpty, readShared, type Shared, type ShareTarget, useHanded } from "./shared";

/** This many of the chats written in last are offered at once; the rest are a search away. */
const CHATS = 12;

/** Who the viewer is to the others of an anonymous group. */
function ShownAs({
  conversation,
  account,
}: {
  conversation: chat.Conversation;
  account: common.UserSummary;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const who = useWho(conversation.id);
  return (
    <Text numberOfLines={1} className="text-xs text-ink-soft">
      {t("shareIn.as", { name: nameOf({ user: viewerShown(conversation, account, who) }) })}
    </Text>
  );
}

/**
 * What another app shared with Tokuly, and where it goes on: one of the chats written in last,
 * a new note, or a new story. The composer of the choice opens with it attached; nothing is
 * sent from here. It says which account is sharing, with the way to another one: what was
 * shared waits for the account (and for the sign-in, when nobody is signed in).
 */
export function ShareScreen() {
  const titleOf = useTitleOf();
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const { t: tc } = useTranslation();
  const { colors } = useTheme();
  const me = useMe();
  const myId = me?.user?.id ?? "";
  const incoming = useIncomingShare();
  const chats = useConversationList("inbox");
  const [shared, setShared] = useState<Shared>();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [finding, setFinding] = useState(false);

  // Read once per share: the payloads are the same objects until another share arrives.
  const payloads = incoming.resolvedSharedPayloads;
  useEffect(() => {
    if (incoming.isResolving) return;
    let live = true;
    void readShared(payloads).then(({ shared: read, unreadable }) => {
      if (!live) return;
      setShared(read);
      // Nothing of it could be read: said in place of the chooser. A part: the rest goes on.
      setFailed(unreadable > 0 && isEmpty(read));
      if (unreadable > 0 && !isEmpty(read))
        toast.error(t("shareIn.unreadable", { count: unreadable }));
    });
    return () => {
      live = false;
    };
  }, [payloads, incoming.isResolving, t]);

  const close = () => {
    incoming.clearSharedPayloads();
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  if (incoming.error || failed)
    return (
      <Page testID="share-screen">
        <EmptyState
          emoji="😵"
          title={t("shareIn.failed")}
          action={<Button onPress={close}>{tc("common:actions.close")}</Button>}
        />
      </Page>
    );
  if (!shared) return <Spinner />;
  if (isEmpty(shared))
    return (
      <Page testID="share-screen">
        <EmptyState
          emoji="📮"
          title={t("shareIn.empty")}
          body={t("shareIn.emptyBody")}
          action={<Button onPress={close}>{tc("common:actions.close")}</Button>}
        />
      </Page>
    );

  // The files are copied where they stay until they are sent; what the system handed over is
  // let go, so the next start does not offer it again.
  const go = async (target: ShareTarget, open: () => void) => {
    if (busy) return;
    setBusy(true);
    try {
      useHanded.getState().hand(target, await keepShared(shared));
      incoming.clearSharedPayloads();
      open();
    } catch {
      toast.error(t("shareIn.failed"));
      setBusy(false);
    }
  };

  const pictures = shared.files.filter((file) => file.kind === "image");
  const others = shared.files.length - pictures.length;
  const visual = shared.files.some((file) => file.kind === "image" || file.kind === "video");
  // What a note takes of it; a document or a sound goes to a talk only.
  const notable = visual || shared.text !== "";
  const conversations = (chats.data?.pages.flatMap((page) => page.conversations) ?? [])
    .filter(canWrite)
    .slice(0, CHATS);
  const toChat = (id: string) =>
    go(`chat:${id}`, () => router.replace({ pathname: "/chat/[id]", params: { id } }));

  return (
    <Page testID="share-screen">
      <Section title={t("shareIn.lead")}>
        <View testID="share-preview" className="gap-2 rounded-card bg-surface p-3">
          {shared.text ? (
            <Text numberOfLines={4} className="text-base text-ink">
              {shared.text}
            </Text>
          ) : null}
          {pictures.length > 0 && (
            <View className="flex-row flex-wrap gap-2">
              {pictures.slice(0, 6).map((file) => (
                <Image
                  key={file.uri}
                  source={file.uri}
                  style={{ width: 64, height: 64, borderRadius: 12 }}
                />
              ))}
            </View>
          )}
          {others > 0 && (
            <View className="flex-row items-center gap-2">
              {shared.files.some((file) => file.kind === "video") ? (
                <Film size={18} color={colors["ink-soft"]} />
              ) : (
                <FileText size={18} color={colors["ink-soft"]} />
              )}
              <Text className="text-sm font-bold text-ink-soft">
                {t("shareIn.files", { count: others })}
              </Text>
            </View>
          )}
        </View>
        <View className="flex-row flex-wrap items-center gap-x-2 gap-y-1 px-3 pb-3">
          <Text className="text-xs text-ink-soft">
            {t("shareIn.as", { name: nameOf({ user: me?.user }) })}
          </Text>
          <Pressable
            testID="share-switch-account"
            accessibilityRole="link"
            onPress={() => router.push("/accounts")}
          >
            <Text className="text-xs font-black text-brand">{t("shareIn.switchAccount")}</Text>
          </Pressable>
        </View>
      </Section>

      {/* Above the talks, which are read late: nothing under them to push down. */}
      <Section>
        {notable && (
          <Button
            testID="share-note"
            block
            variant="ghost"
            disabled={busy}
            icon={<PenLine size={18} color={colors.ink} />}
            onPress={() => void go("note", () => router.replace(composeHref()))}
          >
            {t("shareIn.note")}
          </Button>
        )}
        {visual && (
          <Button
            testID="share-story"
            block
            variant="ghost"
            disabled={busy}
            icon={<Sparkles size={18} color={colors.ink} />}
            onPress={() => void go("story", () => router.replace("/stories/new"))}
          >
            {t("shareIn.story")}
          </Button>
        )}
        <Button testID="share-cancel" block variant="ghost" onPress={close}>
          {tc("common:actions.cancel")}
        </Button>
      </Section>

      <Section title={t("shareIn.chats")}>
        <Button
          testID="share-find"
          block
          variant="secondary"
          disabled={busy}
          icon={<Search size={18} color={colors.ink} />}
          onPress={() => setFinding(true)}
        >
          {t("shareIn.find")}
        </Button>
        {notRead(chats) ? (
          <NotRead query={chats} compact />
        ) : conversations.length === 0 ? (
          <Text className="px-3 pt-4 pb-3 text-sm text-ink-soft">{t("shareIn.noChats")}</Text>
        ) : (
          <Section>
            {conversations.map((conversation) => (
              <Pressable
                key={conversation.id}
                testID={`share-chat-${titleOf(conversation, myId)}`}
                accessibilityRole="button"
                disabled={busy}
                onPress={() => void toChat(conversation.id)}
                className="flex-row items-center gap-3 border-b border-line px-3 py-2.5"
              >
                <ConversationAvatar conversation={conversation} myId={myId} />
                {isGroup(conversation) ? (
                  <View className="min-w-0 shrink">
                    <Text numberOfLines={1} className="font-black text-ink">
                      {titleOf(conversation, myId)}
                    </Text>
                    {me?.user && isAnonymous(conversation) && (
                      <ShownAs conversation={conversation} account={me.user} />
                    )}
                  </View>
                ) : (
                  <UserName link={false} user={peerOf(conversation, myId)} />
                )}
              </Pressable>
            ))}
          </Section>
        )}
      </Section>
      <FindChat open={finding} onClose={() => setFinding(false)} onPicked={toChat} />
    </Page>
  );
}
