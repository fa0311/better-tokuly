import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { errorReason, identity, social } from "@tokuly/api";
import {
  findPeople,
  friendKeys,
  friendListView,
  friendQueries,
  peopleQuery,
  requestNote,
} from "@tokuly/core/friends";
import { FRIENDS_ANSWERS } from "@tokuly/core/friends/answers";
import { type ClaimProblem, claimProblem, PRECISE_ENOUGH_METERS } from "@tokuly/core/map";
import { Check, Radar, ScanQrCode, Search, Send, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { UserRow, useNameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { LoadFailed } from "#/components/ui/load-failed";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { SearchField } from "#/components/ui/search-field";
import { SteadyText } from "#/components/ui/steady-text";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { reportFreshFix } from "#/features/map/own-location";
import { requestAnswered } from "#/lib/announced";
import { api, profileClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { relationChanged } from "#/seams/relation-changed";
import { useLocations } from "#/stores/locations";
import { FriendRowActions } from "./actions/row-actions";
import { useFollowRequestCount } from "./follow-data";
import { FollowRequests } from "./follow-requests";
import { FollowSuggestions } from "./follow-suggestions";
import { FriendButton } from "./friend-button";
import { InviteCard } from "./invite-card";
import { useNewFriend } from "./new-friend";
import { RowsSkeleton, SectionTitle } from "./parts";
import { ScanDialog } from "./scan-dialog";
import type { FriendsTab } from "./tabs";

const friendClient = () => api().service(social.FriendService);

/** Friends hub: your friends, pending requests, ways to find people, and your invite. */
export function FriendsScreen({ tab, onTab }: { tab: FriendsTab; onTab(tab: FriendsTab): void }) {
  const { t } = useTranslation("friends");
  // Lives here so that a name not found among the friends goes on to the search for everyone.
  const [wanted, setWanted] = useState("");
  const requests = useQuery(friendQueries.incoming(friendClient));
  const followRequests = useFollowRequestCount();

  return (
    <Page title={t("common:nav.friends")} section="friends">
      <Tabs<FriendsTab>
        className="mb-4"
        value={tab}
        onChange={onTab}
        items={[
          { value: "friends", label: t("tabs.friends") },
          {
            value: "requests",
            label: t("tabs.requests"),
            badge: (requests.data?.incomingCount ?? 0) + followRequests,
          },
          { value: "find", label: t("tabs.find") },
          { value: "invite", label: t("tabs.invite") },
        ]}
      />
      {tab === "friends" && (
        <FriendList
          onFind={(name) => {
            setWanted(name);
            onTab("find");
          }}
        />
      )}
      {tab === "requests" && <Requests />}
      {tab === "find" && (
        <Find query={wanted} onQuery={setWanted} onInvite={() => onTab("invite")} />
      )}
      {tab === "invite" && <InviteCard />}
    </Page>
  );
}

function FriendList({ onFind }: { onFind(name: string): void }) {
  const { t } = useTranslation("friends");
  const [filter, setFilter] = useState("");
  const { data, error, isLoadingError, refetch } = useQuery(
    friendQueries.list(friendClient, filter),
  );
  const online = useLocations((s) => s.online);

  if (isLoadingError && !filter) return <LoadFailed error={error} retry={() => void refetch()} />;
  const view = friendListView(filter, data?.friends);
  if (view === "none") return <Nothing of="friends" />;
  return (
    <div className="flex flex-col gap-2">
      {/* Whether there is anybody to filter is not known yet: the field's place is kept. */}
      {view === "loading" && !filter ? (
        <Skeleton className="h-12" />
      ) : (
        <SearchField value={filter} onChange={setFilter} placeholder={t("list.filter")} />
      )}
      {isLoadingError ? (
        <LoadFailed error={error} retry={() => void refetch()} />
      ) : view === "loading" ? (
        <RowsSkeleton />
      ) : view === "noMatch" ? (
        <EmptyState
          emoji="🔍"
          title={t("list.noMatch")}
          body={t("list.noMatchBody")}
          action={
            <Button icon={<Search className="size-4" />} onClick={() => onFind(filter)}>
              {t("list.searchEveryone")}
            </Button>
          }
        />
      ) : (
        <>
          <p className="px-3 pt-1 text-xs font-bold text-ink-faint">
            {t("list.count", { count: data?.total ?? 0 })}
          </p>
          {data?.friends.map(
            (friend) =>
              friend.user && (
                <UserRow
                  key={friend.user.id}
                  user={friend.user}
                  nickname={friend.nickname}
                  note={
                    friend.status?.text ? `${friend.status.emoji} ${friend.status.text}` : undefined
                  }
                  className="rounded-2xl px-3 py-2.5"
                >
                  <span className="flex items-center gap-2 text-lg">
                    {friend.bestFriendRank > 0 && <span title="best friend">💜</span>}
                    {friend.favorite && <span title="favorite">⭐</span>}
                    {online[friend.user.id] && (
                      <span className="size-2.5 rounded-full bg-success" />
                    )}
                  </span>
                  <FriendRowActions friend={friend} user={friend.user} />
                </UserRow>
              ),
          )}
        </>
      )}
    </div>
  );
}

function Requests() {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("friends");
  const queryClient = useQueryClient();
  const incoming = useQuery(friendQueries.incoming(friendClient));
  const outgoing = useQuery(friendQueries.outgoing(friendClient));
  const refresh = () => queryClient.invalidateQueries({ queryKey: friendKeys.all });

  const next = useNewFriend();
  const respond = useMutation({
    mutationFn: ({ request, accept }: { request: social.FriendRequest; accept: boolean }) =>
      friendClient().respondFriendRequest({ requestId: request.id, accept }),
    onSuccess: ({ friend }, input) => {
      requestAnswered("friend", input.request.from?.id);
      if (input.accept) {
        relationChanged(queryClient);
        say(
          FRIENDS_ANSWERS,
          "friends:toast.accepted",
          {},
          { ...next(input.request.from, friend?.reach) },
        );
      }
      return refresh();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const cancel = useMutation({
    mutationFn: (requestId: string) => friendClient().cancelFriendRequest({ requestId }),
    onSuccess: () => {
      say(FRIENDS_ANSWERS, "friends:toast.cancelled");
      return refresh();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  return (
    <div className="flex flex-col gap-6">
      <section>
        <SectionTitle>{t("requests.incoming")}</SectionTitle>
        {notRead(incoming) ? (
          <NotRead compact query={incoming} loading={<RowsSkeleton />} />
        ) : incoming.data?.requests.length ? (
          incoming.data.requests.map(
            (request) =>
              request.from && (
                <UserRow
                  key={request.id}
                  user={request.from}
                  note={
                    // Whom both know is what helps decide: it may take a second line.
                    <span className="line-clamp-2 whitespace-normal">
                      {requestNote(i18n, request, nameOf)}
                    </span>
                  }
                  className="rounded-2xl px-3 py-2.5"
                >
                  <span className="flex gap-2">
                    <Button
                      size="sm"
                      variant="lime"
                      icon={<Check className="size-4" />}
                      onClick={() => respond.mutate({ request, accept: true })}
                    >
                      {t("requests.accept")}
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={t("requests.decline")}
                      onClick={() => respond.mutate({ request, accept: false })}
                    >
                      <X className="size-4" />
                    </Button>
                  </span>
                </UserRow>
              ),
          )
        ) : (
          <p className="px-3 py-4 text-sm text-ink-faint">{t("requests.emptyIncoming")}</p>
        )}
      </section>
      <section>
        <SectionTitle>{t("requests.outgoing")}</SectionTitle>
        {notRead(outgoing) ? (
          <NotRead compact query={outgoing} loading={<RowsSkeleton />} />
        ) : outgoing.data?.requests.length ? (
          outgoing.data.requests.map(
            (request) =>
              request.to && (
                <UserRow key={request.id} user={request.to} className="rounded-2xl px-3 py-2.5">
                  <Button size="sm" variant="secondary" onClick={() => cancel.mutate(request.id)}>
                    {t("requests.cancel")}
                  </Button>
                </UserRow>
              ),
          )
        ) : (
          <p className="px-3 py-4 text-sm text-ink-faint">{t("requests.emptyOutgoing")}</p>
        )}
      </section>
      <div className="border-t-2 border-line pt-5">
        <h2 className="px-3 pb-3 text-base font-black">{t("requests.followTitle")}</h2>
        <FollowRequests />
      </div>
    </div>
  );
}

/** Everyone by name or handle, and beside it the ways that need no search: a QR code, an invite. */
function Find({
  query,
  onQuery,
  onInvite,
}: {
  query: string;
  onQuery(query: string): void;
  onInvite(): void;
}) {
  const { t } = useTranslation("friends");
  const typed = peopleQuery(query);
  const [debounced, setDebounced] = useState(typed);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(typed), 300);
    return () => clearTimeout(timer);
  }, [typed]);

  const results = useQuery(findPeople(profileClient, debounced));
  // Unread is quiet: suggestions are an extra under the search.
  const suggestions = useQuery(friendQueries.suggestions(friendClient));
  const [scanning, setScanning] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <SearchField value={query} onChange={onQuery} placeholder={t("search.placeholder")} />
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="secondary"
          icon={<ScanQrCode className="size-4" />}
          onClick={() => setScanning(true)}
          data-testid="friends-scan"
        >
          {t("scan.title")}
        </Button>
        <Button size="sm" variant="secondary" icon={<Send className="size-4" />} onClick={onInvite}>
          {t("find.byInvite")}
        </Button>
      </div>
      <ScanDialog open={scanning} onClose={() => setScanning(false)} />
      {debounced ? (
        notRead(results) ? (
          <NotRead query={results} loading={<RowsSkeleton />} />
        ) : results.data?.results.length ? (
          <div>
            {results.data.results.map(
              (result) =>
                result.user && (
                  <UserRow
                    key={result.user.id}
                    user={result.user}
                    note={
                      result.mutualFriendCount > 0
                        ? t("requests.mutual", { count: result.mutualFriendCount })
                        : undefined
                    }
                    className="rounded-2xl px-3 py-2.5"
                  >
                    <FriendButton
                      user={result.user}
                      relationship={result.relationship}
                      reach={result.reach}
                      source={social.FriendSource.HANDLE}
                      size="sm"
                    />
                  </UserRow>
                ),
            )}
          </div>
        ) : (
          <EmptyState emoji="🔍" title={t("find.none")} body={t("find.noneBody")} />
        )
      ) : (
        <>
          <Nearby />
          {suggestions.data && suggestions.data.suggestions.length > 0 && (
            <section>
              <SectionTitle>{t("suggestions.title")}</SectionTitle>
              {suggestions.data.suggestions.map(
                (suggestion) =>
                  suggestion.user && (
                    <UserRow
                      key={suggestion.user.id}
                      user={suggestion.user}
                      note={
                        suggestion.mutualFriendCount > 0
                          ? t("suggestions.mutual", { count: suggestion.mutualFriendCount })
                          : undefined
                      }
                      className="rounded-2xl px-3 py-2.5"
                    >
                      <FriendButton
                        user={suggestion.user}
                        relationship={identity.Relationship.NONE}
                        source={social.FriendSource.SUGGESTION}
                        size="sm"
                      />
                    </UserRow>
                  ),
              )}
            </section>
          )}
          <FollowSuggestions />
        </>
      )}
    </div>
  );
}

/**
 * Nearby discovery: while this is running we are visible to — and see —
 * other people with it open within about 50 m.
 */
function Nearby() {
  const { t } = useTranslation("friends");
  const { t: tc } = useTranslation("common");
  const { t: te } = useTranslation("errors");
  const own = useLocations((s) => s.own);
  const [active, setActive] = useState(false);
  const [starting, setStarting] = useState(false);
  const [users, setUsers] = useState<social.NearbyUser[]>([]);
  // Not findable by people nearby, by their own privacy settings: said in the card until the next try.
  const [turnedOff, setTurnedOff] = useState(false);

  // A session opens only where our own latest fix puts us: send a fresh one first.
  const start = async () => {
    setStarting(true);
    setTurnedOff(false);
    try {
      const fix = await reportFreshFix();
      // Approximate location (an OS setting) is refused anyway: say so without asking.
      if (fix && fix.accuracyMeters > PRECISE_ENOUGH_METERS) {
        unverified("LOCATION_TOO_COARSE");
        return;
      }
    } finally {
      setStarting(false);
    }
    setActive(true);
  };

  const offerRetry = (message: string) =>
    toast.error(message, {
      id: "nearby",
      action: { label: tc("actions.retry"), onClick: () => void start() },
    });
  /** The server could not confirm we are where we said. */
  const unverified = (problem: ClaimProblem) => offerRetry(te(problem));

  const lat = own?.lat;
  const lng = own?.lng;
  const accuracy = own?.accuracyMeters;
  useEffect(() => {
    if (!active || lat === undefined || lng === undefined) return;
    const abort = new AbortController();
    void (async () => {
      try {
        const stream = friendClient().discoverNearby(
          { location: { lat, lng }, accuracyMeters: accuracy ?? 0 },
          { signal: abort.signal },
        );
        for await (const update of stream) setUsers(update.users);
        // The server ended it: it ran its time, or another tab or device of ours searches now.
        if (!abort.signal.aborted) setActive(false);
      } catch (error) {
        if (abort.signal.aborted) return;
        // Whatever the reason, nobody is looked for any more.
        setActive(false);
        const reason = errorReason(error);
        const problem = claimProblem(reason);
        if (reason === "NEARBY_DISCOVERY_DISABLED") setTurnedOff(true);
        else if (problem) unverified(problem);
        else offerRetry(errorMessage(error));
      }
    })();
    return () => {
      abort.abort();
      setUsers([]);
    };
    // Coordinates are rounded so tiny GPS jitter does not restart the stream.
  }, [
    active,
    lat !== undefined && Math.round(lat * 2000),
    lng !== undefined && Math.round(lng * 2000),
    accuracy !== undefined && Math.round(accuracy / 25),
  ]);

  const off = te("NEARBY_DISCOVERY_DISABLED");
  const line = (
    <SteadyText others={[t("nearby.lead"), t("nearby.needLocation"), off]}>
      {active ? t("nearby.lead") : turnedOff ? off : own ? "" : t("nearby.needLocation")}
    </SteadyText>
  );

  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <div
          className={`sticker-sm grid size-12 place-items-center rounded-2xl bg-sky text-[#17122b] ${active ? "animate-wiggle" : ""}`}
        >
          <Radar className="size-6" />
        </div>
        <p className="min-w-0 flex-1 font-black">{t("nearby.title")}</p>
        <Button
          size="sm"
          variant={active ? "secondary" : "primary"}
          disabled={!own || starting}
          labels={[t("nearby.start"), t("nearby.stop")]}
          onClick={() => (active ? setActive(false) : void start())}
        >
          {active ? t("nearby.stop") : t("nearby.start")}
        </Button>
      </div>
      <div role="status" className="mt-2 text-sm text-ink-soft">
        {turnedOff && !active ? (
          <Link
            to="/settings/privacy"
            className="block font-bold text-brand underline-offset-4 hover:underline"
          >
            {line}
          </Link>
        ) : (
          line
        )}
      </div>
      {active && users.length > 0 && (
        <div className="mt-3 border-t-2 border-line pt-2">
          {users.map(
            (nearby) =>
              nearby.user && (
                <UserRow
                  key={nearby.user.id}
                  user={nearby.user}
                  note={t("nearby.distance", { meters: Math.round(nearby.distanceMeters) })}
                  className="rounded-2xl px-3 py-2.5"
                >
                  <FriendButton
                    user={nearby.user}
                    relationship={nearby.relationship}
                    source={social.FriendSource.NEARBY}
                    size="sm"
                  />
                </UserRow>
              ),
          )}
        </div>
      )}
    </Card>
  );
}
