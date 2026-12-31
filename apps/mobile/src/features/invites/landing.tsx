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
  | { is: "in"; open(): void; label: string; says?: string }
  /** They may come in at once, or (`asks`) with a word of whoever lets people in. */
  | {
      is: "welcome";
      join(): void;
      joining: boolean;
      asks?: boolean;
      /** The button's word, where it is not joining. */
      label?: string;
      /** What to know before pressing. */
      says?: string;
      /** Filled in before pressing. */
      fields?: ReactNode;
    }
  | { is: "asked"; cancel(): void; cancelling: boolean; says?: string }
  /** The room is not for them; `says` in its own words. */
  | { is: "out"; says: string };

/** What an invite link leads to, a room or a person, as its landing page shows it. */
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

/** What somebody signed out is told, where it is not joining a room. */
interface Outside {
  /** The code of a friend's own invite: the account counts as an intro of whoever invited. */
  friendInvite?: string;
  words?: { signUp: string; signIn: string };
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
 * What an invite link opens, whatever the room, and a friend's own, as on the web: what it is, who
 * invites, and one button. Signed in it joins; signed out it leads through signing up (or in) and back here
 * (`#/features/session/routing`, where the link waits).
 */
export function InviteLanding<Preview>({
  query,
  namespace,
  refusals = ["INVITE_INVALID"],
  invalid,
  invitation,
  outside,
}: {
  query: UseQueryResult<Preview>;
  namespace: string;
  /** The reasons that are an answer about the invite: said in place of the room. */
  refusals?: readonly string[];
  /** Said of a link that does not work, where there is more to say than of a room's. */
  invalid?: { title: string; body: string };
  invitation: Invitation | undefined;
  outside?: Outside;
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
            invalid?.title ??
            (refusal === "INVITE_INVALID"
              ? t("landing.invalid")
              : errorMessage(query.error, { namespace }))
          }
          body={invalid?.body ?? t("landing.invalidBody")}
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
      <InviteCard invitation={invitation} outside={outside} />
    </Page>
  );
}

function InviteCard({
  invitation: { cover, picture, name, inviter, facts, about, standing },
  outside,
}: {
  invitation: Invitation;
  outside?: Outside;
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
          <WayIn standing={standing} outside={outside} />
        </View>
      </View>
    </View>
  );
}

/** How they stand towards it, above the button. */
function Said({ testID, children }: { testID: string; children: string }) {
  return (
    <View className="rounded-2xl bg-surface-2 px-4 py-3">
      <Text testID={testID} className="text-center text-sm font-bold text-ink">
        {children}
      </Text>
    </View>
  );
}

/** The button, and what goes with it: also by itself, where the page says the rest of the room its own way. */
export function WayIn(way: { standing: InviteStanding; outside?: Outside }) {
  return (
    <View className="w-full gap-3">
      <Buttons {...way} />
    </View>
  );
}

function Buttons({ standing, outside }: { standing: InviteStanding; outside?: Outside }) {
  const { t } = useTranslation("invites");
  const signedIn = useSessionStore((s) => s.state.status) === "signedIn";
  if (!signedIn)
    return (
      <>
        <Link href={{ pathname: "/sign-up", params: { invite: outside?.friendInvite } }} asChild>
          <Button testID="invitation-sign-up" size="lg" block>
            {outside?.words?.signUp ?? t("landing.signUp")}
          </Button>
        </Link>
        <Link href="/sign-in" asChild>
          <Button testID="invitation-sign-in" variant="secondary" block>
            {outside?.words?.signIn ?? t("landing.signIn")}
          </Button>
        </Link>
      </>
    );
  switch (standing.is) {
    case "in":
      return (
        <>
          {standing.says && <Said testID="invitation-in">{standing.says}</Said>}
          <Button testID="invitation-open" size="lg" block variant="lime" onPress={standing.open}>
            {standing.label}
          </Button>
        </>
      );
    case "asked":
      return (
        <>
          <Said testID="invitation-asked">{standing.says ?? t("landing.asked")}</Said>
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
            {standing.label ?? t(standing.asks ? "landing.ask" : "landing.join")}
          </Button>
        </>
      );
  }
}
