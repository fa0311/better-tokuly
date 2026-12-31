import { useQueryClient } from "@tanstack/react-query";
import type { ask } from "@tokuly/api";
import { askKeys } from "@tokuly/core/ask";
import { type Href, router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { SwitchRow } from "#/components/form-rows";
import { Held } from "#/components/held";
import { NotRead, notRead, Page, Row, Section, Spinner } from "#/components/page";
import { SteadyText } from "#/components/steady-text";
import { useMe } from "#/features/session/store";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { boxAs, stillActive, useInboxCounts, useSettings, useUnseenFlames } from "./data";
import { showAskError } from "./parts";
import { ShareBoxButton } from "./share";

const open = (href: string) => router.push(href as Href);

/**
 * `/ask`: the viewer's own question box — open or not, its line, sharing it —
 * and the ways to the inbox, the Q&A page, the questions they sent, prompts,
 * the compliment polls and the flames. The box's settings are `/ask/settings`.
 */
export function HubScreen() {
  const { t } = useTranslation("ask");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const handle = useMe()?.user?.handle ?? "";
  const settings = useSettings();
  const counts = useInboxCounts().data;
  const flames = useUnseenFlames();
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
        <Row
          testID="ask-inbox-row"
          title={t("hub.inbox")}
          note={counts?.unread ? t("hub.inboxNew", { count: counts.unread }) : t("hub.inboxLead")}
          badge={counts?.unread}
          onPress={() => open("/ask/inbox")}
        />
        <Row
          testID="ask-answers-row"
          title={t("hub.myAnswers")}
          note={counts ? t("hub.myAnswersLead", { count: counts.answered }) : undefined}
          onPress={() => handle && open(`/ask/u/${handle}`)}
        />
        <Row
          testID="ask-sent-row"
          title={t("hub.sent")}
          note={t("hub.sentLead")}
          onPress={() => open("/ask/sent")}
        />
        <Row
          testID="ask-polls-row"
          title={t("polls.title")}
          note={t("hub.pollsLead")}
          onPress={() => open("/ask/polls")}
        />
        <Row
          testID="ask-prompts-row"
          title={t("prompts.title")}
          note={t("hub.promptsLead")}
          onPress={() => open("/ask/prompts")}
        />
        <Row
          testID="ask-flames-row"
          title={t("flames.title")}
          note={t("hub.flamesLead")}
          badge={flames}
          onPress={() => open("/ask/flames")}
        />
      </Section>

      <Section>
        <Row
          testID="ask-settings-row"
          title={t("settings.title")}
          onPress={() => open("/ask/settings")}
        />
      </Section>
    </Page>
  );
}
