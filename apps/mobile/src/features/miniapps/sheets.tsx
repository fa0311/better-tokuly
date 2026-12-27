import type { common } from "@tokuly/api";
import { shownAddress } from "@tokuly/core/hosts";
import { reachesApi } from "@tokuly/core/miniapps";
import type { Card } from "@tokuly/miniapp/protocol";
import { Check } from "lucide-react-native";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserRow, useNewest } from "#/components/identity";
import { NotRead, notRead } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { TextField } from "#/components/text-field";
import { useFriends } from "#/features/friends/data";
import { useTheme } from "#/lib/theme";
import { type dev, localized } from "./api";
import { useArmed } from "./armed";
import { AppIcon, Sensitive } from "./parts";

/**
 * A sheet rising from the bottom over the mini app. A tap outside it or the
 * back button is the sheet's "no" (`onClose`), except while what the person
 * said yes to is on its way (`busy`).
 */
export function MiniAppSheet({
  visible,
  testID,
  title,
  lead,
  onClose,
  busy = false,
  footer,
  children,
}: {
  visible: boolean;
  testID: string;
  title: string;
  lead: string;
  onClose(): void;
  busy?: boolean;
  footer: ReactNode;
  children: ReactNode;
}) {
  const close = () => {
    if (!busy) onClose();
  };
  return (
    <Sheet visible={visible} onClose={close} dismissible={!busy} testID={testID}>
      <View className="max-h-[680px] flex-shrink gap-3 px-3 pt-1">
        <Text className="text-xl font-black text-ink">{title}</Text>
        <Text className="-mt-1 text-sm leading-5 text-ink-soft">{lead}</Text>
        {children}
        {/* Mounted with the sheet: the buttons' arming counts from when they appear. */}
        {visible && footer}
      </View>
    </Sheet>
  );
}

/** An application that asks for something: a mini app, or one that sent the person to a screen of Tokuly's. */
export interface Asking {
  icon?: common.Image;
  name: string;
  developer?: common.UserSummary;
  /** A mini app's origin. */
  origin?: string;
}

/** Who is asking: the application's icon and name, its developer and, of a mini app, its origin. */
export function Asker({ app }: { app: Asking }) {
  const newest = useNewest();
  const { t } = useTranslation("mobile");
  const handle = newest({ user: app.developer }).user?.handle ?? "";
  return (
    <View className="flex-row items-center gap-3">
      <AppIcon icon={app.icon} name={app.name} size={48} />
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="font-black text-ink">
          {app.name}
        </Text>
        <Text numberOfLines={1} className="text-sm text-ink-soft">
          {app.origin
            ? `${t("miniApps.byline", { handle })} · ${shownAddress(app.origin)}`
            : t("appPayment.page.maker", { ns: "wallet", handle })}
        </Text>
      </View>
    </View>
  );
}

/**
 * Who is asking and what for: the scopes this call needs and the person has
 * not allowed yet, in the catalogue's words, those over location, private
 * messages, money and the account itself set apart. "Allow" is armed
 * (`useArmed`); closing the sheet is "not now", until "Allow" was pressed.
 */
export function ConsentSheet({
  visible,
  miniApp,
  scopes,
  busy,
  onAllow,
  onDeny,
}: {
  visible: boolean;
  miniApp: dev.MiniApp;
  scopes: dev.ScopeInfo[];
  /** The grant is on its way. */
  busy: boolean;
  onAllow(): void;
  onDeny(): void;
}) {
  const { t } = useTranslation("mobile");
  const { colors } = useTheme();
  return (
    <MiniAppSheet
      visible={visible}
      testID="mini-app-consent"
      title={t("miniApps.consent.title", { name: miniApp.name })}
      lead={t("miniApps.consent.lead")}
      onClose={onDeny}
      busy={busy}
      footer={
        <View className="gap-2">
          <ArmedButton testID="mini-app-allow" busy={busy} onPress={onAllow}>
            {t("miniApps.consent.allow")}
          </ArmedButton>
          <Button testID="mini-app-deny" variant="secondary" block disabled={busy} onPress={onDeny}>
            {t("miniApps.consent.deny")}
          </Button>
        </View>
      }
    >
      <Asker app={miniApp} />
      {/* As tall as what it lists, and no taller than leaves the buttons on the screen. */}
      <ScrollView
        className="shrink grow-0"
        contentContainerClassName="gap-2"
        testID="mini-app-scopes"
      >
        {scopes.map((scope) => (
          <View
            key={scope.scope}
            className={`flex-row gap-2.5 rounded-2xl px-3.5 py-3 ${
              scope.sensitive ? "border-2 border-ink bg-sun/25" : "bg-surface-2"
            }`}
          >
            <Check size={16} strokeWidth={3} color={colors.brand} />
            <Text className="flex-1 text-sm font-bold leading-5 text-ink">
              {localized(scope.description)}
            </Text>
            {scope.sensitive && <Sensitive />}
          </View>
        ))}
      </ScrollView>
      {scopes.some(reachesApi) && (
        <Text className="text-sm leading-5 text-ink-soft">
          {t("appKnowsIds", { ns: "common" })}
        </Text>
      )}
      <Text className="text-xs leading-4 text-ink-faint">{t("miniApps.consent.revokeHint")}</Text>
    </MiniAppSheet>
  );
}

