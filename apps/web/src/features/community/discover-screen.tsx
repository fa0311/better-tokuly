import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { community, plans } from "@tokuly/api";
import {
  CATEGORIES,
  handleOfPath,
  inviteCodeOf,
  ROLE_KEYS,
  refreshMembership,
} from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { DIRECTORY_SORTS } from "@tokuly/core/community/boards";
import { KeyRound } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { RoleChip } from "#/components/identity";
import { PersonFilter } from "#/components/profile";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { FilterChip } from "#/components/ui/choice-chips";
import { useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NewLink } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { useKeptPlace } from "#/components/ui/scroller";
import { SearchField } from "#/components/ui/search-field";
import { SelectField } from "#/components/ui/select";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { usePlanList } from "#/features/plans/api";
import { PlanCard } from "#/features/plans/plan/plan-card";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import {
  communityClient,
  NS,
  useDirectory,
  useFollowedThreads,
  useFriendsCommunities,
  useMyCommunities,
  usePopularTags,
  useSchoolCommunities,
  useTrending,
  useUserCommunities,
} from "./api";
import type { DiscoverSearch } from "./discover-search";
import { CommunityCard, CommunityRow } from "./parts";
import { ThreadCard } from "./thread-card";

const C = community.CommunityCategory;

/** `/communities`: the person's own communities, and the directory to find more. */
export function DiscoverScreen({
  search,
  onSearchChange,
}: {
  search: DiscoverSearch;
  onSearchChange(next: DiscoverSearch): void;
}) {
  const { t } = useTranslation(NS);
  const [entering, setEntering] = useState(false);
  const tab = search.tab ?? "my";
  return (
    <Page
      title={t("title")}
      back="/me"
      wide
      actions={
        <>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("discover.enterCode")}
            onClick={() => setEntering(true)}
          >
            <KeyRound className="size-5" />
          </Button>
          <NewLink to="/communities/new">{t("create.short")}</NewLink>
        </>
      }
    >
      {search.member ? (
        <MemberCommunities userId={search.member} onClear={() => onSearchChange({})} />
      ) : (
        <>
          <Tabs
            items={[
              { value: "my", label: t("discover.my") },
              { value: "discover", label: t("discover.find") },
            ]}
            value={tab}
            onChange={(next) => onSearchChange(next === "discover" ? { tab: "discover" } : {})}
          />
          <div className="mt-4">
            {tab === "my" ? (
              <MyCommunities />
            ) : (
              <Directory search={search} onSearchChange={onSearchChange} />
            )}
          </div>
        </>
      )}
      <InviteCodeDialog open={entering} onOpenChange={setEntering} />
    </Page>
  );
}

/** The communities a person shows on their profile, all of them. */
function MemberCommunities({ userId, onClear }: { userId: string; onClear(): void }) {
  const { t } = useTranslation(NS);
  const shown = useUserCommunities(userId);
  return (
    <>
      <PersonFilter
        userId={userId}
        title={(name) => t("discover.ofMember", { name })}
        clearLabel={t("discover.clearMember")}
        onClear={onClear}
      />
      <div className="mt-4">
        {notRead(shown) ? (
          <NotRead
            query={shown}
            namespace={NS}
            loading={
              <div className={GRID}>
                {Array.from({ length: 3 }, (_, index) => (
                  <Skeleton key={index} className="h-44" />
                ))}
              </div>
            }
          />
        ) : shown.items?.length === 0 ? (
          <EmptyState emoji="🫧" title={t("discover.memberEmpty")} />
        ) : (
          <>
            <div className={GRID}>
              {shown.items?.map((c) => (
                <CommunityCard key={c.id} community={c} />
              ))}
            </div>
            <LoadMore query={shown} />
          </>
        )}
      </div>
    </>
  );
}

/** Typing (or pasting) an invite code or link leads to the invite's page. */
function InviteCodeDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t } = useTranslation(NS);
  const navigate = useNavigate();
  const form = useAppForm({
    defaultValues: { code: "" },
    onSubmit: ({ value }) => {
      onOpenChange(false);
      void navigate({ to: "/join/$code", params: { code: inviteCodeOf(value.code) } });
    },
  });
  const empty = useStore(form.store, (state) => inviteCodeOf(state.values.code) === "");
  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("discover.enterCode")}
        description={t("discover.enterCodeBody")}
        submitLabel={t("discover.openInvite")}
        submitProps={{ disabled: empty }}
        cancelLabel={false}
      >
        <form.AppField name="code">
          {(field) => <field.TextField kind="key" label={t("join.codeLabel")} />}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}

