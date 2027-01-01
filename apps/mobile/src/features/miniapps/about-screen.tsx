import { useMutation, useQueryClient } from "@tanstack/react-query";
import { common } from "@tokuly/api";
import { shownAddress } from "@tokuly/core/hosts";
import { grantOf, miniAppHref, miniAppKeys } from "@tokuly/core/miniapps";
import { MINIAPPS_ANSWERS } from "@tokuly/core/miniapps/answers";
import { router } from "expo-router";
import { Flag, Send, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Chip, Panel } from "#/components/card";
import { ConfirmDialog } from "#/components/confirm";
import { UserRow } from "#/components/identity";
import { NotRead, notRead, Page } from "#/components/page";
import { toast } from "#/components/toast";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { asAccount } from "#/features/session/as-account";
import { SERVER_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { type dev, localized, miniAppClient, useMiniApp } from "./api";
import { AdultsOnly, AppIcon, CommandList, Sensitive } from "./parts";

/** What a mini app is for and may be given, opening and removing it. */
export function AboutScreen({ appId }: { appId: string }) {
  const query = useMiniApp(appId);
  const miniApp = query.data?.miniApp;
  return (
    <Page testID="mini-app-about" refresh={miniApp ? () => query.refetch() : undefined}>
      {notRead(query) || !miniApp ? (
        <NotRead query={query} />
      ) : (
        <About
          miniApp={miniApp}
          granted={query.data?.grantedScopes ?? []}
          mine={query.data?.mine ?? false}
        />
      )}
    </Page>
  );
}

function About({
  miniApp,
  granted,
  mine,
}: {
  miniApp: dev.MiniApp;
  granted: string[];
  mine: boolean;
}) {
  const { t } = useTranslation("miniapps");
  const draw = useEmojiText();
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [removing, setRemoving] = useState(false);
  const [reporting, setReporting] = useState(false);
  const { appId, name } = miniApp;
  const remove = useMutation({
    mutationFn: () => asAccount(() => miniAppClient().removeMiniApp({ appId })),
    onSuccess: (removed) => {
      if (!removed) return;
      void queryClient.invalidateQueries({ queryKey: miniAppKeys.copies(appId) });
      void queryClient.invalidateQueries({ queryKey: miniAppKeys.mine });
      say(MINIAPPS_ANSWERS, "about.removed");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  return (
    <>
      <View className="flex-row items-center gap-4">
        <AppIcon icon={miniApp.icon} name={name} size={80} />
        <View className="min-w-0 flex-1">
          <Heading level={1}>{draw(name, 26)}</Heading>
          {miniApp.adultsOnly && <AdultsOnly />}
          {miniApp.description ? (
            <Text className="text-sm leading-5 text-ink-soft">{draw(miniApp.description, 16)}</Text>
          ) : null}
        </View>
      </View>
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Button
            block
            testID="mini-app-open"
            onPress={() => router.push(miniAppHref(appId) as never)}
          >
            {t("about.open")}
          </Button>
        </View>
        <View className="flex-1">
          <Button
            block
            variant="secondary"
            testID="mini-app-send"
            icon={<Send size={16} color={colors.ink} />}
            onPress={() =>
              router.push({
                pathname: "/share-chat",
                params: { url: `${SERVER_URL}${miniAppHref(appId)}`, title: name },
              })
            }
          >
            {t("about.send")}
          </Button>
        </View>
      </View>
      {miniApp.commands.length > 0 && (
        <Panel className="gap-3 p-4">
          <Heading level={3}>{t("about.commands")}</Heading>
          <Text className="text-sm leading-5 text-ink-soft">{t("about.commandsLead")}</Text>
          <CommandList commands={miniApp.commands} />
        </Panel>
      )}
      <Panel className="gap-3 p-4">
        <Heading level={3}>{t("about.grants")}</Heading>
        <Text className="text-sm leading-5 text-ink-soft">
          {miniApp.scopes.length === 0 ? t("about.noGrants") : t("about.grantsLead")}
        </Text>
        {miniApp.scopes.map(({ scope, description, sensitive }) => {
          const grant = grantOf(scope, granted);
          return (
            <View key={scope} className="gap-2 rounded-2xl bg-surface-2 px-3.5 py-3">
              <Text className="text-sm leading-5 font-bold text-ink">{localized(description)}</Text>
              {(sensitive || grant) && (
                <View className="flex-row flex-wrap gap-2">
                  {sensitive && <Sensitive />}
                  {grant && (
                    <Chip>{t(grant === "all" ? "about.granted" : "about.readGranted")}</Chip>
                  )}
                </View>
              )}
            </View>
          );
        })}
      </Panel>
      <Panel className="gap-3 p-4">
        <Heading level={3}>{t("about.developer")}</Heading>
        <UserRow user={miniApp.developer} />
        <Text className="text-sm text-ink-soft">
          {t("about.site")}: {shownAddress(miniApp.origin)}
        </Text>
      </Panel>
      <View className="flex-row justify-between">
        <Button
          variant="ghost"
          testID="mini-app-remove"
          icon={<Trash2 size={16} color={colors.ink} />}
          disabled={!mine && granted.length === 0}
          onPress={() => setRemoving(true)}
        >
          {t("about.remove")}
        </Button>
        <Button
          variant="ghost"
          testID="mini-app-report"
          icon={<Flag size={16} color={colors.ink} />}
          onPress={() => setReporting(true)}
        >
          {t("menu.report")}
        </Button>
      </View>
      <ReportSheet
        subject={reporting ? { type: common.SubjectType.APP, id: appId } : null}
        label={name}
        onClose={() => setReporting(false)}
      />
      <ConfirmDialog
        open={removing}
        onOpenChange={setRemoving}
        title={t("about.removeTitle", { name })}
        description={t("about.removeLead")}
        confirmLabel={t("about.remove")}
        danger
        send={() => remove.mutateAsync()}
        testID="mini-app-remove-confirm"
      />
    </>
  );
}
