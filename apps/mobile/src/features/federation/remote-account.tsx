import { useQueryClient } from "@tanstack/react-query";
import { type Api, common, engagement, errorReason, federation } from "@tokuly/api";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import { federationKeys, hostOfAddress } from "@tokuly/core/federation";
import { FEDERATION_ANSWERS } from "@tokuly/core/federation/answers";
import { ownAccount, shownAccount, shownName } from "@tokuly/core/hosts";
import { Image } from "expo-image";
import { router } from "expo-router";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { Fact, Facts } from "#/components/facts";
import { UserFace, UserName } from "#/components/identity";
import { RelationButton } from "#/components/relation-button";
import { toast } from "#/components/toast";
import { viewMyReports } from "#/features/engagement/report-sheet";
import { currentAccount, isActive } from "#/features/session/account";
import { errorMessage, reasonText } from "#/lib/errors";
import { say } from "#/lib/say";
import { askToForward } from "./forward";
import { remoteEmojiText } from "./remote-emoji-text";

const service = (from: Api) => from.service(federation.FederationService);

const { RemoteFollowRefusal } = federation;

/** Why a follow is refused that the profile says itself when it is read again. */
const STALE = ["REMOTE_ACCOUNT_MOVED", "REMOTE_SERVER_LIMITED", "REMOTE_ACCOUNT_SUSPENDED"];

const { ReportCategory } = engagement;
/** The categories offered for an account elsewhere; their names are `federation:report.categories.<key>`. */
const REPORT_CATEGORIES = [
  ["SPAM", ReportCategory.SPAM],
  ["HARASSMENT", ReportCategory.HARASSMENT],
  ["HATE", ReportCategory.HATE],
  ["SEXUAL", ReportCategory.SEXUAL],
  ["VIOLENCE", ReportCategory.VIOLENCE],
  ["ILLEGAL", ReportCategory.ILLEGAL],
  ["OTHER", ReportCategory.OTHER],
] as const;

/** The profile of an account elsewhere (`/fediverse/<address>`). */
export const openRemoteProfile = (address: string) =>
  router.push(`/fediverse/${encodeURIComponent(address)}`);

/** What a row says of an account elsewhere; a follower's record holds no more than its first four. */
type RowAccount = Pick<
  federation.RemoteAccount,
  "actorUrl" | "address" | "displayName" | "emojis"
> &
  Partial<Pick<federation.RemoteAccount, "avatar" | "bot" | "moved" | "movedTo">>;

/**
 * What an account elsewhere looks like next to ours: its avatar as this
 * server serves it (the image proxy, never loaded from the other server),
 * or its initial when it has none.
 */
const asUser = (account: RowAccount) => ({
  id: account.actorUrl,
  handle: account.address.replace(/^@/, ""),
  // biome-ignore lint/plugin: the remote account's name, shown by the identity components below.
  displayName: account.displayName || shownAccount(account.address),
  deleted: false,
  bot: account.bot ?? false,
  avatar: account.avatar,
});

/** Opens the page of an account that a move names: here for one of this server, else as an account elsewhere. */
export const openMovedTo = (account: { address: string; handle: string }) =>
  account.handle ? router.push(`/u/${account.handle}`) : openRemoteProfile(account.address);

/** That an account moved, as a link to the new one; `children`: what stands beside it. */
export function MovedToRow({
  movedTo,
  testID,
  children,
}: {
  movedTo: { address: string; handle: string };
  testID: string;
  children?: ReactNode;
}) {
  const { t } = useTranslation("federation");
  const address = movedTo.handle ? ownAccount(movedTo.address) : shownAccount(movedTo.address);
  return (
    // Drawn by hand: where the account moved to, with the way to follow it there.
    <View className="min-h-11 flex-row items-center gap-3 rounded-2xl bg-surface-2 px-3 py-1">
      <Pressable
        testID={testID}
        accessibilityRole="link"
        onPress={() => openMovedTo(movedTo)}
        className="min-h-11 min-w-0 flex-1 flex-row items-center gap-2 active:opacity-70"
      >
        <Text className="min-w-0 shrink text-sm font-bold text-brand">
          {t("account.movedTo", { address })}
        </Text>
        <Text className="text-sm font-bold text-brand">→</Text>
      </Pressable>
      {children}
    </View>
  );
}