function MyCommunities() {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const mine = useMyCommunities();
  // Unread is quiet: the communities are what the page is for; each has its own plans and threads.
  const planned = usePlanList(plans.PlanListFilter.UPCOMING);
  const upcoming = planned.data?.filter((plan) => plan.community) ?? [];
  // Unread is quiet: as the plans.
  const followed = useFollowedThreads();
  const cancel = useMutation({
    mutationFn: (communityId: string) => communityClient().cancelJoinRequest({ communityId }),
    onSuccess: () => {
      refreshMembership(queryClient);
      say(COMMUNITY_ANSWERS, "join.cancelled");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  if (notRead(mine))
    return <NotRead query={mine} namespace={NS} loading={<Skeleton className="h-48" />} />;
  const communities = mine.communities ?? [];
  const requested = mine.requested ?? [];
  if (communities.length + requested.length === 0) return <Nothing of="communities" />;
  const unread = followed.items?.filter((thread) => thread.viewer?.unread) ?? [];
  return (
    <div className="grid grid-cols-1 gap-x-6 lg:grid-cols-2">
      <div className="min-w-0">
        <div className="rounded-card bg-surface p-1.5">
          {communities.map((c) => (
            <CommunityRow
              key={c.id}
              community={c}
              trailing={c.viewer && <RoleChip personRole={ROLE_KEYS[c.viewer.role]} />}
            />
          ))}
          <LoadMore query={mine} />
        </div>
        {requested.length > 0 && (
          <>
            <Heading level={3} className="mt-6 mb-2 px-1">
              {t("discover.requested")}
            </Heading>
            <div className="rounded-card bg-surface p-1.5">
              {requested.map((c) => (
                <CommunityRow
                  key={c.id}
                  community={c}
                  trailing={
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={cancel.isPending}
                      onClick={(event) => {
                        // The row is a link; the button is its own action.
                        event.preventDefault();
                        cancel.mutate(c.id);
                      }}
                    >
                      {t("join.cancel")}
                    </Button>
                  }
                />
              ))}
            </div>
          </>
        )}
      </div>
      <div className="min-w-0">
        {/* The list is of every plan: a community's may come after the first page of it. */}
        {planned.paging.isLoading && <Held />}
        {(upcoming.length > 0 || planned.paging.hasNextPage) && (
          <>
            <Heading level={3} className="mt-6 mb-2 px-1">
              {t("discover.myEvents")}
            </Heading>
            <div className="flex flex-col gap-2">
              {upcoming.map((plan) => (
                <PlanCard key={plan.id} plan={plan} />
              ))}
              <LoadMore query={planned.paging} />
            </div>
          </>
        )}
        {unread.length > 0 && (
          <>
            <Heading level={3} className="mt-6 mb-2 px-1">
              {t("discover.unreadThreads")}
            </Heading>
            <div className="flex flex-col gap-2">
              {unread.map((thread) => (
                <ThreadCard key={thread.id} thread={thread} handle={handleOfPath(thread.path)} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const GRID = "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3";

function Directory({
  search,
  onSearchChange,
}: {
  search: DiscoverSearch;
  onSearchChange(next: DiscoverSearch): void;
}) {
  const { t } = useTranslation(NS);
  const { part, keep } = useKeptPlace<HTMLDivElement>();
  /** Another choice changes what is listed, and leaves the page where it is. */
  const choose = (next: DiscoverSearch) => {
    keep();
    onSearchChange(next);
  };
  const [text, setText] = useState(search.q ?? "");
  // The address follows the field a moment after typing stops.
  useEffect(() => {
    const next = text.trim();
    if (next === (search.q ?? "")) return;
    const timer = window.setTimeout(() => onSearchChange({ ...search, q: next || undefined }), 300);
    return () => window.clearTimeout(timer);
  }, [text, search, onSearchChange]);

  const category = CATEGORIES.find((each) => each.key === search.category)?.value ?? C.UNSPECIFIED;
  const filtered = Boolean(search.q || search.tag || search.category);
  const directory = useDirectory({
    category,
    tag: search.tag ?? "",
    query: search.q ?? "",
    sort: DIRECTORY_SORTS[search.sort ?? "members"],
  });
  // Unread is quiet: a filter less over the directory, which says itself when it was not read.
  const tags = usePopularTags(category);

  return (
    <div ref={part}>
      <SearchField
        placeholder={t("discover.search")}
        value={text}
        maxLength={64}
        onChange={setText}
      />
      <div className="scrollbar-none -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
        {CATEGORIES.map((each) => {
          const active = search.category === each.key;
          return (
            <FilterChip
              key={each.key}
              active={active}
              onClick={() =>
                choose({
                  ...search,
                  category: active ? undefined : each.key,
                  tag: undefined,
                })
              }
            >
              <span aria-hidden>{each.emoji}</span>
              {t(`category.${each.key}`)}
            </FilterChip>
          );
        })}
      </div>
      {(tags.data?.length ?? 0) > 0 && (
        <div className="scrollbar-none -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1">
          {tags.data?.map(({ tag }) => {
            const active = search.tag === tag;
            return (
              <FilterChip
                key={tag}
                active={active}
                onClick={() => choose({ ...search, tag: active ? undefined : tag })}
              >
                #{tag}
              </FilterChip>
            );
          })}
        </div>
      )}

      {!filtered && <Shelves category={category} />}

      <Heading
        level={3}
        className="mt-6 mb-2 px-1"
        action={
          <SelectField
            className="w-48"
            value={search.sort ?? "members"}
            onChange={(next) => choose({ ...search, sort: next === "members" ? undefined : next })}
            options={(["members", "active", "new"] as const).map((value) => ({
              value,
              label: t(`discover.sort.${value}`),
            }))}
          />
        }
      >
        {filtered ? t("discover.results") : t("discover.all")}
      </Heading>
      {notRead(directory) ? (
        <NotRead
          query={directory}
          namespace={NS}
          loading={
            <div className={GRID}>
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="h-44" />
              ))}
            </div>
          }
        />
      ) : directory.items?.length === 0 ? (
        <Nothing of="communitiesFound" />
      ) : (
        <>
          <div className={GRID}>
            {directory.items?.map((c) => (
              <CommunityCard key={c.id} community={c} />
            ))}
          </div>
          <LoadMore query={directory} />
        </>
      )}
    </div>
  );
}

/** What to look at before searching: busy communities, the ones friends are in, the ones of the school. */
function Shelves({ category }: { category: community.CommunityCategory }) {
  const { t } = useTranslation(NS);
  // Unread is quiet: a shelf over the directory, which says itself when it was not read.
  const trending = useTrending(category);
  // Unread is quiet: as the busy ones.
  const friends = useFriendsCommunities();
  // Unread is quiet: as the busy ones.
  const school = useSchoolCommunities();
  return (
    <>
      {(trending.data?.length ?? 0) > 0 && (
        <>
          <Heading level={3} className="mt-6 mb-2 px-1">
            🔥 {t("discover.trending")}
          </Heading>
          <div className={GRID}>
            {trending.data?.slice(0, 6).map((c) => (
              <CommunityCard key={c.id} community={c} />
            ))}
          </div>
        </>
      )}
      {category === C.UNSPECIFIED && (friends.items?.length ?? 0) > 0 && (
        <>
          <Heading level={3} className="mt-6 mb-2 px-1">
            👯 {t("discover.friends")}
          </Heading>
          <div className={GRID}>
            {friends.items?.map((entry) =>
              entry.community ? (
                <CommunityCard
                  key={entry.community.id}
                  community={entry.community}
                  footer={
                    <span className="mt-1 flex items-center gap-1.5 text-xs font-bold text-ink-soft">
                      <span className="flex -space-x-1.5">
                        {entry.friends.map((friend) => (
                          <Avatar key={friend.id} user={friend} size="xs" />
                        ))}
                      </span>
                      {t("discover.friendsIn", { count: entry.friendCount })}
                    </span>
                  }
                />
              ) : null,
            )}
          </div>
          <LoadMore query={friends} />
        </>
      )}
      {category === C.UNSPECIFIED && (school.items?.length ?? 0) > 0 && (
        <>
          <Heading level={3} className="mt-6 mb-2 px-1">
            🏫 {t("discover.school", { school: school.schoolName })}
          </Heading>
          <div className={GRID}>
            {school.items?.map((c) => (
              <CommunityCard key={c.id} community={c} />
            ))}
          </div>
          <LoadMore query={school} />
        </>
      )}
    </>
  );
}
