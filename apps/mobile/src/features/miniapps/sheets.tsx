import type { common } from "@tokuly/api";
import { shownAddress } from "@tokuly/core/hosts";
import { cardOffer, postedCard, reachesApi } from "@tokuly/core/miniapps";
import type { Card } from "@tokuly/miniapp/protocol";
import { Check, MapPin, X } from "lucide-react-native";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { IconButton } from "#/components/icon-button";
import { useNewest } from "#/components/identity";
import { Notice } from "#/components/notice";
import { NotRead, notRead } from "#/components/page";
import { PeoplePicker } from "#/components/people-picker";
import { ScrollView } from "#/components/scroll-view";
import { Sheet } from "#/components/sheet";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { useTheme } from "#/lib/theme";
import { type dev, localized } from "./api";
import { useArmed } from "./armed";
import { CardFace } from "./card-face";
import { AppIcon, Sensitive } from "./parts";
import type { Target } from "./target";

/**
 * A sheet rising from the bottom over the mini app. Its X, a tap outside it or the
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
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  const close = () => {
    if (!busy) onClose();
  };
  return (
    <Sheet visible={visible} onClose={close} dismissible={!busy} testID={testID}>
      <View className="max-h-[680px] flex-shrink gap-3 px-3 pt-1">
        <View className="flex-row items-start gap-2">
          <View className="min-w-0 flex-1 gap-2 pt-1.5">
            <Heading level={1}>{title}</Heading>
            <Text className="text-sm leading-5 text-ink-soft">{lead}</Text>
          </View>
          <IconButton
            testID="mini-app-sheet-close"
            icon={<X size={20} color={colors.ink} />}
            label={t("actions.close")}
            disabled={busy}
            onPress={close}
          />
        </View>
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
  const draw = useEmojiText();
  const { t } = useTranslation("miniapps");
  const handle = newest({ user: app.developer }).user?.handle ?? "";
  return (
    <View className="flex-row items-center gap-3">
      <AppIcon icon={app.icon} name={app.name} size={48} />
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="font-black text-ink">
          {draw(app.name, 18)}
        </Text>
        <Text numberOfLines={1} className="text-sm text-ink-soft">
          {app.origin
            ? `${t("byline", { handle })} · ${shownAddress(app.origin)}`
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
  const { t } = useTranslation("miniapps");
  const { colors } = useTheme();
  return (
    <MiniAppSheet
      visible={visible}
      testID="mini-app-consent"
      title={t("consent.title", { name: miniApp.name })}
      lead={t("consent.lead")}
      onClose={onDeny}
      busy={busy}
      footer={
        <ConsentButtons yes={t("consent.allow")} busy={busy} onAllow={onAllow} onDeny={onDeny} />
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
          // Drawn by hand: a permission in the list of what is asked for.
          <View
            key={scope.scope}
            className={`flex-row gap-2.5 rounded-2xl px-3.5 py-3 ${
              scope.sensitive ? "border-2 border-ink bg-sun/25" : "bg-surface-2"
            }`}
          >
            <Check size={16} strokeWidth={3} color={colors["word-brand"]} />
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
      <Text className="text-xs leading-4 text-ink-faint">{t("consent.revokeHint")}</Text>
    </MiniAppSheet>
  );
}

/**
 * Where the person is, for the mini app that asks, this once. "Give it" is armed like "Allow", and the
 * sheet stays until the phone has answered (`busy`).
 */
export function PositionSheet({
  visible,
  miniApp,
  busy,
  onGive,
  onDeny,
}: {
  visible: boolean;
  miniApp: dev.MiniApp;
  /** The phone is looking for where it is. */
  busy: boolean;
  onGive(): void;
  onDeny(): void;
}) {
  const { t } = useTranslation("miniapps");
  return (
    <MiniAppSheet
      visible={visible}
      testID="mini-app-position"
      title={t("position.title", { name: miniApp.name })}
      lead={t("position.lead")}
      onClose={onDeny}
      busy={busy}
      footer={
        <ConsentButtons yes={t("position.give")} busy={busy} onAllow={onGive} onDeny={onDeny} />
      }
    >
      <Asker app={miniApp} />
      <Notice tone="warn" icon={MapPin}>
        {t("position.what")}
      </Notice>
      <Text className="text-xs leading-4 text-ink-faint">{t("position.again")}</Text>
    </MiniAppSheet>
  );
}

