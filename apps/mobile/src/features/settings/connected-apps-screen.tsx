import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { type common, toMillis } from "@tokuly/api";
import * as dev from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";
import { compactAge, formatDate } from "@tokuly/core/format";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { ChevronDown, ChevronUp } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card, Chip } from "#/components/card";
import { confirm } from "#/components/confirm";
import { useHandleOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { EmptyState, NotRead, Page } from "#/components/page";
import { toast } from "#/components/toast";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { useAccountTimeZone } from "#/features/history/data";
import { localized } from "#/features/miniapps/api";
import { AppIcon, Sensitive } from "#/features/miniapps/parts";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";

const connectedAppsKey = ["dev", "authorized"] as const;
const PAGE_SIZE = 20;

/** 連携アプリ, as the web's `/developers/authorized`: who has access to the account, and taking it back. */
export function ConnectedAppsScreen() {
  const { t } = useTranslation("connectedApps");
  const apps = useInfiniteQuery({
    queryKey: connectedAppsKey,
    queryFn: ({ pageParam }) =>
      api()
        .service(dev.AuthorizationService)
        .listAuthorizedApps({ page: { cursor: pageParam, limit: PAGE_SIZE } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
  if (!apps.data) return <NotRead query={apps} />;
  const rows = apps.data.pages.flatMap((page) => page.apps);
  return (
    <Page testID="connected-apps" refresh={() => apps.refetch()}>
      <Text className="px-1 text-sm leading-relaxed text-ink-soft">{t("lead")}</Text>
      {rows.length === 0 ? (
        <EmptyState emoji="🔐" title={t("empty")} body={t("emptyBody")} />
      ) : (
        rows.map((row) => row.app && <ConnectedApp key={row.app.id} row={row} app={row.app} />)
      )}
      <LoadMore button query={apps} />
    </Page>
  );
}

function ConnectedApp({ row, app }: { row: dev.AuthorizedApp; app: dev.PublicApp }) {
  const { t, i18n } = useTranslation("connectedApps");
  const draw = useEmojiText();
  const handleOf = useHandleOf();
  const zone = useAccountTimeZone();
  const queryClient = useQueryClient();
  const revoke = useMutation({
    mutationFn: () =>
      asAccount((account) =>
        account.api.service(dev.AuthorizationService).revokeAuthorizedApp({ appId: app.id }),
      ),
    onSuccess: async (done) => {
      if (!done) return;
      say(SETTINGS_ANSWERS, "connectedApps:revoked");
      await queryClient.invalidateQueries({ queryKey: connectedAppsKey });
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const since =
    row.authorizedAt && formatDate(i18n.language, toMillis(row.authorizedAt), "dateTime", zone);
  return (
    <Card testID="connected-app" className="gap-3 p-4">
      <View className="flex-row items-center gap-3">
        <AppIcon icon={app.icon} name={app.name} />
        <View className="min-w-0 flex-1">
          <Text className="font-black text-ink">{draw(app.name, 18)}</Text>
          <Text numberOfLines={1} className="text-sm text-ink-soft">
            {t("madeBy")} {handleOf({ user: app.owner })}
          </Text>
        </View>
      </View>
      <Text className="text-xs font-bold text-ink-soft">
        {t("since")} {since}
        {row.lastUsedAt && ` · ${t("lastUsed")} ${compactAge(i18n, toMillis(row.lastUsedAt))}`}
      </Text>
      <Disclosure testID="connected-app-scopes" label={t("what", { count: row.scopes.length })}>
        {row.scopes.map((scope) => (
          // Drawn by hand: what an app may do, with the marks of the permission under it.
          <View
            key={scope.scope}
            className={`gap-1.5 rounded-2xl px-3.5 py-2.5 ${
              scope.sensitive ? "border-2 border-ink bg-sun/25" : "bg-surface-2"
            }`}
          >
            <Text className="text-[15px] leading-relaxed font-bold text-ink">
              {localized(scope.description)}
            </Text>
            <View className="flex-row flex-wrap gap-1.5">
              <Chip>{scope.scope}</Chip>
              {scope.includes.length > 0 && <Chip>{t("includesRead")}</Chip>}
              {scope.sensitive && <Sensitive />}
            </View>
          </View>
        ))}
      </Disclosure>
      {row.webhooks.length > 0 && (
        <View className="gap-2.5 rounded-2xl bg-surface-2 px-3.5 py-3">
          <Text className="text-xs font-bold text-ink-soft">{t("held.title")}</Text>
          {row.webhooks.map((webhook) => (
            <HeldWebhook key={webhook.id} webhook={webhook} />
          ))}
        </View>
      )}
      <Button
        testID="connected-app-revoke"
        size="sm"
        variant="danger"
        loading={revoke.isPending}
        onPress={() =>
          void confirm({
            title: t("revokeTitle", { name: app.name }),
            description: t("revokeBody"),
            confirmLabel: t("revoke"),
            danger: true,
            send: () => revoke.mutateAsync(),
          })
        }
      >
        {t("revoke")}
      </Button>
    </Card>
  );
}

/** Where the application has things sent, how that stands, and what is sent. */
function HeldWebhook({ webhook }: { webhook: dev.HeldWebhook }) {
  const { t } = useTranslation("connectedApps");
  const { status } = webhook;
  const active = status === dev.WebhookStatus.ACTIVE;
  const disabled = status === dev.WebhookStatus.DISABLED;
  return (
    <View className="gap-1">
      <View className="flex-row items-start gap-2">
        <Text className="min-w-0 flex-1 text-sm font-bold text-ink">{webhook.host}</Text>
        {status !== dev.WebhookStatus.UNSPECIFIED && (
          <View
            className={`h-6 justify-center rounded-full px-2.5 ${
              active ? "bg-lime" : disabled ? "bg-danger/15" : "bg-surface"
            }`}
          >
            <Text
              className={`text-xs font-bold ${disabled ? "text-danger" : "text-ink-soft"}`}
              style={active ? { color: INK_ON_BRIGHT } : undefined}
            >
              {t(`webhookStatus.${status}`)}
            </Text>
          </View>
        )}
      </View>
      {webhook.eventTypes.length === 0 ? (
        <Text className="text-xs text-ink-soft">{t("held.nothing")}</Text>
      ) : (
        <Disclosure
          testID="connected-app-sent"
          label={t("held.what", { count: webhook.eventTypes.length })}
        >
          {webhook.eventTypes.map((event) => (
            <Sent key={event.type} description={event.description} />
          ))}
        </Disclosure>
      )}
    </View>
  );
}

const Sent = ({ description }: { description?: common.LocalizedText }) => (
  <Text className="text-sm leading-relaxed text-ink">・{localized(description)}</Text>
);

/** A line that opens what is under it, as the web's `details`. */
function Disclosure({
  label,
  testID,
  children,
}: {
  label: string;
  testID: string;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const Arrow = open ? ChevronUp : ChevronDown;
  return (
    <View className="gap-2">
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        hitSlop={8}
        className="min-h-8 flex-row items-center gap-1 active:opacity-70"
      >
        <Text className="text-sm font-bold text-brand">{label}</Text>
        <Arrow size={16} color={colors["word-brand"]} />
      </Pressable>
      {open && children}
    </View>
  );
}