/** The person picks up to `max` friends; only those are handed to the mini app. */
export function FriendsSheet({
  visible,
  miniAppName,
  max,
  onPick,
  onCancel,
}: {
  visible: boolean;
  miniAppName: string;
  max: number;
  onPick(friends: common.UserSummary[]): Promise<void>;
  onCancel(): void;
}) {
  const { t } = useTranslation("mobile");
  const { colors } = useTheme();
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<common.UserSummary[]>([]);
  useEffect(() => {
    if (visible) {
      setPicked([]);
      setQuery("");
    }
  }, [visible]);
  const friends = useFriends(query.trim());
  const people = (friends.data?.friends ?? []).flatMap((friend) =>
    friend.user ? [friend.user] : [],
  );
  const full = picked.length >= max;
  const toggle = (user: common.UserSummary) =>
    setPicked(
      picked.some((other) => other.id === user.id)
        ? picked.filter((other) => other.id !== user.id)
        : full
          ? picked
          : [...picked, user],
    );
  return (
    <MiniAppSheet
      visible={visible}
      testID="mini-app-friends"
      title={t("miniApps.friends.title")}
      lead={t("miniApps.friends.lead", { name: miniAppName, max })}
      onClose={onCancel}
      footer={
        <ArmedButton
          testID="mini-app-give"
          disabled={picked.length === 0}
          onPress={() => void onPick(picked)}
        >
          {t("miniApps.friends.give", { count: picked.length })}
        </ArmedButton>
      }
    >
      <TextField
        passing
        testID="mini-app-friend-search"
        label={t("miniApps.friends.search")}
        value={query}
        onChangeText={setQuery}
        autoCapitalize="none"
      />
      <ScrollView className="max-h-72" keyboardShouldPersistTaps="handled">
        {notRead(friends) ? (
          <NotRead query={friends} compact />
        ) : people.length === 0 ? (
          <Text className="py-6 text-center text-sm text-ink-soft">
            {query ? t("miniApps.friends.noMatch") : t("miniApps.friends.none")}
          </Text>
        ) : (
          people.map((user) => {
            const selected = picked.some((other) => other.id === user.id);
            return (
              <UserRow
                key={user.id}
                testID={`mini-app-friend-${user.handle}`}
                user={user}
                size="sm"
                choice="checkbox"
                selected={selected}
                disabled={!selected && full}
                onPress={() => toggle(user)}
              >
                {selected && <Check size={20} color={colors.brand} />}
              </UserRow>
            );
          })
        )}
      </ScrollView>
    </MiniAppSheet>
  );
}

/**
 * What the mini app wants to post, as it will look, and the conversation it
 * goes to. "Send" waits until that name is there, and is armed from then;
 * once pressed, the sheet stays until the card is sent or failed.
 */
export function ShareSheet({
  visible,
  miniApp,
  card,
  to,
  busy,
  onShare,
  onCancel,
}: {
  visible: boolean;
  miniApp: dev.MiniApp;
  card: Card | undefined;
  /** The conversation's name; empty until it is known. */
  to: string;
  /** The card is on its way. */
  busy: boolean;
  onShare(): void;
  onCancel(): void;
}) {
  const { t } = useTranslation("mobile");
  return (
    <MiniAppSheet
      visible={visible}
      testID="mini-app-share"
      title={t("miniApps.share.title")}
      lead={t("miniApps.share.lead", { name: miniApp.name, to: to || "…" })}
      onClose={onCancel}
      busy={busy}
      footer={
        <ArmedButton
          key={to ? "named" : "unnamed"}
          testID="mini-app-send"
          disabled={!to}
          busy={busy}
          onPress={onShare}
        >
          {t("miniApps.share.send")}
        </ArmedButton>
      }
    >
      {card && (
        <View className="gap-1 rounded-3xl bg-brand px-3.5 py-2.5" testID="mini-app-share-preview">
          <Text className="font-black text-on-brand">{card.title}</Text>
          {card.text ? <Text className="text-sm text-on-brand">{card.text}</Text> : null}
          <View className="mt-1 flex-row items-center gap-2 rounded-2xl border-2 border-on-brand/30 bg-on-brand/10 p-2">
            <AppIcon icon={miniApp.icon} name={miniApp.name} size={28} />
            <Text numberOfLines={1} className="flex-1 text-sm font-black text-on-brand">
              {miniApp.name}
            </Text>
          </View>
        </View>
      )}
    </MiniAppSheet>
  );
}

/** A button that hands something over: armed, and busy while what it handed over is on its way. */
export function ArmedButton({
  testID,
  disabled = false,
  busy = false,
  onPress,
  children,
}: {
  testID: string;
  disabled?: boolean;
  busy?: boolean;
  onPress(): void;
  children: string;
}) {
  const armed = useArmed();
  return (
    <Button
      testID={testID}
      size="lg"
      block
      disabled={disabled || !armed}
      loading={busy}
      onPress={onPress}
    >
      {children}
    </Button>
  );
}
