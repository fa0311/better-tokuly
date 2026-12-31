import type { UseQueryResult } from "@tanstack/react-query";
import { type common, errorReason } from "@tokuly/api";
import { Link } from "expo-router";
import type { LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { UserFace, useNameOf } from "#/components/identity";
import { EmptyState, NotRead, notRead, Page } from "#/components/page";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { openTab } from "#/features/navigation/tabs-under";
import { SIGNED_IN_HOME, usePendingLink } from "#/features/session/routing";
import { useSessionStore } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
import { sticker, useTheme } from "#/lib/theme";

/** What somebody can do with an invitation, as they stand towards the room. */
export type InviteStanding =
  /** They are in: the button goes there. */
  | { is: "in"; open(): void; label: string }
  /** They may come in at once, or (`asks`) with a word of whoever lets people in. */
  | {
      is: "welcome";
      join(): void;
      joining: boolean;
      asks?: boolean;
      /** What to know before pressing. */
      says?: string;
      /** Filled in before pressing. */
      fields?: ReactNode;
    }
  | { is: "asked"; cancel(): void; cancelling: boolean }
  /** The room is not for them; `says` in its own words. */
  | { is: "out"; says: string };

/** The room an invite link leads to, as its landing page shows it. */
export interface Invitation {
  /** Across the top, from edge to edge (what is playing). */
  cover?: ReactNode;
  picture?: ReactNode;
  name: string;
  /** Who invites: the maker of the link, or `says` where it is said another way (a party's host). */
  inviter?: { user?: common.UserSummary; face?: ReactNode; says?: string };
  /** What kind of room, how many are in it: `InviteFact`s, or chips. */
  facts?: ReactNode;
  about?: ReactNode;
  standing: InviteStanding;
}

/** One of the `facts`, in words. */
export function InviteFact({ icon: Icon, children }: { icon?: LucideIcon; children: string }) {
  const { colors } = useTheme();
  return (
    <View className="flex-row items-center gap-1">
      {Icon && <Icon size={14} color={colors["ink-soft"]} />}
      <Text className="text-center text-sm font-bold text-ink-soft">{children}</Text>
    </View>
  );
}

/**
 * Away from an invitation that leads nowhere. Signed out it is a link that waits for the sign-in:
 * it waits no longer, and its page (`app/(auth)/invitation`) gives way to the first one.
 */
export function leaveInvitation() {
  if (useSessionStore.getState().state.status === "signedIn") openTab(SIGNED_IN_HOME);
  else usePendingLink.getState().clear();
}

/**
 * What an invite link opens, whatever the room and as on the web: what it is, who invites, and one
 * button. Signed in it joins; signed out it leads through signing up (or in) and back here
 * (`#/features/session/routing`, where the link waits).
 */
export function InviteLanding<Preview>({
  query,
  namespace,
  refusals = ["INVITE_INVALID"],
  invitation,
}: {
  query: UseQueryResult<Preview>;
  namespace: string;
  /** The reasons that are an answer about the invite: said in place of the room. */
  refusals?: readonly string[];
  invitation: Invitation | undefined;
}) {
  const { t } = useTranslation("invites");
  const refusal = errorReason(query.error);
  const home = (
    <Button testID="invitation-home" variant="secondary" onPress={leaveInvitation}>
      {t("landing.home")}
    </Button>
  );
  if (refusal && refusals.includes(refusal))
    return (
      <Page testID="invitation-invalid">
        <EmptyState
          emoji="💔"
          title={
            refusal === "INVITE_INVALID"
              ? t("landing.invalid")
              : errorMessage(query.error, { namespace })
          }
          body={t("landing.invalidBody")}
          action={home}
        />
      </Page>
    );
  if (notRead(query) || !invitation)
    return (
      <Page>
        <NotRead query={query} namespace={namespace} gone={home} />
      </Page>
    );
  return (
    <Page testID="invitation-screen">
      <InviteCard invitation={invitation} />
    </Page>
  );
}

function InviteCard({
  invitation: { cover, picture, name, inviter, facts, about, standing },
}: {
  invitation: Invitation;
}) {
  const { t } = useTranslation("invites");
  const { colors } = useTheme();
  const nameOf = useNameOf();
  const emoji = useEmojiText();
  return (
    <View
      testID="invitation"
      className="w-full max-w-md self-center rounded-card bg-surface"
      style={sticker(colors)}
    >
      {cover && <View className="overflow-hidden rounded-t-card">{cover}</View>}
      <View className="items-center gap-3 px-5 pt-6 pb-7">
        {picture && <View className={cover ? "-mt-16" : undefined}>{picture}</View>}
        {inviter && (
          <View testID="invitation-from" className="max-w-full flex-row items-center gap-2">
            {inviter.face ?? <UserFace user={inviter.user} size="xs" />}
            <Text numberOfLines={1} className="shrink text-sm font-bold text-ink-soft">
              {inviter.says ?? t("landing.from", { name: nameOf({ user: inviter.user }) })}
            </Text>
          </View>
        )}
        <Heading level={1} centered testID="invitation-name">
          {emoji(name, 26)}
        </Heading>
        {facts && (
          <View
            testID="invitation-facts"
            className="max-w-full flex-row flex-wrap items-center justify-center gap-x-2 gap-y-1.5"
          >
            {facts}
          </View>
        )}
        {about && <View className="w-full">{about}</View>}
        <View className="mt-3 w-full">
          <WayIn standing={standing} />
        </View>
      </View>
    </View>
  );
}

/** What somebody signed out can do with an invitation: an account first, and then back to it. */
export function WaysToAccount({
  signUp,
  signIn,
  friendInvite,
}: {
  signUp: string;
  signIn: string;
  /** The code of a friend's invite: the account counts as an intro of whoever invited. */
  friendInvite?: string;
}) {
  return (
    <>
      <Link href={{ pathname: "/sign-up", params: { invite: friendInvite } }} asChild>
        <Button testID="invitation-sign-up" size="lg" block>
          {signUp}
        </Button>
      </Link>
      <Link href="/sign-in" asChild>
        <Button testID="invitation-sign-in" variant="secondary" block>
          {signIn}
        </Button>
      </Link>
    </>
  );
}

/** The button, and what goes with it: also by itself, where the page says the rest of the room its own way. */
export function WayIn({ standing }: { standing: InviteStanding }) {
  return (
    <View className="w-full gap-3">
      <Buttons standing={standing} />
    </View>
  );
}

function Buttons({ standing }: { standing: InviteStanding }) {
  const { t } = useTranslation("invites");
  const signedIn = useSessionStore((s) => s.state.status) === "signedIn";
  if (!signedIn) return <WaysToAccount signUp={t("landing.signUp")} signIn={t("landing.signIn")} />;
  switch (standing.is) {
    case "in":
      return (
        <Button testID="invitation-open" size="lg" block variant="lime" onPress={standing.open}>
          {standing.label}
        </Button>
      );
    case "asked":
      return (
        <>
          <Text testID="invitation-asked" className="text-center text-sm font-bold text-ink">
            {t("landing.asked")}
          </Text>
          <Button
            testID="invitation-cancel"
            block
            variant="ghost"
            loading={standing.cancelling}
            onPress={standing.cancel}
          >
            {t("landing.cancel")}
          </Button>
        </>
      );
    case "out":
      return (
        <Text testID="invitation-out" className="text-center text-sm font-bold text-ink">
          {standing.says}
        </Text>
      );
    case "welcome":
      return (
        <>
          {standing.says && (
            <Text className="text-center text-sm text-ink-soft">{standing.says}</Text>
          )}
          {standing.fields}
          <Button
            testID="invitation-join"
            size="lg"
            block
            loading={standing.joining}
            onPress={standing.join}
          >
            {standing.asks ? t("landing.ask") : t("landing.join")}
          </Button>
        </>
      );
  }
}