/** That an account elsewhere moved: a link to the new one, or only that this one is no longer used. */
function MovedLine({ account: { moved, movedTo } }: { account: RowAccount }) {
  const { t } = useTranslation("federation");
  if (!moved) return null;
  if (!movedTo)
    return (
      <Text testID="remote-moved" className="text-sm font-bold text-ink-soft">
        {t("account.movedAway")}
      </Text>
    );
  return <MovedToRow movedTo={movedTo} testID="remote-moved" />;
}

/**
 * An account elsewhere in a row of a list, which opens its profile: its name beside the row's
 * buttons (`children`) and its address below both, over the whole width, since it does not fit beside
 * a button. One its own server suspended says so before the address: the row is as high as the others,
 * and nothing in it moves when a suspension begins or ends.
 */
export function RemoteAccountRow({
  account,
  suspended,
  testID,
  children,
}: {
  account: RowAccount;
  suspended: boolean;
  testID: string;
  children: ReactNode;
}) {
  const { t } = useTranslation("federation");
  return (
    <Pressable
      testID={testID}
      accessibilityRole="link"
      onPress={() => openRemoteProfile(account.address)}
      className="gap-2 px-4 py-3 active:bg-surface-2"
    >
      <View className="flex-row items-center gap-3">
        <UserFace link={false} user={asUser(account)} size="md" />
        <View className="min-w-0 flex-1">
          <View className="flex-row items-center gap-3">
            <View className="min-w-0 flex-1">
              <RemoteName account={account} />
            </View>
            {children}
          </View>
          <Text className="mt-1 text-sm text-ink-soft" numberOfLines={1}>
            {suspended ? (
              <Text testID="remote-suspended" className="font-bold">
                {t("account.suspendedThere")}
                {" · "}
              </Text>
            ) : null}
            {shownAccount(account.address)}
          </Text>
        </View>
      </View>
      <MovedLine account={account} />
    </Pressable>
  );
}

const RemoteName = ({ account }: { account: RowAccount }) => (
  <UserName
    user={asUser(account)}
    drawName={(text, size) => remoteEmojiText(text, account.emojis, size)}
    link={false}
  />
);

/** What is said once a change of the caller's to such an account went through. */
type DoneLine =
  | "account.followed"
  | "account.unfollowed"
  | "account.blockedToast"
  | "account.unblockedToast"
  | "servers.hidden"
  | "servers.shown";

/**
 * An account on another server: its name, address and profile text, the
 * caller's follow and block. `compact`: a row of a list that opens the
 * profile. Every change is sent as the account that pressed.
 */
