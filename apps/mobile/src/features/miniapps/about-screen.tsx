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
import { Button } from "#/components/button";
import { Chip, Panel } from "#/components/card";
import { ConfirmDialog } from "#/components/confirm";
import { UserRow } from "#/components/identity";
import { NotRead, notRead, Page } from "#/components/page";
import { toast } from "#/components/toast";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { asAccount } from "#/features/session/as-account";
import { SERVER_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { type dev, localized, miniAppClient, useMiniApp } from "./api";
import { AdultsOnly, AppIcon, Sensitive } from "./parts";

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
  const { t } = useTranslation("mobile");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [removing, setRemoving] = useState(false);
  const [reporting, setReporting] = useState(false);
  const { appId, name } = miniApp;
  const remove = useMutation({
    mutationFn: () => asAccount(() => miniAppClient().removeMiniApp({ appId })),
    onSuccess: (removed) => {
      setRemoving(false);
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
          <Text accessibilityRole="header" className="text-2xl font-black text-ink">
            {name}
          </Text>
          {miniApp.adultsOnly && <AdultsOnly />}
          {miniApp.description ? (
            <Text className="text-sm leading-5 text-ink-soft">{miniApp.description}</Text>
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
            {t("miniApps.about.open")}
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
            {t("miniApps.about.send")}
          </Button>
        </View>
      </View>
      <Panel className="gap-3 p-4">
        <Text accessibilityRole="header" className="font-black text-ink">
          {t("miniApps.about.grants")}
        </Text>
        <Text className="text-sm leading-5 text-ink-soft">
          {miniApp.scopes.length === 0
            ? t("miniApps.about.noGrants")
            : t("miniApps.about.grantsLead")}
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
                    <Chip>
                      {t(grant === "all" ? "miniApps.about.granted" : "miniApps.about.readGranted")}
                    </Chip>
                  )}
                </View>
              )}
            </View>
          );
        })}
      </Panel>
      <Panel className="gap-3 p-4">
        <Text accessibilityRole="header" className="font-black text-ink">
          {t("miniApps.about.developer")}
        </Text>
        <UserRow user={miniApp.developer} />
        <Text className="text-sm text-ink-soft">
          {t("miniApps.about.site")}: {shownAddress(miniApp.origin)}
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
          {t("miniApps.about.remove")}
        </Button>
        <Button
          variant="ghost"
          testID="mini-app-report"
          icon={<Flag size={16} color={colors.ink} />}
          onPress={() => setReporting(true)}
        >
          {t("miniApps.menu.report")}
        </Button>
      </View>
      <ReportSheet
        subject={reporting ? { type: common.SubjectType.APP, id: appId } : null}
        onClose={() => setReporting(false)}
      />
      <ConfirmDialog
        open={removing}
        onOpenChange={setRemoving}
        title={t("miniApps.about.removeTitle", { name })}
        description={t("miniApps.about.removeLead")}
        confirmLabel={t("miniApps.about.remove")}
        danger
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
        testID="mini-app-remove-confirm"
      />
    </>
  );
}
