import { useQuery } from "@tanstack/react-query";
import { social } from "@tokuly/api";
import { friendQueries } from "@tokuly/core/friends";
import { UserRow } from "#/components/identity";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Nothing } from "#/features/create/nothing";
import { api } from "#/lib/api";
import { useTranslation } from "#/lib/use-translation";
import { FriendRowActions } from "./actions/row-actions";
import { RowsSkeleton } from "./parts";

/** 親友 on the page of groups: the friends the server ranks, closest first, then the starred ones. */
export function BestFriendsPart() {
  const { t } = useTranslation("circles");
  const best = useQuery(friendQueries.best(() => api().service(social.FriendService)));
  return (
    <>
      <p className="mb-4 px-1 text-sm leading-relaxed text-ink-soft">{t("best.lead")}</p>
      {notRead(best) ? (
        <NotRead query={best} loading={<RowsSkeleton />} />
      ) : best.data.length === 0 ? (
        <Nothing of="bestFriends" />
      ) : (
        <ul className="flex flex-col gap-2" data-testid="best-friends">
          {best.data.map(
            (friend) =>
              friend.user && (
                <li key={friend.user.id}>
                  <UserRow
                    user={friend.user}
                    nickname={friend.nickname}
                    className="rounded-2xl px-3 py-2.5"
                  >
                    {friend.favorite && <span aria-hidden>⭐</span>}
                    <FriendRowActions friend={friend} user={friend.user} />
                  </UserRow>
                </li>
              ),
          )}
        </ul>
      )}
    </>
  );
}
