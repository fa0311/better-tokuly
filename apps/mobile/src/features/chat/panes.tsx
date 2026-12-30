import { router } from "expo-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HeaderTitle } from "#/components/header-title";
import { EmptyState } from "#/components/page";
import { BackBeside, ScreenHeader } from "#/components/screen-header";
import { ScrollView } from "#/components/scroll-view";
import { Room, usePanes } from "#/lib/layout";
import { ChatList, ChatListActions } from "./chat-list";
import { OpenBeside } from "./open-beside";

/**
 * The chat area on a window with room for two panes: the list beside the conversation, as the web's
 * `ChatLayout`; one of the two at a time otherwise. The tab shows the list (`ChatHome`), and an open
 * conversation is a screen over it that brings the list along (`ConversationPanes`), so folding the
 * phone leaves the conversation on screen and unfolding it puts the list beside it.
 */

/** The tab: the list, and beside it where a conversation will be. */
export function ChatHome({ children }: { children: ReactNode }) {
  const { t } = useTranslation("chat");
  const panes = usePanes();
  return (
    <View className="flex-1 flex-row bg-bg">
      <View key="list" style={panes ? { width: panes.first } : { flex: 1 }}>
        <Room width={panes?.first ?? null}>{children}</Room>
      </View>
      {panes && (
        <View
          key="open"
          testID="chat-home"
          className="flex-1 border-l border-line"
          style={{ marginLeft: panes.gap }}
        >
          <ScrollView contentContainerClassName="grow justify-center">
            <EmptyState emoji="💌" title={t("home.title")} body={t("home.body")} />
          </ScrollView>
        </View>
      )}
    </View>
  );
}

/** An open conversation (`children`), with the list beside it where there is room. */
export function ConversationPanes({
  conversationId,
  children,
}: {
  conversationId: string;
  children: ReactNode;
}) {
  const panes = usePanes();
  const open = (id: string) => {
    // In the same screen: the list stays as it is, and back leads to what was under it.
    if (id !== conversationId) router.setParams({ id });
  };
  return (
    <View className="flex-1 flex-row bg-bg">
      {panes && (
        <View key="list" style={{ width: panes.first }}>
          <Room width={panes.first}>
            <OpenBeside.Provider value={{ id: conversationId, open }}>
              <ListPane />
            </OpenBeside.Provider>
          </Room>
        </View>
      )}
      <View
        key="open"
        className={`flex-1 ${panes ? "border-l border-line" : ""}`}
        style={{ marginLeft: panes?.gap ?? 0 }}
      >
        <BackBeside.Provider value={panes !== null}>
          <Room width={panes?.second ?? null}>{children}</Room>
        </BackBeside.Provider>
      </View>
    </View>
  );
}

/** The list with a header of its own, where the tab has the navigator's; the way back is here. */
function ListPane() {
  const { t } = useTranslation();
  const { top, bottom } = useSafeAreaInsets();
  return (
    <View
      testID="chat-list-pane"
      className="flex-1"
      style={{ paddingTop: top, paddingBottom: bottom }}
    >
      <ScreenHeader fallback="/chats" actions={<ChatListActions />}>
        <HeaderTitle>{t("common:nav.chat")}</HeaderTitle>
      </ScreenHeader>
      <ChatList />
    </View>
  );
}
