import { useQueryClient } from "@tanstack/react-query";
import type { ask } from "@tokuly/api";
import { askKeys, askPageRows } from "@tokuly/core/ask";
import { ASK_PAGE_ICON_SHAPES } from "@tokuly/core/ask/icons";
import { drawn } from "@tokuly/core/icons";
import type { Href } from "expo-router";
import { createLucideIcon, Settings } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { SwitchRow } from "#/components/form-rows";
import { Held } from "#/components/held";
import { EmptyState, NotRead, notRead, Page, Row, Section, Spinner } from "#/components/page";
import { SeeAll } from "#/components/see-all";
import { SteadyText } from "#/components/steady-text";
import { useMe } from "#/features/session/store";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import {
  boxAs,
  stillActive,
  useBox,
  useFlameSummary,
  useFriendPrompts,
  useInboxCounts,
  useSettings,
} from "./data";
import { showAskError } from "./parts";
import { PromptCard } from "./prompt-card";
import { ShareBoxButton } from "./share";

const PAGE_ICONS = drawn(createLucideIcon, ASK_PAGE_ICON_SHAPES);

/**
 * `/ask`: the viewer's own question box — open or not, its line, sharing it —
 * the pages around it (`askPageRows`), and what friends are asking right now.
 */
export function HubScreen() {
  const { t } = useTranslation("ask");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const handle = useMe()?.user?.handle ?? "";
  const settings = useSettings();
  // Unread is quiet: the rows lead on without their numbers, and each page says it itself.
  const counts = useInboxCounts().data;
  // Unread is quiet: as the counts.
  const flames = useFlameSummary().data;
  // Unread is quiet: as the counts.
  const myBox = useBox(useMe()?.user?.id ?? "").data;
  const friendPrompts = useFriendPrompts();
  const prompts = friendPrompts.data?.pages.flatMap((page) => page.prompts).slice(0, 3) ?? [];
  const rows = askPageRows({ counts, answers: myBox?.answerCount, flames });
  const isOpen = settings.data?.boxOpen ?? false;

  const setOpen = async (boxOpen: boolean) => {
    const { account, client } = boxAs();
    queryClient.setQueryData<ask.Settings>(askKeys.settings, (known) =>
      known ? { ...known, boxOpen } : known,
    );
    try {
      const saved = (await client.updateSettings({ boxOpen })).settings;
      if (stillActive(account)) queryClient.setQueryData(askKeys.settings, saved);
    } catch (error) {
      if (!stillActive(account)) return;
      showAskError(error);
      void queryClient.invalidateQueries({ queryKey: askKeys.settings });
    }
  };

  return (
    <Page testID="ask-hub">
      <Card className="gap-3 p-4">
        <View className="flex-row items-center gap-2">
          <Text className="flex-1 font-black text-ink">{t("hub.myBox")}</Text>
          {settings.data && (
            <View className={`rounded-full px-2.5 py-0.5 ${isOpen ? "bg-lime" : "bg-surface-3"}`}>
              <Text
                testID="ask-box-state"
                className={`text-xs font-black ${isOpen ? "" : "text-ink-soft"}`}
                style={isOpen ? { color: INK_ON_BRIGHT } : undefined}
              >
                {isOpen ? t("hub.open") : t("hub.closed")}
              </Text>
            </View>
          )}
        </View>
        {notRead(settings) ? (
          <NotRead
            query={settings}
            compact
            loading={
              <Held>
                <Spinner />
              </Held>
            }
          />
        ) : (
          <>
            <View
              className={`rounded-2xl px-4 py-3 ${isOpen ? "bg-sun" : "bg-surface-2"}`}
              style={sticker(colors, "sm")}
            >
              <Text
                className={`text-lg leading-6 font-black ${isOpen ? "" : "text-ink-soft"}`}
                style={isOpen ? { color: INK_ON_BRIGHT } : undefined}
              >
                💌 {settings.data?.boxPrompt || t("settings.promptPlaceholder")}
              </Text>
            </View>
            <SteadyText
              others={[t("hub.closedLead"), t("share.lead")]}
              className="px-1 text-sm font-bold text-ink-soft"
            >
              {isOpen ? t("share.lead") : t("hub.closedLead")}
            </SteadyText>
            <Section onSheet>
              <SwitchRow
                testID="ask-open"
                label={t("hub.openSwitch")}
                hint={t("hub.openHint")}
                value={isOpen}
                onChange={(next) => void setOpen(next)}
              />
            </Section>
            {/* A closed box is not shared: nobody could ask it anything. */}
            {isOpen ? (
              <ShareBoxButton block />
            ) : (
              <Button testID="ask-start" block onPress={() => void setOpen(true)}>
                {t("hub.startTaking")}
              </Button>
            )}
          </>
        )}
      </Card>

      <Section>
        {rows.map(({ page, note, count, badge }) => {
          const Icon = PAGE_ICONS[page];
          return (
            <Row
              key={page}
              testID={`ask-${page}-row`}
              leading={<Icon size={20} color={colors.ink} />}
              title={t(`hub.${page}`)}
              // Not read yet: the line has its room.
              note={
                note === "myAnswersLead" && count === undefined
                  ? "\u00a0"
                  : t(`hub.${note}`, { count })
              }
              badge={badge}
              link={page === "myAnswers" ? (`/ask/u/${handle}` as Href) : `/ask/${page}`}
            />
          );
        })}
        <Row
          testID="ask-settings-row"
          leading={<Settings size={20} color={colors.ink} />}
          title={t("settings.title")}
          link="/ask/settings"
        />
      </Section>

      <View className="gap-3">
        <Heading action={<SeeAll href="/ask/prompts" />}>{t("hub.friendPrompts")}</Heading>
        {notRead(friendPrompts) ? (
          <NotRead
            query={friendPrompts}
            compact
            loading={
              <Held>
                <Spinner />
              </Held>
            }
          />
        ) : prompts.length === 0 ? (
          <EmptyState compact emoji="🍃" title={t("hub.friendPromptsEmpty")} />
        ) : (
          prompts.map((prompt) => <PromptCard key={prompt.id} prompt={prompt} />)
        )}
      </View>
    </Page>
  );
}
