import { useQuery } from "@tanstack/react-query";
import { identity, social } from "@tokuly/api";
import { findPeople, friendQueries, peopleQuery } from "@tokuly/core/friends";
import { router, useLocalSearchParams } from "expo-router";
import { ScanLine } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useDebounce } from "use-debounce";
import { Button } from "#/components/button";
import { UserRow } from "#/components/identity";
import { EmptyState, LoadFailed, Page, Section, Spinner } from "#/components/page";
import { SearchField } from "#/components/search-field";
import { TextField } from "#/components/text-field";
import { profileClient } from "#/lib/api";
import { useTheme } from "#/lib/theme";
import { ContactsCard } from "./contacts-card";
import { friendClient } from "./data";
import { FollowSuggestions } from "./follow-suggestions";
import { InviteCard } from "./invite-card";
import { NearbyCard } from "./nearby-card";
import { FriendButton } from "./relation";

/** The invite code inside a link (`https://…/invite/<code>`, `tokuly://invite/<code>`) or the code itself. */
export function inviteCodeOf(input: string): string {
  const trimmed = input.trim();
  const match = trimmed.match(/invite\/([^/?#\s]+)/);
  return match?.[1] ?? trimmed;
}

/**
 * Add a friend: everyone by name or handle, as on the web's さがす, and until something is typed
 * the ways that need no search: a QR code or invite link, the phone's contacts, one's own invite,
 * and people one may know. `q` is what to look for at once (a name not found among the friends).
 */
export function AddFriendScreen() {
  const { t } = useTranslation("friends");
  const { q = "" } = useLocalSearchParams<{ q?: string }>();
  const [text, setText] = useState(q);
  const query = peopleQuery(text);
  return (
    <Page testID="add-friend-screen">
      <SearchField
        testID="add-friend-search"
        value={text}
        onChange={setText}
        placeholder={t("search.placeholder")}
        label={t("find.label")}
      />
      {query ? <Found typed={query} onInvite={() => setText("")} /> : <OtherWays />}
    </Page>
  );
}

/** Whom the server finds under what is typed, each opening the profile, with the friend button. */
function Found({ typed, onInvite }: { typed: string; onInvite(): void }) {
  const { t } = useTranslation("friends");
  // The request follows the typing a moment later.
  const [query] = useDebounce(typed, 300);
  const { data, error, isLoadingError, refetch } = useQuery(findPeople(profileClient, query));
  if (isLoadingError) return <LoadFailed error={error} retry={() => void refetch()} />;
  if (!data) return <Spinner />;
  if (data.results.length === 0)
    return (
      <EmptyState
        emoji="🔍"
        title={t("find.none")}
        body={t("find.noneBody")}
        action={
          <Button testID="add-friend-other-ways" onPress={onInvite}>
            {t("find.otherWays")}
          </Button>
        }
      />
    );
  return (
    <View testID="add-friend-found" className="rounded-card bg-surface py-1">
      {data.results.map(
        ({ user, relationship, mutualFriendCount, reach }) =>
          user && (
            <UserRow
              key={user.id}
              testID={`found-${user.handle}`}
              user={user}
              note={
                mutualFriendCount > 0
                  ? t("requests.mutual", { count: mutualFriendCount })
                  : undefined
              }
            >
              <FriendButton
                user={user}
                relationship={relationship}
                reach={reach}
                source={social.FriendSource.HANDLE}
                size="sm"
              />
            </UserRow>
          ),
      )}
    </View>
  );
}

function OtherWays() {
  const { t } = useTranslation("mobile");
  const [invite, setInvite] = useState("");
  const { colors } = useTheme();
  // Unread is quiet: suggestions are an extra beside the ways to add somebody.
  const suggestions = useQuery(friendQueries.suggestions(friendClient));
  const known = suggestions.data?.suggestions ?? [];
  return (
    <>
      <Section title={t("friends.byInvite")}>
        <View className="gap-3 p-4">
          <Button
            testID="add-friend-scan"
            variant="lime"
            block
            icon={<ScanLine size={16} color={colors.ink} />}
            onPress={() => router.push("/scan-friend")}
          >
            {t("friends:scan.title")}
          </Button>
          <TextField
            label={t("friends.inviteLink")}
            placeholder={t("friends.invitePlaceholder")}
            value={invite}
            onChangeText={setInvite}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Button
            variant="secondary"
            block
            disabled={!invite.trim()}
            onPress={() =>
              router.push({ pathname: "/invite/[code]", params: { code: inviteCodeOf(invite) } })
            }
          >
            {t("friends.open")}
          </Button>
        </View>
      </Section>

      <Section title={t("friends.contacts.title")}>
        <ContactsCard />
      </Section>

      <Section>
        <NearbyCard />
      </Section>

      <Section title={t("friends.myInvite")}>
        <InviteCard />
      </Section>

      {known.length > 0 && (
        <Section title={t("friends:suggestions.title")}>
          <View testID="friend-suggestions" className="py-1">
            {known.map(
              ({ user, mutualFriendCount }) =>
                user && (
                  <UserRow
                    key={user.id}
                    user={user}
                    note={
                      mutualFriendCount > 0
                        ? t("friends:suggestions.mutual", { count: mutualFriendCount })
                        : undefined
                    }
                  >
                    <FriendButton
                      user={user}
                      relationship={identity.Relationship.NONE}
                      source={social.FriendSource.SUGGESTION}
                      size="sm"
                    />
                  </UserRow>
                ),
            )}
          </View>
        </Section>
      )}
      {/* Below the friends one may know: shown once those are in, so that nothing is pushed down. */}
      {!suggestions.isPending && <FollowSuggestions />}
    </>
  );
}