function ConsentButtons({
  yes,
  busy,
  onAllow,
  onDeny,
}: {
  yes: string;
  busy: boolean;
  onAllow(): void;
  onDeny(): void;
}) {
  const { t } = useTranslation("miniapps");
  return (
    <View className="gap-2">
      <ArmedButton testID="mini-app-allow" busy={busy} onPress={onAllow}>
        {yes}
      </ArmedButton>
      <Button testID="mini-app-deny" variant="secondary" block disabled={busy} onPress={onDeny}>
        {t("consent.deny")}
      </Button>
    </View>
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
  const { t } = useTranslation("miniapps");
  const [picked, setPicked] = useState<common.UserSummary[]>([]);
  useEffect(() => {
    if (visible) setPicked([]);
  }, [visible]);
  return (
    <MiniAppSheet
      visible={visible}
      testID="mini-app-friends"
      title={t("friends.title")}
      lead={t("friends.lead", { name: miniAppName, max })}
      onClose={onCancel}
      footer={
        <ArmedButton
          testID="mini-app-give"
          disabled={picked.length === 0}
          onPress={() => void onPick(picked)}
        >
          {t("friends.give", { count: picked.length })}
        </ArmedButton>
      }
    >
      <PeoplePicker
        testID="mini-app-friend"
        picked={picked}
        onChange={setPicked}
        limit={max}
        empty="groupPeople"
        className="h-72"
      />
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
  /** Where the card goes. */
  to: Target | undefined;
  /** The card is on its way. */
  busy: boolean;
  onShare(): void;
  onCancel(): void;
}) {
  const { t } = useTranslation("miniapps");
  // In a chat a card stands in the person's own bubble, in a thread by itself.
  const inChat = to?.kind !== "thread";
  return (
    <MiniAppSheet
      visible={visible}
      testID="mini-app-share"
      title={t(inChat ? "share.title" : "share.replyTitle")}
      lead={t("share.lead", { name: miniApp.name, to: to?.name || "…" })}
      onClose={onCancel}
      busy={busy}
      footer={
        <ArmedButton
          key={to?.name ? "named" : "unnamed"}
          testID="mini-app-send"
          disabled={!to?.name}
          busy={busy}
          onPress={onShare}
        >
          {t("share.send")}
        </ArmedButton>
      }
    >
      {card && (
        // As tall as the card, and no taller than leaves the button on the screen.
        <ScrollView className="shrink grow-0" testID="mini-app-share-preview">
          <View
            className={`max-w-full self-start ${inChat ? "rounded-3xl bg-brand px-3.5 py-2" : ""}`}
          >
            <SharedCard card={postedCard(card, miniApp.appId)} miniApp={miniApp} mine={inChat} />
          </View>
        </ScrollView>
      )}
      {to?.anonymous && (
        <Text className="text-xs font-bold text-ink-soft">{`🎭 ${t("share.anonymous")}`}</Text>
      )}
      {to && notRead(to.query) && <NotRead query={to.query} loading={null} compact />}
    </MiniAppSheet>
  );
}

/** The card as the conversation or the thread will show it to whoever may open the mini app; a screen reader says it as one. */
function SharedCard({
  card,
  miniApp,
  mine,
}: {
  card: common.MiniAppCard;
  miniApp: dev.MiniApp;
  mine: boolean;
}) {
  const said = [card.title, card.text, miniApp.name, ...card.buttons.map(({ label }) => label)];
  return (
    <View accessible accessibilityLabel={said.filter(Boolean).join("\n")}>
      <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <CardFace
          card={card}
          offer={cardOffer(card, { data: { miniApp }, isPending: false })}
          miniApp={miniApp}
          mine={mine}
        />
      </View>
    </View>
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