export function RemoteAccountView({
  account,
  compact,
  followOnly,
}: {
  account: federation.RemoteAccount;
  compact?: boolean;
  /** Its follow button alone, for a page that is about someone else. */
  followOnly?: boolean;
}) {
  const { t } = useTranslation("federation");
  const query = useQueryClient();
  const [busy, setBusy] = useState(false);
  const following = account.followState !== federation.RemoteFollowState.UNSPECIFIED;

  /** Sends one change as the account that pressed; `send` says what changed. */
  const act = async (
    send: (client: ReturnType<typeof service>) => Promise<Partial<federation.RemoteAccount>>,
    line: DoneLine,
    values?: { host: string },
  ) => {
    const signedIn = currentAccount();
    if (!signedIn) return;
    setBusy(true);
    try {
      const next = await send(service(signedIn.api));
      if (!isActive(signedIn)) return;
      for (const key of [
        federationKeys.account(account.address),
        federationKeys.account(account.actorUrl),
      ])
        query.setQueryData(key, (old: federation.LookUpRemoteAccountResponse | undefined) =>
          old?.account ? { ...old, account: { ...old.account, ...next } } : old,
        );
      void query.invalidateQueries({ queryKey: federationKeys.following });
      void query.invalidateQueries({ queryKey: federationKeys.settings });
      void query.invalidateQueries({ queryKey: federationKeys.hiddenServers });
      say(FEDERATION_ANSWERS, line, values);
    } catch (error) {
      if (!isActive(signedIn)) return;
      toast.error(errorMessage(error, { namespace: "federation" }));
      // It moved, was suspended there, or its server was limited, after it was looked up: the profile says so.
      const reason = errorReason(error) ?? "";
      if (STALE.includes(reason))
        for (const key of [account.address, account.actorUrl]) {
          const queryKey = federationKeys.account(key);
          // What a suspended account showed is not kept on screen, whatever the new answer is.
          if (reason === "REMOTE_ACCOUNT_SUSPENDED") void query.resetQueries({ queryKey });
          else void query.invalidateQueries({ queryKey });
        }
    } finally {
      if (isActive(signedIn)) setBusy(false);
    }
  };
  const actorUrl = account.actorUrl;
  const none = federation.RemoteFollowState.UNSPECIFIED;
  const follow = () =>
    act(async (client) => {
      const answer = await client.followRemoteAccount({ actorUrl });
      return { followState: answer.account?.followState };
    }, "account.followed");
  const unfollow = () =>
    act(async (client) => {
      await client.unfollowRemoteAccount({ actorUrl });
      return { followState: none };
    }, "account.unfollowed");
  const unblock = () =>
    act(async (client) => {
      await client.unblockRemoteAccount({ actorUrl });
      return { blocked: false };
    }, "account.unblockedToast");
  const host = hostOfAddress(account.address);
  const hideServer = () =>
    void confirm({
      title: t("servers.hideTitle", { host: shownName(host) }),
      description: t("servers.hideBody"),
      confirmLabel: t("servers.hide"),
      onConfirm: () =>
        void act(
          async (client) => {
            await client.hideRemoteServer({ host });
            return { serverHidden: true };
          },
          "servers.hidden",
          { host: shownName(host) },
        ),
    });
  const showServer = () =>
    act(
      async (client) => {
        await client.unhideRemoteServer({ host });
        return { serverHidden: false };
      },
      "servers.shown",
      { host: shownName(host) },
    );
  const [reporting, setReporting] = useState(false);
  /** Reports the account to the moderation team, as the account that pressed. */
  const report = async (category: engagement.ReportCategory) => {
    const signedIn = currentAccount();
    if (!signedIn) return;
    const forwardToRemote = await askToForward(t);
    try {
      await signedIn.api.service(engagement.ReportService).createReport({
        subject: { type: common.SubjectType.REMOTE_ACCOUNT, id: account.id },
        category,
        text: "",
        forwardToRemote,
      });
      if (isActive(signedIn)) say(ENGAGEMENT_ANSWERS, "report.sent", {}, { step: viewMyReports });
    } catch (error) {
      if (isActive(signedIn)) toast.error(errorMessage(error, { namespace: "federation" }));
    }
  };
  const block = () =>
    void confirm({
      title: t("account.blockTitle", { address: shownAccount(account.address) }),
      description: t("account.blockBody"),
      confirmLabel: t("account.block"),
      danger: true,
      onConfirm: () =>
        void act(async (client) => {
          await client.blockRemoteAccount({ actorUrl });
          return { blocked: true, followState: none };
        }, "account.blockedToast"),
    });

  const movedTo = account.movedTo;
  const refusal = account.followRefusal;
  const suspended = refusal === RemoteFollowRefusal.ACCOUNT_SUSPENDED;
  /** That its own server hides it or no longer has it: said on its profile, followed or not. */
  const closedThere = suspended
    ? reasonText("REMOTE_ACCOUNT_SUSPENDED")
    : refusal === RemoteFollowRefusal.ACCOUNT_GONE
      ? t("account.gone")
      : undefined;
  /** Why nobody newly follows it. */
  const refused = following
    ? undefined
    : refusal === RemoteFollowRefusal.SERVER_LIMITED
      ? reasonText("REMOTE_SERVER_LIMITED")
      : closedThere;
  const followButton = account.blocked ? (
    <Button
      testID="remote-unblock"
      variant="secondary"
      size="sm"
      disabled={busy}
      onPress={() => void unblock()}
    >
      {t("account.unblock")}
    </Button>
  ) : account.moved && !following ? (
    // Nobody follows an account that moved: the way to the new one stands in the button's place.
    movedTo && (
      <Button testID="remote-see-new" size="sm" onPress={() => openMovedTo(movedTo)}>
        {t("account.seeNew")}
      </Button>
    )
  ) : (
    <RelationButton
      testID={following ? "remote-unfollow" : "remote-follow"}
      kind="follow"
      state={
        account.followState === federation.RemoteFollowState.PENDING
          ? "requested"
          : following
            ? "active"
            : "none"
      }
      size="sm"
      disabled={busy}
      refused={refused}
      accessibilityLabel={following ? t("account.unfollow") : undefined}
      onPress={following ? () => void unfollow() : () => void follow()}
    />
  );
  if (followOnly) return followButton;
  const address = shownAccount(account.address);
  if (compact)
    return (
      <RemoteAccountRow testID="remote-account" account={account} suspended={suspended}>
        {followButton}
      </RemoteAccountRow>
    );

  return (
    <View testID="remote-account" className="gap-3 p-4">
      {account.header?.url ? (
        // Served by this server (the image proxy), like the avatar.
        <Image
          source={account.header.url}
          contentFit="cover"
          accessibilityIgnoresInvertColors
          style={{ height: 112, borderRadius: 16 }}
        />
      ) : null}
      <View className="flex-row items-center gap-3">
        <UserFace link={false} user={asUser(account)} size="lg" />
        <View className="min-w-0 flex-1">
          <RemoteName account={account} />
          <Text className="text-sm text-ink-soft" numberOfLines={1}>
            🌐 {address}
          </Text>
        </View>
      </View>
      {account.summary ? (
        <Text className="text-sm text-ink">
          {remoteEmojiText(account.summary, account.emojis, 14)}
        </Text>
      ) : null}
      {account.fields.length > 0 ? (
        <View className="rounded-2xl bg-surface-2 px-3">
          <Facts testID="remote-fields">
            {account.fields.map((field, index) => (
              <Fact key={index} label={remoteEmojiText(field.name, account.emojis, 14)}>
                <Text className="min-w-0 flex-1 text-right text-sm font-bold text-ink">
                  {remoteEmojiText(field.value, account.emojis, 14)}
                </Text>
              </Fact>
            ))}
          </Facts>
        </View>
      ) : null}
      <MovedLine account={account} />
      {closedThere ? (
        <Text testID="remote-closed" className="text-sm font-bold text-ink-soft">
          {closedThere}
        </Text>
      ) : null}
      <View className="flex-row flex-wrap items-center gap-2">
        {followButton}
        {account.blocked ? (
          <Text className="text-sm font-bold text-danger">{t("account.blocked")}</Text>
        ) : (
          <Button testID="remote-block" variant="ghost" size="sm" disabled={busy} onPress={block}>
            {t("account.block")}
          </Button>
        )}
      </View>
      {account.id ? (
        <Pressable
          testID="remote-report"
          accessibilityRole="button"
          onPress={() => setReporting(true)}
          className="self-start"
        >
          <Text className="text-sm font-bold text-ink-faint">⚑ {t("account.report")}</Text>
        </Pressable>
      ) : null}
      <ActionSheet
        visible={reporting}
        title={t("report.title")}
        onClose={() => setReporting(false)}
        actions={REPORT_CATEGORIES.map(([key, category]) => ({
          key,
          label: t(`report.categories.${key}`),
          onPress: () => void report(category),
        }))}
      />
      {account.profileUrl ? (
        <Pressable
          accessibilityRole="link"
          onPress={() => void Linking.openURL(account.profileUrl)}
        >
          <Text className="text-sm font-bold text-brand">{t("account.openOnServer")} ↗</Text>
        </Pressable>
      ) : null}
      {!account.blocked && !account.moved && !refused && !closedThere && (
        <Text className="text-xs text-ink-soft">{t("account.postsHint")}</Text>
      )}
      <View className="flex-row flex-wrap items-center gap-2 border-t border-line pt-3">
        {account.serverHidden ? (
          <Text className="text-sm font-bold text-ink-soft">🙈 {t("servers.hiddenBadge")}</Text>
        ) : null}
        <Button
          testID="remote-hide-server"
          variant="ghost"
          size="sm"
          disabled={busy}
          onPress={() => (account.serverHidden ? void showServer() : hideServer())}
        >
          {account.serverHidden ? t("servers.unhide") : t("servers.hide")}
        </Button>
      </View>
    </View>
  );
}
