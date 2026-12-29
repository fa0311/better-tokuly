import { messageTo } from "@tokuly/core/actions";
import { router } from "expo-router";
import { ChevronRight, Lock, type LucideIcon, UsersRound, VenetianMask } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { PeoplePicker } from "#/components/people-picker";
import { explain } from "#/lib/say";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { TalkToBotCard } from "./bot";
import { useFeature } from "./data";
import { useOpenDirect } from "./open-direct";

/**
 * A new chat: a tap on a friend, or on anyone found by their handle, opens the direct conversation
 * with them at once. A group is a step of its own (`/new-group`,
 * `/new-anonymous-group`, `/new-secret-group`).
 */
export function NewChatScreen() {
  const { t } = useTranslation("chat");
  const { has: secretTalks, reading } = useFeature("secretTalkEnabled");
  const direct = useOpenDirect((id) => router.replace({ pathname: "/chat/[id]", params: { id } }));
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="new-chat-screen">
      <KeyboardAvoidingView className="flex-1">
        <View className="min-h-0 flex-1 gap-2 px-3 pt-3">
          <PeoplePicker
            testID="pick"
            from="everybody"
            single
            className="flex-1"
            picked={[]}
            onChange={([user]) => user && direct.open(user.id)}
            busy={direct.opening}
            // Who takes no message from the viewer is not somebody to start a chat with.
            offers={({ user, reach }) => messageTo(user, reach, "app") !== undefined}
            empty="chatPeople"
            above={
              <View className="-mx-3">
                <KindCard
                  testID="new-group-open"
                  icon={UsersRound}
                  tint="bg-lime"
                  title={t("group.createTitle")}
                  lead={t("group.createLead")}
                  onPress={() => router.push("/new-group")}
                />
                <KindCard
                  testID="new-anonymous-group-open"
                  icon={VenetianMask}
                  tint="bg-sky"
                  title={t("anonymous.createTitle")}
                  lead={t("anonymous.createLead")}
                  onPress={() => router.push("/new-anonymous-group")}
                />
                {secretTalks && (
                  <KindCard
                    testID="new-secret-group-open"
                    icon={Lock}
                    tint="bg-sun"
                    title={t("secret.group.createTitle")}
                    lead={t("secret.group.createLead")}
                    reading={reading}
                    refused={secretTalks === "unknown" ? t("toast.featureUnknown") : undefined}
                    onPress={() => router.push("/new-secret-group")}
                  />
                )}
                <TalkToBotCard />
              </View>
            }
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** The way to making a kind of group. */
function KindCard({
  icon: Icon,
  tint,
  title,
  lead,
  reading = false,
  refused,
  onPress,
  testID,
}: {
  icon: LucideIcon;
  tint: string;
  title: string;
  lead: string;
  /** The server has not said yet whether it has them: the room is kept, unseen. */
  reading?: boolean;
  /** Why it cannot be made now, said when it is tapped. */
  refused?: string;
  onPress(): void;
  testID: string;
}) {
  const { colors } = useTheme();
  return (
    // Drawn by hand: a way to a new group, which says why it cannot be taken.
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: refused !== undefined }}
      accessibilityHint={refused}
      accessibilityElementsHidden={reading}
      importantForAccessibility={reading ? "no-hide-descendants" : "auto"}
      pointerEvents={reading ? "none" : "auto"}
      onPress={() => (refused ? explain(refused) : onPress())}
      className={`mx-4 my-2 flex-row items-center gap-3 rounded-2xl border-2 border-ink bg-surface px-4 py-3 active:bg-surface-2 ${reading ? "opacity-0" : refused ? "opacity-55" : ""}`}
    >
      <View className={`size-11 items-center justify-center rounded-2xl ${tint}`}>
        <Icon size={22} color={INK_ON_BRIGHT} />
      </View>
      <View className="min-w-0 flex-1">
        <Text className="font-black text-ink">{title}</Text>
        <Text numberOfLines={1} className="text-sm font-bold text-ink-soft">
          {lead}
        </Text>
      </View>
      <ChevronRight size={20} color={colors["ink-faint"]} />
    </Pressable>
  );
}
